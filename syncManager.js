/**
 * FIFO offline sync — network detection, retry backoff, single-flight processing.
 */
const SyncManager = (function () {
  const RETRY_DELAYS_MS = [0, 5000, 15000, 30000];
  const PERMANENT_RETRY_MS = 120000;
  const SCHEDULE_DEBOUNCE_MS = 80;

  /** @type {Record<string, function>} */
  let hooks = {};
  let isSyncing = false;
  let scheduleTimer = null;
  let retryTimer = null;
  let online = typeof navigator !== 'undefined' ? navigator.onLine : true;

  function init(h) {
    hooks = h || {};
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleSync(); });
    window.addEventListener('pageshow', scheduleSync);
    OfflineQueue.onChange(() => refreshStatus());
    refreshStatus();
  }

  function reinitEndpoint(key) {
    OfflineQueue.init(key);
    refreshStatus();
    scheduleSync();
  }

  function onOnline() {
    online = true;
    scheduleSync();
  }

  function onOffline() {
    online = false;
    refreshStatus();
  }

  function isNetworkOnline() {
    return online && navigator.onLine;
  }

  function inferStatusMode() {
    const op = OfflineQueue.peek();
    if (!op) return undefined;
    if (op.syncFailed) return 'error';
    if (op.nextRetryAt && Date.now() < op.nextRetryAt) return 'retry';
    return undefined;
  }

  function refreshStatus(mode) {
    if (hooks.updateSyncStatusFromQueue) {
      hooks.updateSyncStatusFromQueue(mode || inferStatusMode());
    }
  }

  function scheduleSync() {
    clearTimeout(scheduleTimer);
    scheduleTimer = setTimeout(() => {
      processQueue();
    }, SCHEDULE_DEBOUNCE_MS);
  }

  function scheduleRetry(delayMs) {
    clearTimeout(retryTimer);
    // Keep a tiny floor so delay-0 retries cannot busy-loop the event queue.
    retryTimer = setTimeout(() => {
      processQueue();
    }, Math.max(delayMs, 1));
  }

  function errorMessage(err) {
    return String(err?.message || err || '').trim();
  }

  /** Deletes that already vanished server-side are safe to treat as done. */
  function isIdempotentSuccess(op, err) {
    const msg = errorMessage(err);
    if (op.type !== 'delete') return false;
    return msg.includes('找不到該筆紀錄') || msg.includes('缺少 transaction_id');
  }

  function isMissingRowError(err) {
    const msg = errorMessage(err);
    return msg.includes('找不到該筆紀錄') || msg.includes('缺少 transaction_id');
  }

  /** Input validation errors will not heal by waiting. */
  function isNonRetryableError(err) {
    const msg = errorMessage(err);
    return (
      msg.includes('金額必須大於 0') ||
      msg.includes('幣別不正確') ||
      msg.includes('付款人不正確')
    );
  }

  function recoverEditAsCreate(op) {
    const clientId = op.payload?.clientId || op.clientId || OfflineQueue.generateId();
    const tx = {
      ...(op.payload?.tx || {}),
      client_id: clientId,
      _uid: clientId,
      time: op.payload?.tx?.time || '',
    };
    OfflineQueue.dequeue(op.id);
    OfflineQueue.enqueue({
      type: 'create',
      clientId,
      payload: tx,
    });
  }

  async function executeOperation(op) {
    switch (op.type) {
      case 'create':
        return hooks.syncAddTransaction({
          ...op.payload,
          client_id: op.clientId,
        });
      case 'edit':
        return hooks.syncEditTransaction({
          transaction_id: op.payload.transaction_id || '',
          client_id: op.payload.clientId || op.clientId || '',
          date: op.payload.tx.date,
          time: op.payload.tx.time || '',
          category: op.payload.tx.category,
          description: op.payload.tx.description,
          location: op.payload.tx.location || '',
          currency: op.payload.tx.currency,
          amount: op.payload.tx.amount,
          payer: op.payload.tx.payer,
          split_mode: op.payload.tx.split_mode,
        });
      case 'delete':
        return hooks.syncDeleteTransaction({
          transaction_id: op.payload.transaction_id || '',
          client_id: op.payload.clientId || op.clientId || '',
        });
      case 'updateBudget':
        return hooks.syncBudgets(op.payload);
      case 'updateTravelDates':
        return hooks.syncTravelDates(op.payload);
      case 'clearTransactions':
        return hooks.syncClearAllTransactions();
      default:
        throw new Error('Unknown queue operation: ' + op.type);
    }
  }

  async function processQueue() {
    if (isSyncing) return;
    if (!isNetworkOnline()) {
      refreshStatus();
      return;
    }
    if (OfflineQueue.size() === 0) {
      refreshStatus();
      return;
    }
    if (hooks.isSyncBlocked && hooks.isSyncBlocked()) {
      scheduleSync();
      return;
    }

    isSyncing = true;
    refreshStatus('syncing');

    try {
      while (OfflineQueue.size() > 0 && isNetworkOnline()) {
        const op = OfflineQueue.peek();
        if (!op) break;

        if (op.nextRetryAt && Date.now() < op.nextRetryAt) {
          scheduleRetry(op.nextRetryAt - Date.now());
          break;
        }

        try {
          const data = await executeOperation(op);
          OfflineQueue.dequeue(op.id);
          const applySeq = hooks.beginServerApply();
          hooks.applyServerDataWithQueue(data, applySeq);
        } catch (err) {
          if (isIdempotentSuccess(op, err)) {
            console.warn('SyncManager: treating delete as done', err);
            OfflineQueue.dequeue(op.id);
            if (hooks.onSyncIdempotentSkip) hooks.onSyncIdempotentSkip(op, err);
            continue;
          }

          if (op.type === 'edit' && isMissingRowError(err)) {
            console.warn('SyncManager: recovering edit as create', err);
            recoverEditAsCreate(op);
            if (hooks.onSyncRecoveredAsCreate) hooks.onSyncRecoveredAsCreate(op, err);
            continue;
          }

          if (isNonRetryableError(err)) {
            console.warn('SyncManager: dropping non-retryable op', op.type, err);
            OfflineQueue.dequeue(op.id);
            if (hooks.onSyncDropped) hooks.onSyncDropped(op, err);
            continue;
          }

          op.retryCount = (op.retryCount || 0) + 1;
          if (op.retryCount <= RETRY_DELAYS_MS.length) {
            op.nextRetryAt = Date.now() + RETRY_DELAYS_MS[op.retryCount - 1];
            op.syncFailed = false;
            OfflineQueue.updateHead(op);
            refreshStatus('retry');
            scheduleRetry(op.nextRetryAt - Date.now());
          } else {
            const firstPermanent = !op.syncFailed;
            op.syncFailed = true;
            op.nextRetryAt = Date.now() + PERMANENT_RETRY_MS;
            OfflineQueue.updateHead(op);
            refreshStatus('error');
            if (firstPermanent && hooks.onSyncPermanentFailure) {
              hooks.onSyncPermanentFailure(op, err);
            }
            scheduleRetry(op.nextRetryAt - Date.now());
          }
          console.warn('SyncManager: op failed', op.type, err);
          break;
        }
      }
    } finally {
      isSyncing = false;
      refreshStatus();
    }
  }

  return {
    init,
    reinitEndpoint,
    scheduleSync,
    processQueue,
    flushQueue: () => {
      const head = OfflineQueue.peek();
      if (head && head.nextRetryAt) { head.nextRetryAt = 0; OfflineQueue.updateHead(head); }
      return processQueue();
    },
    isSyncing: () => isSyncing,
    isNetworkOnline,
  };
})();
