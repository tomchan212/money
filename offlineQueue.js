/**
 * Offline mutation queue — persisted in localStorage, FIFO, per API endpoint.
 */
const OfflineQueue = (function () {
  const STORAGE_PREFIX = 'money-offline-queue:';
  let endpointKey = 'production';
  /** @type {Array<object>} */
  let queue = [];
  const listeners = [];

  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function storageKey() {
    return STORAGE_PREFIX + endpointKey;
  }

  function load() {
    try {
      const raw = localStorage.getItem(storageKey());
      const parsed = raw ? JSON.parse(raw) : [];
      queue = Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      queue = [];
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(queue));
    } catch (err) {
      console.error('OfflineQueue: save failed', err);
    }
    listeners.forEach((fn) => {
      try {
        fn(queue.length);
      } catch (_) {}
    });
  }

  let storageListenerBound = false;

  function init(key) {
    endpointKey = key || 'production';
    load();
    // 多分頁：另一分頁改咗佇列即刻同步返嚟，唔好用舊記憶覆寫人哋啲操作
    if (!storageListenerBound && typeof window !== 'undefined') {
      storageListenerBound = true;
      window.addEventListener('storage', (e) => {
        if (e.key !== storageKey()) return;
        load();
        listeners.forEach((fn) => {
          try { fn(queue.length); } catch (_) {}
        });
      });
    }
  }

  // 每次讀寫前由 localStorage 重新載入：多分頁各自嘅記憶唔會互相覆寫
  function reload() {
    load();
  }

  function size() {
    reload();
    return queue.length;
  }

  function getAll() {
    reload();
    return queue.slice();
  }

  function peek() {
    reload();
    return queue[0] || null;
  }

  function dequeue(id) {
    reload();
    if (queue.length === 0) return;
    if (id) {
      const idx = queue.findIndex((q) => q.id === id);
      if (idx < 0) return;
      queue.splice(idx, 1);
    } else {
      queue.shift();
    }
    save();
  }

  function updateHead(op) {
    reload();
    const idx = op?.id ? queue.findIndex((q) => q.id === op.id) : 0;
    if (idx < 0 || queue.length === 0) return;
    queue[idx] = op;
    save();
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  /**
   * @returns {object|null} enqueued op, coalesced marker, or null
   */
  function enqueue(rawOp) {
    reload();
    const op = {
      id: generateId(),
      clientId: rawOp.clientId || rawOp.payload?.clientId || generateId(),
      type: rawOp.type,
      payload: rawOp.payload,
      createdAt: Date.now(),
      retryCount: 0,
      nextRetryAt: 0,
    };

    if (op.type === 'clearTransactions') {
      queue = [...queue.filter((q) => q.type === 'updateBudget' || q.type === 'updateTravelDates'), op];
      save();
      return op;
    }

    // 旅行日期淨係最新嗰份有意義：舊嘅未送 op 直接俾新嘅取代，唔好排隊送舊日期
    if (op.type === 'updateTravelDates') {
      queue = queue.filter((q) => q.type !== 'updateTravelDates');
      queue.push(op);
      save();
      return op;
    }

    if (op.type === 'delete') {
      const clientId = op.payload.clientId || op.clientId;
      const createIdx = queue.findIndex((q) => q.type === 'create' && q.clientId === clientId);
      if (createIdx >= 0) {
        queue.splice(createIdx, 1);
        queue = queue.filter((q) => {
          const cid = q.payload?.clientId || q.clientId;
          if (cid !== clientId) return true;
          return q.type !== 'edit' && q.type !== 'delete';
        });
        save();
        return { coalesced: true, clientId };
      }
    }

    if (op.type === 'edit') {
      const clientId = op.payload.clientId || op.clientId;
      const createOp = queue.find((q) => q.type === 'create' && q.clientId === clientId);
      if (createOp) {
        Object.assign(createOp.payload, op.payload.tx);
        save();
        return createOp;
      }
    }

    queue.push(op);
    save();
    return op;
  }

  return {
    init,
    enqueue,
    dequeue,
    updateHead,
    peek,
    getAll,
    size,
    onChange,
    generateId,
  };
})();
