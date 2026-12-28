/* ===== Configuration ===== */
const API_ENDPOINTS = {
  production: {
    label: '正式試算表',
    // 部署 apps-script/Code.production.gs 後，把 URL 貼這裡
    url: 'https://script.google.com/macros/s/AKfycbylQXfSjuXhTedSQo67F9-JuaHHn6IWqj_m--F7rUn2mvtDKk3yTm93sEhjq-goHtCuxw/exec',
    spreadsheetId: '1zOCbb5gvBsom2p7KVSjFx3-SVyN6G5wQFBvI4cOWWh0',
    sheetGid: '48656539',
    spreadsheetUrl:
      'https://docs.google.com/spreadsheets/d/1zOCbb5gvBsom2p7KVSjFx3-SVyN6G5wQFBvI4cOWWh0/edit?gid=48656539#gid=48656539',
  },
  tester: {
    label: '測試試算表',
    // 部署 apps-script/Code.tester.gs 後，把「測試專案」的部署 URL 貼這裡（必須與正式不同）
    url: 'https://script.google.com/macros/s/AKfycbxs43cCa82KcZst-Tf867nLHBqwsTzOuD21rKy23aPEvwQbq_LFQdM9A3mYb66XlIv9SQ/exec',
    spreadsheetId: '1feUcrJ6_2HoJaWio22-rpycrFaLgaFThIcI0LBXaAzU',
    sheetGid: '48656539',
    spreadsheetUrl:
      'https://docs.google.com/spreadsheets/d/1feUcrJ6_2HoJaWio22-rpycrFaLgaFThIcI0LBXaAzU/edit?gid=48656539#gid=48656539',
  },
};

const API_STORAGE_KEY = 'money-api-endpoint';
const LIST_DETAIL_STORAGE_KEY = 'money-list-detail-expanded';
const REMAIN_DISPLAY_STORAGE_KEY = 'money-remain-display';
const EXCHANGE_RATE_STORAGE_KEY = 'money-exchange-rate-jpy-hkd';
const EXCHANGE_RATE_KRW_STORAGE_KEY = 'money-exchange-rate-krw-hkd';
const CURRENCY_VIEW_STORAGE_KEY = 'money-currency-view';
const ASSETS_PRELOADED_STORAGE_KEY = 'money-assets-preloaded';
const SYNCED_SNAPSHOT_STORAGE_PREFIX = 'money-synced-snapshot:';
const ASSETS_PRELOAD_VERSION = '20261211krw';
const APP_FONT_FAMILY = 'Canva Handwriting Style TC';
const APP_FONT_URL = 'fonts/CanvaHandwritingStyleTC.woff2';
const APP_FONT_FALLBACK_URL = 'fonts/CanvaHandwritingStyleTC.ttf';
let appFontLoadPromise = null;
const PARTICLE_COLORS = ['#ff758c', '#ff7eb3', '#ffc2d1', '#fff0f3', '#f7c948', '#ffffff'];

function resolveApiEndpoint() {
  const saved = localStorage.getItem(API_STORAGE_KEY);
  return saved === 'tester' ? 'tester' : 'production';
}

function getActiveEndpoint() {
  return API_ENDPOINTS[apiEndpointKey] || API_ENDPOINTS.production;
}

function getApiUrl() {
  return getActiveEndpoint().url;
}

let apiEndpointKey = resolveApiEndpoint();
let API_URL = getApiUrl();

const SUICA_CATEGORY = '🐧Suica';
const SUICA_PAY_PREFIX = '「Suica」';
const SUICA_CREDIT_PREFIX = '「Suica+」';
const SUICA_ADJUST_NOTE = 'Suica 餘額調整';
const WOWPASS_CATEGORY = '💳WOWPASS';
const WOWPASS_PAY_PREFIX = '「WOWPASS」';
const WOWPASS_CREDIT_PREFIX = '「WOWPASS+」';
const WOWPASS_ADJUST_NOTE = 'WOWPASS 餘額調整';
const PAYMENT_CASH = '';
const PAYMENT_SUICA = 'SUICA';
const PAYMENT_WOWPASS = 'WOWPASS';
/** 錢包設定：Suica（JPY）同 WOWPASS（KRW，消費餘額）共用同一套邏輯。 */
const WALLETS = {
  Suica: { key: 'Suica', label: 'Suica', emoji: '🐧', category: SUICA_CATEGORY, payPrefix: SUICA_PAY_PREFIX, creditPrefix: SUICA_CREDIT_PREFIX, adjustNote: SUICA_ADJUST_NOTE, currency: 'JPY', payment: PAYMENT_SUICA, view: 'suica', chartColor: '#1f7a54' },
  WOWPASS: { key: 'WOWPASS', label: 'WOWPASS', emoji: '💳', category: WOWPASS_CATEGORY, payPrefix: WOWPASS_PAY_PREFIX, creditPrefix: WOWPASS_CREDIT_PREFIX, adjustNote: WOWPASS_ADJUST_NOTE, currency: 'KRW', payment: PAYMENT_WOWPASS, view: 'wowpass', chartColor: '#d97706' },
};
const WALLET_LIST = [WALLETS.Suica, WALLETS.WOWPASS];
function walletByCategory(category) { return WALLET_LIST.find((w) => w.category === category) || null; }
function walletByPayment(payment) { return WALLET_LIST.find((w) => w.payment === payment) || null; }
function walletByCurrency(currency) { return WALLET_LIST.find((w) => w.currency === currency) || null; }
function walletLabelForCurrency(currency) { return walletByCurrency(currency)?.label || '錢包'; }
const REPAY_NOTE_CUSTOM = '__custom__';
const REPAY_NOTE_OPTIONS = ['PayMe', 'Alipay', 'ZA Bank', '現金'];
const SUICA_ADJUST_CATEGORY = '交通/雜項';
const SUICA_SPLIT_CYCLE = ['FOR_A', 'FOR_B'];
const WALLET_SPLIT_CYCLE = SUICA_SPLIT_CYCLE;

const CATEGORY_EMOJI = {
  餐飲: '🍱',
  '餐飲-早餐': '🌅',
  '餐飲-午餐': '☀️',
  '餐飲-晚餐': '🌙',
  交通: '🚗',
  住宿: '🏨',
  購物: '🛍️',
  景點: '🎟️',
  便利店: '🏪',
  雜項: '📦',
  [SUICA_ADJUST_CATEGORY]: '🚗',
  [SUICA_CATEGORY]: '🐧',
  [WOWPASS_CATEGORY]: '💳',
  還錢: '🤝🏻',
  借錢: '💸',
};

function embeddedSticker(key, fallback) { return (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS[key]) || fallback; }

const CATEGORY_ICONS = {
  餐飲: embeddedSticker('meal', 'icons/meal.png'),
  '餐飲-早餐': embeddedSticker('breakfast', 'icons/breakfast.png'),
  '餐飲-午餐': embeddedSticker('lunch', 'icons/lunch.png'),
  '餐飲-晚餐': embeddedSticker('dinner', 'icons/dinner.png'),
  交通: embeddedSticker('transport', 'icons/transport.png'),
  住宿: embeddedSticker('hotel', 'icons/hotel.png'),
  購物: embeddedSticker('shopping', 'icons/shopping.png'),
  景點: embeddedSticker('ticket', 'icons/ticket.png'),
  便利店: embeddedSticker('convenience', 'icons/convenience.png'),
  雜項: embeddedSticker('misc', 'icons/misc.png'),
  [SUICA_ADJUST_CATEGORY]: embeddedSticker('transport', 'icons/transport.png'),
  [SUICA_CATEGORY]: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.suica) || 'icons/suica.png',
  [WOWPASS_CATEGORY]: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.wowpass) || 'icons/wowpass.png',
  還錢: embeddedSticker('repayment', 'icons/repayment.png'),
  借錢: embeddedSticker('loan', 'icons/expense.png'),
};

const CATEGORY_CHART_COLORS = {
  餐飲: '#ff758c',
  交通: '#6c9bcf',
  住宿: '#9b7ede',
  購物: '#ffb347',
  景點: '#5ec98a',
  便利店: '#87ceeb',
  雜項: '#b8b8b8',
  [SUICA_ADJUST_CATEGORY]: '#8aa9c4',
  [SUICA_CATEGORY]: '#1f7a54',
  [WOWPASS_CATEGORY]: '#d97706',
};

const CHART_FALLBACK_COLORS = ['#e8a0bf', '#a0c4e8', '#c4e8a0', '#e8c4a0', '#a0e8d8', '#d8a0e8'];

const PREDEFINED_CATEGORIES = Object.keys(CATEGORY_EMOJI);
const CUSTOM_CATEGORY = '__custom__';

const CATEGORY_PICKER_GROUPS = [
  {
    label: '餐飲',
    items: [
      { value: '餐飲', label: '餐飲' },
      { value: '餐飲-早餐', label: '早餐' },
      { value: '餐飲-午餐', label: '午餐' },
      { value: '餐飲-晚餐', label: '晚餐' },
    ],
  },
  {
    items: [
      { value: '交通', label: '交通' },
      { value: '住宿', label: '住宿' },
      { value: '購物', label: '購物' },
      { value: '景點', label: '景點' },
      { value: '便利店', label: '便利店' },
      { value: '雜項', label: '雜項' },
      { value: SUICA_CATEGORY, label: 'Suica' },
      { value: WOWPASS_CATEGORY, label: 'WOWPASS' },
      { value: CUSTOM_CATEGORY, label: '自定', custom: true },
    ],
  },
];

const FILTER_CATEGORY_GROUPS = [
  {
    items: [
      { value: '', label: '全部', all: true },
      { value: '餐飲', label: '餐飲' },
      { value: '餐飲-早餐', label: '早餐' },
      { value: '餐飲-午餐', label: '午餐' },
      { value: '餐飲-晚餐', label: '晚餐' },
    ],
  },
  {
    items: [
      { value: '交通', label: '交通' },
      { value: '住宿', label: '住宿' },
      { value: '購物', label: '購物' },
      { value: '景點', label: '景點' },
      { value: '便利店', label: '便利店' },
      { value: '雜項', label: '雜項' },
      { value: SUICA_CATEGORY, label: 'Suica' },
      { value: WOWPASS_CATEGORY, label: 'WOWPASS' },
      { value: '還錢', label: '還錢' },
      { value: '借錢', label: '借錢' },
      { value: CUSTOM_CATEGORY, label: '自定', custom: true },
    ],
  },
];

const FILTER_SPLIT_ITEMS = [
  { value: '', label: '樣嘢點計', all: true },
  { value: 'FOR_A', label: '自己嘅', person: 'A' },
  { value: 'FOR_B', label: '自己嘅', person: 'B' },
  { value: 'SPLIT_5050', label: '一人一半', split: 'SPLIT_5050' },
];

const QUICK_SPLIT_CYCLE = ['', 'FOR_A', 'FOR_B', 'SPLIT_5050'];

const SPLIT_ICONS = {
  SPLIT_5050: 'icons/split-half.png?v=20260729cx',
};

const UI_ICON_CACHE = '20261211krw';

const UI_ICONS = {
  creditCard: 'icons/credit-card.png',
  savings: 'icons/savings.png',
  expense: embeddedSticker('loan', 'icons/expense.png'),
  budget: embeddedSticker('budget', 'icons/budget.png'),
  date: 'icons/date.png',
  tag: 'icons/tag.png',
  notes: 'icons/notes.png',
  exchange: 'icons/exchange.png',
  jpy: 'icons/jpy.png',
  hkd: 'icons/hkd.png',
  krw: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.krw) || 'icons/krw.png',
  suica: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.suica) || 'icons/suica.png',
  wowpass: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.wowpass) || 'icons/wowpass.png',
  tmoney: (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.tmoney) || 'icons/tmoney.png',
  edit: embeddedSticker('custom', 'icons/edit.png'),
  detail: 'icons/detail.png',
  delete: 'icons/delete.png',
  save: 'icons/save.png',
  confirm: 'icons/confirm.png',
  success: 'icons/success.png',
  theme: 'icons/theme.png',
  empty: 'icons/empty.png',
  sortTime: 'icons/sort-time.png',
  list: 'icons/list.png',
  helpPay: 'icons/help-pay.png',
  addRecord: embeddedSticker('addRecord', 'icons/add-record.png'),
  record: embeddedSticker('record', 'icons/add-record.png'),
  custom: embeddedSticker('custom', 'icons/edit.png'),
  repayment: embeddedSticker('repayment', 'icons/repayment.png'),
  loan: embeddedSticker('loan', 'icons/expense.png'),
};

const PERSON = {
  A: { src: 'boy.png', label: '男孩' },
  B: { src: 'girl.png', label: '女生' },
};

/** Extra sticker icons on disk that are not yet wired into CATEGORY/UI maps. */
const EXTRA_STICKER_ICONS = [
  'icons/coffee.png',
  'icons/entertainment.png',
  'icons/medical.png',
  'icons/nightlife.png',
  'icons/taxi.png',
  'icons/travel.png',
];

let isAssetPreloading = false;

function personName(person) {
  return (PERSON[person] || PERSON.A).label;
}

function personImg(person, size = 'inline') {
  const meta = PERSON[person] || PERSON.A;
  return `<img class="person-avatar person-avatar-${size}" src="${meta.src}" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
}

function personImgPair(from, to, size = 'inline') {
  return `${personImg(from, size)}<span class="person-pair-arrow" aria-hidden="true">→</span>${personImg(to, size)}`;
}

const SPLIT_LABELS = {
  SPLIT_5050: '一人一半',
  FOR_A: '自己嘅',
  FOR_B: '自己嘅',
  REPAY: '還錢',
  LOAN: '借錢',
};

const REPAY_CATEGORY = '還錢';
const LOAN_CATEGORY = '借錢';

const DEFAULT_BUDGETS = {
  A: { JPY: 150000, HKD: 5000, KRW: 1000000, Suica: 0, WOWPASS: 0 },
  B: { JPY: 150000, HKD: 5000, KRW: 1000000, Suica: 0, WOWPASS: 0 },
};

const API_TIMEOUT_MS = 55000;
const API_MAX_RETRIES = 1;

const CURRENCY_SYMBOL = {
  JPY: '¥',
  HKD: '$',
  KRW: '₩',
  Suica: '¥',
  WOWPASS: '₩',
};

function normalizeBudgetCurrency(currency) {
  const value = String(currency || '').trim();
  if (!value) return '';
  if (/^suica$/i.test(value) || value === SUICA_CATEGORY || value === '🐧') return 'Suica';
  if (/^wowpass$/i.test(value) || value === WOWPASS_CATEGORY || value === '💳') return 'WOWPASS';
  if (value === 'JPY' || value === 'HKD' || value === 'KRW') return value;
  return value;
}

let detailModalKey = null;
/** 詳情層級：由還錢「對應消費」再入另一筆時，關閉可返回上一層 */
let detailModalStack = [];

/* ===== State ===== */
let transactions = [];
let budgets = structuredClone(DEFAULT_BUDGETS);
let summary = null;
let toastTimer = null;
let isMutating = false;
let loadingCount = 0;
let loadingHideTimer = null;
let serverApplySeq = 0;
let lastAppliedServerSeq = 0;
let openModalCount = 0;
let lastSyncedAt = null;
let currencyView = (() => {
  try {
    const saved = localStorage.getItem(CURRENCY_VIEW_STORAGE_KEY);
    if (['jpy', 'hkd', 'krw', 'all', 'suica', 'wowpass'].includes(saved)) return saved;
  } catch (_) {}
  return 'jpy';
})();
let calculatorExpression = '';
let loadingProgressTimer = null;
let loadingProgressValue = 0;
let listViewExpanded = false;

/** JPY / HKD 是否顯示「剩餘」（預設關閉） */
let remainDisplayPrefs = {
  JPY: false,
  HKD: false,
  KRW: false,
};

/** JPY→HKD 匯率：輸入 0.4795 即 1000 日圓 = 47.95 港幣（同步至 Budgets!C2） */
let exchangeRateJpyHkd = '';
/** KRW→HKD 匯率：直接報價，輸入 0.0059 即 1 韓圜 = 0.0059 港幣 */
let exchangeRateKrwHkd = '';

const listFilters = {
  dayFrom: '',
  dayTo: '',
  currency: '',
  payer: '',
  sortAmount: '',
  sortDate: 'desc',
  category: '',
  splitMode: '',
  pageSize: 10,
  currentPage: 1,
};

/** 總覽「點計出嚟？」scroll 區最大高度（約 5–6 行） */
const EXPLAIN_SCROLL_MAX = 260;

/** 'delete-one' | 'clear-all' */
let deleteConfirmMode = 'delete-one';

/** 人頭格 → 個人啲錢用咗去邊 */
const personSpendView = {
  person: null,
  currency: null,
  category: '',
  sort: 'date-desc',
  /** When true: show cash + wallet top-ups; hide wallet payments. 預設：增值＝轉移（顯示真消費，增值另外標示） */
  showSuicaTopUp: false,
  /** day | category | calc | chart */
  view: 'day',
  /** 摘要卡（breakdown／計法說明）展開 */
  summaryExpanded: true,
};

/** 圖表分析 → 分類 drill-down */
const personSpendChartView = {
  categoryKey: null,
};

const calculatorState = {
  targetInputSelector: '#expense-amount',
  targetCurrencySelector: '#expense-currency',
  fixedCurrency: null,
};

/* ===== DOM References ===== */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const els = {
  toast: $('#toast'),
  syncBanner: $('#sync-banner'),
  syncRefreshBtn: $('#sync-refresh-btn'),
  preloadAssetsBtn: $('#btn-preload-assets'),
  assetPreloadOverlay: $('#asset-preload-overlay'),
  transactionList: $('#transaction-list'),
  expenseForm: $('#expense-form'),
  expenseDate: $('#expense-date'),
  budgetForm: $('#budget-form'),
  editForm: $('#edit-form'),
  budgetModal: $('#budget-modal'),
  editModal: $('#edit-modal'),
  detailModal: $('#detail-modal'),
  expensePreviewModal: $('#expense-preview-modal'),
  personSpendModal: $('#person-spend-modal'),
  personSpendChartModal: $('#person-spend-chart-modal'),
  personSpendChartDetailModal: $('#person-spend-chart-detail-modal'),
  repayModal: $('#repay-modal'),
  loanModal: $('#loan-modal'),
  suicaAdjustModal: $('#suica-adjust-modal'),
  wowpassAdjustModal: $('#wowpass-adjust-modal'),
  partialSplitModal: $('#partial-split-modal'),
  calculatorModal: $('#calculator-modal'),
  deleteConfirmModal: $('#delete-confirm-modal'),
  dayRangeModal: $('#day-range-modal'),
};

/* ===== Utilities ===== */
function showToast(message, type = 'info') {
  els.toast.className = `toast ${type}`;
  els.toast.classList.remove('hidden');
  if (/<\s*(img|span|svg)\b/i.test(String(message))) {
    els.toast.innerHTML = message;
  } else {
    els.toast.textContent = message;
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

function setLoadingProgress(percent) {
  loadingProgressValue = Math.max(0, Math.min(100, Math.round(percent)));
  const label = $('#loading-percent');
  if (label) label.textContent = `${loadingProgressValue}%`;
  const bar = $('#loading-progress-bar');
  if (bar) bar.style.width = `${loadingProgressValue}%`;
}

function stopLoadingProgress() {
  if (loadingProgressTimer) {
    clearInterval(loadingProgressTimer);
    loadingProgressTimer = null;
  }
}

function startLoadingProgress() {
  stopLoadingProgress();
  setLoadingProgress(0);
  loadingProgressTimer = setInterval(() => {
    if (loadingProgressValue >= 92) return;
    const step = loadingProgressValue < 40 ? 7 : loadingProgressValue < 70 ? 4 : 2;
    setLoadingProgress(loadingProgressValue + step);
  }, 180);
}

function syncIconHtml() {
  var uri = (window.MONEY_EMBEDDED_ICONS && window.MONEY_EMBEDDED_ICONS.sync) || 'icons/sync.png';
  return '<img class="ui-icon ui-icon-sync" src="' + uri + '" alt="" aria-hidden="true" decoding="async">';
}
function isSyncBusy() {
  return isMutating || loadingCount > 0 || (typeof SyncManager !== 'undefined' && SyncManager.isSyncing());
}

function isRefreshBlocked() {
  return isMutating;
}

function updateMutationControls() {
  const mutateBlocked = isMutating;
  const refreshBlocked = isRefreshBlocked();

  if (els.syncRefreshBtn) els.syncRefreshBtn.disabled = refreshBlocked;
  const listRefreshBtn = $('#btn-refresh');
  if (listRefreshBtn) listRefreshBtn.disabled = refreshBlocked;

  els.expenseForm?.querySelector('[type="submit"]')?.toggleAttribute('disabled', mutateBlocked);
  els.budgetForm?.querySelector('[type="submit"]')?.toggleAttribute('disabled', mutateBlocked);
  els.editForm?.querySelector('[type="submit"]')?.toggleAttribute('disabled', mutateBlocked);
  $('#repay-submit-btn')?.toggleAttribute('disabled', mutateBlocked);
  $('#loan-submit-btn')?.toggleAttribute('disabled', mutateBlocked);
  $('#delete-confirm-btn')?.toggleAttribute('disabled', mutateBlocked);
}

function beginMutation() {
  if (isMutating) return false;
  isMutating = true;
  updateMutationControls();
  return true;
}

function endMutation() {
  isMutating = false;
  updateMutationControls();
  updateSyncStatusFromQueue();
}

const SUBMIT_LOADING_MIN_MS = 3000;

const SUBMIT_LOADING_PRESETS = {
  expense: {
    text: '記錄俾錢中…',
    coreSrc: 'icons/exchange.png?v=20260730dc',
    ariaLabel: '記錄中',
  },
  repay: {
    text: '記錄還錢中…',
    coreSrc: 'icons/repayment.png',
    ariaLabel: '還錢記錄中',
  },
};

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function showSubmitLoading(mode = 'expense') {
  const preset = SUBMIT_LOADING_PRESETS[mode] || SUBMIT_LOADING_PRESETS.expense;
  const overlay = $('#submit-loading-overlay');
  const textEl = overlay?.querySelector('.submit-loading-text');
  const coreImg = overlay?.querySelector('.flying-money-core img');
  if (textEl) textEl.textContent = preset.text;
  if (coreImg) coreImg.src = preset.coreSrc;
  overlay?.setAttribute('aria-label', preset.ariaLabel);
  overlay?.classList.toggle('submit-loading-overlay-repay', mode === 'repay');
  overlay?.classList.remove('hidden');
  document.body.classList.add('submit-loading-open');
}

function hideSubmitLoading() {
  const overlay = $('#submit-loading-overlay');
  overlay?.classList.add('hidden');
  overlay?.classList.remove('submit-loading-overlay-repay');
  document.body.classList.remove('submit-loading-open');
}

async function withSubmitLoading(task, mode = 'expense') {
  const startedAt = Date.now();
  showSubmitLoading(mode);
  try {
    return await task();
  } finally {
    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(0, SUBMIT_LOADING_MIN_MS - elapsed);
    if (remaining > 0) await sleep(remaining);
    hideSubmitLoading();
  }
}

function hasAssetsPreloaded() {
  try {
    return ['20260802fullfont', ASSETS_PRELOAD_VERSION].includes(localStorage.getItem(ASSETS_PRELOADED_STORAGE_KEY));
  } catch (_) {
    return false;
  }
}

function markAssetsPreloaded() {
  try {
    localStorage.setItem(ASSETS_PRELOADED_STORAGE_KEY, ASSETS_PRELOAD_VERSION);
  } catch (_) {}
  document.documentElement.classList.remove('assets-booting');
  document.documentElement.classList.add('assets-ready');
}

function collectAssetUrls({ includeFont = false } = {}) {
  const urls = new Set();
  // Stickers / chrome only by default. The restored full handwriting font is
  // ~12MB WOFF2, so it must not share the first sync's mobile bandwidth.
  [
    'boy.png',
    'girl.png',
    'icons/jpy.png?v=20260730dc',
    'icons/hkd.png?v=20260730dc',
    'icons/exchange.png?v=20260730dc',
    'icons/theme.png?v=20260730df',
    'icons/add-record.png?v=20260730de',
    'icons/expense.png',
    'icons/savings.png',
  ].forEach((src) => urls.add(src));

  Object.values(CATEGORY_ICONS).forEach((src) => { if (!String(src).startsWith('data:')) urls.add(src); });
  Object.values(UI_ICONS).forEach((src) => {
    if (String(src).startsWith('data:')) return; // 內嵌圖唔使預載，更加唔可以加 ?v=
    urls.add(src);
    urls.add(`${src}?v=${UI_ICON_CACHE}`);
  });
  Object.values(SPLIT_ICONS).forEach((src) => {
    urls.add(String(src));
    urls.add(String(src).split('?')[0]);
  });
  EXTRA_STICKER_ICONS.forEach((src) => urls.add(src));
  Object.values(PERSON).forEach((meta) => urls.add(meta.src));
  urls.add('icon.png');
  if (includeFont) urls.add(APP_FONT_URL);
  return [...urls];
}

function setAssetPreloadProgress(done, total) {
  const percent = total <= 0 ? 100 : Math.round((done / total) * 100);
  const bar = $('#asset-preload-bar');
  const label = $('#asset-preload-percent');
  if (bar) bar.style.width = `${percent}%`;
  if (label) label.textContent = `${percent}%`;
}

function showAssetPreloadOverlay(message = '加載貼圖同字體中…') {
  const overlay = els.assetPreloadOverlay || $('#asset-preload-overlay');
  const textEl = $('#asset-preload-text');
  if (textEl) textEl.textContent = message;
  overlay?.setAttribute('aria-label', message);
  overlay?.classList.remove('hidden');
  document.documentElement.classList.add('assets-booting');
  document.body.classList.add('submit-loading-open');
  setAssetPreloadProgress(0, 1);
}

function hideAssetPreloadOverlay() {
  const overlay = els.assetPreloadOverlay || $('#asset-preload-overlay');
  overlay?.classList.add('hidden');
  document.documentElement.classList.remove('assets-booting');
  document.body.classList.remove('submit-loading-open');
}

function preloadImageAsset(url, force = false) {
  return new Promise((resolve) => {
    const img = new Image();
    const finish = () => resolve(url);
    img.onload = finish;
    img.onerror = finish;
    if (force) {
      const joiner = url.includes('?') ? '&' : '?';
      img.src = `${url}${joiner}preload=${Date.now()}`;
    } else {
      img.src = url;
    }
  });
}

function markAppFontReady() {
  document.documentElement.classList.add('font-ready');
}

async function preloadFontAsset(force = false, url = APP_FONT_URL) {
  try {
    await fetch(url, {
      cache: force ? 'reload' : 'force-cache',
      mode: 'same-origin',
      // Keep spreadsheet sync ahead of this large file when run in parallel.
      priority: 'low',
    });
  } catch (_) {}

  try {
    if (typeof FontFace !== 'undefined' && document.fonts?.add) {
      const face = new FontFace(APP_FONT_FAMILY, `url("${url}") format("woff2")`, {
        style: 'normal',
        weight: '100 900',
        display: 'swap',
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
    } else if (document.fonts?.load) {
      await document.fonts.load(`1em "${APP_FONT_FAMILY}"`);
    }
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    markAppFontReady();
  } catch (_) {
    // Fall back to CSS @font-face + system stack if FontFace fails.
    markAppFontReady();
  }
}

function ensureAppFontLoaded({ force = false } = {}) {
  if (!force && appFontLoadPromise) return appFontLoadPromise;
  appFontLoadPromise = preloadFontAsset(force, APP_FONT_URL).catch(() => {
    markAppFontReady();
  });
  return appFontLoadPromise;
}

async function preloadAssetUrl(url, force = false) {
  if (url === APP_FONT_URL || url === APP_FONT_FALLBACK_URL || /\.(ttf|otf|woff2?)$/i.test(url)) {
    await ensureAppFontLoaded({ force });
    return;
  }
  if (force) {
    try {
      await fetch(url, { cache: 'reload', mode: 'same-origin' });
    } catch (_) {}
  }
  await preloadImageAsset(url, false);
}

async function runAssetPreload({ force = false, silent = false, includeFont = force } = {}) {
  if (isAssetPreloading) return false;
  isAssetPreloading = true;
  if (els.preloadAssetsBtn) els.preloadAssetsBtn.disabled = true;

  if (!silent) {
    showAssetPreloadOverlay(includeFont ? '加載貼圖同字體中…' : '加載貼圖中…');
  }

  const urls = collectAssetUrls({ includeFont });
  let done = 0;
  const startedAt = Date.now();
  setAssetPreloadProgress(0, urls.length);

  try {
    // Stickers are small; keep concurrency high. Full font is opt-in via includeFont.
    const concurrency = 10;
    let index = 0;

    async function worker() {
      while (index < urls.length) {
        const current = urls[index];
        index += 1;
        await preloadAssetUrl(current, force);
        done += 1;
        setAssetPreloadProgress(done, urls.length);
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, () => worker()));
    markAssetsPreloaded();
    if (!silent) {
      const remaining = Math.max(0, 400 - (Date.now() - startedAt));
      if (remaining > 0) await sleep(remaining);
    }
    return true;
  } finally {
    isAssetPreloading = false;
    if (els.preloadAssetsBtn) els.preloadAssetsBtn.disabled = false;
    if (!silent) hideAssetPreloadOverlay();
  }
}

async function ensureAssetsPreloaded() {
  if (hasAssetsPreloaded()) {
    hideAssetPreloadOverlay();
    document.documentElement.classList.add('assets-ready');
    return false;
  }
  return runAssetPreload({ force: false });
}

function beginServerApply() {
  return ++serverApplySeq;
}

function setLoading(show) {
  if (show) {
    if (loadingHideTimer) {
      clearTimeout(loadingHideTimer);
      loadingHideTimer = null;
    }
    loadingCount += 1;
    if (loadingCount === 1) {
      startLoadingProgress();
      els.syncBanner?.classList.remove('hidden');
      updateSyncStatus('syncing');
    }
    updateMutationControls();
    return;
  }

  loadingCount = Math.max(0, loadingCount - 1);
  updateMutationControls();
  if (loadingCount > 0) return;

  stopLoadingProgress();
  setLoadingProgress(100);
  loadingHideTimer = window.setTimeout(() => {
    loadingHideTimer = null;
    if (loadingCount > 0) return;
    els.syncBanner?.classList.add('hidden');
    setLoadingProgress(0);
    const pending = typeof OfflineQueue !== 'undefined' ? OfflineQueue.size() : 0;
    if (pending > 0) {
      // Don't paint "✅ 已同步" over a queue that is still draining / retrying.
      updateSyncStatusFromQueue();
      return;
    }
    const statusEl = $('#sync-status');
    if (statusEl?.classList.contains('syncing')) {
      if (lastSyncedAt) {
        updateSyncStatus('success', lastSyncedAt);
      } else {
        updateSyncStatus('error');
      }
    }
  }, 180);
}

function roundMoney(amount, currency) {
  const num = Number(amount) || 0;
  if (currency === 'HKD') return Math.round(num * 100) / 100;
  return Math.round(num);
}

function formatNumber(n, currency = 'JPY') {
  const rounded = roundMoney(n, currency);
  if (currency === 'HKD') {
    return rounded.toLocaleString('zh-Hant', {
      minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }
  return rounded.toLocaleString('zh-Hant');
}

function parseMoneyValue(v) { return Number(String(v ?? '').replace(/,/g, '')); }
function chineseMoneyText(amount, currency) {
  const unit = currency === 'KRW' ? '韓圜' : currency === 'JPY' ? '日圓' : '港幣';
  const num = Math.abs(Number(amount) || 0);
  const digits = '零一二三四五六七八九';
  const small = ['', '十', '百', '千'];
  const big = ['', '萬', '億'];
  function section(n) {
    let out = '', zero = false;
    for (let i = 3; i >= 0; i--) {
      const d = Math.floor(n / 10 ** i) % 10;
      if (!d) { if (out) zero = true; continue; }
      if (zero) { out += '零'; zero = false; }
      out += digits[d] + small[i];
    }
    return out;
  }
  let int = Math.floor(num), text = '';
  if (!int) text = '零';
  else {
    let groups = [];
    while (int > 0) { groups.push(int % 10000); int = Math.floor(int / 10000); }
    for (let i = groups.length - 1; i >= 0; i--) {
      if (!groups[i]) continue;
      if (text && groups[i] < 1000) text += '零';
      text += section(groups[i]) + big[i];
    }
    text = text.replace(/^一十/, '十');
  }
  const frac = Math.round((num - Math.floor(num)) * 100);
  if (frac) text += '點' + String(frac).padStart(2, '0').replace(/0$/, '').split('').map((d) => digits[+d]).join('');
  return text + unit;
}
function formatMoney(amount, currency) {
  return `${getCurrencySymbol(currency)}${formatNumber(amount, currency)}`;
}

/** PDF 用精確金額：一人一半嘅 .5 唔四捨五入，明細加埋同合共對得返。 */
function formatMoneyExact(amount, currency) {
  const num = Number(amount) || 0;
  const maxFrac = currency === 'HKD' ? 3 : 2;
  const text = num.toLocaleString('zh-Hant', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFrac,
  });
  return `${getCurrencySymbol(currency)}${text}`;
}

/** JPY uses whole yen; HKD can be .5 from 一人一半. */
function moneyEpsilon(currency) {
  return currency === 'HKD' ? 0.005 : 0.5;
}

function isNegligibleMoney(amount, currency) {
  return Math.abs(Number(amount) || 0) < moneyEpsilon(currency);
}

function moneyFigHtml(amount, currency, extraClass = '') {
  const curClass = currency === 'JPY' ? 'money-jpy' : currency === 'HKD' ? 'money-hkd' : currency === 'KRW' ? 'money-krw' : '';
  const cls = ['money-fig', curClass, extraClass].filter(Boolean).join(' ');
  return `<span class="${cls}">${escapeHtml(formatMoney(amount, currency))}</span>`;
}

function summaryLedgerRow(descHtml, amountHtml, extraClass = '') {
  const totalSuffix = extraClass === 'summary-ledger-row-total' ? ' summary-ledger-cell-total' : '';
  return `<div class="summary-ledger-row${extraClass ? ` ${extraClass}` : ''}">
    <span class="summary-ledger-desc${totalSuffix}">${descHtml}</span>
    <span class="summary-ledger-sep${totalSuffix}" aria-hidden="true"></span>
    <span class="summary-ledger-amount${totalSuffix}">${amountHtml}</span>
  </div>`;
}

function summaryLedgerMessage(messageHtml) {
  return `<div class="summary-ledger-message">${messageHtml}</div>`;
}

function summarySectionHtml(badgeHtml, bodyHtml, ledgerClass = '') {
  const badge = badgeHtml ? `<div class="summary-currency-badge">${badgeHtml}</div>` : '';
  const ledgerCls = ['summary-ledger', ledgerClass].filter(Boolean).join(' ');
  return `<div class="summary-section-content">${badge}<div class="${ledgerCls}">${bodyHtml}</div></div>`;
}

function formatRecordTime(timeStr) {
  if (!timeStr) return '';
  const str = String(timeStr).trim();
  const hm = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hm) {
    return `${String(hm[1]).padStart(2, '0')}:${hm[2]}`;
  }
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    return d.toLocaleTimeString('zh-Hant', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }
  return str.slice(0, 5);
}

function normalizeTimeInput(value, fallback = '') {
  const normalized = formatRecordTime(value);
  if (normalized) return normalized;
  const fallbackNormalized = formatRecordTime(fallback);
  return fallbackNormalized || nowLocalTimeHM();
}

function formatTransactionMeta(tx) {
  const timePart = tx.time ? ` · ${formatRecordTime(tx.time)}` : '';
  return `${tx.date}${timePart} · ${escapeHtml(getCategoryLabel(tx.category))}`;
}

function formatTransactionLocationHtml(tx) {
  const location = getLocationText(tx);
  if (!location) return '';
  const mapsUrl = locationMapsUrl(location);
  return `<div class="tx-location"><a class="tx-location-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">📍 ${escapeHtml(location)}</a></div>`;
}

function getLocationText(tx) {
  return String(tx?.location || '').trim();
}

function locationMapsUrl(location) {
  const s = String(location || '').trim();
  if (!s) return '';
  const coords = s.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coords) {
    return `https://maps.apple.com/?ll=${coords[1]},${coords[2]}&q=${coords[1]},${coords[2]}`;
  }
  return `https://maps.apple.com/?q=${encodeURIComponent(s)}`;
}

function isNumbersOnlyLocation(text) {
  const s = String(text || '').trim();
  if (!s) return true;
  if (/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(s)) return true;
  return !/[\p{L}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(s);
}

function pickNamedLocationLabel(...candidates) {
  for (const candidate of candidates) {
    const s = String(candidate || '').trim();
    if (s && !isNumbersOnlyLocation(s)) return s;
  }
  return '';
}

async function fetchGeocodeJson(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function buildNominatimLabel(data) {
  if (!data) return '';
  const addr = data.address || {};
  const name = String(data.name || '').trim();
  if (name && !isNumbersOnlyLocation(name)) return name;

  const road = pickNamedLocationLabel(
    addr.road,
    addr.pedestrian,
    addr.footway,
    addr.residential,
    addr.neighbourhood,
  );
  const house = String(addr.house_number || '').trim();
  if (road) return house ? `${road} ${house}` : road;

  const area = pickNamedLocationLabel(
    addr.quarter,
    addr.suburb,
    addr.city_district,
    addr.borough,
    addr.city,
    addr.town,
    addr.village,
    addr.municipality,
    addr.county,
    addr.state,
  );
  if (area) return area;

  const parts = String(data.display_name || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  for (const part of parts) {
    if (!isNumbersOnlyLocation(part)) return part;
  }
  return '';
}

async function nominatimReverseLabel(lat, lng, zoom) {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('format', 'json');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('zoom', String(zoom));
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('namedetails', '1');
  url.searchParams.set('accept-language', 'zh-Hant,ja,en');
  const data = await fetchGeocodeJson(url.toString());
  return buildNominatimLabel(data);
}

function buildBigDataCloudLabel(data) {
  if (!data) return '';
  const info = data.localityInfo || {};
  for (const item of info.informative || []) {
    const label = pickNamedLocationLabel(item.name);
    if (label) return label;
  }
  for (const item of info.administrative || []) {
    const label = pickNamedLocationLabel(item.name);
    if (label) return label;
  }
  return pickNamedLocationLabel(data.locality, data.city, data.principalSubdivision);
}

async function bigDataCloudReverseLabel(lat, lng) {
  const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set('localityLanguage', 'zh');
  const data = await fetchGeocodeJson(url.toString());
  return buildBigDataCloudLabel(data);
}

async function findNearestNamedLocation(lat, lng) {
  for (const zoom of [18, 17, 16, 15]) {
    try {
      const label = await nominatimReverseLabel(lat, lng, zoom);
      if (label) return label;
    } catch (_) {}
  }

  const offsets = [
    [0.00025, 0],
    [-0.00025, 0],
    [0, 0.00025],
    [0, -0.00025],
    [0.00035, 0.00035],
    [-0.00035, 0.00035],
  ];
  for (const [dLat, dLng] of offsets) {
    try {
      const label = await nominatimReverseLabel(lat + dLat, lng + dLng, 18);
      if (label) return label;
    } catch (_) {}
  }

  try {
    const label = await bigDataCloudReverseLabel(lat, lng);
    if (label) return label;
  } catch (_) {}

  return '';
}

function getCurrentCoordinates() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 },
    );
  });
}

/** Auto-capture GPS for new records. Saves a named address when possible; never blocks save. */
async function captureCurrentLocation() {
  const coords = await getCurrentCoordinates();
  if (!coords) return '';
  try {
    return await findNearestNamedLocation(coords.lat, coords.lng);
  } catch (_) {
    return '';
  }
}

function isPredefinedCategory(category) {
  return PREDEFINED_CATEGORIES.includes(category);
}

function getCategoryEmoji(category) {
  if (CATEGORY_EMOJI[category]) return CATEGORY_EMOJI[category];
  if (String(category).startsWith('餐飲')) return '🍱';
  return '';
}

function getCategoryIconSrc(category) {
  if (CATEGORY_ICONS[category]) return CATEGORY_ICONS[category];
  if (String(category).startsWith('餐飲')) return CATEGORY_ICONS['餐飲'];
  return embeddedSticker('custom', 'icons/edit.png');
}

function categoryIconHtml(category, size = 'inline', alt) {
  const src = getCategoryIconSrc(category);
  if (!src) return null;
  const label = alt || getCategoryLabel(category);
  return `<img class="category-icon category-icon-${size}" src="${src}" alt="${escapeHtml(label)}" loading="lazy" decoding="async">`;
}

function splitIconHtml(splitMode, size = 'inline', alt = '一人一半') {
  const src = SPLIT_ICONS[splitMode];
  if (!src) return null;
  return `<img class="split-icon split-icon-${size}" src="${src}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`;
}

function uiIconHtml(key, size = 'label', alt = '') {
  const src = UI_ICONS[key];
  if (!src) return '';
  const altAttr = alt ? ` alt="${escapeHtml(alt)}"` : ' alt="" aria-hidden="true"';
  const finalSrc = String(src).startsWith('data:') ? src : `${src}?v=${UI_ICON_CACHE}`;
  return `<img class="ui-icon ui-icon-${size}" src="${finalSrc}"${altAttr} loading="lazy" decoding="async">`;
}

function currencyUiIconHtml(currency, size = 'sm') {
  if (currency === 'JPY') return uiIconHtml('jpy', size);
  if (currency === 'HKD') return uiIconHtml('hkd', size);
  if (currency === 'KRW') return uiIconHtml('krw', size);
  if (currency === 'WOWPASS') return uiIconHtml('wowpass', size);
  if (currency === 'SUICA') return uiIconHtml('suica', size);
  return uiIconHtml('exchange', size);
}

function walletIconHtml(wallet, size = 'sm') {
  return uiIconHtml(wallet && wallet.key === 'Suica' ? 'suica' : 'wowpass', size);
}

function transactionIconHtml(tx, size = 'list') {
  if (isRepayTransaction(tx)) return categoryIconHtml('還錢', size, '還錢');
  if (isLoanTransaction(tx)) return categoryIconHtml('借錢', size, '借錢');
  const icon = categoryIconHtml(tx.category, size);
  if (icon) return icon;
  return `<span class="category-emoji-fallback" aria-hidden="true">${getCategoryEmoji(tx.category)}</span>`;
}

function getSplitBeneficiary(tx) {
  if (tx.split_mode === 'FOR_A') return 'A';
  if (tx.split_mode === 'FOR_B') return 'B';
  return null;
}

function isSelfSplit(tx) {
  if (isCashTransferTransaction(tx)) return false;
  const beneficiary = getSplitBeneficiary(tx);
  return beneficiary && tx.payer === beneficiary;
}

function isHelpPaySplit(tx) {
  if (isCashTransferTransaction(tx)) return false;
  const beneficiary = getSplitBeneficiary(tx);
  return beneficiary && tx.payer !== beneficiary;
}

function usesCombinedSplitTag(tx) {
  if (isCashTransferTransaction(tx)) return false;
  return tx.split_mode === 'SPLIT_5050' || isSelfSplit(tx) || isHelpPaySplit(tx);
}

function splitFlowComboHtml(leftHtml, rightHtml, variant, ariaLabel) {
  return `<span class="split-flow-combo split-flow-combo-${variant}" aria-label="${escapeHtml(ariaLabel)}">
    ${leftHtml}
    <span class="split-flow-arrow" aria-hidden="true">→</span>
    ${rightHtml}
  </span>`;
}

function split5050PayerTagHtml(tx, variant = 'tag') {
  const payerName = tx.payer === 'A' ? '男孩' : '女生';
  const payerSize = variant === 'compact' ? 'xs' : 'inline';
  const splitSize = variant === 'compact' ? 'combo-sm' : 'combo';
  return splitFlowComboHtml(
    personImg(tx.payer, payerSize),
    splitIconHtml('SPLIT_5050', splitSize),
    variant,
    `一人一半 · ${payerName}俾`
  );
}

function selfSplitTagHtml(tx, variant = 'tag') {
  const person = tx.payer;
  const name = person === 'A' ? '男孩' : '女生';
  const size = variant === 'compact' ? 'xs' : 'inline';
  return `<span class="split-self-combo split-self-combo-${variant}" aria-label="${name}自己嘅">
    ${personImg(person, size)}<span class="split-self-label">自己嘅</span>
  </span>`;
}

function helpPaySplitTagHtml(tx, variant = 'tag') {
  const beneficiary = getSplitBeneficiary(tx);
  const payerName = tx.payer === 'A' ? '男孩' : '女生';
  const benName = beneficiary === 'A' ? '男孩' : '女生';
  const size = variant === 'compact' ? 'xs' : 'inline';
  return splitFlowComboHtml(
    personImg(tx.payer, size),
    personImg(beneficiary, size),
    variant,
    `${payerName}幫${benName}俾`
  );
}

function combinedSplitTagHtml(tx, variant = 'tag') {
  if (tx.split_mode === 'SPLIT_5050') return split5050PayerTagHtml(tx, variant);
  if (isSelfSplit(tx)) return selfSplitTagHtml(tx, variant);
  if (isHelpPaySplit(tx)) return helpPaySplitTagHtml(tx, variant);
  return '';
}

function combinedSplitTagClass(tx) {
  if (tx.split_mode === 'SPLIT_5050') return 'split-5050';
  if (isSelfSplit(tx)) return 'split-self';
  if (isHelpPaySplit(tx)) return 'split-help';
  return '';
}

function compactCreamChipHtml(innerHtml, ariaLabel = '') {
  const labelAttr = ariaLabel ? ` aria-label="${escapeHtml(ariaLabel)}"` : '';
  return `<span class="compact-cream-chip"${labelAttr}>${innerHtml}</span>`;
}

function repayFlowTagHtml(tx, variant = 'tag') {
  const payee = tx.payer === 'A' ? 'B' : 'A';
  const payerName = tx.payer === 'A' ? '男孩' : '女生';
  const payeeName = payee === 'A' ? '男孩' : '女生';
  const size = variant === 'compact' ? 'xs' : 'inline';
  return splitFlowComboHtml(
    personImg(tx.payer, size),
    personImg(payee, size),
    variant,
    `${payerName}還俾${payeeName}`
  );
}

function loanFlowTagHtml(tx, variant = 'tag') {
  const borrower = getLoanBorrower(tx);
  const payerName = tx.payer === 'A' ? '男孩' : '女生';
  const borrowerName = borrower === 'A' ? '男孩' : '女生';
  const size = variant === 'compact' ? 'xs' : 'inline';
  return splitFlowComboHtml(
    personImg(tx.payer, size),
    personImg(borrower, size),
    variant,
    `${payerName}借俾${borrowerName}`
  );
}

function compactTitleSuffixHtml(tx) {
  if (isLoanTransaction(tx)) {
    return `<span class="compact-inline-chip compact-loan-chip" aria-label="借錢">${loanFlowTagHtml(tx, 'compact')}</span>`;
  }
  if (isRepayTransaction(tx)) {
    return `<span class="compact-inline-chip compact-repay-chip" aria-label="還錢">${repayFlowTagHtml(tx, 'compact')}</span>`;
  }
  if (usesCombinedSplitTag(tx)) {
    return combinedSplitTagHtml(tx, 'compact');
  }
  const payerName = tx.payer === 'A' ? '男孩付款' : '女生付款';
  return compactCreamChipHtml(personImg(tx.payer, 'xs'), payerName);
}

function formatListRecordTime(tx) {
  return formatRecordTime(tx.time) || '--:--';
}

function formatDayHeader(dateStr) {
  if (!dateStr) return '未填日期';
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  return `${dateStr}（星期${weekdays[d.getDay()]}）`;
}

function groupTransactionsByDate(items) {
  const groups = [];
  const indexByDate = new Map();
  for (const tx of items) {
    const date = tx.date || '';
    if (!indexByDate.has(date)) {
      indexByDate.set(date, groups.length);
      groups.push({ date, items: [] });
    }
    groups[indexByDate.get(date)].items.push(tx);
  }
  for (const group of groups) {
    group.items.sort((a, b) => {
      const ta = formatRecordTime(a.time) || '00:00';
      const tb = formatRecordTime(b.time) || '00:00';
      return tb.localeCompare(ta);
    });
  }
  return groups;
}

function listRecordSplitIconHtml(tx) {
  if (isLoanTransaction(tx) || isRepayTransaction(tx) || usesCombinedSplitTag(tx)) {
    return compactTitleSuffixHtml(tx);
  }
  return `<span class="tx-list-split-badge">${splitTagHtml(tx)}</span>`;
}

function listRecordPayerHtml(tx) {
  const name = tx.payer === 'A' ? '男孩' : '女生';
  return `<span class="tx-list-payer" aria-label="${name}付款">${personImg(tx.payer, 'xs')}</span>`;
}

function buildTransactionLocationInlineHtml(tx) {
  const location = getLocationText(tx);
  if (!location) return '';
  const mapsUrl = locationMapsUrl(location);
  return `<span class="tx-record-location"><a class="tx-location-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">📍 ${escapeHtml(location)}</a></span>`;
}

function buildTransactionItemHtml(tx) {
  const curClass = tx.currency === 'JPY' ? 'jpy' : tx.currency === 'KRW' ? 'krw' : 'hkd';
  const txKey = getTxKey(tx);
  const isRepay = isRepayTransaction(tx);
  const isLoan = isLoanTransaction(tx);
  const specialClass = isRepay ? ' repay-item' : isLoan ? ' loan-item' : '';
  const title = getTransactionTitle(tx);
  const iconHtml = transactionIconHtml(tx, 'list');
  const splitBadgeHtml = listRecordSplitIconHtml(tx);
  const suicaBadge = walletBadgeHtml(tx);

  return `
    <li class="transaction-item${specialClass}" data-key="${escapeHtml(txKey)}" data-detail-key="${escapeHtml(txKey)}" tabindex="0" role="button" aria-label="查看 ${escapeHtml(title)} 詳情">
      <div class="tx-icon">${iconHtml}</div>
      <div class="tx-record-body">
      <div class="tx-record-primary">
        <span class="tx-record-time">${escapeHtml(formatListRecordTime(tx))}</span>
        <span class="tx-record-desc-group">
          <span class="tx-record-desc">${escapeHtml(title)}</span>
          <span class="tx-record-split">${splitBadgeHtml}${suicaBadge}</span>
          ${buildTransactionLocationInlineHtml(tx)}
        </span>
      </div>
      <div class="tx-record-secondary">
        <span class="tx-record-amount">
          <span class="tx-currency ${curClass}">${tx.currency}</span>
          <span class="tx-amount-wrap">
            <span class="tx-amount ${curClass}">${formatMoney(tx.amount, tx.currency)}</span>
            ${buildTransactionEquivHkdHtml(tx)}
          </span>
        </span>
        ${listRecordPayerHtml(tx)}
        <button type="button" class="btn-edit edit-btn" data-key="${escapeHtml(txKey)}" aria-label="編輯">
          ${uiIconHtml('edit', 'btn')}
          <span class="btn-edit-text">編輯</span>
        </button>
      </div>
      </div>
    </li>`;
}

function splitTagHtml(tx) {
  if (isRepayTransaction(tx)) {
    const payee = tx.payer === 'A' ? 'B' : 'A';
    const payerName = tx.payer === 'A' ? '男孩' : '女生';
    const payeeName = payee === 'A' ? '男孩' : '女生';
    return `<span class="detail-split-help" aria-label="${payerName}還俾${payeeName}">${personImg(tx.payer, 'inline')} 還俾 ${personImg(payee, 'inline')}</span>`;
  }
  if (isLoanTransaction(tx)) {
    const borrower = getLoanBorrower(tx);
    const payerName = tx.payer === 'A' ? '男孩' : '女生';
    const borrowerName = borrower === 'A' ? '男孩' : '女生';
    return `<span class="detail-split-help" aria-label="${payerName}借俾${borrowerName}">${personImg(tx.payer, 'inline')} 借俾 ${personImg(borrower, 'inline')}</span>`;
  }
  if (isHelpPaySplit(tx)) {
    const beneficiary = getSplitBeneficiary(tx);
    const payerName = tx.payer === 'A' ? '男孩' : '女生';
    const benName = beneficiary === 'A' ? '男孩' : '女生';
    return `<span class="detail-split-help" aria-label="${payerName}幫${benName}俾">${personImg(tx.payer, 'inline')} 幫 ${personImg(beneficiary, 'inline')} 俾</span>`;
  }
  if (tx.split_mode === 'FOR_A') {
    return `${personImg('A', 'inline')} 自己嘅`;
  }
  if (tx.split_mode === 'FOR_B') {
    return `${personImg('B', 'inline')} 自己嘅`;
  }
  if (tx.split_mode === 'SPLIT_5050') {
    return `${splitIconHtml('SPLIT_5050', 'inline')} 一人一半`;
  }
  return escapeHtml(SPLIT_LABELS[tx.split_mode] || tx.split_mode);
}

function getCategoryLabel(category) {
  if (category === SUICA_CATEGORY) return 'Suica';
  if (category === WOWPASS_CATEGORY) return '💳WOWPASS';
  if (String(category).startsWith('餐飲-')) return category.slice(3);
  return category;
}

function stripSuicaMarkers(description) {
  let text = String(description || '').trim();
  if (text.startsWith(SUICA_PAY_PREFIX)) {
    text = text.slice(SUICA_PAY_PREFIX.length).trim();
  }
  if (text.startsWith(SUICA_CREDIT_PREFIX)) {
    text = text.slice(SUICA_CREDIT_PREFIX.length).trim();
  }
  return text;
}

function stripSuicaPayPrefix(description) {
  return stripSuicaMarkers(description);
}

function encodeSuicaPayDescription(description) {
  const clean = stripSuicaMarkers(description);
  return clean ? `${SUICA_PAY_PREFIX}${clean}` : SUICA_PAY_PREFIX;
}

function encodeSuicaCreditDescription(description) {
  const clean = stripSuicaMarkers(description);
  return clean ? `${SUICA_CREDIT_PREFIX}${clean}` : SUICA_CREDIT_PREFIX;
}

function getDisplayDescription(txOrDescription) {
  if (txOrDescription && typeof txOrDescription === 'object') {
    return stripWalletMarkers(txOrDescription.description);
  }
  return stripWalletMarkers(txOrDescription);
}

function isSuicaTopUp(tx) {
  return tx?.category === SUICA_CATEGORY;
}

function isSuicaPayment(tx) {
  if (!tx) return false;
  if (tx.payment_method === PAYMENT_SUICA) return true;
  return String(tx.description || '').startsWith(SUICA_PAY_PREFIX);
}

function isSuicaCredit(tx) {
  return Boolean(tx) && String(tx.description || '').startsWith(SUICA_CREDIT_PREFIX);
}

/** 手動改 Suica 餘額（＋／−）——現金預算當已使用，避免同現實對唔齊 */
function isSuicaBalanceAdjust(tx) {
  if (!tx) return false;
  if (isSuicaCredit(tx)) return true;
  if (!isSuicaPayment(tx)) return false;
  return stripSuicaMarkers(tx.description) === SUICA_ADJUST_NOTE;
}

function isSuicaWalletTx(tx) {
  return isSuicaTopUp(tx) || isSuicaPayment(tx) || isSuicaCredit(tx);
}

/* ===== WOWPASS + 通用錢包（鏡像 Suica） ===== */
function stripWalletMarkers(description) {
  let text = String(description || '').trim();
  for (const w of WALLET_LIST) {
    if (text.startsWith(w.payPrefix)) text = text.slice(w.payPrefix.length).trim();
    if (text.startsWith(w.creditPrefix)) text = text.slice(w.creditPrefix.length).trim();
  }
  return text;
}
function encodeWalletPayDescription(wallet, description) {
  const clean = stripWalletMarkers(description);
  return clean ? `${wallet.payPrefix}${clean}` : wallet.payPrefix;
}
function encodeWalletCreditDescription(wallet, description) {
  const clean = stripWalletMarkers(description);
  return clean ? `${wallet.creditPrefix}${clean}` : wallet.creditPrefix;
}
function isWalletTopUp(tx, wallet) {
  if (!tx) return false;
  return wallet ? tx.category === wallet.category : Boolean(walletByCategory(tx.category));
}
function isWalletPayment(tx, wallet) {
  if (!tx) return false;
  const list = wallet ? [wallet] : WALLET_LIST;
  return list.some((w) => tx.payment_method === w.payment || String(tx.description || '').startsWith(w.payPrefix));
}
function isWalletCredit(tx, wallet) {
  if (!tx) return false;
  const list = wallet ? [wallet] : WALLET_LIST;
  return list.some((w) => String(tx.description || '').startsWith(w.creditPrefix));
}
function walletForTx(tx) {
  if (!tx) return null;
  return walletByCategory(tx.category)
    || WALLET_LIST.find((w) => tx.payment_method === w.payment
      || String(tx.description || '').startsWith(w.payPrefix)
      || String(tx.description || '').startsWith(w.creditPrefix))
    || null;
}
function isWalletBalanceAdjust(tx, wallet) {
  if (!tx) return false;
  const w = wallet || walletForTx(tx);
  if (!w) return false;
  if (isWalletCredit(tx, w)) return true;
  if (!isWalletPayment(tx, w)) return false;
  return stripWalletMarkers(tx.description) === w.adjustNote;
}
function isWowpassTopUp(tx) { return isWalletTopUp(tx, WALLETS.WOWPASS); }
function isWowpassPayment(tx) { return isWalletPayment(tx, WALLETS.WOWPASS); }
function isWowpassCredit(tx) { return isWalletCredit(tx, WALLETS.WOWPASS); }
function isWowpassBalanceAdjust(tx) { return isWalletBalanceAdjust(tx, WALLETS.WOWPASS); }
function walletBadgeHtml(tx) {
  const w = walletForTx(tx);
  if (!w) return '';
  const cls = w.key === 'WOWPASS' ? 'tx-wowpass-badge' : 'tx-suica-badge';
  if (isWalletPayment(tx, w) && !isWalletBalanceAdjust(tx, w)) return `<span class="${cls}" title="${w.label} 俾錢">${walletIconHtml(w)}</span>`;
  if (isWalletCredit(tx, w)) return `<span class="${cls}" title="${w.label} 餘額調整">${w.emoji}±</span>`;
  if (isWalletTopUp(tx, w)) return `<span class="${cls}" title="${w.label} 增值">${w.emoji}+</span>`;
  if (isWalletBalanceAdjust(tx, w)) return `<span class="${cls}" title="${w.label} 餘額調整">${w.emoji}±</span>`;
  return '';
}

function getPaymentMethod(tx) {
  const w = walletForTx(tx);
  return w && isWalletPayment(tx, w) ? w.payment : PAYMENT_CASH;
}

function selfSplitForPayer(payer) {
  return payer === 'B' ? 'FOR_B' : 'FOR_A';
}

function getTransactionTitle(tx) {
  if (isRepayTransaction(tx)) return '還錢';
  if (isLoanTransaction(tx)) return '借錢';
  const desc = getDisplayDescription(tx);
  if (desc) return desc;
  return getCategoryLabel(tx.category) || '（無描述）';
}

function isRepayTransaction(tx) {
  return tx.split_mode === 'REPAY' || tx.category === REPAY_CATEGORY;
}

function isLoanTransaction(tx) {
  return tx.split_mode === 'LOAN' || tx.category === LOAN_CATEGORY;
}

function isCashTransferTransaction(tx) {
  return isRepayTransaction(tx) || isLoanTransaction(tx);
}

function getLoanBorrower(tx) {
  return tx.payer === 'A' ? 'B' : 'A';
}

function matchesCategoryFilter(txOrCategory, filterValue) {
  if (!filterValue) return true;
  const tx = txOrCategory && typeof txOrCategory === 'object' ? txOrCategory : null;
  const txCategory = tx ? tx.category : txOrCategory;

  const filterWallet = walletByCategory(filterValue);
  if (filterWallet) {
    if (tx) {
      return isWalletTopUp(tx, filterWallet) || isWalletPayment(tx, filterWallet) || isWalletCredit(tx, filterWallet);
    }
    return txCategory === filterWallet.category;
  }
  if (filterValue === '餐飲') {
    return txCategory === '餐飲' || String(txCategory).startsWith('餐飲-');
  }
  if (
    (filterValue === '交通' || filterValue === '雜項') &&
    txCategory === SUICA_ADJUST_CATEGORY
  ) {
    return true;
  }
  return txCategory === filterValue;
}

function resolveCategory(categoryInputEl, customInputEl) {
  if (categoryInputEl.value === CUSTOM_CATEGORY) {
    return customInputEl.value.trim();
  }
  return categoryInputEl.value;
}

function getCategoryPickerItem(value) {
  for (const group of CATEGORY_PICKER_GROUPS) {
    const found = group.items.find((item) => item.value === value);
    if (found) return found;
  }
  return null;
}

function getCategoryPickerLabel(value) {
  const item = getCategoryPickerItem(value);
  if (item) return item.label;
  if (value === CUSTOM_CATEGORY) return '自定';
  return getCategoryLabel(value) || '選擇分類';
}

function buildCategoryPickerCard(item) {
  const iconHtml = item.custom
    ? uiIconHtml('custom', 'picker')
    : item.emoji
      ? `<span class="category-picker-emoji" aria-hidden="true">${item.emoji}</span>`
      : categoryIconHtml(item.value, 'picker') ||
        `<span class="category-picker-emoji" aria-hidden="true">${getCategoryEmoji(item.value)}</span>`;
  return `<button type="button" class="category-picker-card" data-value="${escapeHtml(item.value)}" role="radio" aria-checked="false" aria-label="${escapeHtml(item.label)}">
    <span class="category-picker-icon">${iconHtml}</span>
    <span class="category-picker-label">${escapeHtml(item.label)}</span>
  </button>`;
}

function buildCategoryPickerHtml() {
  return CATEGORY_PICKER_GROUPS.map((group) => {
    let html = '';
    if (group.label) {
      html += `<div class="category-picker-group-label">${escapeHtml(group.label)}</div>`;
    }
    html += group.items.map((item) => buildCategoryPickerCard(item)).join('');
    return html;
  }).join('');
}

function getCategoryPickerWrap(categoryInputId) {
  return document.querySelector(`.category-picker-wrap[data-category-input="${categoryInputId}"]`);
}

function syncCategoryPickerTrigger(wrapEl, value) {
  if (!wrapEl) return;
  const iconEl = wrapEl.querySelector('.category-picker-trigger-icon');
  const textEl = wrapEl.querySelector('.category-picker-trigger-text');
  if (!iconEl || !textEl) return;

  const item = getCategoryPickerItem(value);
  const label = getCategoryPickerLabel(value);
  textEl.textContent = label;

  if (item?.custom || value === CUSTOM_CATEGORY) {
    iconEl.innerHTML = uiIconHtml('custom', 'label');
  } else if (item?.emoji) {
    iconEl.innerHTML = `<span class="category-picker-emoji" aria-hidden="true">${item.emoji}</span>`;
  } else {
    iconEl.innerHTML =
      categoryIconHtml(value, 'inline') ||
      `<span class="category-picker-emoji" aria-hidden="true">${getCategoryEmoji(value)}</span>`;
  }
}

function setCategoryPickerOpen(wrapEl, open) {
  if (!wrapEl) return;
  const pickerEl = wrapEl.querySelector('.category-picker');
  const triggerEl = wrapEl.querySelector('.category-picker-trigger');
  if (!pickerEl || !triggerEl) return;
  pickerEl.classList.toggle('hidden', !open);
  wrapEl.classList.toggle('is-open', open);
  triggerEl.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function syncCategoryPicker(pickerEl, value) {
  if (!pickerEl) return;
  pickerEl.querySelectorAll('.category-picker-card').forEach((card) => {
    const selected = card.dataset.value === value;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-checked', selected ? 'true' : 'false');
  });
  const wrapEl = pickerEl.closest('.category-picker-wrap');
  syncCategoryPickerTrigger(wrapEl, value);
}

function setCategoryFields(categoryInputEl, customInputEl, customRowEl, category) {
  const wrapEl = getCategoryPickerWrap(categoryInputEl.id);
  const pickerEl = wrapEl?.querySelector('.category-picker');
  if (isPredefinedCategory(category)) {
    categoryInputEl.value = category;
    customInputEl.value = '';
    customRowEl.classList.add('hidden');
    syncCategoryPicker(pickerEl, category);
  } else {
    categoryInputEl.value = CUSTOM_CATEGORY;
    customInputEl.value = category;
    customRowEl.classList.remove('hidden');
    syncCategoryPicker(pickerEl, CUSTOM_CATEGORY);
  }
  setCategoryPickerOpen(wrapEl, false);
}

function setupCategoryPicker(categoryInputId, customRowId, customInputId, { onChange } = {}) {
  const categoryInput = $(categoryInputId);
  const wrapEl = getCategoryPickerWrap(categoryInputId.slice(1));
  const pickerEl = wrapEl?.querySelector('.category-picker');
  const triggerEl = wrapEl?.querySelector('.category-picker-trigger');
  const row = $(customRowId);
  const input = $(customInputId);
  if (!categoryInput || !wrapEl || !pickerEl || !triggerEl) return;

  pickerEl.innerHTML = buildCategoryPickerHtml();
  syncCategoryPicker(pickerEl, categoryInput.value);
  setCategoryPickerOpen(wrapEl, false);

  triggerEl.addEventListener('click', () => {
    // 一粒大掣開卡揀分類（同貨幣卡一樣），入面大貼圖圈圈
    const items = CATEGORY_PICKER_GROUPS.flatMap((g) => g.items);
    openBigSelector({
      title: '揀分類',
      current: categoryInput.value,
      options: items.map((item) => ({
        value: item.value,
        label: item.label,
        iconHtml: item.custom
          ? uiIconHtml('custom', 'picker')
          : categoryIconHtml(item.value, 'picker') ||
            `<span class="big-selector-emoji" aria-hidden="true">${getCategoryEmoji(item.value)}</span>`,
      })),
      onPick: (value) => {
        categoryInput.value = value;
        syncCategoryPicker(pickerEl, categoryInput.value);
        const isCustom = categoryInput.value === CUSTOM_CATEGORY;
        row.classList.toggle('hidden', !isCustom);
        setCategoryPickerOpen(wrapEl, false);
        if (isCustom) input.focus();
        if (onChange) onChange(categoryInput.value);
      },
    });
  });

  pickerEl.addEventListener('click', (e) => {
    const card = e.target.closest('.category-picker-card');
    if (!card) return;
    categoryInput.value = card.dataset.value;
    syncCategoryPicker(pickerEl, categoryInput.value);
    const isCustom = categoryInput.value === CUSTOM_CATEGORY;
    row.classList.toggle('hidden', !isCustom);
    setCategoryPickerOpen(wrapEl, false);
    if (isCustom) input.focus();
    if (onChange) onChange(categoryInput.value);
  });
}

function filterItemIconHtml(item, size = 'picker') {
  const uiSize = size === 'picker' ? 'picker' : size === 'inline' ? 'inline' : 'label';
  if (item.all) {
    return uiIconHtml('success', uiSize);
  }
  if (item.custom) {
    return uiIconHtml('custom', uiSize);
  }
  if (item.split) {
    return (
      splitIconHtml(item.split, size) ||
      `<span class="category-picker-emoji" aria-hidden="true">👥</span>`
    );
  }
  if (item.emoji) {
    return `<span class="category-picker-emoji" aria-hidden="true">${item.emoji}</span>`;
  }
  if (item.person) {
    return personImg(item.person, size === 'picker' ? 'picker' : 'inline');
  }
  const category = item.category || item.value;
  return (
    categoryIconHtml(category, size) ||
    `<span class="category-picker-emoji" aria-hidden="true">${getCategoryEmoji(category)}</span>`
  );
}

function buildFilterPickerCard(item) {
  return `<button type="button" class="category-picker-card" data-value="${escapeHtml(item.value)}" role="radio" aria-checked="false" aria-label="${escapeHtml(item.label)}">
    <span class="category-picker-icon">${filterItemIconHtml(item, 'picker')}</span>
    <span class="category-picker-label">${escapeHtml(item.label)}</span>
  </button>`;
}

function findFilterItem(itemsOrGroups, value) {
  if (Array.isArray(itemsOrGroups) && itemsOrGroups[0]?.items) {
    for (const group of itemsOrGroups) {
      const found = group.items.find((item) => item.value === value);
      if (found) return found;
    }
    return null;
  }
  return itemsOrGroups.find((item) => item.value === value) || null;
}

function buildFilterPickerHtml(itemsOrGroups) {
  if (Array.isArray(itemsOrGroups) && itemsOrGroups[0]?.items) {
    return itemsOrGroups
      .map((group) => {
        let html = '';
        if (group.label) {
          html += `<div class="category-picker-group-label">${escapeHtml(group.label)}</div>`;
        }
        html += group.items.map((item) => buildFilterPickerCard(item)).join('');
        return html;
      })
      .join('');
  }
  return itemsOrGroups.map((item) => buildFilterPickerCard(item)).join('');
}

function getFilterPickerWrap(inputId) {
  return document.querySelector(`.category-picker-wrap[data-filter-picker="${inputId}"]`);
}

function syncFilterPickerTrigger(wrapEl, item) {
  if (!wrapEl || !item) return;
  const iconEl = wrapEl.querySelector('.category-picker-trigger-icon');
  const textEl = wrapEl.querySelector('.category-picker-trigger-text');
  if (!iconEl || !textEl) return;
  textEl.textContent = item.label;
  iconEl.innerHTML = filterItemIconHtml(item, 'inline');
}

function syncFilterPicker(wrapEl, itemsOrGroups, value) {
  if (!wrapEl) return;
  const pickerEl = wrapEl.querySelector('.category-picker');
  if (!pickerEl) return;
  pickerEl.querySelectorAll('.category-picker-card').forEach((card) => {
    const selected = card.dataset.value === value;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-checked', selected ? 'true' : 'false');
  });
  const item = findFilterItem(itemsOrGroups, value) || findFilterItem(itemsOrGroups, '');
  syncFilterPickerTrigger(wrapEl, item);
}

function getFilterCategoryLabel(value) {
  return findFilterItem(FILTER_CATEGORY_GROUPS, value)?.label || '全部分類';
}

function getFilterSplitLabel(value) {
  if (value === 'FOR_A') return '男孩自己嘅';
  if (value === 'FOR_B') return '女生自己嘅';
  if (value === 'SPLIT_5050') return '一人一半';
  return findFilterItem(FILTER_SPLIT_ITEMS, value)?.label || '樣嘢點計';
}

function setupFilterIconPicker(inputId, itemsOrGroups, onChange) {
  const inputEl = $(`#${inputId}`);
  const wrapEl = getFilterPickerWrap(inputId);
  const pickerEl = wrapEl?.querySelector('.category-picker');
  const triggerEl = wrapEl?.querySelector('.category-picker-trigger');
  if (!inputEl || !wrapEl || !pickerEl || !triggerEl) return;

  pickerEl.innerHTML = buildFilterPickerHtml(itemsOrGroups);
  syncFilterPicker(wrapEl, itemsOrGroups, inputEl.value);
  setCategoryPickerOpen(wrapEl, false);

  triggerEl.addEventListener('click', () => {
    const items = Array.isArray(itemsOrGroups) && itemsOrGroups[0]?.items
      ? itemsOrGroups.flatMap((g) => g.items)
      : itemsOrGroups;
    openBigSelector({
      title: '揀分類',
      current: inputEl.value,
      options: items.map((item) => ({
        value: item.value,
        label: item.label,
        iconHtml: filterItemIconHtml(item, 'picker'),
      })),
      onPick: (value) => {
        inputEl.value = value;
        syncFilterPicker(wrapEl, itemsOrGroups, inputEl.value);
        setCategoryPickerOpen(wrapEl, false);
        onChange?.(inputEl.value);
      },
    });
  });

  pickerEl.addEventListener('click', (e) => {
    const card = e.target.closest('.category-picker-card');
    if (!card) return;
    inputEl.value = card.dataset.value;
    syncFilterPicker(wrapEl, itemsOrGroups, inputEl.value);
    setCategoryPickerOpen(wrapEl, false);
    onChange?.(inputEl.value);
  });
}

function setupListFilterPickers(onChange) {
  setupFilterIconPicker('filter-category', FILTER_CATEGORY_GROUPS, (value) => {
    listFilters.category = value;
    onChange?.();
  });
}

function parseDate(dateStr) {
  if (!dateStr) return '';
  const str = String(dateStr).trim();
  const isoDay = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDay) return `${isoDay[1]}-${isoDay[2]}-${isoDay[3]}`;

  const d = new Date(str);
  if (isNaN(d.getTime())) return str.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function nowLocalTimeHM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const EXPENSE_CURRENCY_CYCLE = ['JPY', 'HKD', 'KRW'];
const EXPENSE_PAYER_CYCLE = ['A', 'B'];
const EXPENSE_SPLIT_CYCLE = ['SPLIT_5050', 'FOR_A', 'FOR_B'];
const EXPENSE_PAYMENT_CYCLE = [PAYMENT_CASH, PAYMENT_SUICA, PAYMENT_WOWPASS];

const partialExtrasByPrefix = {
  expense: { half: 0, forOther: 0 },
  edit: { half: 0, forOther: 0 },
};
/** @type {'5050' | 'for_other'} */
let partialSplitModalKind = '5050';
/** @type {'expense' | 'edit'} */
let partialSplitModalPrefix = 'expense';

function getPartialExtras(prefix = 'expense') {
  return partialExtrasByPrefix[prefix] || partialExtrasByPrefix.expense;
}

function expenseOtherPerson(payer) {
  return payer === 'B' ? 'A' : 'B';
}

function formOtherPerson(prefix = 'expense') {
  const payer = $(`#${prefix}-payer`)?.value === 'B' ? 'B' : 'A';
  return expenseOtherPerson(payer);
}

function isExpenseSelfSplitMode(prefix = 'expense') {
  const payer = $(`#${prefix}-payer`)?.value === 'B' ? 'B' : 'A';
  const split = getExpenseSplitModeValue(prefix);
  // 邊個俾 + 樣嘢點計 都要係同一人自己
  return (payer === 'A' && split === 'FOR_A') || (payer === 'B' && split === 'FOR_B');
}

function canUseExpensePartialExtras(prefix = 'expense') {
  if (prefix !== 'expense' && prefix !== 'edit') return false;
  if (walletByCategory(getExpenseCategoryValue(prefix))) return false;
  if (prefix === 'edit') {
    const key = $('#edit-transaction-key')?.value;
    const tx = key ? findTransactionByKey(key) : null;
    if (tx && isCashTransferTransaction(tx)) return false;
  }
  return isExpenseSelfSplitMode(prefix);
}

function canUseExpensePartialSplit(prefix = 'expense') {
  const extras = getPartialExtras(prefix);
  return canUseExpensePartialExtras(prefix) && extras.forOther <= 0;
}

function canUseExpensePartialForOther(prefix = 'expense') {
  const extras = getPartialExtras(prefix);
  return canUseExpensePartialExtras(prefix) && extras.half <= 0;
}

function clearExpensePartialSplit(prefix = partialSplitModalPrefix) {
  getPartialExtras(prefix).half = 0;
  updateExpensePartialSplitUi(prefix);
  updateExpenseSplitHint(prefix);
}

function clearExpensePartialForOther(prefix = partialSplitModalPrefix) {
  getPartialExtras(prefix).forOther = 0;
  updateExpensePartialSplitUi(prefix);
  updateExpenseSplitHint(prefix);
}

function clearAllExpensePartialExtras(prefix = 'expense') {
  const extras = getPartialExtras(prefix);
  extras.half = 0;
  extras.forOther = 0;
  updateExpensePartialSplitUi(prefix);
  updateExpenseSplitHint(prefix);
}

function updateExpensePartialSplitUi(prefix = 'expense') {
  const wrap = $(`#${prefix}-partial-split-wrap`);
  const halfBtn = $(`#${prefix}-partial-split-btn`);
  const otherBtn = $(`#${prefix}-partial-for-other-btn`);
  if (!wrap || !halfBtn || !otherBtn) return;

  const extras = getPartialExtras(prefix);
  const showExtras = canUseExpensePartialExtras(prefix);
  wrap.classList.toggle('hidden', !showExtras);
  if (!showExtras) {
    extras.half = 0;
    extras.forOther = 0;
    halfBtn.classList.remove('hidden');
    otherBtn.classList.remove('hidden');
    halfBtn.removeAttribute('aria-pressed');
    otherBtn.removeAttribute('aria-pressed');
    halfBtn.textContent = '部分一人一半';
    otherBtn.innerHTML = '部分係';
    return;
  }

  const currency = $(`#${prefix}-currency`)?.value || 'JPY';
  const other = formOtherPerson(prefix);
  const showHalf = extras.forOther <= 0;
  const showOther = extras.half <= 0;

  halfBtn.classList.toggle('hidden', !showHalf);
  otherBtn.classList.toggle('hidden', !showOther);

  if (extras.half > 0) {
    // 顯示未除二前嘅一人一半總額
    halfBtn.textContent = `一人一半 ${formatMoney(extras.half, currency)}`;
    halfBtn.setAttribute('aria-pressed', 'true');
  } else {
    halfBtn.textContent = '部分一人一半';
    halfBtn.removeAttribute('aria-pressed');
  }

  if (extras.forOther > 0) {
    otherBtn.innerHTML = `部分係 <span class="split-flow-arrow" aria-hidden="true">→</span> ${personImg(other, 'xs')} ${escapeHtml(formatMoney(extras.forOther, currency))}`;
    otherBtn.setAttribute('aria-pressed', 'true');
    otherBtn.setAttribute('aria-label', `部分係${other === 'A' ? '男孩' : '女生'} ${formatMoney(extras.forOther, currency)}`);
  } else {
    otherBtn.innerHTML = `部分係 <span class="split-flow-arrow" aria-hidden="true">→</span> ${personImg(other, 'xs')}`;
    otherBtn.removeAttribute('aria-pressed');
    otherBtn.setAttribute('aria-label', `部分係${other === 'A' ? '男孩' : '女生'}`);
  }
}

function updatePartialSplitRemainHint() {
  const hint = $('#partial-split-remain-hint');
  const prefix = partialSplitModalPrefix;
  const total = parseMoneyValue($(`#${prefix}-amount`)?.value);
  const partial = parseMoneyValue($('#partial-split-amount')?.value);
  const currency = $(`#${prefix}-currency`)?.value || 'JPY';
  if (!hint) return;

  if (!Number.isFinite(total) || total <= 0) {
    hint.textContent = '請先填寫總金額';
    return;
  }
  if (!Number.isFinite(partial) || partial <= 0) {
    hint.textContent = '其餘會記做自己嘅';
    return;
  }
  if (partial >= total - moneyEpsilon(currency)) {
    hint.textContent =
      partialSplitModalKind === 'for_other'
        ? '部分金額要小過總金額'
        : '一人一半總額要小過總金額';
    return;
  }
  const remain = total - partial;
  if (partialSplitModalKind === 'for_other') {
    const other = formOtherPerson(prefix);
    hint.innerHTML = `會記做兩筆：自己嘅 ${escapeHtml(formatMoney(remain, currency))} + ${personImg(other, 'inline')} 嘅 ${escapeHtml(formatMoney(partial, currency))}`;
  } else {
    // partial = 未除二前嘅一人一半總額；紀錄會顯示呢個總額
    hint.textContent = `會記做兩筆：自己嘅 ${formatMoney(remain, currency)} + 一人一半 ${formatMoney(partial, currency)}（未除二；每人 ${formatMoney(partial / 2, currency)}）`;
  }
}

function openPartialSplitModal(kind = '5050', prefix = 'expense') {
  const extras = getPartialExtras(prefix);
  if (kind === 'for_other') {
    if (!canUseExpensePartialForOther(prefix) && extras.forOther <= 0) return;
  } else if (!canUseExpensePartialSplit(prefix) && extras.half <= 0) {
    return;
  }

  const total = parseMoneyValue($(`#${prefix}-amount`)?.value);
  const currency = $(`#${prefix}-currency`)?.value || 'JPY';
  if (!Number.isFinite(total) || total <= 0) {
    showToast('請先填寫金額', 'error');
    return;
  }

  partialSplitModalPrefix = prefix === 'edit' ? 'edit' : 'expense';
  partialSplitModalKind = kind === 'for_other' ? 'for_other' : '5050';
  const kindInput = $('#partial-split-kind');
  if (kindInput) kindInput.value = partialSplitModalKind;
  const prefixInput = $('#partial-split-prefix');
  if (prefixInput) prefixInput.value = partialSplitModalPrefix;

  const title = $('#partial-split-modal-title');
  const context = $('#partial-split-context');
  const amountInput = $('#partial-split-amount');
  const other = formOtherPerson(prefix);

  if (partialSplitModalKind === 'for_other') {
    if (title) {
      title.innerHTML = `${personImg(other, 'inline')} 部分係`;
    }
    if (context) {
      context.innerHTML = `總金額 ${escapeHtml(formatMoney(total, currency))}，入屬於 ${personImg(other, 'inline')} 嘅部分`;
    }
    if (amountInput) {
      amountInput.value = extras.forOther > 0 ? sanitizeMoneyInputValue(String(extras.forOther)) : '';
    }
  } else {
    if (title) {
      title.innerHTML = `<img class="ui-icon ui-icon-title" src="icons/split-half.png?v=20260729cx" alt="" aria-hidden="true" loading="lazy" decoding="async"> 部分一人一半`;
    }
    if (context) {
      context.textContent = `總金額 ${formatMoney(total, currency)}，入一人一半嗰部分嘅總額（未除二）`;
    }
    if (amountInput) {
      amountInput.value = extras.half > 0 ? sanitizeMoneyInputValue(String(extras.half)) : '';
    }
  }

  updateMoneyPrefix($('#partial-split-amount-prefix'), currency);
  updatePartialSplitRemainHint();
  openModal(els.partialSplitModal);
  amountInput?.focus();
}

function cycleExpenseValue(order, current) {
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

function getExpenseSplitModeValue(prefix = 'expense') {
  return $(`#${prefix}-split-mode`)?.value || 'SPLIT_5050';
}

function getExpensePaymentMethodValue(prefix = 'expense') {
  return $(`#${prefix}-payment-method`)?.value || PAYMENT_CASH;
}

function getExpenseCategoryValue(prefix = 'expense') {
  const categoryInput = $(`#${prefix}-category`);
  const customInput = $(`#${prefix}-custom-category`);
  if (!categoryInput) return '';
  return resolveCategory(categoryInput, customInput);
}

function applyExpenseCategoryConstraints(prefix = 'expense', { onCurrencyChange } = {}) {
  const category = getExpenseCategoryValue(prefix);
  const paymentInput = $(`#${prefix}-payment-method`);
  const currencyInput = $(`#${prefix}-currency`);
  const payerInput = $(`#${prefix}-payer`);
  const splitInput = $(`#${prefix}-split-mode`);
  if (!currencyInput) return;

  const topUpWallet = walletByCategory(category);
  const payWallet = walletByPayment(getExpensePaymentMethodValue(prefix));
  if (topUpWallet) {
    if (paymentInput) paymentInput.value = PAYMENT_CASH;
    if (currencyInput.value !== topUpWallet.currency) {
      currencyInput.value = topUpWallet.currency;
      if (onCurrencyChange) onCurrencyChange(topUpWallet.currency);
    }
    const payer = payerInput?.value === 'B' ? 'B' : 'A';
    if (splitInput && !['FOR_A', 'FOR_B'].includes(splitInput.value)) {
      splitInput.value = selfSplitForPayer(payer);
    }
  } else if (payWallet && currencyInput.value !== payWallet.currency) {
    currencyInput.value = payWallet.currency;
    if (onCurrencyChange) onCurrencyChange(payWallet.currency);
  }

  syncExpenseEssentialsUi(prefix);
}

function syncExpenseEssentialsUi(prefix = 'expense') {
  const currency = $(`#${prefix}-currency`)?.value || 'JPY';
  const payer = $(`#${prefix}-payer`)?.value || 'A';
  const split = getExpenseSplitModeValue(prefix);
  const payment = getExpensePaymentMethodValue(prefix);
  const category = getExpenseCategoryValue(prefix);
  const payerName = payer === 'A' ? '男孩' : '女生';
  const isTopUp = Boolean(walletByCategory(category));
  const isSuicaPay = payment === PAYMENT_SUICA;
  const isWowpassPay = payment === PAYMENT_WOWPASS;
  const isWalletPay = isSuicaPay || isWowpassPay;

  const currencyIconEl = $(`#${prefix}-currency-chip-icon`);
  const currencyChip = $(`#${prefix}-currency-chip`);
  if (currencyIconEl) currencyIconEl.innerHTML = currencyUiIconHtml(currency, 'currency');
  currencyChip?.setAttribute('aria-label', `幣別：${currency}`);
  currencyChip?.classList.toggle('is-locked', isTopUp || isWalletPay);
  currencyChip?.toggleAttribute('disabled', isTopUp || isWalletPay);

  const payerIconEl = $(`#${prefix}-payer-chip-icon`);
  const payerChip = $(`#${prefix}-payer-chip`);
  if (payerIconEl) payerIconEl.innerHTML = personImg(payer, 'lg');
  payerChip?.setAttribute('aria-label', `邊個俾錢：${payerName}`);
  payerChip?.setAttribute('data-payer-value', payer);

  const splitIconEl = $(`#${prefix}-split-chip-icon`);
  const splitChip = $(`#${prefix}-split-chip`);
  if (split === 'SPLIT_5050') {
    if (splitIconEl) splitIconEl.innerHTML = splitIconHtml('SPLIT_5050', 'cycle');
    splitChip?.setAttribute('aria-label', '樣嘢點計：一人一半');
  } else if (split === 'FOR_A') {
    if (splitIconEl) splitIconEl.innerHTML = personImg('A', 'lg');
    splitChip?.setAttribute('aria-label', '樣嘢點計：男孩自己嘅');
  } else {
    if (splitIconEl) splitIconEl.innerHTML = personImg('B', 'lg');
    splitChip?.setAttribute('aria-label', '樣嘢點計：女生自己嘅');
  }
  splitChip?.setAttribute('data-split-value', split);

  const paymentIconEl = $(`#${prefix}-payment-chip-icon`);
  const paymentChip = $(`#${prefix}-payment-chip`);
  if (paymentIconEl) {
    paymentIconEl.innerHTML = isSuicaPay
      ? uiIconHtml('suica', 'currency')
      : isWowpassPay
        ? uiIconHtml('wowpass', 'currency')
        : '<span class="payment-method-emoji" aria-hidden="true">💴</span>';
  }
  paymentChip?.setAttribute('aria-label', isSuicaPay ? '點樣俾：Suica' : isWowpassPay ? '點樣俾：WOWPASS' : '點樣俾：現金');
  paymentChip?.setAttribute('data-payment-value', payment || 'CASH');
  paymentChip?.classList.toggle('is-suica-pay', isSuicaPay);
  paymentChip?.classList.toggle('is-wowpass-pay', isWowpassPay);
  paymentChip?.classList.toggle('is-locked', isTopUp);
  paymentChip?.toggleAttribute('disabled', isTopUp);

  if (prefix === 'expense' || prefix === 'edit') {
    updateExpensePartialSplitUi(prefix);
    updateExpenseSplitHint(prefix);
  }
}

function setExpenseEssentials(prefix, { currency, payer, split, payment } = {}) {
  if (currency) $(`#${prefix}-currency`).value = currency;
  if (payer) $(`#${prefix}-payer`).value = payer;
  if (split) $(`#${prefix}-split-mode`).value = split;
  if (payment !== undefined) {
    const paymentInput = $(`#${prefix}-payment-method`);
    if (paymentInput) paymentInput.value = payment;
  }
  syncExpenseEssentialsUi(prefix);
}

/* 大圈圈選擇卡：細掣改一粒掣，撳入去用大圈圈揀（>=72px 好撳） */
let bigSelectorReturnFocus = null;
function openBigSelector({ title, options, current, onPick }) {
  const modal = $('#big-selector-modal');
  const titleEl = $('#big-selector-title');
  const wrap = $('#big-selector-options');
  if (!modal || !wrap) return;
  if (titleEl) titleEl.textContent = title;
  bigSelectorReturnFocus = document.activeElement;
  wrap.innerHTML = '';
  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'big-selector-option' + (opt.value === current ? ' active' : '');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', opt.value === current ? 'true' : 'false');
    btn.setAttribute('aria-label', opt.label);
    btn.innerHTML = `<span class="big-selector-circle">${opt.iconHtml || ''}</span><span class="big-selector-label">${escapeHtml(opt.label)}</span>`;
    btn.addEventListener('click', () => {
      closeModal(modal);
      onPick(opt.value);
      if (bigSelectorReturnFocus && bigSelectorReturnFocus.focus) bigSelectorReturnFocus.focus();
    });
    wrap.appendChild(btn);
  });
  openModal(modal);
  (wrap.querySelector('.big-selector-option.active') || wrap.querySelector('.big-selector-option'))?.focus();
}

function setupExpenseEssentials(prefix, { onCurrencyChange } = {}) {
  $(`#${prefix}-currency-chip`)?.addEventListener('click', () => {
    const chip = $(`#${prefix}-currency-chip`);
    const input = $(`#${prefix}-currency`);
    if (!input || chip?.disabled || chip?.classList.contains('is-locked')) return;
    openBigSelector({
      title: '揀貨幣',
      current: input.value,
      options: EXPENSE_CURRENCY_CYCLE.map((c) => ({
        value: c,
        label: c === 'JPY' ? 'JPY 日圓' : c === 'HKD' ? 'HKD 港幣' : 'KRW 韓圜',
        iconHtml: currencyUiIconHtml(c, 'currency'),
      })),
      onPick: (value) => {
        const paymentInput = $(`#${prefix}-payment-method`);
        if (walletByPayment(paymentInput?.value)) paymentInput.value = PAYMENT_CASH;
        input.value = value;
        if (onCurrencyChange) onCurrencyChange(input.value);
        syncExpenseEssentialsUi(prefix);
      },
    });
  });

  $(`#${prefix}-payer-chip`)?.addEventListener('click', () => {
    const input = $(`#${prefix}-payer`);
    if (!input) return;
    input.value = cycleExpenseValue(EXPENSE_PAYER_CYCLE, input.value);
    if (walletByCategory(getExpenseCategoryValue(prefix))) {
      const splitInput = $(`#${prefix}-split-mode`);
      if (splitInput && !['FOR_A', 'FOR_B'].includes(splitInput.value)) {
        splitInput.value = selfSplitForPayer(input.value);
      }
    }
    syncExpenseEssentialsUi(prefix);
  });

  $(`#${prefix}-split-chip`)?.addEventListener('click', () => {
    const input = $(`#${prefix}-split-mode`);
    if (!input) return;
    const cycle =
      walletByCategory(getExpenseCategoryValue(prefix)) ? WALLET_SPLIT_CYCLE : EXPENSE_SPLIT_CYCLE;
    input.value = cycleExpenseValue(cycle, input.value);
    syncExpenseEssentialsUi(prefix);
  });

  $(`#${prefix}-payment-chip`)?.addEventListener('click', () => {
    const chip = $(`#${prefix}-payment-chip`);
    const input = $(`#${prefix}-payment-method`);
    if (!input || chip?.disabled || chip?.classList.contains('is-locked')) return;
    if (walletByCategory(getExpenseCategoryValue(prefix))) return;
    openBigSelector({
      title: '點樣俾錢',
      current: input.value || PAYMENT_CASH,
      options: [
        { value: PAYMENT_CASH, label: '現金', iconHtml: '<span class="big-selector-emoji" aria-hidden="true">💴</span>' },
        { value: PAYMENT_SUICA, label: 'Suica', iconHtml: uiIconHtml('suica', 'currency') },
        { value: PAYMENT_WOWPASS, label: 'WOWPASS', iconHtml: uiIconHtml('wowpass', 'currency') },
      ],
      onPick: (value) => {
        input.value = value;
        const payWallet = walletByPayment(input.value);
        if (payWallet) {
          const currencyInput = $(`#${prefix}-currency`);
          if (currencyInput && currencyInput.value !== payWallet.currency) {
            currencyInput.value = payWallet.currency;
            if (onCurrencyChange) onCurrencyChange(payWallet.currency);
          }
        }
        syncExpenseEssentialsUi(prefix);
      },
    });
  });

  syncExpenseEssentialsUi(prefix);
}

function hasDayRangeFilter() {
  return Boolean(listFilters.dayFrom || listFilters.dayTo);
}

function formatDayRangeLabel() {
  const from = listFilters.dayFrom;
  const to = listFilters.dayTo;
  if (from && to) {
    return from === to ? from : `${from} ～ ${to}`;
  }
  if (from) return `${from} 起`;
  if (to) return `至 ${to}`;
  return '';
}

function formatDayRangeBarLabel(from, to) {
  if (!from && !to) return '';
  if (from && to && from === to) return `[${formatShortDayLabel(from)}]`;
  if (from && to) return `[${formatShortDayLabel(from)}～${formatShortDayLabel(to)}]`;
  if (from) return `[${formatShortDayLabel(from)}起]`;
  if (to) return `[至${formatShortDayLabel(to)}]`;
  return '';
}

function formatShortDayLabel(iso) {
  if (!iso || iso.length < 10) return iso || '';
  return `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
}

function parseISODateParts(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

function isoFromParts(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function daysInMonth(y, m) {
  return new Date(y, m, 0).getDate();
}

/**
 * 旅行日期持久化（browser 標籤／PWA 都要跟得返）：
 * - 本機三層備份：localStorage＋cookie（400 日）＋IndexedDB，任何一層被清走
 *   都可以由另一層還原；清除會寫 tombstone（updatedAt），舊備份唔會復活。
 * - 跨容器同步：iOS Safari 標籤同 PWA 嘅本機儲存係分開嘅，淨靠本機永遠
 *   互通唔到，所以同時經現有 updateBudget API 存入試算表 Budgets 分頁
 *   TRAVEL/FROM、TRAVEL/TO、TRAVEL/UPDATED 三行（同 RATE/KRW_HKD 匯率行
 *   同一做法，唔使重新部署 Apps Script）。邊個容器 set，另一個開／返前景
 *   fetch 就跟返；衝突以 updatedAt 較新者為準。
 * - 每個試算表來源（production／tester）分開存，唔會串。
 */
const TRAVEL_DATES_STORAGE_KEY = 'money-travel-dates';
let travelDates = { from: '', to: '' };
let travelDatesUpdatedAt = 0;

function travelDatesStorageKey() {
  return `${TRAVEL_DATES_STORAGE_KEY}:${apiEndpointKey}`;
}

function travelDatesCookieName() {
  return `money_travel_dates_${apiEndpointKey}`;
}

function normalizeTravelDatesRecord(saved) {
  if (!saved || typeof saved !== 'object') return null;
  const updatedAt = Number(saved.updatedAt) || 0;
  const from = parseISODateParts(saved.from) ? saved.from : '';
  const to = parseISODateParts(saved.to) ? saved.to : '';
  if (from && to) {
    return from <= to
      ? { from, to, updatedAt }
      : { from: to, to: from, updatedAt };
  }
  // 清除 tombstone：冇日期但有 updatedAt，先分得清「清除咗」同「未 set 過」
  if (updatedAt > 0) return { from: '', to: '', updatedAt };
  return null;
}

function readTravelDatesCookie() {
  try {
    const prefix = `${travelDatesCookieName()}=`;
    const part = document.cookie.split(';').map((s) => s.trim()).find((s) => s.startsWith(prefix));
    if (!part) return null;
    return normalizeTravelDatesRecord(JSON.parse(decodeURIComponent(part.slice(prefix.length))));
  } catch (_) {
    return null;
  }
}

function writeTravelDatesCookie(record) {
  try {
    const dir = window.location.pathname.replace(/[^/]*$/, '') || '/';
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${travelDatesCookieName()}=${encodeURIComponent(JSON.stringify(record))}` +
      `; Max-Age=${400 * 24 * 60 * 60}; Path=${dir}; SameSite=Lax${secure}`;
  } catch (_) {}
}

function travelDatesIdb() {
  return new Promise((resolve) => {
    try {
      if (!window.indexedDB) return resolve(null);
      const req = window.indexedDB.open('money-travel-dates-db', 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function writeTravelDatesIdb(record) {
  const db = await travelDatesIdb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(record, apiEndpointKey);
      tx.oncomplete = resolve;
      tx.onerror = resolve;
      tx.onabort = resolve;
    });
  } catch (_) {} finally {
    try { db.close(); } catch (_) {}
  }
}

async function readTravelDatesIdb() {
  const db = await travelDatesIdb();
  if (!db) return null;
  try {
    const value = await new Promise((resolve) => {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get(apiEndpointKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    return normalizeTravelDatesRecord(value);
  } catch (_) {
    return null;
  } finally {
    try { db.close(); } catch (_) {}
  }
}

/** 三層本機備份一齊寫；任何一層失敗唔影響其他層。 */
function persistTravelDatesLocal(record) {
  try {
    localStorage.setItem(travelDatesStorageKey(), JSON.stringify(record));
  } catch (_) {}
  writeTravelDatesCookie(record);
  writeTravelDatesIdb(record);
  try {
    // PWA／browser 盡量唔好俾系統清走儲存
    navigator.storage?.persist?.().catch(() => {});
  } catch (_) {}
}

function adoptTravelDatesRecord(record, { persist = true } = {}) {
  const normalized = normalizeTravelDatesRecord(record);
  if (!normalized) return false;
  travelDates = { from: normalized.from, to: normalized.to };
  travelDatesUpdatedAt = normalized.updatedAt;
  if (persist) persistTravelDatesLocal(normalized);
  return true;
}

function loadTravelDates() {
  const candidates = [];
  try {
    candidates.push(normalizeTravelDatesRecord(
      JSON.parse(localStorage.getItem(travelDatesStorageKey()) || 'null')
    ));
  } catch (_) {}
  candidates.push(readTravelDatesCookie());
  let legacy = null;
  try {
    legacy = normalizeTravelDatesRecord(
      JSON.parse(localStorage.getItem(TRAVEL_DATES_STORAGE_KEY) || 'null')
    );
  } catch (_) {}
  if (legacy) candidates.push(legacy);

  const best = candidates.filter(Boolean)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0] || null;
  if (best) {
    adoptTravelDatesRecord(best);
    if (legacy && best === legacy) {
      // 舊版全域 key 遷移到分來源 key 之後刪走，唔好串去另一個試算表
      try { localStorage.removeItem(TRAVEL_DATES_STORAGE_KEY); } catch (_) {}
    }
  } else if (travelDatesUpdatedAt > 0) {
    // 本機三層俾人清走但記憶仲有：補寫返，唔好無啦啦唔見
    persistTravelDatesLocal({ ...travelDates, updatedAt: travelDatesUpdatedAt });
  } else {
    travelDates = { from: '', to: '' };
    travelDatesUpdatedAt = 0;
  }

  // IndexedDB 係異步：如果佢嗰份較新（例如 localStorage＋cookie 俾人清走），還原返
  const endpointAtLoad = apiEndpointKey;
  readTravelDatesIdb().then((record) => {
    if (!record || apiEndpointKey !== endpointAtLoad) return;
    if (record.updatedAt > travelDatesUpdatedAt) {
      adoptTravelDatesRecord(record);
      syncTravelDateLine();
      try { renderSummary(); } catch (_) {}
    } else if (travelDatesUpdatedAt > 0) {
      // 本機嗰份較新：補寫返 IDB，令三層一致
      writeTravelDatesIdb({ ...travelDates, updatedAt: travelDatesUpdatedAt });
    }
  }).catch(() => {});

  return travelDates;
}

/**
 * 用戶 set／清除旅行日期：即刻寫三層本機備份，再入離線佇列同步去試算表，
 * 咁 browser 標籤 set 完，PWA 開／返前景就跟返（反之亦然）。離線都唔會唔見，
 * 有網自動補送。
 */
function saveTravelDates() {
  travelDatesUpdatedAt = Date.now();
  const record = { ...travelDates, updatedAt: travelDatesUpdatedAt };
  persistTravelDatesLocal(record);
  try {
    if (typeof OfflineQueue !== 'undefined') {
      OfflineQueue.enqueue({
        type: 'updateTravelDates',
        clientId: OfflineQueue.generateId(),
        payload: record,
      });
      if (typeof SyncManager !== 'undefined') SyncManager.scheduleSync();
    }
  } catch (_) {}
}

travelDates = loadTravelDates();

let travelDatesPersistenceSetup = false;
let lastTravelDatesForegroundFetchAt = 0;
function setupTravelDatesPersistence() {
  if (travelDatesPersistenceSetup) return;
  travelDatesPersistenceSetup = true;
  // init 本身會 fetch 一次，唔好 pageshow 又即刻 fetch 多次
  lastTravelDatesForegroundFetchAt = Date.now();

  // 同一 browser 多個標籤：一個標籤 set 完，其他標籤即刻跟
  window.addEventListener('storage', (e) => {
    if (e.key !== travelDatesStorageKey() || !e.newValue) return;
    try {
      const record = normalizeTravelDatesRecord(JSON.parse(e.newValue));
      if (record && record.updatedAt > travelDatesUpdatedAt) {
        adoptTravelDatesRecord(record);
        syncTravelDateLine();
        renderSummary();
      }
    } catch (_) {}
  });

  // 返前景／pageshow：重新讀本機（標籤之間）＋節流 fetch 試算表（標籤↔PWA 之間）
  const onForeground = () => {
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    const before = travelDatesUpdatedAt;
    loadTravelDates();
    if (travelDatesUpdatedAt !== before) {
      syncTravelDateLine();
      try { renderSummary(); } catch (_) {}
    }
    const now = Date.now();
    if (now - lastTravelDatesForegroundFetchAt < 60000) return;
    if (!navigator.onLine || isMutating) return;
    if (typeof isModalOpen === 'function' && isModalOpen()) return;
    lastTravelDatesForegroundFetchAt = now;
    fetchAllData({ silent: true }).catch(() => {});
  };
  document.addEventListener('visibilitychange', onForeground);
  window.addEventListener('pageshow', onForeground);
}

function formatTravelDayLabel(iso) {
  const parts = parseISODateParts(iso);
  if (!parts) return '';
  return `${String(parts.d).padStart(2, '0')}/${String(parts.m).padStart(2, '0')}`;
}

function syncTravelDateLine() {
  const value = $('#travel-date-value');
  if (!value) return;
  value.textContent = travelDates.from && travelDates.to
    ? `${formatTravelDayLabel(travelDates.from)} - ${formatTravelDayLabel(travelDates.to)}`
    : '揀日期';
  $('#travel-date-trigger')?.setAttribute(
    'aria-label',
    travelDates.from && travelDates.to
      ? `旅行日期 ${value.textContent}，撳嚟更改`
      : '揀旅行日期'
  );
}

/**
 * 「目前用咗」跟旅行日期計：有揀旅行日期就只計範圍內（包出發／回程日）嘅紀錄；
 * 未揀／已清除就計全部（舊行為）。冇日期嘅紀錄唔入範圍。
 */
function isTxWithinTravelDates(tx) {
  if (!travelDates.from || !travelDates.to) return true;
  const date = parseDate(tx?.date);
  if (!parseISODateParts(date)) return false;
  return date >= travelDates.from && date <= travelDates.to;
}

const dayRangePickerState = {
  mode: 'range', // 'range' (紀錄) | 'single' (記帳/編輯) | 'travel' (旅行日期)
  viewYear: 0,
  viewMonth: 0, // 1-12
  anchor: null,
  singleValue: '',
  singleTargetId: null,
  onChange: null,
};

function syncDatePickerDisplay(inputId) {
  const input = inputId ? $(`#${inputId}`) : null;
  const display = inputId ? $(`#${inputId}-display`) : null;
  if (!display) return;
  const value = input?.value || '';
  display.textContent = value || '揀日期';
}

function setFormDateValue(inputId, iso) {
  const input = $(`#${inputId}`);
  if (input) input.value = iso || '';
  syncDatePickerDisplay(inputId);
}

function initListDayFilter() {
  listFilters.dayFrom = '';
  listFilters.dayTo = '';
  const today = parseISODateParts(todayISO());
  dayRangePickerState.viewYear = today?.y || new Date().getFullYear();
  dayRangePickerState.viewMonth = today?.m || new Date().getMonth() + 1;
  dayRangePickerState.anchor = null;
  updateDayScopeToggle();
}

function getQuickDayScope() {
  const today = todayISO();
  const { dayFrom, dayTo } = listFilters;
  if (!dayFrom && !dayTo) return 'all';
  if (dayFrom === today && dayTo === today) return 'today';
  return 'custom';
}

function getQuickDayValueLabel() {
  const scope = getQuickDayScope();
  if (scope === 'all') return '全部';
  if (scope === 'today') return '今日';
  return '自定範圍';
}

function updateDayPickerChrome() {
  const isSingle = dayRangePickerState.mode === 'single';
  const isTravel = dayRangePickerState.mode === 'travel';
  const title = $('#day-range-modal-title');
  if (title) {
    title.innerHTML = isTravel
      ? `${uiIconHtml('date', 'title')} 揀旅行日期`
      : isSingle
        ? `${uiIconHtml('date', 'title')} 揀日期`
        : `${uiIconHtml('date', 'title')} 揀日期範圍`;
  }
  const allBtn = document.querySelector('.day-range-quick-btn[data-day-quick="all"]');
  if (allBtn) {
    allBtn.textContent = isTravel ? '清除' : '全部';
    allBtn.classList.toggle('hidden', isSingle || (isTravel && !travelDates.from));
  }
  const todayBtn = document.querySelector('.day-range-quick-btn[data-day-quick="today"]');
  todayBtn?.classList.toggle('hidden', isTravel);
  const quick = $('.day-range-quick');
  quick?.classList.toggle('day-range-quick-single', isSingle || isTravel);
}

function openDayRangePicker() {
  dayRangePickerState.mode = 'range';
  dayRangePickerState.singleTargetId = null;
  dayRangePickerState.singleValue = '';
  const seed = listFilters.dayFrom || listFilters.dayTo || todayISO();
  const parts = parseISODateParts(seed) || parseISODateParts(todayISO());
  dayRangePickerState.viewYear = parts.y;
  dayRangePickerState.viewMonth = parts.m;
  dayRangePickerState.anchor = null;
  updateDayPickerChrome();
  renderDayRangePicker();
  openModal(els.dayRangeModal);
}

function openSingleDayPicker(inputId) {
  const input = $(`#${inputId}`);
  const seed = input?.value || todayISO();
  const parts = parseISODateParts(seed) || parseISODateParts(todayISO());
  dayRangePickerState.mode = 'single';
  dayRangePickerState.singleTargetId = inputId;
  dayRangePickerState.singleValue = input?.value || '';
  dayRangePickerState.viewYear = parts.y;
  dayRangePickerState.viewMonth = parts.m;
  dayRangePickerState.anchor = null;
  updateDayPickerChrome();
  renderDayRangePicker();
  openModal(els.dayRangeModal);
}

function openTravelDatePicker() {
  const seed = travelDates.from || todayISO();
  const parts = parseISODateParts(seed) || parseISODateParts(todayISO());
  dayRangePickerState.mode = 'travel';
  dayRangePickerState.singleTargetId = null;
  dayRangePickerState.singleValue = '';
  dayRangePickerState.viewYear = parts.y;
  dayRangePickerState.viewMonth = parts.m;
  dayRangePickerState.anchor = null;
  updateDayPickerChrome();
  renderDayRangePicker();
  openModal(els.dayRangeModal);
}

function closeDayRangePicker() {
  dayRangePickerState.anchor = null;
  dayRangePickerState.mode = 'range';
  dayRangePickerState.singleTargetId = null;
  dayRangePickerState.singleValue = '';
  closeModal(els.dayRangeModal);
}

function applyDayRangeSelection(from, to, { close = true } = {}) {
  setDayRange(from, to);
  syncQuickFilterChips();
  dayRangePickerState.onChange?.();
  if (close) closeDayRangePicker();
  else renderDayRangePicker();
}

function applyTravelDateSelection(from, to) {
  travelDates = from <= to ? { from, to } : { from: to, to: from };
  saveTravelDates();
  syncTravelDateLine();
  renderSummary();
  closeDayRangePicker();
  showToast(`旅行日期 ${formatTravelDayLabel(travelDates.from)} - ${formatTravelDayLabel(travelDates.to)}`, 'success');
}

function applySingleDaySelection(iso, { close = true } = {}) {
  const targetId = dayRangePickerState.singleTargetId;
  dayRangePickerState.singleValue = iso || '';
  if (targetId) setFormDateValue(targetId, iso);
  if (close) closeDayRangePicker();
  else renderDayRangePicker();
}

function updateDayRangeStatus() {
  const status = $('#day-range-status');
  if (!status) return;

  if (dayRangePickerState.mode === 'single') {
    const selected = dayRangePickerState.singleValue;
    status.textContent = selected ? `目前：${selected}｜撳一日確認` : '撳一日嚟揀日期';
    return;
  }

  const anchor = dayRangePickerState.anchor;
  if (dayRangePickerState.mode === 'travel') {
    if (anchor) {
      status.textContent = `出發：${formatTravelDayLabel(anchor)}｜再撳回程日`;
    } else if (travelDates.from && travelDates.to) {
      status.textContent = `目前：${formatTravelDayLabel(travelDates.from)} - ${formatTravelDayLabel(travelDates.to)}｜先撳出發日，再撳回程日`;
    } else {
      status.textContent = '先撳出發日，再撳回程日';
    }
    return;
  }
  if (anchor) {
    status.textContent = `開始：${anchor}｜再撳結束日`;
    return;
  }
  const label = formatDayRangeLabel();
  status.textContent = label
    ? `目前：${label}｜撳兩下揀新範圍`
    : '先撳開始日，再撳結束日';
}

function renderDayRangePicker() {
  const { viewYear: y, viewMonth: m, anchor, mode } = dayRangePickerState;
  const monthLabel = $('#day-range-month-label');
  if (monthLabel) monthLabel.textContent = `${y}年${m}月`;

  const isSingle = mode === 'single';
  const selectedSingle = isSingle ? dayRangePickerState.singleValue || '' : '';
  const savedRange = mode === 'travel' ? travelDates : listFilters;
  const from = isSingle ? '' : anchor || savedRange.dayFrom || savedRange.from || '';
  const to = isSingle ? '' : anchor ? '' : savedRange.dayTo || savedRange.to || '';
  const draftFrom = from && to ? (from <= to ? from : to) : from;
  const draftTo = from && to ? (from <= to ? to : from) : '';

  $$('.day-range-quick-btn').forEach((btn) => {
    const quick = btn.dataset.dayQuick;
    if (mode === 'travel') {
      btn.classList.remove('is-active');
      return;
    }
    if (isSingle) {
      btn.classList.toggle('is-active', quick === 'today' && selectedSingle === todayISO());
      return;
    }
    const scope = getQuickDayScope();
    const active =
      !anchor &&
      ((quick === 'all' && scope === 'all') || (quick === 'today' && scope === 'today'));
    btn.classList.toggle('is-active', active);
  });

  const cal = $('#day-range-calendar');
  if (!cal) return;
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const totalDays = daysInMonth(y, m);
  const today = todayISO();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push('<span class="day-range-day is-empty" aria-hidden="true"></span>');
  }

  for (let d = 1; d <= totalDays; d += 1) {
    const iso = isoFromParts(y, m, d);
    const classes = ['day-range-day'];
    if (iso === today) classes.push('is-today');
    if (isSingle) {
      if (selectedSingle && iso === selectedSingle) classes.push('is-selected');
    } else {
      if (anchor === iso) classes.push('is-anchor', 'is-selected');
      if (draftFrom && draftTo && iso >= draftFrom && iso <= draftTo) classes.push('is-in-range');
      if (draftFrom && iso === draftFrom) classes.push('is-selected', 'is-range-start');
      if (draftTo && iso === draftTo) classes.push('is-selected', 'is-range-end');
      if (draftFrom && !draftTo && iso === draftFrom) classes.push('is-selected');
    }
    cells.push(
      `<button type="button" class="${classes.join(' ')}" data-day="${iso}" aria-label="${iso}">${d}</button>`
    );
  }

  cal.innerHTML = cells.join('');
  updateDayRangeStatus();
}

function handleDayRangeDayClick(iso) {
  if (!iso) return;
  if (dayRangePickerState.mode === 'single') {
    applySingleDaySelection(iso, { close: true });
    return;
  }
  if (!dayRangePickerState.anchor) {
    dayRangePickerState.anchor = iso;
    renderDayRangePicker();
    return;
  }
  const start = dayRangePickerState.anchor;
  dayRangePickerState.anchor = null;
  if (dayRangePickerState.mode === 'travel') {
    applyTravelDateSelection(start, iso);
    return;
  }
  applyDayRangeSelection(start, iso, { close: true });
}

function setupDayRangePicker(onChange) {
  dayRangePickerState.onChange = onChange;
  $$('[data-close-day-range]').forEach((el) => {
    el.addEventListener('click', closeDayRangePicker);
  });
  $('#day-range-prev-month')?.addEventListener('click', () => {
    let { viewYear: y, viewMonth: m } = dayRangePickerState;
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    dayRangePickerState.viewYear = y;
    dayRangePickerState.viewMonth = m;
    renderDayRangePicker();
  });
  $('#day-range-next-month')?.addEventListener('click', () => {
    let { viewYear: y, viewMonth: m } = dayRangePickerState;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    dayRangePickerState.viewYear = y;
    dayRangePickerState.viewMonth = m;
    renderDayRangePicker();
  });
  $$('.day-range-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const quick = btn.dataset.dayQuick;
      if (dayRangePickerState.mode === 'travel') {
        if (quick === 'all') {
          travelDates = { from: '', to: '' };
          saveTravelDates();
          syncTravelDateLine();
          renderSummary();
          closeDayRangePicker();
          showToast('旅行日期已清除', 'success');
        }
        return;
      }
      if (dayRangePickerState.mode === 'single') {
        if (quick === 'today') applySingleDaySelection(todayISO(), { close: true });
        return;
      }
      if (quick === 'today') applyDayRangeSelection(todayISO(), todayISO(), { close: true });
      else applyDayRangeSelection('', '', { close: true });
    });
  });
  $('#day-range-calendar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day]');
    if (!btn || !els.dayRangeModal?.contains(btn)) return;
    handleDayRangeDayClick(btn.dataset.day);
  });

  $('#travel-date-trigger')?.addEventListener('click', openTravelDatePicker);
  syncTravelDateLine();
  $('#expense-date-trigger')?.addEventListener('click', () => openSingleDayPicker('expense-date'));
  $('#edit-date-trigger')?.addEventListener('click', () => openSingleDayPicker('edit-date'));
  syncDatePickerDisplay('expense-date');
  syncDatePickerDisplay('edit-date');
}

function cycleQuickCurrencyFilter(onChange) {
  const order = ['', 'JPY', 'HKD', 'KRW'];
  const cur = listFilters.currency || '';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  listFilters.currency = next;
  syncQuickFilterChips();
  onChange();
}

function cycleQuickPayerFilter(onChange) {
  const order = ['', 'A', 'B'];
  const cur = listFilters.payer || '';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  listFilters.payer = next;
  syncQuickFilterChips();
  onChange();
}

function cycleQuickSplitFilter(onChange) {
  const cur = QUICK_SPLIT_CYCLE.includes(listFilters.splitMode)
    ? listFilters.splitMode
    : '';
  const next = QUICK_SPLIT_CYCLE[(QUICK_SPLIT_CYCLE.indexOf(cur) + 1) % QUICK_SPLIT_CYCLE.length];
  listFilters.splitMode = next;
  syncQuickFilterChips();
  updateFilterActiveSummary();
  onChange();
}

function syncQuickFilterChips() {
  const dayLabelEl = $('#filter-day-chip-label');
  const dayIconEl = $('#filter-day-chip-icon');
  const dayChip = $('#filter-day-chip');
  if (dayIconEl) dayIconEl.innerHTML = uiIconHtml('date', 'md');
  if (dayLabelEl) dayLabelEl.textContent = getQuickDayValueLabel();
  const dayActive = hasDayRangeFilter();
  const dayScope = getQuickDayScope();
  dayChip?.classList.toggle('is-active', dayActive);
  dayChip?.setAttribute('aria-pressed', dayActive ? 'true' : 'false');
  const rangeBarLabel = dayScope === 'custom'
    ? formatDayRangeBarLabel(listFilters.dayFrom, listFilters.dayTo)
    : '';
  dayChip?.setAttribute(
    'aria-label',
    dayScope === 'custom' && rangeBarLabel
      ? `日子：自定範圍 ${rangeBarLabel}`
      : `日子：${getQuickDayValueLabel()}`
  );

  const rangeBar = $('#filter-day-range-bar');
  const rangeBarText = $('#filter-day-range-bar-text');
  if (rangeBar && rangeBarText) {
    if (dayScope === 'custom' && rangeBarLabel) {
      rangeBarText.textContent = rangeBarLabel;
      rangeBar.classList.remove('hidden');
      rangeBar.setAttribute('aria-label', `自定日期範圍 ${rangeBarLabel}`);
    } else {
      rangeBarText.textContent = '';
      rangeBar.classList.add('hidden');
      rangeBar.setAttribute('aria-label', '自定日期範圍');
    }
  }

  const currency = listFilters.currency || '';
  const currencyIconEl = $('#filter-currency-chip-icon');
  const currencyChip = $('#filter-currency-chip');
  if (currencyIconEl) {
    if (currency === 'JPY') currencyIconEl.innerHTML = currencyUiIconHtml('JPY', 'md');
    else if (currency === 'HKD') currencyIconEl.innerHTML = currencyUiIconHtml('HKD', 'md');
    else if (currency === 'KRW') currencyIconEl.innerHTML = currencyUiIconHtml('KRW', 'md');
    else currencyIconEl.innerHTML = uiIconHtml('exchange', 'md');
  }
  currencyChip?.classList.toggle('is-active', Boolean(currency));
  currencyChip?.setAttribute('aria-pressed', currency ? 'true' : 'false');
  currencyChip?.setAttribute('aria-label', currency ? `幣別：${currency}` : '幣別：全部');

  const payer = listFilters.payer || '';
  const payerIconEl = $('#filter-payer-chip-icon');
  const payerLabelEl = $('#filter-payer-chip-label');
  const payerChip = $('#filter-payer-chip');
  if (payerIconEl) {
    if (payer === 'A') payerIconEl.innerHTML = personImg('A', 'md');
    else if (payer === 'B') payerIconEl.innerHTML = personImg('B', 'md');
    else payerIconEl.innerHTML = uiIconHtml('creditCard', 'md');
  }
  if (payerLabelEl) payerLabelEl.textContent = '邊個俾';
  payerChip?.classList.toggle('is-active', Boolean(payer));
  payerChip?.setAttribute('aria-pressed', payer ? 'true' : 'false');
  payerChip?.setAttribute(
    'aria-label',
    payer === 'A' ? '邊個俾：男孩' : payer === 'B' ? '邊個俾：女生' : '邊個俾：全部'
  );

  const splitMode = QUICK_SPLIT_CYCLE.includes(listFilters.splitMode)
    ? listFilters.splitMode
    : '';
  const splitIconEl = $('#filter-split-chip-icon');
  const splitLabelEl = $('#filter-split-chip-label');
  const splitChip = $('#filter-split-chip');
  if (splitMode === 'FOR_A') {
    if (splitIconEl) splitIconEl.innerHTML = personImg('A', 'md');
    if (splitLabelEl) splitLabelEl.textContent = '自己嘅';
    splitChip?.setAttribute('aria-label', '樣嘢點計：男孩自己嘅');
  } else if (splitMode === 'FOR_B') {
    if (splitIconEl) splitIconEl.innerHTML = personImg('B', 'md');
    if (splitLabelEl) splitLabelEl.textContent = '自己嘅';
    splitChip?.setAttribute('aria-label', '樣嘢點計：女生自己嘅');
  } else if (splitMode === 'SPLIT_5050') {
    if (splitIconEl) {
      splitIconEl.innerHTML =
        splitIconHtml('SPLIT_5050', 'md', '一人一半') || uiIconHtml('expense', 'md');
    }
    if (splitLabelEl) splitLabelEl.textContent = '一人一半';
    splitChip?.setAttribute('aria-label', '樣嘢點計：一人一半');
  } else {
    if (splitIconEl) splitIconEl.innerHTML = uiIconHtml('expense', 'md');
    if (splitLabelEl) splitLabelEl.textContent = '樣嘢點計';
    splitChip?.setAttribute('aria-label', '樣嘢點計：全部');
  }
  splitChip?.classList.toggle('is-active', Boolean(splitMode));
  splitChip?.setAttribute('aria-pressed', splitMode ? 'true' : 'false');

  const currencyHidden = $('#filter-currency');
  if (currencyHidden) currencyHidden.value = currency;
  const payerHidden = $('#filter-payer');
  if (payerHidden) payerHidden.value = payer;
  const splitHidden = $('#filter-split');
  if (splitHidden) splitHidden.value = splitMode;
}

function setupQuickFilterToggles(onChange) {
  $('#filter-day-chip')?.addEventListener('click', () => openDayRangePicker());
  $('#filter-day-range-bar')?.addEventListener('click', () => openDayRangePicker());
  $('#filter-currency-chip')?.addEventListener('click', () => cycleQuickCurrencyFilter(onChange));
  $('#filter-payer-chip')?.addEventListener('click', () => cycleQuickPayerFilter(onChange));
  $('#filter-split-chip')?.addEventListener('click', () => cycleQuickSplitFilter(onChange));
  syncQuickFilterChips();
}

function updateDayScopeToggle() {
  syncQuickFilterChips();
}

function updateFilterActiveSummary() {
  const parts = [];
  if (listFilters.category) {
    parts.push(getFilterCategoryLabel(listFilters.category));
  }
  if (listFilters.sortAmount === 'asc') parts.push('價錢↑');
  if (listFilters.sortAmount === 'desc') parts.push('價錢↓');
  if (listFilters.sortDate === 'asc') parts.push('最舊優先');

  const hint = $('#filter-active-hint');
  const panel = $('#filter-panel-advanced');
  if (!hint) return;
  if (parts.length) {
    hint.textContent = parts.join(' · ');
    hint.classList.remove('hidden');
    panel?.classList.add('has-active');
  } else {
    hint.textContent = '';
    hint.classList.add('hidden');
    panel?.classList.remove('has-active');
  }
}

function setupListFilterToggle(groupId, hiddenId, attr, filterKey, onChange) {
  const group = $(groupId);
  const hidden = $(hiddenId);
  if (!group || !hidden) return;

  group.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.toggle-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const raw = btn.dataset[attr];
      hidden.value = raw === 'all' ? '' : raw;
      listFilters[filterKey] = hidden.value;
      onChange();
    });
  });
}

function setDayRange(from, to) {
  let dayFrom = from || '';
  let dayTo = to || '';
  if (dayFrom && dayTo && dayFrom > dayTo) {
    const tmp = dayFrom;
    dayFrom = dayTo;
    dayTo = tmp;
  }
  listFilters.dayFrom = dayFrom;
  listFilters.dayTo = dayTo;
  updateDayScopeToggle();
}

function setDayFilter(day) {
  const value = day || '';
  setDayRange(value, value);
}

/**
 * 錢嘅記分板（好似兩個人共用一個玻璃樽）：
 * - 正數 net_b_owes_a = B 欠 A
 * - 負數 = A 欠 B
 * - 接近 0 = 大家唔欠（一段數完結）
 *
 * 每筆點計（computeShares）：
 * - 一人一半：俾錢嗰個墊咗一半 → 另一個欠一半
 * - 幫 A / 幫 B：邊個幫邊個俾，邊個就要還
 * - 還錢 / 借錢：淨係搬欠數，唔入旅費預算；借幾多欠幾多（唔會除二）
 */
function resolveSplitModeForCompute(tx) {
  if (tx.split_mode === 'LOAN' || tx.category === LOAN_CATEGORY) return 'LOAN';
  if (tx.split_mode === 'REPAY' || tx.category === REPAY_CATEGORY) return 'REPAY';
  return tx.split_mode || 'SPLIT_5050';
}

function enrichTransaction(tx) {
  const splitMode = resolveSplitModeForCompute(tx);
  const trustStoredShares =
    splitMode !== 'LOAN' &&
    splitMode !== 'REPAY' &&
    [tx.a_share, tx.b_share, tx.net_b_owes_a].every(
      (v) => v !== '' && v != null && Number.isFinite(Number(v))
    ) &&
    Math.abs(Number(tx.a_share) + Number(tx.b_share) - (Number(tx.amount) || 0)) <
      Math.max(0.01, moneyEpsilon(tx.currency));

  const shares = trustStoredShares
    ? {
        a_share: Number(tx.a_share),
        b_share: Number(tx.b_share),
        net_b_owes_a: Number(tx.net_b_owes_a),
      }
    : computeShares(tx.amount, tx.payer, splitMode);

  const descWallet = WALLET_LIST.find((w) => String(tx.description || '').startsWith(w.payPrefix));
  const payment_method = descWallet
    ? descWallet.payment
    : walletByPayment(tx.payment_method)
      ? tx.payment_method
      : PAYMENT_CASH;

  return {
    ...tx,
    split_mode: splitMode,
    payment_method,
    ...shares,
    date: parseDate(tx.date),
    time: formatRecordTime(tx.time),
    location: String(tx.location || '').trim(),
  };
}

function computeShares(amount, payer, splitMode) {
  const amt = Number(amount) || 0;
  switch (splitMode) {
    case 'FOR_A':
      return {
        a_share: amt,
        b_share: 0,
        net_b_owes_a: payer === 'A' ? 0 : -amt,
      };
    case 'FOR_B':
      return {
        a_share: 0,
        b_share: amt,
        net_b_owes_a: payer === 'A' ? amt : 0,
      };
    case 'REPAY':
    case 'LOAN':
      return {
        a_share: 0,
        b_share: 0,
        net_b_owes_a: payer === 'B' ? -amt : amt,
      };
    default:
      return {
        a_share: amt / 2,
        b_share: amt - amt / 2,
        net_b_owes_a: payer === 'A' ? amt / 2 : -(amt / 2),
      };
  }
}

function getTxKey(tx) {
  return tx.transaction_id || tx._uid;
}

function findTransactionByKey(key) {
  return transactions.find((t) => t.transaction_id === key || t._uid === key);
}

function normalizeTransactions(rawList) {
  return rawList
    .filter((tx) => Number(tx.amount) > 0)
    .map((tx) => {
      const enriched = enrichTransaction(tx);
      enriched._uid = enriched.transaction_id || enriched.client_id || enriched._uid;
      if (enriched.client_id) {
        enriched._uid = enriched._uid || enriched.client_id;
      }
      return enriched;
    });
}

function budgetsFromApi(apiBudgets) {
  const result = structuredClone(DEFAULT_BUDGETS);
  if (!Array.isArray(apiBudgets)) return result;
  for (const b of apiBudgets) {
    const person = String(b.person || '').trim();
    const currency = normalizeBudgetCurrency(b.currency);
    if (result[person] && result[person][currency] !== undefined) {
      result[person][currency] = Number(b.initial_budget) || 0;
    }
  }
  return result;
}

function budgetsToApi(b) {
  return [
    { person: 'A', currency: 'JPY', initial_budget: b.A.JPY },
    { person: 'B', currency: 'JPY', initial_budget: b.B.JPY },
    { person: 'A', currency: 'HKD', initial_budget: b.A.HKD },
    { person: 'B', currency: 'HKD', initial_budget: b.B.HKD },
    { person: 'A', currency: 'KRW', initial_budget: b.A.KRW },
    { person: 'B', currency: 'KRW', initial_budget: b.B.KRW },
    { person: 'A', currency: 'Suica', initial_budget: b.A.Suica || 0 },
    { person: 'B', currency: 'Suica', initial_budget: b.B.Suica || 0 },
    { person: 'A', currency: 'WOWPASS', initial_budget: b.A.WOWPASS || 0 },
    { person: 'B', currency: 'WOWPASS', initial_budget: b.B.WOWPASS || 0 },
  ];
}

/** 試算表 TRAVEL 行 → 旅行日期紀錄；冇 TRAVEL 行回傳 null（未同步過）。 */
function travelDatesFromApiBudgets(apiBudgets) {
  if (!Array.isArray(apiBudgets)) return null;
  let fromNum = 0;
  let toNum = 0;
  let updatedAt = 0;
  let found = false;
  for (const b of apiBudgets) {
    if (String(b.person || '').trim().toUpperCase() !== 'TRAVEL') continue;
    found = true;
    const currency = String(b.currency || '').trim().toUpperCase();
    const value = Number(b.initial_budget) || 0;
    if (currency === 'FROM') fromNum = value;
    else if (currency === 'TO') toNum = value;
    else if (currency === 'UPDATED') updatedAt = value;
  }
  if (!found) return null;
  const toIso = (n) => {
    const s = String(Math.trunc(n));
    if (!/^\d{8}$/.test(s)) return '';
    const iso = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
    return parseISODateParts(iso) ? iso : '';
  };
  const from = toIso(fromNum);
  const to = toIso(toNum);
  if (from && to) {
    return from <= to ? { from, to, updatedAt } : { from: to, to: from, updatedAt };
  }
  return { from: '', to: '', updatedAt };
}

function travelDatesToApiRows(record) {
  const toNum = (iso) => (parseISODateParts(iso) ? Number(iso.replace(/-/g, '')) : 0);
  return [
    { person: 'TRAVEL', currency: 'FROM', initial_budget: toNum(record.from) },
    { person: 'TRAVEL', currency: 'TO', initial_budget: toNum(record.to) },
    { person: 'TRAVEL', currency: 'UPDATED', initial_budget: Number(record.updatedAt) || 0 },
  ];
}

/**
 * 每次 fetch 到試算表資料就對一次旅行日期：
 * - 試算表較新（另一個標籤／PWA／電話 set 咗）→ 跟試算表，寫返本機三層。
 * - 本機較新但未送到（離線佇列有 op）→ 唔覆蓋，等佇列送。
 * - 本機有日期／清除紀錄但試算表未有 TRAVEL 行（舊版淨存本機）→ 補送上試算表，
 *   之後其他容器就跟得到。
 */
function reconcileTravelDatesFromServer(apiBudgets, { fromSnapshot = false } = {}) {
  const server = travelDatesFromApiBudgets(apiBudgets);
  if (server && server.updatedAt > travelDatesUpdatedAt) {
    adoptTravelDatesRecord(server);
    syncTravelDateLine();
    // 佇列入面較舊嘅旅行日期 op 已經俾 server 嗰份取代，刪走佢，
    // 唔好之後又將舊日期推返上試算表
    try {
      if (typeof OfflineQueue !== 'undefined') {
        OfflineQueue.getAll()
          .filter((op) => op.type === 'updateTravelDates' &&
            (Number(op.payload?.updatedAt) || 0) <= server.updatedAt)
          .forEach((op) => OfflineQueue.dequeue(op.id));
      }
    } catch (_) {}
    return;
  }
  if (fromSnapshot) return;
  const hasLocalRecord = travelDatesUpdatedAt > 0 || (travelDates.from && travelDates.to);
  if (!hasLocalRecord) return;
  if (server && server.updatedAt >= travelDatesUpdatedAt && travelDatesUpdatedAt > 0) return;
  const pending = typeof OfflineQueue !== 'undefined' &&
    OfflineQueue.getAll().some((op) => op.type === 'updateTravelDates');
  if (pending) return;
  if (travelDatesUpdatedAt === 0) {
    // 舊版淨存本機、冇時間戳：而家補上，之後以呢個時間同其他容器對數
    travelDatesUpdatedAt = Date.now();
    persistTravelDatesLocal({ ...travelDates, updatedAt: travelDatesUpdatedAt });
  }
  try {
    if (typeof OfflineQueue !== 'undefined') {
      OfflineQueue.enqueue({
        type: 'updateTravelDates',
        clientId: OfflineQueue.generateId(),
        payload: { ...travelDates, updatedAt: travelDatesUpdatedAt },
      });
      if (typeof SyncManager !== 'undefined') SyncManager.scheduleSync();
    }
  } catch (_) {}
}

function summaryFromApi(apiSummary) {
  if (!Array.isArray(apiSummary) || apiSummary.length === 0) return null;

  const result = { A: {}, B: {} };
  for (const row of apiSummary) {
    const person = String(row.person || '').trim();
    const currency = normalizeBudgetCurrency(row.currency);
    if (!result[person] || !currency) continue;
    result[person][currency] = {
      initial_budget: Number(row.initial_budget) || 0,
      total_spent: Number(row.total_spent) || 0,
      remaining_budget: Number(row.remaining_budget) || 0,
      net_balance: Number(row.net_balance) || 0,
    };
  }
  return result;
}

function getSummaryRow(person, currency) {
  return summary && summary[person] ? summary[person][currency] : null;
}

function buildLocalSummary() {
  const { spent, net } = calcSummary();
  const wallets = calcSuicaWallet();
  const wowpassWallets = calcWowpassWallet();
  const result = { A: {}, B: {} };

  ['A', 'B'].forEach((person) => {
    ['JPY', 'HKD', 'KRW'].forEach((currency) => {
      const initial = budgets[person][currency];
      const totalSpent = spent[person][currency];
      result[person][currency] = {
        initial_budget: initial,
        total_spent: totalSpent,
        remaining_budget: initial - totalSpent,
        net_balance: net[currency],
      };
    });

    const initialSuica = Number(budgets[person].Suica) || 0;
    const wallet = wallets[person];
    result[person].Suica = {
      initial_budget: initialSuica,
      total_spent: wallet.spent,
      remaining_budget: wallet.balance,
      net_balance: 0,
    };

    const initialWowpass = Number(budgets[person].WOWPASS) || 0;
    const wowpassWallet = wowpassWallets[person];
    result[person].WOWPASS = {
      initial_budget: initialWowpass,
      total_spent: wowpassWallet.spent,
      remaining_budget: wowpassWallet.balance,
      net_balance: 0,
    };
  });

  return result;
}

function updateSyncStatus(state, syncedAt) {
  const el = $('#sync-status');
  const refreshBtn = els.syncRefreshBtn || $('#sync-refresh-btn');
  if (!el) return;

  const endpoint = getActiveEndpoint();
  const sheetHint = apiEndpointKey === 'tester' ? ' · 測試' : '';
  const pending = typeof OfflineQueue !== 'undefined' ? OfflineQueue.size() : 0;

  if (refreshBtn) refreshBtn.disabled = isRefreshBlocked();

  // Never claim full sync success while local mutations are still queued.
  if (pending > 0 && (state === 'success' || state === 'synced')) {
    state = 'pending';
  }

  if (state === 'cached') {
    const cachedTime = lastSyncedAt
      ? new Date(lastSyncedAt).toLocaleString('zh-Hant', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
      : '';
    el.title = `📦 離線快照${cachedTime ? `（上次同步 ${cachedTime}）` : ''}${pending > 0 ? ` · ${pending} 筆待同步` : ''}${sheetHint}`;
    el.className = 'sync-status offline'; el.innerHTML = syncIconHtml(); el.setAttribute('aria-label', el.title);
    el.disabled = false;
    if (refreshBtn) refreshBtn.disabled = isRefreshBlocked();
    return;
  }

  if (state === 'offline') {
    el.title = `📴 已離線（${pending} 筆待同步）${sheetHint}`;
    el.className = 'sync-status offline'; el.innerHTML = syncIconHtml(); el.setAttribute('aria-label', el.title);
    el.disabled = false;
    return;
  }

  if (state === 'retry') {
    el.title =
      pending > 0
        ? `⚠️ 同步失敗（${pending} 筆），稍後自動重試${sheetHint}`
        : `⚠️ 同步失敗，稍後自動重試${sheetHint}`;
    el.className = 'sync-status error'; el.innerHTML = syncIconHtml(); el.setAttribute('aria-label', el.title);
    el.disabled = false;
    if (refreshBtn) refreshBtn.disabled = isRefreshBlocked();
    return;
  }

  if (state === 'error') {
    el.title =
      pending > 0
        ? `⚠️ 同步唔到（${pending} 筆），稍後再試${sheetHint}`
        : `⚠️ 無法連線試算表${sheetHint}`;
    el.className = 'sync-status error'; el.innerHTML = syncIconHtml(); el.setAttribute('aria-label', el.title);
    el.disabled = false;
    if (refreshBtn) refreshBtn.disabled = isRefreshBlocked();
    return;
  }

  if (state === 'pending' || (state === 'syncing' && pending > 0)) {
    el.innerHTML = syncIconHtml(); el.title = `同步中（${pending} 筆）${sheetHint}`;
    el.className = 'sync-status syncing'; el.setAttribute('aria-label', el.title);
    el.disabled = true;
    return;
  }

  if (state === 'syncing') {
    el.innerHTML = syncIconHtml(); el.title = `同步中…${sheetHint}`;
    el.className = 'sync-status syncing'; el.setAttribute('aria-label', el.title);
    el.disabled = true;
    return;
  }

  const timeSource = syncedAt || lastSyncedAt || new Date().toISOString();
  const time = new Date(timeSource).toLocaleTimeString('zh-Hant', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  el.innerHTML = syncIconHtml(); el.title = `已同步 ${time}${sheetHint}`;
  el.className = 'sync-status synced';
  el.disabled = false;
  if (refreshBtn) refreshBtn.disabled = isRefreshBlocked();
  el.setAttribute('aria-label', el.title);
}

function updateSyncStatusFromQueue(mode) {
  const pending = typeof OfflineQueue !== 'undefined' ? OfflineQueue.size() : 0;
  const online = typeof SyncManager !== 'undefined' ? SyncManager.isNetworkOnline() : navigator.onLine;
  const head = typeof OfflineQueue !== 'undefined' ? OfflineQueue.peek() : null;
  const waitingRetry = !!(head?.nextRetryAt && Date.now() < head.nextRetryAt);

  if (!online) {
    updateSyncStatus('offline');
    return;
  }
  if (mode === 'retry' || (pending > 0 && waitingRetry && !head?.syncFailed && mode !== 'syncing')) {
    updateSyncStatus('retry');
    return;
  }
  if (mode === 'error' || (pending > 0 && head?.syncFailed && mode !== 'syncing')) {
    updateSyncStatus('error');
    return;
  }
  if (mode === 'syncing' && pending > 0) {
    updateSyncStatus('pending');
    return;
  }
  if (pending > 0) {
    updateSyncStatus(waitingRetry || head?.syncFailed ? (head.syncFailed ? 'error' : 'retry') : 'pending');
    return;
  }
  if (lastSyncedAt) {
    updateSyncStatus('success', lastSyncedAt);
  } else {
    updateSyncStatus('syncing');
  }
}

function describeQueueOp(op) {
  switch (op?.type) {
    case 'create':
      return '新增';
    case 'edit':
      return '修改';
    case 'delete':
      return '刪除';
    case 'updateBudget':
      return '預算更新';
    case 'updateTravelDates':
      return '旅行日期更新';
    case 'clearTransactions':
      return '清空紀錄';
    default:
      return '變更';
  }
}

async function manualSync() {
  if (isRefreshBlocked()) return;
  try {
    if (typeof SyncManager !== 'undefined') {
      await SyncManager.flushQueue();
    }
    if (typeof OfflineQueue !== 'undefined' && OfflineQueue.size() > 0) {
      updateSyncStatusFromQueue();
      showToast('部分變更尚未同步，稍後會自動重試', 'info');
      return;
    }
    await fetchAllData({ showSuccessToast: true });
  } catch (err) {
    showToast(formatApiError(err), 'error');
  }
}

function getOtherEndpointKey() {
  return apiEndpointKey === 'tester' ? 'production' : 'tester';
}

function openSheetSwitcher() {
  const otherKey = getOtherEndpointKey();
  const current = getActiveEndpoint();
  const other = API_ENDPOINTS[otherKey];
  const msg = $('#sheet-switcher-message');
  const hint = $('#sheet-switcher-hint');
  const link = $('#sheet-switcher-link');
  const confirmBtn = $('#sheet-switcher-confirm');

  if (msg) {
    msg.textContent = `目前使用「${current.label}」。要改用「${other.label}」嗎？`;
  }

  if (hint) {
    if (otherKey === 'tester') {
      hint.textContent = '將連線測試試算表（下方連結），用來驗證功能，唔會影響正式資料。';
    } else {
      hint.textContent = '將切回正式試算表（下方連結）。';
    }
  }

  if (link) {
    if (other.spreadsheetUrl) {
      link.href = other.spreadsheetUrl;
      link.textContent = otherKey === 'tester' ? '開啟測試試算表 ↗' : '開啟正式試算表 ↗';
      link.classList.remove('hidden');
    } else {
      link.removeAttribute('href');
      link.textContent = '';
      link.classList.add('hidden');
    }
  }

  if (confirmBtn) {
    confirmBtn.innerHTML = `改用${other.label} ${uiIconHtml('confirm', 'btn')}`;
    confirmBtn.dataset.target = otherKey;
  }

  const clearHint = $('#sheet-clear-hint');
  if (clearHint) {
    clearHint.innerHTML = `清空<strong>目前「${escapeHtml(current.label)}」</strong>試算表嘅全部消費／還錢紀錄（預算保留）。刪除後無法復原。`;
  }

  openModal($('#sheet-switcher-modal'));
}

async function switchApiEndpoint(targetKey) {
  if (!API_ENDPOINTS[targetKey] || targetKey === apiEndpointKey) {
    closeModal($('#sheet-switcher-modal'));
    return;
  }

  apiEndpointKey = targetKey;
  API_URL = getApiUrl();
  localStorage.setItem(API_STORAGE_KEY, apiEndpointKey);
  // 旅行日期每個試算表來源分開存，切換來源要跟住換返嗰份
  travelDates = { from: '', to: '' };
  travelDatesUpdatedAt = 0;
  loadTravelDates();
  syncTravelDateLine();
  closeModal($('#sheet-switcher-modal'));

  const endpoint = getActiveEndpoint();
  showToast(`已切換至${endpoint.label}`, 'success');

  if (typeof SyncManager !== 'undefined') {
    SyncManager.reinitEndpoint(apiEndpointKey);
  } else if (typeof OfflineQueue !== 'undefined') {
    OfflineQueue.init(apiEndpointKey);
  }

  // Reset local view before loading the selected spreadsheet.
  transactions = [];
  budgets = structuredClone(DEFAULT_BUDGETS);
  summary = null;
  lastSyncedAt = null;
  const restoredSnapshot = restoreSyncedSnapshot();
  if (!restoredSnapshot) {
    renderAll();
    updateSyncStatus('syncing');
  }

  try {
    await fetchAllData();
    SyncManager.scheduleSync();
  } catch (err) {
    if (OfflineQueue.size() > 0) {
      if (!restoredSnapshot) reapplyPendingFromQueue();
      updateSyncStatusFromQueue();
    } else if (restoredSnapshot) {
      updateSyncStatus('cached');
      showToast('連唔到試算表，顯示上次同步快照', 'info');
    } else {
      showToast(formatApiError(err), 'error');
    }
  }
}

function isModalOpen() {
  return !els.budgetModal.classList.contains('hidden') ||
    !els.editModal.classList.contains('hidden') ||
    !els.detailModal.classList.contains('hidden') ||
    (els.personSpendModal && !els.personSpendModal.classList.contains('hidden')) ||
    (els.personSpendChartModal && !els.personSpendChartModal.classList.contains('hidden')) ||
    (els.personSpendChartDetailModal && !els.personSpendChartDetailModal.classList.contains('hidden')) ||
    !els.repayModal.classList.contains('hidden') ||
    (els.loanModal && !els.loanModal.classList.contains('hidden')) ||
    (els.suicaAdjustModal && !els.suicaAdjustModal.classList.contains('hidden')) ||
    (els.wowpassAdjustModal && !els.wowpassAdjustModal.classList.contains('hidden')) ||
    (els.partialSplitModal && !els.partialSplitModal.classList.contains('hidden')) ||
    !els.deleteConfirmModal.classList.contains('hidden') ||
    (els.dayRangeModal && !els.dayRangeModal.classList.contains('hidden')) ||
    !$('#sheet-switcher-modal').classList.contains('hidden');
}

function formatApiError(err) {
  const msg = String(err?.message || err || '').trim();
  if (!msg) return '同步失敗，請稍後再試';
  if (msg.includes('逾時') || err?.name === 'AbortError') {
    return `${msg.replace('AbortError', '連線逾時')}（Google 試算表回應較慢，通常再試一次就得）`;
  }
  if (
    msg.includes('部署') ||
    msg.includes('Apps Script') ||
    msg.includes('舊版腳本') ||
    msg.includes('連錯後端') ||
    msg.includes('試算表')
  ) {
    return msg;
  }
  if (msg.startsWith('無法連線 API') || msg.startsWith('API HTTP')) {
    return `${msg}（請檢查網絡，或稍後再試）`;
  }
  return msg;
}

function apiRequestShouldRetry(err, res, attempt) {
  if (attempt >= API_MAX_RETRIES) return false;
  if (err?.name === 'AbortError') return true;
  if (res && [502, 503, 504].includes(res.status)) return true;
  return false;
}

/* ===== API ===== */
async function apiRequest(payload = {}, attempt = 0) {
  API_URL = getApiUrl();
  const endpoint = getActiveEndpoint();
  const url = new URL(API_URL);

  Object.entries(payload).forEach(([k, v]) => {
    if (v != null && v !== '') url.searchParams.set(k, String(v));
  });

  // Always pin requests to the selected spreadsheet when configured.
  if (endpoint.spreadsheetId) {
    url.searchParams.set('spreadsheetId', endpoint.spreadsheetId);
  }
  if (endpoint.sheetGid) {
    url.searchParams.set('gid', endpoint.sheetGid);
  }
  url.searchParams.set('source', apiEndpointKey);

  const controller = new AbortController();
  const timeoutMs = API_TIMEOUT_MS;
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(url.toString(), {
      method: 'GET',
      mode: 'cors',
      redirect: 'follow',
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timeoutId);
    if (apiRequestShouldRetry(err, null, attempt)) {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      return apiRequest(payload, attempt + 1);
    }
    if (err && err.name === 'AbortError') {
      throw new Error(`連線逾時（>${timeoutMs / 1000}s）`);
    }
    throw new Error(`無法連線 API（${err.message}）`);
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!res.ok) {
    if (apiRequestShouldRetry(null, res, attempt)) {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      return apiRequest(payload, attempt + 1);
    }
    throw new Error(`API HTTP ${res.status}`);
  }

  const text = await res.text();
  if (text.trimStart().startsWith('<')) {
    throw new Error('API 回傳網頁而非 JSON，請檢查 Apps Script 部署 URL');
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('API 回傳格式錯誤');
  }

  if (data.status === 'ERROR') {
    throw new Error(data.message || 'API 錯誤');
  }

  const expectedSheetId = endpoint.spreadsheetId;
  const actualSheetId = data.spreadsheet_id || data.actual_spreadsheet_id || '';

  // 新版腳本一定會回 source；冇就代表仲用緊舊部署
  if (!data.source) {
    throw new Error(
      `「${endpoint.label}」API 仲係舊版腳本（冇 source 欄位）。請用 apps-script/Code.${apiEndpointKey}.gs 重新部署「新版本」，並更新 app.js 嘅 URL。`
    );
  }

  if (data.source !== apiEndpointKey) {
    throw new Error(
      `連錯後端：期望 ${apiEndpointKey}，實際 ${data.source}。請檢查 app.js 嘅 ${apiEndpointKey}.url 係咪貼錯部署連結。`
    );
  }

  if (expectedSheetId && actualSheetId && actualSheetId !== expectedSheetId) {
    throw new Error(
      `連到錯誤試算表（期望 ${expectedSheetId.slice(0, 8)}…，實際 ${String(actualSheetId).slice(0, 8)}…）。請確認 Apps Script 係喺正確試算表入面部署。`
    );
  }

  return data;
}

function syncedSnapshotKey() {
  return SYNCED_SNAPSHOT_STORAGE_PREFIX + apiEndpointKey;
}

/** 保存最後一次成功同步嘅伺服器資料，離線重開都睇到（唔係即時資料）。 */
function saveSyncedSnapshot(data) {
  try {
    localStorage.setItem(syncedSnapshotKey(), JSON.stringify({
      savedAt: new Date().toISOString(),
      data: {
        status: data.status,
        source: data.source,
        transactions: data.transactions || [],
        budgets: data.budgets || [],
        summary: data.summary || null,
        exchange_rate_jpy_hkd: data.exchange_rate_jpy_hkd ?? '',
        exchange_rate_krw_hkd: data.exchange_rate_krw_hkd ?? '',
        synced_at: data.synced_at || new Date().toISOString(),
      },
    }));
  } catch (_) {
    // 超出 localStorage 配額就放棄快照，唔好影響同步本身
    try { localStorage.removeItem(syncedSnapshotKey()); } catch (_) {}
  }
}

function loadSyncedSnapshot() {
  try {
    const parsed = JSON.parse(localStorage.getItem(syncedSnapshotKey()) || 'null');
    if (!parsed || !parsed.data || parsed.data.status !== 'SUCCESS') return null;
    if (parsed.data.source && parsed.data.source !== apiEndpointKey) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

/** 離線重開：先顯示上次同步快照，再疊加未同步佇列。回傳有冇快照。 */
function restoreSyncedSnapshot() {
  const snapshot = loadSyncedSnapshot();
  if (!snapshot) return false;
  try {
    if (!applyServerData(snapshot.data, null, { fromSnapshot: true })) return false;
    if (typeof OfflineQueue !== 'undefined' && OfflineQueue.size() > 0) {
      reapplyPendingFromQueue();
    }
    updateSyncStatus('cached');
    return true;
  } catch (_) {
    return false;
  }
}

function applyServerData(data, applySeq, options = {}) {
  if (data.status !== 'SUCCESS') throw new Error('API 回傳失敗');
  if (applySeq != null && applySeq < lastAppliedServerSeq) return false;

  if (applySeq != null) lastAppliedServerSeq = applySeq;

  transactions = normalizeTransactions(data.transactions || []);
  budgets = budgetsFromApi(data.budgets);

  const apiSummary = summaryFromApi(data.summary);
  if (apiSummary) {
    ['A', 'B'].forEach((person) => {
      ['JPY', 'HKD', 'KRW', 'Suica', 'WOWPASS'].forEach((currency) => {
        const row = apiSummary[person]?.[currency];
        if (row && row.initial_budget > 0) {
          budgets[person][currency] = row.initial_budget;
        }
      });
    });
  }

  // 伺服器匯率係權威：回傳空值即已清除，本機都要清，唔好令舊匯率復活
  if (data.exchange_rate_jpy_hkd != null) {
    saveExchangeRatePref(sanitizeRateInputValue(String(data.exchange_rate_jpy_hkd)));
  }
  if (data.exchange_rate_krw_hkd != null) {
    saveExchangeRateKrwPref(sanitizeRateInputValue(String(data.exchange_rate_krw_hkd)));
  }

  // 旅行日期跟試算表對數（browser 標籤／PWA／其他電話 set 咗都要跟返）
  reconcileTravelDatesFromServer(data.budgets, { fromSnapshot: !!options.fromSnapshot });

  summary = buildLocalSummary();
  lastSyncedAt = data.synced_at || new Date().toISOString();
  if (!options.fromSnapshot) saveSyncedSnapshot(data);
  renderAll();
  return true;
}

function applyLocalCreate(tx) {
  const cid = tx.client_id || tx._uid;
  transactions = transactions.filter((t) => t.client_id !== cid && t._uid !== cid);
  const enriched = enrichTransaction({
    ...tx,
    _uid: cid,
    client_id: cid,
  });
  transactions = normalizeTransactions([...transactions, enriched]);
  summary = buildLocalSummary();
  renderAll();
}

function applyLocalEdit(key, updated) {
  transactions = transactions.map((t) => {
    if (getTxKey(t) !== key && t.client_id !== key) return t;
    const { a_share, b_share, net_b_owes_a, ...rest } = { ...t, ...updated };
    return enrichTransaction({
      ...rest,
      transaction_id: updated.transaction_id || t.transaction_id,
      client_id: t.client_id || t._uid,
      _uid: t._uid || t.client_id,
    });
  });
  summary = buildLocalSummary();
  renderAll();
}

function applyLocalDelete(key) {
  transactions = transactions.filter(
    (t) => getTxKey(t) !== key && t.client_id !== key
  );
  summary = buildLocalSummary();
  renderAll();
}

function applyLocalBudget(newBudgets) {
  budgets = structuredClone(newBudgets);
  summary = buildLocalSummary();
  renderAll();
}

function applyLocalClearTransactions() {
  transactions = [];
  summary = buildLocalSummary();
  renderAll();
}

function reapplyPendingFromQueue() {
  for (const op of OfflineQueue.getAll()) {
    switch (op.type) {
      case 'create':
        applyLocalCreate({
          ...op.payload,
          client_id: op.clientId,
          _uid: op.clientId,
        });
        break;
      case 'edit': {
        const key = op.payload.transaction_id || op.payload.clientId || op.clientId;
        applyLocalEdit(key, op.payload.tx);
        break;
      }
      case 'delete': {
        const key = op.payload.transaction_id || op.payload.clientId || op.clientId;
        applyLocalDelete(key);
        break;
      }
      case 'updateBudget':
        applyLocalBudget(op.payload.budgets);
        if (op.payload.exchange_rate_jpy_hkd != null) {
          saveExchangeRatePref(op.payload.exchange_rate_jpy_hkd);
        }
        if (op.payload.exchange_rate_krw_hkd != null) {
          saveExchangeRateKrwPref(op.payload.exchange_rate_krw_hkd);
        }
        break;
      case 'updateTravelDates': {
        const record = normalizeTravelDatesRecord(op.payload);
        if (record && record.updatedAt >= travelDatesUpdatedAt) {
          adoptTravelDatesRecord(record);
          syncTravelDateLine();
        }
        break;
      }
      case 'clearTransactions':
        applyLocalClearTransactions();
        break;
      default:
        break;
    }
  }
}

function applyServerDataWithQueue(data, applySeq) {
  const hadPending = OfflineQueue.size() > 0;
  const applied = applyServerData(data, applySeq);
  if (applied && hadPending) {
    reapplyPendingFromQueue();
  }
  return applied;
}

function enqueueCreate(tx) {
  const clientId = tx.client_id || OfflineQueue.generateId();
  const payload = {
    ...tx,
    client_id: clientId,
    _uid: clientId,
    time: tx.time || nowLocalTimeHM(),
  };
  OfflineQueue.enqueue({
    type: 'create',
    clientId,
    payload,
  });
  applyLocalCreate(payload);
  return clientId;
}

function enqueueEdit(existing, updated) {
  const clientId = existing.client_id || existing._uid || '';
  OfflineQueue.enqueue({
    type: 'edit',
    clientId: clientId || OfflineQueue.generateId(),
    payload: {
      transaction_id: existing.transaction_id || '',
      clientId,
      tx: {
        ...updated,
        location: updated.location ?? getLocationText(existing),
      },
    },
  });
  applyLocalEdit(getTxKey(existing), {
    ...updated,
    transaction_id: existing.transaction_id || '',
    client_id: clientId,
    _uid: clientId || existing._uid,
  });
}

function enqueueDelete(existing) {
  const clientId = existing.client_id || existing._uid || '';
  OfflineQueue.enqueue({
    type: 'delete',
    clientId: clientId || OfflineQueue.generateId(),
    payload: {
      transaction_id: existing.transaction_id || '',
      clientId,
    },
  });
  applyLocalDelete(getTxKey(existing));
}

function enqueueBudgetUpdate(newBudgets, exchangeRateValue, exchangeRateKrwValue) {
  const rate = sanitizeRateInputValue(exchangeRateValue ?? exchangeRateJpyHkd);
  const krwRate = sanitizeRateInputValue(exchangeRateKrwValue ?? exchangeRateKrwHkd);
  OfflineQueue.enqueue({
    type: 'updateBudget',
    clientId: OfflineQueue.generateId(),
    payload: {
      budgets: structuredClone(newBudgets),
      exchange_rate_jpy_hkd: rate,
      exchange_rate_krw_hkd: krwRate,
    },
  });
  applyLocalBudget(newBudgets);
  saveExchangeRatePref(rate);
  saveExchangeRateKrwPref(krwRate);
}

function enqueueClearAll() {
  OfflineQueue.enqueue({
    type: 'clearTransactions',
    clientId: OfflineQueue.generateId(),
    payload: {},
  });
  applyLocalClearTransactions();
}

async function fetchAllData(options = {}) {
  const { silent = false, showSuccessToast = false } = options;
  const applySeq = beginServerApply();
  if (!silent) setLoading(true);
  else updateSyncStatus('syncing');

  try {
    const data = await apiRequest({ action: 'fetch' });
    const hasPending = typeof OfflineQueue !== 'undefined' && OfflineQueue.size() > 0;
    if (hasPending) {
      if (applyServerDataWithQueue(data, applySeq)) {
        updateSyncStatusFromQueue();
        if (showSuccessToast) showToast('已刷新資料 🔄', 'success');
      }
    } else if (applyServerData(data, applySeq)) {
      updateSyncStatus('success', data.synced_at);
      if (showSuccessToast) showToast('已刷新資料 🔄', 'success');
    }
    return data;
  } catch (err) {
    if (typeof OfflineQueue !== 'undefined' && OfflineQueue.size() > 0) {
      updateSyncStatusFromQueue();
    } else {
      updateSyncStatus('error');
    }
    throw err;
  } finally {
    if (!silent) setLoading(false);
  }
}

async function syncAddTransaction(tx) {
  return apiRequest({
    action: 'addTransaction',
    date: tx.date,
    time: tx.time || nowLocalTimeHM(),
    category: tx.category,
    description: tx.description,
    location: tx.location || '',
    currency: tx.currency,
    amount: tx.amount,
    payer: tx.payer,
    split_mode: tx.split_mode,
    client_id: tx.client_id || '',
  });
}

async function syncEditTransaction(tx) {
  return apiRequest({
    action: 'editTransaction',
    transaction_id: tx.transaction_id || '',
    client_id: tx.client_id || '',
    date: tx.date,
    time: tx.time || '',
    category: tx.category,
    description: tx.description,
    location: tx.location || '',
    currency: tx.currency,
    amount: tx.amount,
    payer: tx.payer,
    split_mode: tx.split_mode,
  });
}

async function syncDeleteTransaction(ids) {
  const transactionId = typeof ids === 'string' ? ids : ids.transaction_id;
  const clientId = typeof ids === 'object' ? ids.client_id : '';
  return apiRequest({
    action: 'deleteTransaction',
    transaction_id: transactionId || '',
    client_id: clientId || '',
  });
}

async function syncBudgets(payload) {
  const b = payload.budgets || payload;
  const rate = payload.exchange_rate_jpy_hkd ?? exchangeRateJpyHkd;
  const krwRate = payload.exchange_rate_krw_hkd ?? exchangeRateKrwHkd;
  return apiRequest({
    action: 'updateBudget',
    budgets: JSON.stringify(budgetsToApi(b)),
    A_JPY: b.A.JPY,
    B_JPY: b.B.JPY,
    A_HKD: b.A.HKD,
    B_HKD: b.B.HKD,
    A_KRW: b.A.KRW,
    B_KRW: b.B.KRW,
    A_Suica: b.A.Suica || 0,
    B_Suica: b.B.Suica || 0,
    A_WOWPASS: b.A.WOWPASS || 0,
    B_WOWPASS: b.B.WOWPASS || 0,
    // 清除匯率要送 '0'：apiRequest 會丟棄空字串，後端收到 0 先會清走舊匯率
    exchange_rate_jpy_hkd: rate === '' ? '0' : rate,
    exchange_rate_krw_hkd: krwRate === '' ? '0' : krwRate,
  });
}

/** 旅行日期存入試算表 Budgets 嘅 TRAVEL 三行；淨送呢三行，唔郁預算同匯率。 */
async function syncTravelDates(payload) {
  const record = normalizeTravelDatesRecord(payload) ||
    { from: '', to: '', updatedAt: Number(payload?.updatedAt) || 0 };
  return apiRequest({
    action: 'updateBudget',
    budgets: JSON.stringify(travelDatesToApiRows(record)),
  });
}

async function syncClearAllTransactions() {
  return apiRequest({
    action: 'clearTransactions',
  });
}

/* ===== Calculations ===== */
function calcSummary() {
  const spent = {
    A: { JPY: 0, HKD: 0, KRW: 0 },
    B: { JPY: 0, HKD: 0, KRW: 0 },
  };
  const net = { JPY: 0, HKD: 0, KRW: 0 };

  for (const tx of transactions) {
    const cur = tx.currency;
    if (cur !== 'JPY' && cur !== 'HKD' && cur !== 'KRW') continue;
    net[cur] += tx.net_b_owes_a;

    // 剩餘＝預算−現金使用（含增值＋餘額調整）；用錢包（Suica／WOWPASS）俾唔重複扣現金預算
    if (isWalletPayment(tx) && !isWalletBalanceAdjust(tx)) continue;

    spent.A[cur] += tx.a_share;
    spent.B[cur] += tx.b_share;
  }

  return { spent, net };
}

function emptySuicaWallet() {
  return { initial: 0, toppedUp: 0, spent: 0, balance: 0 };
}

/** 增值跟「樣嘢點計」入邊個錢包；用 Suica 俾錢就扣俾錢嗰位。 */
function getWalletOwner(tx, wallet) {
  if (isWalletTopUp(tx, wallet) || isWalletCredit(tx, wallet)) {
    if (tx.split_mode === 'FOR_B') return 'B';
    if (tx.split_mode === 'FOR_A') return 'A';
  }
  return tx.payer === 'B' ? 'B' : 'A';
}

function compareSuicaWalletTxChronological(a, b) {
  const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
  const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
  const cmp = da.localeCompare(db);
  if (cmp !== 0) return cmp;
  return String(a.transaction_id || '').localeCompare(String(b.transaction_id || ''));
}

function getPersonWalletTxsChronological(person, wallet) {
  return transactions
    .filter(
      (tx) =>
        tx.currency === wallet.currency &&
        getWalletOwner(tx, wallet) === person &&
        (isWalletTopUp(tx, wallet) || isWalletCredit(tx, wallet) || isWalletPayment(tx, wallet))
    )
    .slice()
    .sort(compareSuicaWalletTxChronological);
}
function getSuicaWalletOwner(tx) { return getWalletOwner(tx, WALLETS.Suica); }
function getPersonSuicaWalletTxsChronological(person) {
  return getPersonWalletTxsChronological(person, WALLETS.Suica);
}

/** 首次增值／調整前嘅 Suica 消費用嘅係實體卡原有餘額，唔扣 app 內餘額。 */
function calcWallet(wallet, person) {
  const wallets = {
    A: emptySuicaWallet(),
    B: emptySuicaWallet(),
  };

  for (const key of ['A', 'B']) {
    wallets[key].initial = Number(budgets?.[key]?.[wallet.key]) || 0;
    let hasFunding = wallets[key].initial > moneyEpsilon(wallet.currency);
    for (const tx of getPersonWalletTxsChronological(key, wallet)) {
      const amount = Number(tx.amount) || 0;
      if (isWalletTopUp(tx, wallet) || isWalletCredit(tx, wallet)) {
        wallets[key].toppedUp += amount;
        hasFunding = true;
      } else if (isWalletPayment(tx, wallet)) {
        if (!hasFunding) continue;
        wallets[key].spent += amount;
      }
    }
    wallets[key].balance = wallets[key].initial + wallets[key].toppedUp - wallets[key].spent;
  }

  if (person === 'A' || person === 'B') return wallets[person];
  return wallets;
}
function calcSuicaWallet(person) { return calcWallet(WALLETS.Suica, person); }
function calcWowpassWallet(person) { return calcWallet(WALLETS.WOWPASS, person); }

function calcPersonWalletSpentBreakdown(person, currency) {
  const wallet = walletByCurrency(currency);
  let cash = 0;
  let suicaTopUp = 0;

  for (const tx of transactions) {
    if (tx.currency !== currency) continue;
    if (!isTxWithinTravelDates(tx)) continue;
    if (isRepayTransaction(tx) || isLoanTransaction(tx)) continue;
    const share = getPersonShare(tx, person);
    if (isNegligibleMoney(share, currency)) continue;
    // 增值＝用咗：餘額調整唔計；用錢包俾唔重複計
    if (wallet && isWalletBalanceAdjust(tx, wallet)) continue;
    if (wallet && isWalletPayment(tx, wallet)) continue;
    if (wallet && isWalletTopUp(tx, wallet)) {
      suicaTopUp += share;
      continue;
    }
    cash += share;
  }

  return {
    cash,
    suicaTopUpTotal: suicaTopUp,
    /** 同「啲錢用咗去邊」預設合共：增值當用咗 */
    totalAsSpent: cash + suicaTopUp,
  };
}
function calcPersonJpySpentBreakdown(person) {
  return calcPersonWalletSpentBreakdown(person, 'JPY');
}

/**
 * 個人真正用／買嘅合計（同「啲錢用咗去邊 → 合共用咗」一致）。
 * countTopUpAsSpent=true（增值＝用咗）：增值計入、Suica 俾錢唔重複計；餘額調整唔計。
 * countTopUpAsSpent=false（增值＝轉移）：增值唔計、Suica 俾錢計入；餘額調整當用咗。
 */
function isPersonConsumptionTx(tx, { countTopUpAsSpent = true } = {}) {
  if (!tx) return false;
  if (isRepayTransaction(tx) || isLoanTransaction(tx)) return false;
  if (countTopUpAsSpent) {
    if (isWalletBalanceAdjust(tx)) return false;
    if (isWalletPayment(tx)) return false;
    return true;
  }
  if (isWalletTopUp(tx)) return false;
  return true;
}

function calcPersonConsumptionTotal(person, currency, { countTopUpAsSpent = true } = {}) {
  let total = 0;
  for (const tx of transactions) {
    if (tx.currency !== currency) continue;
    if (!isTxWithinTravelDates(tx)) continue;
    if (!isPersonConsumptionTx(tx, { countTopUpAsSpent })) continue;
    const share = getPersonShare(tx, person);
    if (isNegligibleMoney(share, currency)) continue;
    total += share;
  }
  return total;
}

function formatPersonSpentMainText(person, currency) {
  // 同「啲錢用咗去邊」預設對齊：增值＝轉移，用咗＝真消費份額，增值唔計入
  const countTopUpAsSpent = false;
  return formatMoney(
    calcPersonConsumptionTotal(person, currency, { countTopUpAsSpent }),
    currency
  );
}

function formatPersonSuicaTopUpNote(person, currency) {
  const wallet = walletByCurrency(currency);
  if (!wallet) return '';
  const { suicaTopUpTotal } = calcPersonWalletSpentBreakdown(person, currency);
  if (isNegligibleMoney(suicaTopUpTotal, currency)) return '';
  return `(${wallet.label} 增值 ${formatMoney(suicaTopUpTotal, currency)})`;
}

function getSortedCurrencyTxs(currency) {
  return transactions
    .filter((t) => t.currency === currency)
    .slice()
    .sort((a, b) => {
      const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
      const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
      const cmp = da.localeCompare(db);
      if (cmp !== 0) return cmp;
      return String(a.transaction_id || '').localeCompare(String(b.transaction_id || ''));
    });
}

/** Transactions after the last time this currency was fully settled. */
function getSettlementCycleTxs(currency) {
  const txs = getSortedCurrencyTxs(currency);
  let running = 0;
  let start = 0;
  for (let i = 0; i < txs.length; i++) {
    running += Number(txs[i].net_b_owes_a) || 0;
    if (isNegligibleMoney(running, currency)) start = i + 1;
  }
  return txs.slice(start);
}

/** Cycle (一段數) that contains this transaction — works even after settled. */
function getCycleContainingTransaction(tx) {
  if (!tx) return [];
  const currency = tx.currency;
  const txs = getSortedCurrencyTxs(currency);
  const key = getTxKey(tx);
  let start = 0;
  let running = 0;

  for (let i = 0; i < txs.length; i++) {
    running += Number(txs[i].net_b_owes_a) || 0;
    const hitZero = isNegligibleMoney(running, currency);
    const segment = txs.slice(start, i + 1);
    const contains = segment.some((t) => getTxKey(t) === key);
    if (hitZero) {
      if (contains) return segment;
      start = i + 1;
      running = 0;
    } else if (i === txs.length - 1 && contains) {
      return txs.slice(start);
    }
  }

  const open = getSettlementCycleTxs(currency);
  if (open.some((t) => getTxKey(t) === key)) return open;
  return [tx];
}

function getHelpPayColumns(tx) {
  if (isCashTransferTransaction(tx)) return { aHelpedB: 0, bHelpedA: 0 };
  const amt = Number(tx.amount) || 0;
  switch (tx.split_mode) {
    case 'FOR_A':
      return { aHelpedB: 0, bHelpedA: tx.payer === 'B' ? amt : 0 };
    case 'FOR_B':
      return { aHelpedB: tx.payer === 'A' ? amt : 0, bHelpedA: 0 };
    default:
      if (tx.payer === 'A') return { aHelpedB: amt / 2, bHelpedA: 0 };
      if (tx.payer === 'B') return { aHelpedB: 0, bHelpedA: amt / 2 };
      return { aHelpedB: 0, bHelpedA: 0 };
  }
}

function calcHelpPaidInTxs(txs) {
  let bHelpedA = 0;
  let aHelpedB = 0;
  for (const tx of txs) {
    const cols = getHelpPayColumns(tx);
    aHelpedB += cols.aHelpedB;
    bHelpedA += cols.bHelpedA;
  }
  return { bHelpedA, aHelpedB };
}

function buildHelpPayMatrixHtml(txs, currency, options = {}) {
  const rows = txs
    .map((tx) => ({ tx, ...getHelpPayColumns(tx) }))
    .filter((row) => row.aHelpedB > 0 || row.bHelpedA > 0);

  if (!rows.length) return '';

  let aTotal = 0;
  let bTotal = 0;
  const bodyRows = rows
    .map(({ tx, aHelpedB, bHelpedA }) => {
      aTotal += aHelpedB;
      bTotal += bHelpedA;
      const title = escapeHtml(getTransactionTitle(tx));
      const aCell = aHelpedB > 0 ? escapeHtml(formatMoney(aHelpedB, currency)) : '—';
      const bCell = bHelpedA > 0 ? escapeHtml(formatMoney(bHelpedA, currency)) : '—';
      const txKey = escapeHtml(getTxKey(tx));
      return `<tr class="help-pay-matrix-row" data-detail-key="${txKey}" tabindex="0" role="button" aria-label="查看詳情">
        <td class="help-pay-matrix-desc">${title}</td>
        <td class="help-pay-matrix-amt">${aCell}</td>
        <td class="help-pay-matrix-amt">${bCell}</td>
      </tr>`;
    })
    .join('');

  const helpNet = helpNetBOwesA(aTotal, bTotal);
  const netFormula = `${escapeHtml(formatBigMinusSmall(aTotal, bTotal, currency))} = ${formatNetDirectionHtml(helpNet, currency)}`;
  const netLabel = options.finalSectionFollows ? '消費對消：' : '而家要還：';

  const scrollTable = `<div class="explain-scroll-wrap explain-scroll-matrix" style="max-height:${EXPLAIN_SCROLL_MAX}px">
    <table class="help-pay-matrix" aria-label="幫俾對照表">
      <thead>
        <tr>
          <th scope="col">記錄</th>
          <th scope="col">${personImgPair('A', 'B', 'xs')}</th>
          <th scope="col">${personImgPair('B', 'A', 'xs')}</th>
        </tr>
      </thead>
      <tbody>${bodyRows}</tbody>
    </table>
  </div>`;

  const footer = `<div class="help-pay-matrix-footer">
    <div class="help-pay-matrix-total-row">
      <span>小計</span>
      <span>${escapeHtml(formatMoney(aTotal, currency))}</span>
      <span>${escapeHtml(formatMoney(bTotal, currency))}</span>
    </div>
    <div class="help-pay-matrix-net-row"><strong>${netLabel}</strong>${netFormula}</div>
  </div>`;

  return scrollTable + footer + buildExplainScrollHint(rows.length);
}

function calcHelpPaidInCycle(currency) {
  return calcHelpPaidInTxs(getSettlementCycleTxs(currency));
}

function helpNetBOwesA(aHelpedB, bHelpedA) {
  return (Number(aHelpedB) || 0) - (Number(bHelpedA) || 0);
}

/** 算式顯示：大 − 細 */
function formatBigMinusSmall(a, b, currency) {
  const larger = Math.max(Math.abs(a), Math.abs(b));
  const smaller = Math.min(Math.abs(a), Math.abs(b));
  return `${formatMoney(larger, currency)} − ${formatMoney(smaller, currency)}`;
}

function formatItemWhyLine(tx) {
  const explained = explainTransactionNet(tx);
  if (!explained.netLabel || isNegligibleMoney(explained.net, tx.currency)) {
    return null;
  }
  const title = getTransactionTitle(tx);
  const amount = formatMoney(tx.amount, tx.currency);
  const date = tx.date || '';
  const kind = isRepayTransaction(tx) ? '還錢' : isLoanTransaction(tx) ? '借錢' : getCategoryLabel(tx.category);
  return {
    title,
    meta: `${date}${date ? ' · ' : ''}${kind} · ${amount}`,
    netLabel: explained.netLabel,
    netClass: explained.netClass || '',
    key: getTxKey(tx),
  };
}

/** 還錢詳情用：搵呢筆所屬嗰一段數（已清嗰段／而家未清嗰段）。 */
function getRepayWhyCalcCycle(tx) {
  if (!tx) return [];
  const currency = tx.currency;
  const key = getTxKey(tx);
  const open = getSettlementCycleTxs(currency);
  if (open.some((t) => getTxKey(t) === key)) return open;
  return getCycleContainingTransaction(tx);
}

/**
 * 呢筆還錢獨立切片：段初 → 呢筆之前 / 呢筆本身 / 還之後欠數。
 * 唔會挾更遲嘅消費／還錢入「呢筆」故事。
 */
function getRepayIndependentSlice(tx) {
  const cycle = getRepayWhyCalcCycle(tx);
  const key = getTxKey(tx);
  const idx = cycle.findIndex((t) => getTxKey(t) === key);
  if (idx < 0) {
    const net = Number(tx.net_b_owes_a) || 0;
    return { cycle, before: [], self: tx, beforeNet: 0, afterNet: net };
  }
  const before = cycle.slice(0, idx);
  const self = cycle[idx];
  const beforeNet = before.reduce((sum, t) => sum + (Number(t.net_b_owes_a) || 0), 0);
  const afterNet = beforeNet + (Number(self.net_b_owes_a) || 0);
  return { cycle, before, self, beforeNet, afterNet };
}

/**
 * 每筆還錢獨立計：
 * ① 呢筆做咗咩
 * ② 還之前欠幾多
 * ③ 還之後欠幾多
 * ④ 若之後仲有數，註明而家最新
 */
function buildWhyCalcItemsHtml(tx) {
  if (!isRepayTransaction(tx)) return '';

  const currency = tx.currency;
  const { cycle, before, self, beforeNet, afterNet } = getRepayIndependentSlice(tx);
  const expensesBefore = before.filter(
    (t) => !isCashTransferTransaction(t) && !isNegligibleMoney(t.net_b_owes_a, currency)
  );
  const latestNet = cycle.reduce((sum, t) => sum + (Number(t.net_b_owes_a) || 0), 0);
  const payee = self.payer === 'A' ? 'B' : 'A';
  const payer = personImg(self.payer, 'inline');
  const amount = formatMoney(Math.abs(Number(self.amount) || 0), currency);
  const latestDiffers = !isNegligibleMoney(latestNet - afterNet, currency);

  let html = `<div class="detail-why-items">`;
  html += `<div class="detail-why-heading">① 呢筆做咗咩</div>`;
  html += `<div class="detail-why-calc-line is-current">
    <span class="detail-why-calc-label">${payer} 還咗 ${escapeHtml(amount)} 俾 ${personImg(payee, 'inline')}</span>
  </div>`;

  html += `<div class="detail-why-heading">② 呢筆還之前</div>`;
  if (expensesBefore.length) {
    html += `<ul class="detail-why-list">`;
    expensesBefore.forEach((item) => {
      const line = formatItemWhyLine(item);
      if (!line) return;
      html += `<li class="detail-why-row">
        <button type="button" class="detail-why-btn" data-detail-key="${escapeHtml(line.key)}">
          <span class="detail-why-main">
            <span class="detail-why-title">${escapeHtml(line.title)}</span>
            <span class="detail-why-meta">${escapeHtml(line.meta)}</span>
          </span>
          <span class="detail-why-net ${line.netClass}">${line.netLabel}</span>
        </button>
      </li>`;
    });
    html += `</ul>`;
    html += `<div class="detail-why-calc-note">只列到呢筆之前會產生欠數嘅消費；更早嘅還錢已計入當時欠數</div>`;
  } else {
    html += `<p class="detail-why-empty">呢筆之前未有要互相還嘅消費（或淨係有更早還錢）</p>`;
  }
  html += `<div class="detail-why-calc-line">
    <span class="detail-why-calc-label">當時欠數</span>
    <span class="detail-why-calc-value">${formatNetDirectionHtml(beforeNet, currency)}</span>
  </div>`;

  html += `<div class="detail-why-heading">③ 呢筆還之後</div>`;
  html += `<div class="detail-why-result"><strong>變成：</strong>${formatNetDirectionHtml(afterNet, currency)}</div>`;

  if (latestDiffers) {
    html += `<div class="detail-why-calc-note">之後仲有消費／還錢。而家最新：${formatNetDirectionHtml(latestNet, currency)}</div>`;
  }

  html += `</div>`;
  return html;
}

/** 總覽「邊個幫邊個俾」：未有互相幫俾時嘅空狀態。 */
function helpPayEmptyHtml() {
  return summaryLedgerMessage(`${personImg('A', 'inline')} 同 ${personImg('B', 'inline')} 暫時未有互相幫俾`);
}

/** 總覽「邊個幫邊個俾」：每行一條，避免金額換行。 */
function helpPayText(bHelpedA, aHelpedB, currency) {
  const rows = [];
  if (aHelpedB > 0) {
    rows.push(summaryLedgerRow(
      `${personImg('A', 'inline')} 幫 ${personImg('B', 'inline')} 俾咗：`,
      moneyFigHtml(aHelpedB, currency),
    ));
  }
  if (bHelpedA > 0) {
    rows.push(summaryLedgerRow(
      `${personImg('B', 'inline')} 幫 ${personImg('A', 'inline')} 俾咗：`,
      moneyFigHtml(bHelpedA, currency),
    ));
  }
  if (!rows.length) return '';

  const helpNet = helpNetBOwesA(aHelpedB, bHelpedA);
  if (isNegligibleMoney(helpNet, currency)) return rows.join('');

  if (helpNet > 0) {
    rows.push(summaryLedgerRow(
      `${personImg('B', 'inline')} 要還俾 ${personImg('A', 'inline')}：`,
      moneyFigHtml(helpNet, currency),
      'summary-ledger-row-total',
    ));
  } else {
    rows.push(summaryLedgerRow(
      `${personImg('A', 'inline')} 要還俾 ${personImg('B', 'inline')}：`,
      moneyFigHtml(Math.abs(helpNet), currency),
      'summary-ledger-row-total',
    ));
  }

  return rows.join('');
}

function getDebtInfo(currency) {
  const net = calcSummary().net[currency];
  if (isNegligibleMoney(net, currency)) return null;
  const exactAmount = Math.abs(net);
  const displayAmount = roundMoney(exactAmount, currency);
  if (net > 0) {
    return { payer: 'B', payee: 'A', amount: displayAmount, exactAmount };
  }
  return { payer: 'A', payee: 'B', amount: displayAmount, exactAmount };
}

function pickRepayCurrency() {
  if (currencyView === 'jpy') return 'JPY';
  if (currencyView === 'hkd') return 'HKD';
  if (currencyView === 'krw') return 'KRW';
  if (getDebtInfo('JPY')) return 'JPY';
  if (getDebtInfo('HKD')) return 'HKD';
  if (getDebtInfo('KRW')) return 'KRW';
  return 'JPY';
}

function settlementLedgerHtml(netAmount, currency) {
  if (isNegligibleMoney(netAmount, currency)) {
    return summaryLedgerMessage('🎉 而家大家唔欠，條數清晒！');
  }
  if (netAmount > 0) {
    return summaryLedgerRow(
      `${personImg('B', 'inline')} 要還俾 ${personImg('A', 'inline')}：`,
      moneyFigHtml(netAmount, currency, 'money-debt'),
    );
  }
  return summaryLedgerRow(
    `${personImg('A', 'inline')} 要還俾 ${personImg('B', 'inline')}：`,
    moneyFigHtml(Math.abs(netAmount), currency, 'money-debt'),
  );
}

function settlementText(netAmount, currency) {
  if (isNegligibleMoney(netAmount, currency)) {
    return {
      text: '🎉 而家大家唔欠，條數清晒！',
      html: '🎉 而家大家唔欠，條數清晒！',
      balanced: true,
    };
  }
  if (netAmount > 0) {
    return {
      text: `${personName('B')} 要還俾 ${personName('A')}：${formatMoney(netAmount, currency)}`,
      html: `${personImg('B', 'inline')} 要還俾 ${personImg('A', 'inline')}：${moneyFigHtml(netAmount, currency, 'money-debt')}`,
      balanced: false,
    };
  }
  return {
    text: `${personName('A')} 要還俾 ${personName('B')}：${formatMoney(Math.abs(netAmount), currency)}`,
    html: `${personImg('A', 'inline')} 要還俾 ${personImg('B', 'inline')}：${moneyFigHtml(Math.abs(netAmount), currency, 'money-debt')}`,
    balanced: false,
  };
}

function explainTransactionNet(tx) {
  const amount = escapeHtml(formatMoney(tx.amount, tx.currency));
  const half = escapeHtml(formatMoney(tx.amount / 2, tx.currency));
  const payer = personImg(tx.payer, 'inline');
  const split = SPLIT_LABELS[tx.split_mode] || tx.split_mode;

  let formula = '';
  if (isRepayTransaction(tx)) {
    const payee = personImg(tx.payer === 'A' ? 'B' : 'A', 'inline');
    formula = `${payer} 還咗 ${amount} 俾 ${payee}（唔計入消費，淨係用嚟還數）`;
  } else if (isLoanTransaction(tx)) {
    const payee = personImg(getLoanBorrower(tx), 'inline');
    formula = `${payer} 借咗 ${amount} 現金俾 ${payee}（唔計消費，淨係增加欠數）`;
  } else switch (tx.split_mode) {
    case 'FOR_A':
      formula =
        tx.payer === 'A'
          ? `${personImg('A', 'inline')} 自己嘅嘢，自己俾 → 唔使互相還`
          : `${payer} 幫 ${personImg('A', 'inline')} 俾咗 ${amount} → ${personImg('A', 'inline')} 要還返 ${payer}`;
      break;
    case 'FOR_B':
      formula =
        tx.payer === 'B'
          ? `${personImg('B', 'inline')} 自己嘅嘢，自己俾 → 唔使互相還`
          : `${payer} 幫 ${personImg('B', 'inline')} 俾咗 ${amount} → ${personImg('B', 'inline')} 要還返 ${payer}`;
      break;
    default:
      formula =
        tx.payer === 'A'
          ? `${payer} 先俾 ${amount}，一人一半 → ${personImg('B', 'inline')} 要還一半 ${half}`
          : `${payer} 先俾 ${amount}，一人一半 → ${personImg('A', 'inline')} 要還一半 ${half}`;
  }

  const net = tx.net_b_owes_a;
  let netClass = '';
  let netLabel = '';
  if (isRepayTransaction(tx)) {
    if (net > 0) {
      netClass = 'positive';
      netLabel = `${personImg('A', 'inline')} 還咗 ${escapeHtml(formatMoney(Math.abs(net), tx.currency))}`;
    } else if (net < 0) {
      netClass = 'negative';
      netLabel = `${personImg('B', 'inline')} 還咗 ${escapeHtml(formatMoney(Math.abs(net), tx.currency))}`;
    }
  } else if (isLoanTransaction(tx)) {
    if (net > 0) {
      netClass = 'positive';
      netLabel = `${personImg('B', 'inline')} 欠 ${personImg('A', 'inline')} ${escapeHtml(formatMoney(Math.abs(net), tx.currency))}`;
    } else if (net < 0) {
      netClass = 'negative';
      netLabel = `${personImg('A', 'inline')} 欠 ${personImg('B', 'inline')} ${escapeHtml(formatMoney(Math.abs(net), tx.currency))}`;
    }
  } else if (net > 0) {
    netClass = 'positive';
    netLabel = `${personImg('B', 'inline')} 欠 ${personImg('A', 'inline')} ${escapeHtml(formatMoney(net, tx.currency))}`;
  } else if (net < 0) {
    netClass = 'negative';
    netLabel = `${personImg('A', 'inline')} 欠 ${personImg('B', 'inline')} ${escapeHtml(formatMoney(Math.abs(net), tx.currency))}`;
  }

  return { formula, net, netClass, netLabel, split };
}

function buildTransactionDetailHtml(tx) {
  const { formula, netClass, netLabel } = explainTransactionNet(tx);
  const payerLabel = personImg(tx.payer, 'inline');
  const timePart = tx.time ? ` · ${formatRecordTime(tx.time)}` : '';
  const desc = getTransactionTitle(tx);
  const displayDesc = getDisplayDescription(tx);
  const showDesc = !isCashTransferTransaction(tx) && displayDesc && displayDesc !== desc;
  const curClass = tx.currency === 'JPY' ? 'jpy' : tx.currency === 'KRW' ? 'krw' : 'hkd';
  const isRepay = isRepayTransaction(tx);
  const isLoan = isLoanTransaction(tx);
  const emojiHtml = transactionIconHtml(tx, 'detail');
  const splitHtml = splitTagHtml(tx);
  const rawDesc = String(tx.description || '').trim();

  let html = `
    <div class="detail-hero">
      <span class="detail-emoji">${emojiHtml}</span>
      <div class="detail-hero-text">
        <div class="detail-title">${escapeHtml(desc)}</div>
        <div class="detail-amount ${curClass}">${formatMoney(tx.amount, tx.currency)}</div>
      </div>
    </div>
    <dl class="detail-grid">
      <dt>${uiIconHtml('date', 'label')} 日期</dt>
      <dd>${escapeHtml(tx.date)}${escapeHtml(timePart)}</dd>
      <dt>${uiIconHtml('tag', 'label')} 分類</dt>
      <dd>${escapeHtml(getCategoryLabel(tx.category))}</dd>`;

  if (showDesc) {
    html += `
      <dt>${uiIconHtml('notes', 'label')} 描述</dt>
      <dd>${escapeHtml(displayDesc)}</dd>`;
  }

  if (!isCashTransferTransaction(tx)) {
    const detailWallet = walletForTx(tx);
    const payLabel = detailWallet && isWalletPayment(tx, detailWallet) && !isWalletBalanceAdjust(tx, detailWallet)
      ? `${walletIconHtml(detailWallet)} ${detailWallet.label}`
      : detailWallet && isWalletCredit(tx, detailWallet)
        ? `${walletIconHtml(detailWallet)} ${detailWallet.label} 餘額調整`
        : detailWallet && isWalletTopUp(tx, detailWallet)
          ? `現金增值 ${detailWallet.label}`
          : detailWallet && isWalletBalanceAdjust(tx, detailWallet)
            ? `${walletIconHtml(detailWallet)} ${detailWallet.label} 餘額調整`
            : '現金／其他';
    html += `
      <dt>💳 點樣俾</dt>
      <dd>${payLabel}</dd>`;
  }

  const location = getLocationText(tx);
  if (location) {
    const mapsUrl = locationMapsUrl(location);
    html += `
      <dt>📍 地點</dt>
      <dd><a class="detail-location-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(location)}</a></dd>`;
  }

  html += `
      <dt>${uiIconHtml('creditCard', 'label')} 邊個俾錢</dt>
      <dd>${payerLabel}</dd>
      <dt>${uiIconHtml('expense', 'label')} 樣嘢點計</dt>
      <dd>${splitHtml}</dd>`;

  if (isRepay || isLoan) {
    html += `
      <dt>📌 備註</dt>
      <dd>${rawDesc ? escapeHtml(rawDesc) : '—'}</dd>`;
  } else {
    html += `
      <dt>${personImg('A', 'inline')} 分攤</dt>
      <dd>${moneyFigHtml(tx.a_share, tx.currency)}</dd>
      <dt>${personImg('B', 'inline')} 分攤</dt>
      <dd>${moneyFigHtml(tx.b_share, tx.currency)}</dd>`;
  }

  html += `</dl>`;

  if (isRepay) {
    html += `
    <div class="detail-formula">
      <div class="detail-formula-label">點解咁計</div>
      <div class="detail-formula-text">${formula}</div>`;
    if (netLabel) {
      html += `<div class="explain-step-net ${netClass}">${netLabel}</div>`;
    }
    html += buildWhyCalcItemsHtml(tx);
    html += '</div>';
  } else if (isLoan) {
    html += `
    <div class="detail-formula">
      <div class="detail-formula-label">點解咁計</div>
      <div class="detail-formula-text">${formula}</div>`;
    if (netLabel) {
      html += `<div class="explain-step-net ${netClass}">${netLabel}</div>`;
    }
    html += '</div>';
  }

  return html;
}


/* ===== 記錄俾錢 preview：撳記錄先出預覽（紀錄詳情樣），入面可改，確認先儲存，取消唔儲存 ===== */
let expensePreviewError = '';

function collectExpenseDraft() {
  expensePreviewError = '';
  const fail = (msg) => { expensePreviewError = msg; return null; };
  const form = new FormData(els.expenseForm);
  const category = resolveCategory($('#expense-category'), $('#expense-custom-category'));
  if (!category) return fail('請輸入自定分類名稱');

  const topUpWallet = walletByCategory(category);
  const paymentMethod =
    topUpWallet ? PAYMENT_CASH : getExpensePaymentMethodValue('expense');
  const payWallet = walletByPayment(paymentMethod);
  let currency = $('#expense-currency').value;
  const payer = $('#expense-payer').value === 'B' ? 'B' : 'A';
  let splitMode = getExpenseSplitModeValue('expense');
  if (topUpWallet) {
    currency = topUpWallet.currency;
  } else if (payWallet) {
    currency = payWallet.currency;
  }
  if (topUpWallet) {
    if (splitMode === 'SPLIT_5050') splitMode = selfSplitForPayer(payer);
  }
  const rawDescription = String(form.get('description') || '').trim();
  const description = payWallet
    ? encodeWalletPayDescription(payWallet, rawDescription)
    : stripWalletMarkers(rawDescription);

  const tx = {
    date: form.get('date') || $('#expense-date')?.value || '',
    category,
    description,
    currency,
    amount: parseMoneyValue(form.get('amount')),
    payer,
    split_mode: splitMode,
    payment_method: paymentMethod,
    time: nowLocalTimeHM(),
  };

  if (!tx.date) return fail('請揀日期');
  if (!(tx.amount > 0)) return fail('請填寫有效金額');

  if (payWallet) {
    const walletPayer = tx.payer === 'B' ? 'B' : 'A';
    const wallet = calcWallet(payWallet, walletPayer);
    if (tx.amount - wallet.balance > moneyEpsilon(payWallet.currency)) {
      openWalletAdjustModal(walletPayer, payWallet, tx.amount);
      return fail(
        `${personName(walletPayer)} 嘅 ${payWallet.label} 餘額不足（而家 ${formatMoney(wallet.balance, payWallet.currency)}），改返真餘額先`
      );
    }
  }

  const extras = getPartialExtras('expense');
  const partialHalf =
    canUseExpensePartialExtras('expense') && extras.half > 0 ? extras.half : 0;
  const partialForOther =
    canUseExpensePartialExtras('expense') && extras.forOther > 0
      ? extras.forOther
      : 0;
  const partialAmount = partialHalf || partialForOther;
  const selfPart = partialAmount > 0 ? tx.amount - partialAmount : tx.amount;
  if (partialAmount > 0) {
    if (selfPart <= moneyEpsilon(currency)) {
      return fail(partialForOther > 0 ? '部分金額要小過總金額' : '一人一半總額要小過總金額');
    }
    if (partialAmount >= tx.amount - moneyEpsilon(currency)) {
      return fail(partialForOther > 0 ? '部分金額要小過總金額' : '一人一半總額要小過總金額');
    }
  }

  const otherPerson = expenseOtherPerson(payer);
  const txsToCreate =
    partialHalf > 0
      ? [
          { ...tx, amount: selfPart, split_mode: selfSplitForPayer(payer) },
          { ...tx, amount: partialHalf, split_mode: 'SPLIT_5050' },
        ]
      : partialForOther > 0
        ? [
            { ...tx, amount: selfPart, split_mode: selfSplitForPayer(payer) },
            { ...tx, amount: partialForOther, split_mode: selfSplitForPayer(otherPerson) },
          ]
        : [tx];

  return { tx, txsToCreate };
}

const PREVIEW_CURRENCY_LABELS = { JPY: 'JPY 日圓', HKD: 'HKD 港幣', KRW: 'KRW 韓圜' };
const PREVIEW_PAYMENT_LABELS = { '': '現金／其他', SUICA: 'Suica', WOWPASS: 'WOWPASS' };
let expensePreviewEditField = null;
let expensePreviewEditValue = null;

function previewRow(field, label, valueHtml) {
  return `<button type="button" class="preview-row" data-preview-field="${field}" aria-label="修改${label}">
    <span class="preview-row-label">${label}</span>
    <span class="preview-row-value">${valueHtml}</span>
    <span class="preview-row-chevron" aria-hidden="true">›</span>
  </button>`;
}

function renderExpensePreview(draft) {
  const body = $('#expense-preview-body');
  if (!body || !draft) return;
  const tx = enrichTransaction({ ...draft.tx });
  const desc = stripWalletMarkers($('#expense-description')?.value || '');
  const splitLabel = tx.split_mode === 'SPLIT_5050' ? '一人一半'
    : `${personName(tx.split_mode === 'FOR_B' ? 'B' : 'A')}自己嘅`;
  let html = `
    <button type="button" class="preview-hero" data-preview-field="amount" aria-label="修改金額">
      <span class="preview-hero-icon">${transactionIconHtml(tx, 'detail')}</span>
      <span class="preview-hero-text">
        <span class="preview-hero-title">${escapeHtml(getTransactionTitle(tx))}</span>
        <span class="preview-hero-amount">${formatMoney(tx.amount, tx.currency)}</span>
        <span class="preview-hero-cn">${escapeHtml(chineseMoneyText(tx.amount, tx.currency))}</span>
      </span>
      <span class="preview-row-chevron" aria-hidden="true">›</span>
    </button>
    <div class="preview-rows">
      ${previewRow('date', '日期', escapeHtml(tx.date))}
      ${previewRow('category', '分類', escapeHtml(getCategoryLabel(tx.category)))}
      ${previewRow('description', '項目描述', desc ? escapeHtml(desc) : '<span class="preview-row-empty">未填</span>')}
      ${previewRow('currency', '幣別', escapeHtml(PREVIEW_CURRENCY_LABELS[tx.currency] || tx.currency))}
      ${previewRow('payer', '邊個俾錢', `${personImg(tx.payer, 'inline')} ${escapeHtml(personName(tx.payer))}`)}
      ${previewRow('split', '樣嘢點計', escapeHtml(splitLabel))}
      ${previewRow('payment', '點樣俾', escapeHtml(PREVIEW_PAYMENT_LABELS[tx.payment_method || ''] || tx.payment_method))}
      <div class="preview-row preview-row-static">
        <span class="preview-row-label">分攤</span>
        <span class="preview-row-value">${personImg('A', 'inline')} ${moneyFigHtml(tx.a_share, tx.currency)}　${personImg('B', 'inline')} ${moneyFigHtml(tx.b_share, tx.currency)}</span>
      </div>
    </div>`;
  if (draft.txsToCreate.length > 1) {
    const parts = draft.txsToCreate
      .map((item) => `${formatMoney(item.amount, item.currency)}（${SPLIT_LABELS[item.split_mode] || item.split_mode}）`)
      .join(' + ');
    html += `<p class="expense-preview-split-note">確認後會拆成 ${draft.txsToCreate.length} 筆：${escapeHtml(parts)}</p>`;
  }
  body.innerHTML = html;
  body.querySelectorAll('[data-preview-field]').forEach((el) => {
    el.addEventListener('click', () => openExpensePreviewEdit(el.dataset.previewField));
  });
  const err = $('#expense-preview-error');
  if (err) { err.textContent = ''; err.classList.add('hidden'); }
}

function previewEditOptions(field) {
  if (field === 'category') {
    return CATEGORY_PICKER_GROUPS.flatMap((g) => g.items.map((i) => ({ value: i.value, label: i.label })));
  }
  if (field === 'currency') return Object.entries(PREVIEW_CURRENCY_LABELS).map(([value, label]) => ({ value, label }));
  if (field === 'payer') return [{ value: 'A', label: personName('A') }, { value: 'B', label: personName('B') }];
  if (field === 'split') return [
    { value: 'SPLIT_5050', label: '一人一半' },
    { value: 'FOR_A', label: `${personName('A')}自己嘅` },
    { value: 'FOR_B', label: `${personName('B')}自己嘅` },
  ];
  if (field === 'payment') return Object.entries(PREVIEW_PAYMENT_LABELS).map(([value, label]) => ({ value, label }));
  return null;
}

const PREVIEW_FIELD_META = {
  amount: { title: '金額', inputId: 'preview-amount' },
  date: { title: '日期', inputId: 'preview-date' },
  category: { title: '分類', inputId: 'preview-category' },
  description: { title: '項目描述', inputId: 'preview-description' },
  currency: { title: '幣別', inputId: 'preview-currency' },
  payer: { title: '邊個俾錢', inputId: 'preview-payer' },
  split: { title: '樣嘢點計', inputId: 'preview-split-mode' },
  payment: { title: '點樣俾', inputId: 'preview-payment-method' },
};

function openExpensePreviewEdit(field) {
  const meta = PREVIEW_FIELD_META[field];
  if (!meta) return;
  expensePreviewEditField = field;
  expensePreviewEditValue = $('#' + meta.inputId)?.value ?? '';
  $('#expense-preview-edit-title').textContent = `修改${meta.title}`;
  const err = $('#expense-preview-edit-error');
  if (err) { err.textContent = ''; err.classList.add('hidden'); }
  const body = $('#expense-preview-edit-body');
  const options = previewEditOptions(field);
  if (options) {
    body.innerHTML = `<div class="preview-edit-chips">${options.map((o) =>
      `<button type="button" class="preview-edit-chip${o.value === expensePreviewEditValue ? ' is-selected' : ''}" data-edit-value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</button>`
    ).join('')}</div>` + (field === 'category'
      ? `<label id="preview-edit-custom-row" class="preview-edit-label${expensePreviewEditValue === CUSTOM_CATEGORY ? '' : ' hidden'}">自定分類名稱
           <input type="text" id="preview-edit-custom" placeholder="例：溫泉、門票" value="${escapeHtml($('#preview-custom-category')?.value || '')}">
         </label>` : '');
    body.querySelectorAll('[data-edit-value]').forEach((chip) => {
      chip.addEventListener('click', () => {
        expensePreviewEditValue = chip.dataset.editValue;
        body.querySelectorAll('.preview-edit-chip').forEach((c) => c.classList.toggle('is-selected', c === chip));
        $('#preview-edit-custom-row')?.classList.toggle('hidden', expensePreviewEditValue !== CUSTOM_CATEGORY);
      });
    });
  } else if (field === 'date') {
    body.innerHTML = `<input type="date" id="preview-edit-input" class="preview-edit-input" value="${escapeHtml(expensePreviewEditValue)}">`;
  } else if (field === 'amount') {
    body.innerHTML = `<input type="text" inputmode="decimal" pattern="[0-9]*[.]?[0-9]*" autocomplete="off" id="preview-edit-input" class="preview-edit-input" value="${escapeHtml(expensePreviewEditValue)}">`;
  } else {
    body.innerHTML = `<input type="text" id="preview-edit-input" class="preview-edit-input" placeholder="例：叙叙苑燒肉、地鐵" value="${escapeHtml(expensePreviewEditValue)}">`;
  }
  openModal($('#expense-preview-edit-modal'));
  const input = $('#preview-edit-input') || $('#preview-edit-custom');
  if (input && !$('#preview-edit-custom-row')?.classList.contains('hidden')) {
    setTimeout(() => { input.focus(); input.select?.(); }, 60);
  }
}

function closeExpensePreviewEdit() {
  expensePreviewEditField = null;
  closeModal($('#expense-preview-edit-modal'));
}

function doneExpensePreviewEdit() {
  const field = expensePreviewEditField;
  const meta = PREVIEW_FIELD_META[field];
  if (!meta) return closeExpensePreviewEdit();
  const input = $('#preview-edit-input');
  const value = input ? input.value : expensePreviewEditValue;
  if (field === 'amount' && !(parseMoneyValue(value) > 0)) {
    const err = $('#expense-preview-edit-error');
    if (err) { err.textContent = '請填寫有效金額'; err.classList.remove('hidden'); }
    return;
  }
  if (field === 'date' && !value) {
    const err = $('#expense-preview-edit-error');
    if (err) { err.textContent = '請揀日期'; err.classList.remove('hidden'); }
    return;
  }
  const target = $('#' + meta.inputId);
  if (target) target.value = value;
  if (field === 'category') {
    const custom = $('#preview-custom-category');
    if (custom) custom.value = value === CUSTOM_CATEGORY ? ($('#preview-edit-custom')?.value || '') : '';
  }
  closeExpensePreviewEdit();
  refreshExpensePreview();
}

function populateExpensePreviewFields(draft) {
  const categorySelect = $('#preview-category');
  if (categorySelect && !categorySelect.options.length) {
    CATEGORY_PICKER_GROUPS.forEach((group) => {
      group.items.forEach((item) => {
        const opt = document.createElement('option');
        opt.value = item.value;
        opt.textContent = item.label;
        categorySelect.appendChild(opt);
      });
    });
  }
  const formCategory = $('#expense-category')?.value || '';
  const isCustom = formCategory === CUSTOM_CATEGORY || !getCategoryPickerItem(formCategory);
  if (categorySelect) categorySelect.value = isCustom ? CUSTOM_CATEGORY : formCategory;
  const customRow = $('#preview-custom-category-row');
  const customInput = $('#preview-custom-category');
  if (customInput) {
    customInput.value = isCustom
      ? ($('#expense-custom-category')?.value || draft.tx.category || '')
      : '';
  }
  customRow?.classList.toggle('hidden', !isCustom);

  $('#preview-amount').value = $('#expense-amount')?.value || '';
  $('#preview-date').value = draft.tx.date || '';
  $('#preview-description').value = stripWalletMarkers($('#expense-description')?.value || '');
  $('#preview-currency').value = draft.tx.currency;
  $('#preview-payer').value = draft.tx.payer;
  $('#preview-split-mode').value = draft.tx.split_mode;
  $('#preview-payment-method').value = draft.tx.payment_method || PAYMENT_CASH;
}

/* 將 preview 入面嘅修改寫返去原本表單，取消之後表單保留最新值，確認就用同一條 save path */
function syncExpensePreviewToForm() {
  const amountInput = $('#expense-amount');
  const previewAmount = $('#preview-amount')?.value ?? '';
  if (amountInput && amountInput.value !== previewAmount) {
    amountInput.value = previewAmount;
    const extras = getPartialExtras('expense');
    if (extras.half > 0 || extras.forOther > 0) clearAllExpensePartialExtras('expense');
  }
  setFormDateValue('expense-date', $('#preview-date')?.value || '');
  const descInput = $('#expense-description');
  if (descInput) descInput.value = $('#preview-description')?.value || '';

  const categorySelect = $('#preview-category');
  const categoryInput = $('#expense-category');
  const customInput = $('#expense-custom-category');
  if (categorySelect && categoryInput) {
    categoryInput.value = categorySelect.value;
    if (customInput) {
      customInput.value =
        categorySelect.value === CUSTOM_CATEGORY
          ? ($('#preview-custom-category')?.value || '')
          : '';
    }
    $('#expense-custom-category-row')?.classList.toggle(
      'hidden',
      categorySelect.value !== CUSTOM_CATEGORY
    );
    const wrap = getCategoryPickerWrap('expense-category');
    syncCategoryPickerTrigger(wrap, categorySelect.value);
    const picker = wrap?.querySelector('.category-picker');
    if (picker) syncCategoryPicker(picker, categorySelect.value);
  }
  $('#preview-custom-category-row')?.classList.toggle(
    'hidden',
    categorySelect?.value !== CUSTOM_CATEGORY
  );

  setExpenseEssentials('expense', {
    currency: $('#preview-currency')?.value,
    payer: $('#preview-payer')?.value,
    split: $('#preview-split-mode')?.value,
    payment: $('#preview-payment-method')?.value ?? PAYMENT_CASH,
  });
  updateMoneyPrefix($('#expense-amount-prefix'), $('#expense-currency')?.value);
  applyExpenseCategoryConstraints('expense', {
    onCurrencyChange: (currency) => updateMoneyPrefix($('#expense-amount-prefix'), currency),
  });
}

function refreshExpensePreview() {
  syncExpensePreviewToForm();
  const draft = collectExpenseDraft();
  const err = $('#expense-preview-error');
  if (!draft) {
    if (err) { err.textContent = expensePreviewError; err.classList.remove('hidden'); }
    return null;
  }
  renderExpensePreview(draft);
  return draft;
}

function openExpensePreview() {
  if (isMutating) return;
  const draft = collectExpenseDraft();
  if (!draft) {
    showToast(expensePreviewError, 'error');
    return;
  }
  populateExpensePreviewFields(draft);
  renderExpensePreview(draft);
  openModal(els.expensePreviewModal);
}

async function confirmExpensePreview() {
  const draft = refreshExpensePreview();
  if (!draft) {
    showToast(expensePreviewError, 'error');
    return;
  }
  if (!beginMutation()) return;
  closeModal(els.expensePreviewModal);
  const txsToCreate = draft.txsToCreate;
  try {
    await withSubmitLoading(async () => {
      let location = '';
      try {
        location = await captureCurrentLocation();
      } catch (_) {}
      txsToCreate.forEach((item) => enqueueCreate({ ...item, location }));
    });

    els.expenseForm.reset();
    setFormDateValue('expense-date', todayISO());
    setCategoryPickerOpen(getCategoryPickerWrap('expense-category'), false);
    $('#expense-custom-category').value = '';
    clearAllExpensePartialExtras('expense');
    applySettingsToExpenseForm();
    showToast(
      `${uiIconHtml('success', 'btn')} 已新增${txsToCreate.length > 1 ? ` ${txsToCreate.length} 筆` : ''}`,
      'success'
    );
    SyncManager.scheduleSync();
    onRecordSyncComplete();
  } finally {
    endMutation();
  }
}

function showDetailContent(key) {
  const tx = findTransactionByKey(key);
  if (!tx) {
    dismissDetailModal();
    return;
  }

  detailModalKey = key;
  $('#detail-modal-body').innerHTML = buildTransactionDetailHtml(tx);
  bindDetailTriggers($('#detail-modal-body'));
  const closeBtn = els.detailModal.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.setAttribute('aria-label', detailModalStack.length ? '返回上一層詳情' : '關閉');
  }
  if (els.detailModal.classList.contains('hidden')) {
    openModal(els.detailModal);
  }
}

function openDetailModal(key) {
  const isOpen = !els.detailModal.classList.contains('hidden');
  if (isOpen && detailModalKey && detailModalKey !== key) {
    detailModalStack.push(detailModalKey);
  } else if (!isOpen) {
    detailModalStack = [];
  }
  showDetailContent(key);
}

function dismissDetailModal() {
  detailModalStack = [];
  detailModalKey = null;
  closeModal(els.detailModal);
}

/** 有上一層詳情就返回；否則關閉 modal */
function closeDetailModal() {
  if (detailModalStack.length) {
    const prevKey = detailModalStack.pop();
    showDetailContent(prevKey);
    return;
  }
  dismissDetailModal();
}

function bindDetailTriggers(container) {
  if (!container) return;
  container.querySelectorAll('[data-detail-key]').forEach((el) => {
    const open = () => openDetailModal(el.dataset.detailKey);
    el.addEventListener('click', (e) => {
      if (e.target.closest('.edit-btn, .tx-location-link')) return;
      open();
    });
    if (el.classList.contains('transaction-item') || el.classList.contains('help-pay-matrix-row')) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    }
  });
}

function buildExplainScrollHint(count) {
  if (count <= 5) return '';
  return `<div class="explain-scroll-hint">共 ${count} 筆 · 向下滑查看更多 ↓</div>`;
}

function buildExplainSectionTotal(txs, currency, section) {
  if (!txs.length) return '';
  let label = '';
  let verb = '';
  if (section === 'loan') {
    label = '借咗幾多';
    verb = '借咗';
  }
  if (section === 'repay') {
    label = '總共還咗幾多';
    verb = '還咗';
  }
  if (!label) return '';

  const totals = { 'A-B': 0, 'B-A': 0 };
  for (const tx of txs) {
    const amount = Number(tx.amount) || 0;
    const from = tx.payer;
    const to = section === 'loan' ? getLoanBorrower(tx) : from === 'A' ? 'B' : 'A';
    const key = `${from}-${to}`;
    totals[key] = (totals[key] || 0) + amount;
  }

  const flows = [];
  if (totals['A-B'] > 0 && !isNegligibleMoney(totals['A-B'], currency)) {
    flows.push({ from: 'A', to: 'B', amount: totals['A-B'] });
  }
  if (totals['B-A'] > 0 && !isNegligibleMoney(totals['B-A'], currency)) {
    flows.push({ from: 'B', to: 'A', amount: totals['B-A'] });
  }
  if (!flows.length) return '';

  const rows = flows
    .map(
      (flow) =>
        `<div class="explain-section-total-row">${personImg(flow.from, 'inline')}<span class="explain-section-total-verb">${verb} ${escapeHtml(formatMoney(flow.amount, currency))} 俾</span>${personImg(flow.to, 'inline')}</div>`
    )
    .join('');

  return `<div class="explain-section-total">
    <div class="explain-section-total-label">${escapeHtml(label)}</div>
    ${rows}
  </div>`;
}

function renderExplainStepList(txs, cur, section) {
  let itemsHtml = '';
  txs.forEach((tx) => {
    itemsHtml += renderExplainStepItem(tx);
  });

  return `<div class="explain-scroll-wrap" style="max-height:${EXPLAIN_SCROLL_MAX}px">
    <ol class="explain-steps" aria-label="${cur} ${section} 明細">${itemsHtml}</ol>
  </div>${buildExplainSectionTotal(txs, cur, section)}${buildExplainScrollHint(txs.length)}`;
}

function renderExplainStepItem(tx) {
  const { netClass, netLabel } = explainTransactionNet(tx);
  const txKey = escapeHtml(getTxKey(tx));

  if (isRepayTransaction(tx)) {
    const payee = tx.payer === 'A' ? 'B' : 'A';
    const repayIcon = categoryIconHtml('還錢', 'repay-lg', '還錢') || '';
    const amountHtml = moneyFigHtml(tx.amount, tx.currency, 'money-repay-amount');
    const brand = `<span class="explain-step-repay-brand">${repayIcon}<span class="explain-step-tag explain-step-tag-repay">還錢</span></span>`;
    const flow = `<span class="explain-step-repay-flow">${personImg(tx.payer, 'inline')}<span class="explain-step-repay-text">還咗 ${amountHtml} 俾</span>${personImg(payee, 'inline')}</span>`;
    return `<li class="explain-step-item explain-step-item-repay">
    <button type="button" class="explain-step-btn explain-step-btn-repay" data-detail-key="${txKey}" aria-label="查看還錢詳情">
      <span class="explain-step-desc explain-step-repay-line">${brand}${flow}</span>
      <span class="explain-step-chevron" aria-hidden="true">›</span>
    </button>
  </li>`;
  }

  const tag = isLoanTransaction(tx)
    ? '<span class="explain-step-tag explain-step-tag-loan">借錢</span>'
    : '';
  const desc = isLoanTransaction(tx)
    ? `${personImg(tx.payer, 'inline')} 借咗 ${escapeHtml(formatMoney(tx.amount, tx.currency))} 俾 ${personImg(getLoanBorrower(tx), 'inline')}`
    : escapeHtml(getTransactionTitle(tx));
  return `<li class="explain-step-item">
    <button type="button" class="explain-step-btn" data-detail-key="${txKey}" aria-label="查看詳情">
      <span class="explain-step-desc">${tag}${desc}</span>
      <span class="explain-step-net ${netClass}">${netLabel}</span>
      <span class="explain-step-chevron" aria-hidden="true">›</span>
    </button>
  </li>`;
}

function formatNetDirection(amount, currency) {
  if (isNegligibleMoney(amount, currency)) {
    return `大家唔欠 ${formatMoney(0, currency)}`;
  }
  if (amount > 0) {
    return `${personName('B')} 要還俾 ${personName('A')} ${formatMoney(amount, currency)}`;
  }
  return `${personName('A')} 要還俾 ${personName('B')} ${formatMoney(Math.abs(amount), currency)}`;
}

function formatNetDirectionHtml(amount, currency) {
  if (isNegligibleMoney(amount, currency)) {
    return `大家唔欠 ${moneyFigHtml(0, currency)}`;
  }
  if (amount > 0) {
    return `${personImg('B', 'inline')} 要還俾 ${personImg('A', 'inline')} ${moneyFigHtml(amount, currency)}`;
  }
  return `${personImg('A', 'inline')} 要還俾 ${personImg('B', 'inline')} ${moneyFigHtml(Math.abs(amount), currency)}`;
}

/** 本段 cycle 實際欠數（同 calcSummary net，只計現時未清段） */
function calcCycleNet(cycleTxs) {
  return cycleTxs.reduce((sum, t) => sum + (Number(t.net_b_owes_a) || 0), 0);
}

/** 還錢對欠數嘅 net 影響（有方向） */
function calcRepayNetEffect(repayTxs) {
  return repayTxs.reduce((sum, tx) => sum + (Number(tx.net_b_owes_a) || 0), 0);
}

/**
 * 還錢前 ± 還錢影響 = 而家仲欠
 * 用 net 方向決定 +/−，確保算式一定平衡（唔再用金額硬減）。
 */
function formatRemainAfterRepayFormula(cycleTxs, currency, repayTxs = []) {
  const cycleNet = calcCycleNet(cycleTxs);
  if (isNegligibleMoney(cycleNet, currency)) return '';

  const repaidNetEffect = calcRepayNetEffect(repayTxs);
  const netBeforeRepays = cycleNet - repaidNetEffect;
  const before = Math.abs(netBeforeRepays);
  const remain = Math.abs(cycleNet);
  const repaid = Math.abs(repaidNetEffect);

  if (isNegligibleMoney(repaid, currency)) {
    return `${formatMoney(remain, currency)}`;
  }

  return `(${formatBigMinusSmall(before, repaid, currency)}) = ${formatMoney(remain, currency)}`;
}

function renderSettlementExplain() {
  const detailsEl = $('#settlement-explain-details');
  let anyOpenDebt = false;

  ['JPY', 'HKD', 'KRW'].forEach((cur) => {
    const el = $(`#settlement-explain-${cur.toLowerCase()}`);
    if (!el) return;

    const netTotal = calcSummary().net[cur];
    const settled = isNegligibleMoney(netTotal, cur);
    if (!settled) anyOpenDebt = true;

    // 還清：提示去明細睇舊帳，並提供一鍵跳轉
    if (settled) {
      el.innerHTML = `<p class="explain-empty">而家數清晒。想睇舊帳／還錢詳情，去「紀錄」撳嗰筆就得。</p>
        <button type="button" class="btn btn-ghost btn-block explain-go-list-btn" data-go-list>${uiIconHtml('list', 'btn')} 去紀錄</button>`;
      return;
    }

    const cycleTxs = getSettlementCycleTxs(cur);
    const cycleNet = calcCycleNet(cycleTxs);
    const expenseContrib = cycleTxs.filter(
      (t) => !isCashTransferTransaction(t) && !isNegligibleMoney(t.net_b_owes_a, cur)
    );
    const loanContrib = cycleTxs.filter(
      (t) => isLoanTransaction(t) && !isNegligibleMoney(t.net_b_owes_a, cur)
    );
    const repayContrib = cycleTxs.filter(
      (t) => isRepayTransaction(t) && !isNegligibleMoney(t.net_b_owes_a, cur)
    );
    const { bHelpedA, aHelpedB } = calcHelpPaidInCycle(cur);
    const helpNet = helpNetBOwesA(aHelpedB, bHelpedA);
    const hasCashAdjust = loanContrib.length > 0 || repayContrib.length > 0;
    const netDiffersFromHelp = !isNegligibleMoney(netTotal - helpNet, cur);
    const showFinalSection = hasCashAdjust || netDiffersFromHelp;

    let html = `<p class="explain-rules-compact">而家呢段未還清嘅數，點樣計出嚟</p>`;

    html += `<div class="explain-section">
      <div class="explain-section-title">① 邊個幫邊個俾</div>`;
    if (expenseContrib.length === 0) {
      html += `<p class="explain-empty">未有要互相還嘅消費</p>`;
    } else {
      const matrixHtml = buildHelpPayMatrixHtml(expenseContrib, cur, {
        finalSectionFollows: showFinalSection,
      });
      if (matrixHtml) html += matrixHtml;
    }
    html += `</div>`;

    if (loanContrib.length) {
      html += `<div class="explain-section">
        <div class="explain-section-title">② 借錢（現金）</div>
        ${renderExplainStepList(loanContrib, cur, 'loan')}</div>`;
    }

    if (repayContrib.length) {
      html += `<div class="explain-section">
        <div class="explain-section-title">${loanContrib.length ? '③' : '②'} 還錢紀錄</div>
        ${renderExplainStepList(repayContrib, cur, 'repay')}</div>`;

      const remainFormula = formatRemainAfterRepayFormula(cycleTxs, cur, repayContrib);
      html += `<div class="explain-sum-line explain-sum-final">
        <div class="explain-sum-formula-row">
          <strong>而家仲要還</strong>${remainFormula ? `<span class="explain-sum-formula">${escapeHtml(remainFormula)}</span>` : ''}
        </div>
        <div class="explain-sum-result">${formatNetDirectionHtml(cycleNet, cur)}</div>
      </div>`;
    } else if (loanContrib.length || netDiffersFromHelp) {
      html += `<div class="explain-sum-line explain-sum-final">
        <div class="explain-sum-formula-row"><strong>而家仲要還</strong></div>
        <div class="explain-sum-result">${formatNetDirectionHtml(cycleNet, cur)}</div>
      </div>`;
    }

    el.innerHTML = html;
    bindDetailTriggers(el);
  });

  detailsEl?.querySelectorAll('[data-go-list]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab('list'));
  });

  if (detailsEl && !anyOpenDebt) detailsEl.open = false;

  updateSettlementChromeVisibility();
  updateExplainPreview();
}

function updateExplainPreview() {
  const el = $('#settlement-explain-preview');
  const details = $('#settlement-explain-details');
  if (!el) return;
  el.textContent = details?.open ? '收起' : '打開睇睇';
}

/* ===== Render ===== */
function renderSummary() {
  const { net } = calcSummary();

  ['JPY', 'HKD', 'KRW'].forEach((cur) => {
    const lower = cur.toLowerCase();
    ['A', 'B'].forEach((person) => {
      const p = person.toLowerCase();
      // 用咗跟消費額（增值＝轉移）；剩餘係現金預算（增值已離開現金，計入現金使用），兩者計法唔同
      const used = calcPersonConsumptionTotal(person, cur, {
        countTopUpAsSpent: cur === 'JPY' || cur === 'KRW',
      });
      const remaining = budgets[person][cur] - used;

      const remainText = `剩餘 ${formatMoney(remaining, cur)}`;
      const spentMainText = formatPersonSpentMainText(person, cur);
      const suicaNote = formatPersonSuicaTopUpNote(person, cur);

      document
        .querySelectorAll(`.spent-value[data-person="${p}"][data-currency="${lower}"]`)
        .forEach((el) => {
          el.textContent = spentMainText;
        });

      document
        .querySelectorAll(`.spent-suica-extra[data-person="${p}"][data-currency="${lower}"]`)
        .forEach((el) => {
          el.textContent = suicaNote;
          el.hidden = !suicaNote;
        });

      document
        .querySelectorAll(`.spent-wowpass-extra[data-person="${p}"][data-currency="${lower}"]`)
        .forEach((el) => {
          el.textContent = suicaNote;
          el.hidden = !suicaNote;
        });

      document
        .querySelectorAll(`.remain-value[data-person="${p}"][data-currency="${lower}"]`)
        .forEach((el) => {
          el.textContent = remainText;
          el.classList.toggle('over-budget', remaining < 0);
        });
    });

    const settled = isNegligibleMoney(net[cur], cur);
    const settlement = settlementText(net[cur], cur);

    const el = $(`#settlement-${lower}`);
    if (!el) return;
    el.innerHTML = summarySectionHtml('', settlementLedgerHtml(net[cur], cur));
    el.classList.remove('balanced', 'debt');
    el.classList.add(settlement.balanced ? 'balanced' : 'debt');

    const helpEl = $(`#help-pay-${lower}`);
    if (helpEl) {
      const { bHelpedA, aHelpedB } = calcHelpPaidInCycle(cur);
      const html = !settled ? helpPayText(bHelpedA, aHelpedB, cur) : '';
      helpEl.innerHTML = summarySectionHtml(
        '',
        html || helpPayEmptyHtml(),
        html ? '' : 'summary-ledger-empty',
      );
      helpEl.classList.toggle('is-settled-empty', !html);
    }
  });

  renderSuicaWallet();
  renderWowpassWallet();
  applyRemainDisplayVisibility();
  updateSettlementChromeVisibility(net);
  applyCurrencyView();
}

function renderWallet(walletDef) {
  const wallets = calcWallet(walletDef);
  const slug = walletDef.view;
  ['A', 'B'].forEach((person) => {
    const key = person.toLowerCase();
    const wallet = wallets[person];
    const balanceText = formatMoney(wallet.balance, walletDef.currency);
    const remainText = `剩餘 ${balanceText}`;

    const homeBalance = $(`#home-${slug}-balance-${key}`);
    if (homeBalance) {
      homeBalance.textContent = balanceText;
      homeBalance.classList.toggle('over-budget', wallet.balance < 0);
    }

    const summaryRemain = $(`#summary-${slug}-remain-${key}`);
    if (summaryRemain) {
      summaryRemain.textContent = remainText;
      summaryRemain.classList.toggle('over-budget', wallet.balance < 0);
    }
  });
  renderWalletExplain(walletDef);
}
function renderSuicaWallet() { renderWallet(WALLETS.Suica); }
function renderWowpassWallet() { renderWallet(WALLETS.WOWPASS); }

function sortSuicaWalletTxs(list) {
  return list.slice().sort((a, b) => {
    const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
    const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
    const cmp = db.localeCompare(da);
    if (cmp !== 0) return cmp;
    return String(b.transaction_id || '').localeCompare(String(a.transaction_id || ''));
  });
}

function getWalletTxsForPerson(person, walletDef) {
  const toppedUp = [];
  const spent = [];
  let hasFunding = (Number(budgets?.[person]?.[walletDef.key]) || 0) > moneyEpsilon(walletDef.currency);
  for (const tx of getPersonWalletTxsChronological(person, walletDef)) {
    if (isWalletTopUp(tx, walletDef) || isWalletCredit(tx, walletDef)) {
      toppedUp.push(tx);
      hasFunding = true;
    } else if (isWalletPayment(tx, walletDef)) {
      if (!hasFunding) continue;
      spent.push(tx);
    }
  }
  return {
    toppedUp: sortSuicaWalletTxs(toppedUp),
    spent: sortSuicaWalletTxs(spent),
  };
}

function renderWalletStepDesc(tx, walletDef) {
  if (isWalletTopUp(tx, walletDef)) {
    const owner = getWalletOwner(tx, walletDef);
    const payer = tx.payer === 'B' ? 'B' : 'A';
    if (payer !== owner) {
      return `${personImg(payer, 'inline')} 幫 ${personImg(owner, 'inline')} 現金增值`;
    }
    return `${personImg(owner, 'inline')} 現金增值`;
  }
  if (isWalletCredit(tx, walletDef)) {
    return `${walletIconHtml(walletDef)} 餘額調整`;
  }
  return escapeHtml(getTransactionTitle(tx));
}

function renderWalletMatrixRow(tx, kind, walletDef) {
  const txKey = escapeHtml(getTxKey(tx));
  const amount = Number(tx.amount) || 0;
  const sign = kind === 'spent' ? '−' : '+';
  const netClass = kind === 'spent' ? 'negative' : 'positive';
  return `<tr class="help-pay-matrix-row" data-detail-key="${txKey}" tabindex="0" role="button" aria-label="查看詳情">
    <td class="help-pay-matrix-desc">${renderWalletStepDesc(tx, walletDef)}</td>
    <td class="help-pay-matrix-amt"><span class="explain-step-net ${netClass}">${sign}${escapeHtml(formatMoney(amount, walletDef.currency))}</span></td>
  </tr>`;
}

function renderWalletMatrixSection(txs, kind, totalLabel, walletDef) {
  if (!txs.length) return '';
  const total = txs.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const sign = kind === 'spent' ? '−' : '+';
  const rows = txs.map((tx) => renderWalletMatrixRow(tx, kind, walletDef)).join('');
  const maxH = Math.min(EXPLAIN_SCROLL_MAX, 140);
  const slug = walletDef.view;
  return `<div class="explain-scroll-wrap explain-scroll-matrix ${slug}-matrix-scroll" style="max-height:${maxH}px">
    <table class="help-pay-matrix ${slug}-wallet-matrix" aria-label="${walletDef.label} 明細">
      <thead><tr><th scope="col">記錄</th><th scope="col">金額</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <div class="help-pay-matrix-footer ${slug}-matrix-footer">
    <div class="help-pay-matrix-total-row ${slug}-matrix-total-row">
      <span>${escapeHtml(totalLabel)}</span>
      <span>${sign}${escapeHtml(formatMoney(total, walletDef.currency))}</span>
    </div>
  </div>`;
}

function renderWalletPersonBox(person, walletDef) {
  const { toppedUp, spent } = getWalletTxsForPerson(person, walletDef);
  const wallet = calcWallet(walletDef, person);
  const slug = walletDef.view;
  const cur = walletDef.currency;

  let html = `<div class="${slug}-explain-person-box" aria-label="${escapeHtml(personName(person))} ${walletDef.label}">`;
  html += `<div class="${slug}-explain-person-head">${personImg(person, 'inline')}</div>`;

  html += `<div class="explain-section ${slug}-explain-section"><div class="explain-section-title">① 增值（入錢包）</div>`;
  if (!toppedUp.length) html += `<p class="explain-empty">未有增值紀錄</p>`;
  else html += renderWalletMatrixSection(toppedUp, 'topup', '增值合共', walletDef);
  html += `</div>`;

  html += `<div class="explain-section ${slug}-explain-section"><div class="explain-section-title">② 用 ${walletDef.label} 俾錢</div>`;
  if (!spent.length) html += `<p class="explain-empty">未有 ${walletDef.label} 消費</p>`;
  else html += renderWalletMatrixSection(spent, 'spent', '用咗合共', walletDef);
  html += `</div>`;

  const balanceFormula = isNegligibleMoney(wallet.initial, cur)
    ? `${escapeHtml(formatMoney(wallet.toppedUp, cur))} − ${escapeHtml(formatMoney(wallet.spent, cur))} = ${moneyFigHtml(wallet.balance, cur)}`
    : `${escapeHtml(formatMoney(wallet.initial, cur))} + ${escapeHtml(formatMoney(wallet.toppedUp, cur))} − ${escapeHtml(formatMoney(wallet.spent, cur))} = ${moneyFigHtml(wallet.balance, cur)}`;

  html += `<div class="help-pay-matrix-footer ${slug}-explain-balance-footer">
    <div class="help-pay-matrix-net-row"><strong>餘額</strong> ${balanceFormula}</div>
  </div>`;

  html += `</div>`;
  return html;
}

function renderWalletExplain(walletDef) {
  const el = $(`#${walletDef.view}-wallet-explain`);
  if (!el) return;
  el.innerHTML = `<div class="${walletDef.view}-explain-grid">${renderWalletPersonBox('A', walletDef)}${renderWalletPersonBox('B', walletDef)}</div>`;
  bindDetailTriggers(el);
}
function renderSuicaWalletExplain() { renderWalletExplain(WALLETS.Suica); }

function updateSettlementChromeVisibility(net = calcSummary().net) {
  const isWalletView = currencyView === 'suica' || currencyView === 'wowpass';
  const jpyDebt = !isNegligibleMoney(net.JPY, 'JPY');
  const hkdDebt = !isNegligibleMoney(net.HKD, 'HKD');
  const krwDebt = !isNegligibleMoney(net.KRW || 0, 'KRW');
  const showRepay =
    isWalletView
      ? false
      : currencyView === 'jpy'
        ? jpyDebt
        : currencyView === 'hkd'
          ? hkdDebt
          : currencyView === 'krw'
            ? krwDebt
            : jpyDebt || hkdDebt || krwDebt;

  // 即使未有互相幫俾，都顯示空狀態，唔好成個 block 收埋
  $('#settlement-actions')?.classList.toggle('hidden', !showRepay);
  $('#settlement-card')?.classList.toggle('hidden', isWalletView);
  $('#settlement-explain-details')?.classList.toggle('hidden', isWalletView);
}

function updateWalletAdjustDiffHint(walletDef) {
  const slug = walletDef.view;
  const hint = $(`#${slug}-adjust-diff-hint`);
  const person = $(`#${slug}-adjust-person`)?.value === 'B' ? 'B' : 'A';
  const current = calcWallet(walletDef, person).balance;
  const next = parseMoneyValue($(`#${slug}-adjust-amount`)?.value);
  if (!hint) return;
  if (!Number.isFinite(next)) {
    hint.textContent = `而家餘額 ${formatMoney(current, walletDef.currency)}`;
    return;
  }
  const diff = next - current;
  if (Math.abs(diff) <= moneyEpsilon(walletDef.currency)) {
    hint.textContent = '餘額無變動';
    return;
  }
  if (diff > 0) {
    hint.textContent = `會增加 ${formatMoney(diff, walletDef.currency)}，記做「${SUICA_ADJUST_CATEGORY}」調整`;
  } else {
    hint.textContent = `會減少 ${formatMoney(Math.abs(diff), walletDef.currency)}，記做「${SUICA_ADJUST_CATEGORY}」`;
  }
}
function updateSuicaAdjustDiffHint() { updateWalletAdjustDiffHint(WALLETS.Suica); }
function updateWowpassAdjustDiffHint() { updateWalletAdjustDiffHint(WALLETS.WOWPASS); }

function openWalletAdjustModal(person, walletDef, neededAmount) {
  const slug = walletDef.view;
  const owner = person === 'B' ? 'B' : 'A';
  const wallet = calcWallet(walletDef, owner);
  $(`#${slug}-adjust-person`).value = owner;
  $(`#${slug}-adjust-amount`).value = sanitizeMoneyInputValue(String(Math.round(wallet.balance)));
  const context = $(`#${slug}-adjust-context`);
  if (context) {
    context.innerHTML = neededAmount
      ? `${personImg(owner, 'inline')} 餘額不足：呢筆要 ${escapeHtml(formatMoney(neededAmount, walletDef.currency))}，Money 而家計到 ${escapeHtml(formatMoney(wallet.balance, walletDef.currency))}。填返俾呢筆之前真卡嘅餘額，改完再撳多次記錄就得。`
      : `${personImg(owner, 'inline')} 而家餘額 ${escapeHtml(formatMoney(wallet.balance, walletDef.currency))}`;
  }
  updateWalletAdjustDiffHint(walletDef);
  openModal(slug === 'wowpass' ? els.wowpassAdjustModal : els.suicaAdjustModal);
}
function openSuicaAdjustModal(person) { openWalletAdjustModal(person, WALLETS.Suica); }
function openWowpassAdjustModal(person) { openWalletAdjustModal(person, WALLETS.WOWPASS); }

function getFilteredTransactions() {
  let list = [...transactions];

  if (listFilters.category) {
    if (listFilters.category === CUSTOM_CATEGORY) {
      list = list.filter((tx) => !isPredefinedCategory(tx.category));
    } else {
      list = list.filter((tx) => matchesCategoryFilter(tx, listFilters.category));
    }
  }
  if (listFilters.splitMode) {
    list = list.filter((tx) => tx.split_mode === listFilters.splitMode);
  }
  if (listFilters.currency) {
    list = list.filter((tx) => tx.currency === listFilters.currency);
  }
  if (listFilters.payer) {
    list = list.filter((tx) => tx.payer === listFilters.payer);
  }
  if (listFilters.dayFrom) {
    list = list.filter((tx) => tx.date >= listFilters.dayFrom);
  }
  if (listFilters.dayTo) {
    list = list.filter((tx) => tx.date <= listFilters.dayTo);
  }

  list.sort((a, b) => {
    if (listFilters.sortAmount === 'asc') return a.amount - b.amount;
    if (listFilters.sortAmount === 'desc') return b.amount - a.amount;
    const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
    const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
    return listFilters.sortDate === 'asc' ? da.localeCompare(db) : db.localeCompare(da);
  });

  return list;
}

function paginateList(list, options = {}) {
  const pageSize = options.pageSize !== undefined ? options.pageSize : listFilters.pageSize;
  const currentPage = options.currentPage !== undefined ? options.currentPage : listFilters.currentPage;

  if (pageSize === 'all') {
    return { items: list, totalPages: 1, page: 1, total: list.length };
  }

  const size = Number(pageSize) || 10;
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(1, currentPage), totalPages);
  const start = (page - 1) * size;

  return {
    items: list.slice(start, start + size),
    totalPages,
    page,
    total: list.length,
  };
}

function renderPaginationBar(meta, suffix = '') {
  const pageSelect = $(`#filter-page-num${suffix}`);
  const btnPrev = $(`#btn-prev${suffix}`);
  const btnNext = $(`#btn-next${suffix}`);

  if (!pageSelect || !btnPrev || !btnNext) return;

  if (meta.total === 0 || listFilters.pageSize === 'all') {
    pageSelect.innerHTML = '';
    pageSelect.disabled = true;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    return;
  }

  if (meta.totalPages <= 1) {
    pageSelect.innerHTML = '<option value="1">第 1 頁</option>';
    pageSelect.value = '1';
    pageSelect.disabled = true;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    return;
  }

  pageSelect.disabled = false;
  btnPrev.disabled = meta.page <= 1;
  btnNext.disabled = meta.page >= meta.totalPages;

  pageSelect.innerHTML = Array.from({ length: meta.totalPages }, (_, i) => {
    const p = i + 1;
    return `<option value="${p}">第 ${p} 頁</option>`;
  }).join('');
  pageSelect.value = String(meta.page);
}

function syncPageSizeSelects(value) {
  const next = String(value);
  const el = $('#filter-page-size');
  if (el && el.value !== next) el.value = next;
}

function syncPageSelects(page) {
  const value = String(page);
  ['#filter-page-num', '#filter-page-num-bottom'].forEach((sel) => {
    const el = $(sel);
    if (el && el.value !== value) el.value = value;
  });
}

function loadListViewExpanded() {
  try {
    const saved = localStorage.getItem(LIST_DETAIL_STORAGE_KEY);
    if (saved === null) return false;
    return saved === '1';
  } catch (_) {
    return false;
  }
}

function updateListDetailToggleButtons() {
  const label = listViewExpanded ? '收起 ▲' : '展開 ▼';
  const ariaLabel = listViewExpanded ? '收起明細詳情' : '展開明細詳情';
  ['#btn-list-detail-toggle-top', '#btn-list-detail-toggle-bottom'].forEach((sel) => {
    const btn = $(sel);
    if (!btn) return;
    btn.textContent = label;
    btn.setAttribute('aria-expanded', listViewExpanded ? 'true' : 'false');
    btn.setAttribute('aria-label', ariaLabel);
  });
}

function applyListViewExpanded(expanded) {
  listViewExpanded = expanded;
  const card = $('#list-card');
  card?.classList.toggle('list-compact', !expanded);
  card?.classList.toggle('list-expanded', expanded);
  try {
    localStorage.setItem(LIST_DETAIL_STORAGE_KEY, expanded ? '1' : '0');
  } catch (_) {}
  updateListDetailToggleButtons();
}

function getPaginationInfoText(meta) {
  if (meta.total === 0) return '共 0 筆';
  if (listFilters.pageSize === 'all') return `共 ${meta.total} 筆（全部顯示）`;
  return `第 ${meta.page} / ${meta.totalPages} 頁，共 ${meta.total} 筆`;
}

function renderPagination(meta) {
  const text = getPaginationInfoText(meta);
  const info = $('#pagination-info');
  const infoTop = $('#pagination-info-top');
  if (info) info.textContent = text;
  if (infoTop) infoTop.textContent = text;

  syncPageSizeSelects(listFilters.pageSize);

  if (meta.total === 0) {
    renderPaginationBar(meta, '');
    renderPaginationBar(meta, '-bottom');
    return;
  }

  if (listFilters.pageSize === 'all') {
    renderPaginationBar(meta, '');
    renderPaginationBar(meta, '-bottom');
    return;
  }

  renderPaginationBar(meta, '');
  renderPaginationBar(meta, '-bottom');
}

function renderTransactionList() {
  const list = els.transactionList;
  const filtered = getFilteredTransactions();
  const meta = paginateList(filtered);
  listFilters.currentPage = meta.page;

  renderPagination(meta);

  if (filtered.length === 0) {
    list.innerHTML =
      transactions.length === 0
        ? `<li class="empty-state">${uiIconHtml('empty', 'label')} 尚無消費紀錄，快記第一筆吧</li>`
        : hasDayRangeFilter()
          ? `<li class="empty-state">${uiIconHtml('empty', 'label')} ${escapeHtml(formatDayRangeLabel())} 沒有紀錄</li>`
          : `<li class="empty-state">${uiIconHtml('empty', 'label')} 沒有符合篩選條件的紀錄</li>`;
    return;
  }

  list.innerHTML = groupTransactionsByDate(meta.items)
    .map(
      (group) => `
        <li class="tx-day-header">${escapeHtml(formatDayHeader(group.date))}</li>
        ${group.items.map((tx) => buildTransactionItemHtml(tx)).join('')}`
    )
    .join('');

  list.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(btn.dataset.key);
    });
  });

  bindDetailTriggers(list);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function getPersonShare(tx, person) {
  return person === 'B' ? Number(tx.b_share) || 0 : Number(tx.a_share) || 0;
}

function isPersonSpendExpenseTx(tx) {
  return isPersonConsumptionTx(tx, {
    countTopUpAsSpent: Boolean(personSpendView.showSuicaTopUp),
  });
}

function personSpendSuicaBadgeHtml(tx) {
  const w = walletForTx(tx);
  if (!w) return '';
  const cls = w.key === 'WOWPASS' ? 'tx-wowpass-badge person-spend-wowpass-badge' : 'tx-suica-badge person-spend-suica-badge';
  if (isWalletBalanceAdjust(tx, w)) return `<span class="${cls}" title="${w.label} 餘額調整">${w.emoji}±</span>`;
  if (isWalletPayment(tx, w)) return `<span class="${cls}" title="${w.label} 俾錢">${walletIconHtml(w)}</span>`;
  if (isWalletTopUp(tx, w)) return `<span class="${cls}" title="${w.label} 增值（當用咗）">${w.emoji}+</span>`;
  return '';
}

function syncPersonSpendSuicaTopUpBtn() {
  const btn = $('#person-spend-show-suica-topup');
  if (!btn) return;
  const on = Boolean(personSpendView.showSuicaTopUp);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.classList.toggle('is-active', on);
  // on：增值當用咗；off：增值當轉移去錢包，用 Suica 俾先算用咗
  btn.textContent = on ? '增值＝用咗' : '增值＝轉移';
  const walletLabel = walletLabelForCurrency(personSpendView.currency);
  btn.title = on
    ? `而家：${walletLabel} 增值計入用咗；用 ${walletLabel} 俾同餘額調整唔計。撳一下改做「增值＝轉移」。`
    : `而家：增值只係錢轉入錢包；用 ${walletLabel} 俾同餘額調整先算用咗。撳一下改做「增值＝用咗」。`;
  btn.setAttribute(
    'aria-label',
    on
      ? `${walletLabel} 增值計法：當用咗。撳一下改做當轉移`
      : `${walletLabel} 增值計法：當轉移。撳一下改做當用咗`
  );
}

function syncPersonSpendSummaryExpanded() {
  const summary = $('#person-spend-summary');
  const toggle = $('#person-spend-summary-toggle');
  const expanded = personSpendView.summaryExpanded !== false;
  summary?.classList.toggle('is-collapsed', !expanded);
  if (toggle) {
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    toggle.title = expanded ? '收起摘要' : '展開摘要';
    toggle.setAttribute('aria-label', expanded ? '收起摘要' : '展開摘要');
  }
}

function togglePersonSpendSummaryExpanded() {
  personSpendView.summaryExpanded = personSpendView.summaryExpanded === false;
  syncPersonSpendSummaryExpanded();
}

function personSpendPaymentMethodLabel(tx) {
  const w = walletForTx(tx);
  if (w && isWalletBalanceAdjust(tx, w)) return `${w.label} 餘額調整`;
  if (w && isWalletTopUp(tx, w)) return `現金 → ${w.label} 增值`;
  if (w && (isWalletPayment(tx, w) || isWalletCredit(tx, w))) return w.label;
  return '現金';
}

function personSpendSplitReportLabel(tx, person) {
  if (isWalletBalanceAdjust(tx)) return '餘額調整';
  if (isWalletTopUp(tx)) return `${walletForTx(tx)?.label || '錢包'} 增值`;
  if (tx.split_mode === 'SPLIT_5050') return '一人一半';
  if (isHelpPaySplit(tx)) return '對方幫你俾';
  if (isSelfSplit(tx)) return '自己嘅';
  if (isRepayTransaction(tx)) return '還錢';
  if (isLoanTransaction(tx)) return '借錢';
  return SPLIT_LABELS[tx.split_mode] || tx.split_mode || '—';
}

/** 報告用：該人該幣全部用咗（跟而家增值模式；唔受分類篩選限制；按日期由舊到新） */
function getPersonSpendReportRows() {
  const { person, currency } = personSpendView;
  if (!person || !currency) return [];

  return transactions
    .filter((tx) => {
      if (tx.currency !== currency) return false;
      if (!isPersonSpendExpenseTx(tx)) return false;
      const share = getPersonShare(tx, person);
      return !isNegligibleMoney(share, currency);
    })
    .slice()
    .sort((a, b) => {
      const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
      const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
      const cmp = da.localeCompare(db);
      if (cmp !== 0) return cmp;
      return String(a.transaction_id || '').localeCompare(String(b.transaction_id || ''));
    });
}

function getPersonSpendReportExcludedNotes(person, currency) {
  const notes = [];
  const modeOn = Boolean(personSpendView.showSuicaTopUp);
  let repayLoan = 0;
  let suicaPaySkipped = 0;
  let adjustSkipped = 0;
  let topupSkipped = 0;

  for (const tx of transactions) {
    if (tx.currency !== currency) continue;
    const share = getPersonShare(tx, person);
    if (isNegligibleMoney(share, currency)) continue;
    if (isRepayTransaction(tx) || isLoanTransaction(tx)) {
      repayLoan += 1;
      continue;
    }
    if (modeOn) {
      if (isWalletBalanceAdjust(tx)) adjustSkipped += 1;
      else if (isWalletPayment(tx)) suicaPaySkipped += 1;
    } else if (isWalletTopUp(tx)) {
      topupSkipped += 1;
    }
  }

  if (repayLoan) notes.push(`還錢／借錢 ${repayLoan} 筆（唔計入用咗）`);
  const walletLabel = walletLabelForCurrency(currency);
  if (modeOn) {
    if (suicaPaySkipped) notes.push(`${walletLabel} 俾錢 ${suicaPaySkipped} 筆（增值＝用咗模式唔重複計）`);
    if (adjustSkipped) notes.push(`${walletLabel} 餘額調整 ${adjustSkipped} 筆（增值＝用咗模式唔計）`);
  } else if (topupSkipped) {
    notes.push(`${walletLabel} 增值 ${topupSkipped} 筆（增值＝轉移模式當轉移，唔計入用咗）`);
  }
  return notes;
}

function buildPersonSpendReportCategoryRows(rows, person, currency) {
  const totals = new Map();
  for (const tx of rows) {
    const key = normalizeChartCategoryKey(tx.category);
    const share = getPersonShare(tx, person);
    const existing = totals.get(key);
    if (existing) {
      existing.amount += share;
      existing.count += 1;
    } else {
      totals.set(key, { key, sampleCategory: tx.category, amount: share, count: 1 });
    }
  }
  const total = [...totals.values()].reduce((sum, item) => sum + item.amount, 0);
  return [...totals.values()]
    .sort((a, b) => b.amount - a.amount)
    .map((item, index) => ({
      key: item.key,
      label: getChartCategoryLabel(item.key, item.sampleCategory),
      sampleCategory: item.sampleCategory,
      amount: item.amount,
      count: item.count,
      pct: total > 0 ? (item.amount / total) * 100 : 0,
      color: getCategoryChartColor(item.key, item.sampleCategory, index),
    }));
}

function buildReportDonutSvg(slices, total, currency) {
  if (!slices.length || isNegligibleMoney(total, currency)) {
    return `<div class="chart-empty">未有分類圖表</div>`;
  }
  const cx = 90;
  const cy = 90;
  const r = 78;
  let paths = '';
  if (slices.length === 1) {
    paths = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${escapeHtml(slices[0].color)}"></circle>`;
  } else {
    let angle = 0;
    paths = slices
      .map((slice) => {
        const sweep = total > 0 ? (slice.amount / total) * 360 : 0;
        if (sweep <= 0) return '';
        const start = angle;
        let end = angle + sweep;
        if (end - start >= 360) end = start + 359.999;
        angle = end;
        return `<path d="${describePieSlice(cx, cy, r, start, end)}" fill="${escapeHtml(slice.color)}"></path>`;
      })
      .join('');
  }
  return `<svg class="donut" viewBox="0 0 180 180" width="180" height="180" aria-hidden="true">
    ${paths}
    <circle cx="${cx}" cy="${cy}" r="46" fill="#fff"></circle>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-label">合共</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" class="donut-value">${escapeHtml(formatMoneyExact(total, currency))}</text>
  </svg>`;
}

function buildReportHBarRows(items, currency, { showPctOfTotal = true } = {}) {
  const max = Math.max(...items.map((item) => Math.abs(item.amount)), 1);
  const sum = items.reduce((s, item) => s + item.amount, 0);
  return items
    .map((item) => {
      const width = Math.max(2, Math.round((Math.abs(item.amount) / max) * 100));
      const pct = showPctOfTotal && sum > 0 ? formatChartPct((item.amount / sum) * 100) : '';
      const color = item.color || '#6b8cae';
      return `<div class="hbar-row">
        <div class="hbar-label">${escapeHtml(item.label)}</div>
        <div class="hbar-track"><span class="hbar-fill" style="width:${width}%;background:${escapeHtml(color)}"></span></div>
        <div class="hbar-meta">${pct ? `<span>${escapeHtml(pct)}</span>` : ''}<strong>${escapeHtml(formatMoneyExact(item.amount, currency))}</strong></div>
      </div>`;
    })
    .join('');
}

function buildReportDailyBarSvg(dayGroups, person, currency) {
  if (!dayGroups.length) return `<div class="chart-empty">未有每日圖表</div>`;
  const points = dayGroups.map((group) => ({
    label: group.date ? String(group.date).slice(5) : '—',
    fullLabel: group.date ? formatDayHeader(group.date) : '無日期',
    amount: group.items.reduce((sum, tx) => sum + getPersonShare(tx, person), 0),
    count: group.items.length,
  }));
  const max = Math.max(...points.map((p) => p.amount), 1);
  const n = points.length;
  const plotW = Math.max(520, n * 28);
  const plotH = 110;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 28;
  const width = plotW + padL + padR;
  const height = plotH + padT + padB;
  const gap = n > 20 ? 2 : 4;
  const barW = Math.max(6, (plotW - gap * (n - 1)) / n);
  const bars = points
    .map((p, i) => {
      const h = Math.max(2, (p.amount / max) * plotH);
      const x = padL + i * (barW + gap);
      const y = padT + (plotH - h);
      const showLabel = n <= 18 || i % Math.ceil(n / 12) === 0 || i === n - 1;
      return `<g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="#6b8cae">
          <title>${escapeHtml(p.fullLabel)} · ${escapeHtml(formatMoneyExact(p.amount, currency))} · ${p.count} 筆</title>
        </rect>
        ${
          showLabel
            ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${escapeHtml(p.label)}</text>`
            : ''
        }
      </g>`;
    })
    .join('');
  return `<svg class="daily-bars" viewBox="0 0 ${width} ${height}" width="100%" height="${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#d0d0d0" stroke-width="1"></line>
    ${bars}
  </svg>`;
}

function buildReportBudgetMeterHtml(budget, used, remaining, currency) {
  const hasBudget = budget > 0;
  const usedPct = hasBudget ? Math.round((used / budget) * 100) : null;
  const over = remaining < 0;
  return `<div class="meter">
    <div class="meter-head"><span>預算使用（現金）</span><strong>${usedPct == null ? '未設預算' : `${usedPct}%`}</strong></div>
    <div class="meter-track"><span class="meter-fill${over ? ' is-over' : ''}" style="width:${usedPct == null ? 0 : Math.max(0, Math.min(100, usedPct))}%"></span></div>
    <div class="meter-foot">
      <span>用咗 ${escapeHtml(formatMoneyExact(used, currency))}</span>
      <span>剩餘 ${escapeHtml(formatMoneyExact(remaining, currency))}</span>
    </div>
  </div>`;
}

function buildPersonSpendReportHtml() {
  const person = personSpendView.person;
  const currency = personSpendView.currency;
  if (!person || !currency) return '';

  const rows = getPersonSpendReportRows();
  const total = rows.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);
  const parts = buildPersonSpendBreakdown(rows, person, currency);
  const modeLabel = personSpendView.showSuicaTopUp ? '增值＝用咗' : '增值＝轉移';
  const reportWalletLabel = walletLabelForCurrency(currency);
  const modeHint = (personSpendView.showSuicaTopUp
    ? `增值計入用咗；${reportWalletLabel} 俾錢同餘額調整唔計；唔計還錢／借錢。`
    : `增值當轉移唔計；${reportWalletLabel} 俾錢同餘額調整計入用咗；唔計還錢／借錢。`)
    + '「剩餘」＝預算 − 現金用咗（含增值＋餘額調整，錢包俾錢唔重複扣），同報告合共計法唔同，唔好直接相減。金額顯示精確份額（一人一半 .5 唔四捨五入），明細加埋同合共對得返。';
  const personLabel = personName(person);
  const budget = Number(budgets?.[person]?.[currency]) || 0;
  // 剩餘跟總覽一致：預算 − 現金用咗（含增值＋餘額調整，錢包俾錢唔重複扣），
  // 唔係預算 − 呢份報告合共（報告合共跟增值模式，計法唔同）
  const cashUsed = calcSummary().spent[person]?.[currency] || 0;
  const remaining = budget - cashUsed;
  const generatedText = new Date().toLocaleString('zh-Hant', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const rateText =
    currency === 'JPY' && exchangeRateJpyHkd
      ? `匯率 1 JPY ≈ ${escapeHtml(String(Number((Number(exchangeRateJpyHkd) / 10).toFixed(8))))} HKD`
      : currency === 'KRW' && exchangeRateKrwHkd
        ? `匯率 1 KRW ≈ ${escapeHtml(String(exchangeRateKrwHkd))} HKD`
        : '';

  const categories = buildPersonSpendReportCategoryRows(rows, person, currency);
  const partItems = [
    { label: '自己嘅', amount: parts.self, color: '#5b8def' },
    { label: '一人一半', amount: parts.half, color: '#7aa2f7' },
    { label: '對方幫你俾', amount: parts.helped, color: '#9b7ede' },
    { label: `${reportWalletLabel} 增值`, amount: parts.topup, color: walletByCurrency(currency)?.chartColor || '#1f7a54' },
    { label: '餘額調整', amount: parts.adjust, color: '#8aa9c4' },
    { label: '其他', amount: parts.other, color: '#b8b8b8' },
  ].filter((item) => !isNegligibleMoney(item.amount, currency));

  const dayGroups = groupPersonSpendRowsByDate(rows);
  const donutSvg = buildReportDonutSvg(categories, total, currency);
  const categoryBars = buildReportHBarRows(
    categories.map((c) => ({ label: c.label, amount: c.amount, color: c.color })),
    currency
  );
  const partBars = buildReportHBarRows(partItems, currency);
  const dailySvg = buildReportDailyBarSvg(dayGroups, person, currency);
  const budgetMeter = buildReportBudgetMeterHtml(budget, cashUsed, remaining, currency);

  let walletHtml = '';
  const reportWallet = walletByCurrency(currency);
  if (reportWallet) {
    const wallet = calcWallet(reportWallet, person);
    walletHtml = `
      <div class="panel">
        <h3>${reportWallet.label} 錢包</h3>
        <div class="mini-kpis">
          <div><span>原有</span><strong>${escapeHtml(formatMoneyExact(wallet.initial, currency))}</strong></div>
          <div><span>增值</span><strong>${escapeHtml(formatMoneyExact(wallet.toppedUp, currency))}</strong></div>
          <div><span>已俾</span><strong>${escapeHtml(formatMoneyExact(wallet.spent, currency))}</strong></div>
          <div><span>餘額</span><strong>${escapeHtml(formatMoneyExact(wallet.balance, currency))}</strong></div>
        </div>
      </div>`;
  }

  const categoryLegend = categories
    .map(
      (item) => `<tr>
        <td><span class="swatch" style="background:${escapeHtml(item.color)}"></span>${escapeHtml(item.label)}</td>
        <td class="num">${item.count}</td>
        <td class="num">${escapeHtml(formatChartPct(item.pct))}</td>
        <td class="num">${escapeHtml(formatMoneyExact(item.amount, currency))}</td>
      </tr>`
    )
    .join('');

  const detailRows = rows
    .map((tx, index) => {
      const share = getPersonShare(tx, person);
      const full = Number(tx.amount) || 0;
      const time = formatRecordTime(tx.time) || '—';
      const location = getLocationText(tx);
      const title = getTransactionTitle(tx);
      return `<tr>
        <td class="num">${index + 1}</td>
        <td class="nowrap">${escapeHtml(tx.date || '—')}</td>
        <td class="nowrap">${escapeHtml(time)}</td>
        <td>${escapeHtml(title)}</td>
        <td>${escapeHtml(getCategoryLabel(tx.category) || '雜項')}</td>
        <td>${escapeHtml(personSpendSplitReportLabel(tx, person))}</td>
        <td>${escapeHtml(personSpendPaymentMethodLabel(tx))}</td>
        <td>${escapeHtml(personName(tx.payer))}</td>
        <td class="num nowrap">${escapeHtml(formatMoneyExact(full, currency))}</td>
        <td class="num nowrap strong">${escapeHtml(formatMoneyExact(share, currency))}</td>
        <td>${escapeHtml(location || '—')}</td>
      </tr>`;
    })
    .join('');

  const excludedNotes = getPersonSpendReportExcludedNotes(person, currency);
  const excludedHtml = excludedNotes.length
    ? excludedNotes.map((n) => escapeHtml(n)).join(' · ')
    : '呢個模式下未有額外排除項目。';

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(personLabel)} 用咗明細 · ${escapeHtml(currency)}</title>
  <style>
    @page { size: A4; margin: 10mm 9mm; }
    :root {
      --fs: 9.5pt;
      --fs-sm: 8.5pt;
      --fs-md: 10pt;
      --fs-lg: 12pt;
      --fs-xl: 16pt;
      --lh: 1.35;
      --ink: #1a1a1a;
      --muted: #5a5a5a;
      --line: #d5d5d5;
      --fill: #f5f6f7;
      --accent: #2f5f8f;
      --font: "PingFang TC", "Noto Sans TC", "Helvetica Neue", Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      color: var(--ink);
      font: 400 var(--fs)/var(--lh) var(--font);
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    h1, h2, h3, p, table, td, th, div, span, strong, li {
      font-family: var(--font);
      font-size: inherit;
      line-height: inherit;
      margin: 0;
    }
    h1 { font-size: var(--fs-xl); font-weight: 700; letter-spacing: 0.01em; }
    h2 {
      font-size: var(--fs-md);
      font-weight: 700;
      margin: 0 0 6px;
      padding: 0 0 3px;
      border-bottom: 1.5px solid var(--ink);
    }
    h3 { font-size: var(--fs); font-weight: 700; margin: 0 0 6px; }
    .muted { color: var(--muted); }
    .toolbar {
      position: sticky; top: 0; z-index: 2;
      display: flex; gap: 8px; align-items: center;
      padding: 6px 0 8px; margin-bottom: 8px;
      background: #fff; border-bottom: 1px solid var(--line);
    }
    .toolbar button {
      font: 700 var(--fs)/1 var(--font);
      padding: 7px 10px; border-radius: 6px;
      border: 1px solid var(--accent); background: var(--accent); color: #fff; cursor: pointer;
    }
    .toolbar button.secondary { background: #fff; color: var(--accent); }
    .cover {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 10px;
      align-items: end;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 2px solid var(--ink);
    }
    .cover-meta { color: var(--muted); margin-top: 3px; font-size: var(--fs-sm); }
    .badge {
      display: inline-block; margin-top: 4px;
      padding: 1px 7px; border-radius: 999px;
      border: 1px solid #c8d5e4; background: #f0f5fa;
      font-size: var(--fs-sm); font-weight: 700;
    }
    .cover-total { text-align: right; }
    .cover-total .label { font-size: var(--fs-sm); color: var(--muted); }
    .cover-total .value { font-size: 18pt; font-weight: 800; line-height: 1.1; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      margin-bottom: 8px;
    }
    .kpis > div, .mini-kpis > div {
      background: var(--fill);
      border: 1px solid var(--line);
      border-radius: 5px;
      padding: 5px 7px;
    }
    .kpis span, .mini-kpis span, .meter-head span, .meter-foot span {
      display: block; color: var(--muted); font-size: var(--fs-sm);
    }
    .kpis strong, .mini-kpis strong { display: block; font-size: var(--fs-lg); font-weight: 700; margin-top: 1px; }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 8px;
    }
    .panel {
      border: 1px solid var(--line);
      border-radius: 6px;
      padding: 7px 8px;
      background: #fff;
      break-inside: avoid;
    }
    .chart-row {
      display: grid;
      grid-template-columns: 180px 1fr;
      gap: 8px;
      align-items: center;
    }
    .donut-label { font-size: 8px; fill: var(--muted); }
    .donut-value { font-size: 10px; font-weight: 700; fill: var(--ink); }
    .chart-empty {
      display: flex; align-items: center; justify-content: center;
      min-height: 80px; color: var(--muted); background: var(--fill);
      border-radius: 5px; font-size: var(--fs-sm);
    }
    .hbar-row {
      display: grid;
      grid-template-columns: 68px 1fr 88px;
      gap: 5px;
      align-items: center;
      margin: 0 0 4px;
    }
    .hbar-label { font-size: var(--fs-sm); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .hbar-track {
      height: 8px; border-radius: 99px; background: #eceff2; overflow: hidden;
    }
    .hbar-fill { display: block; height: 100%; border-radius: 99px; }
    .hbar-meta {
      display: flex; justify-content: flex-end; gap: 5px;
      font-size: var(--fs-sm); white-space: nowrap;
    }
    .hbar-meta span { color: var(--muted); }
    .swatch {
      display: inline-block; width: 8px; height: 8px; border-radius: 2px;
      margin-right: 4px; vertical-align: middle;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--fs-sm);
    }
    th, td {
      border: 1px solid var(--line);
      padding: 3px 4px;
      vertical-align: top;
      text-align: left;
    }
    th { background: var(--fill); font-weight: 700; }
    td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
    td.strong { font-weight: 700; }
    td.nowrap, th.nowrap { white-space: nowrap; }
    .mini-kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
    }
    .meter { margin-top: 4px; }
    .meter-head, .meter-foot {
      display: flex; justify-content: space-between; gap: 8px; margin: 2px 0;
    }
    .meter-track {
      height: 9px; border-radius: 99px; background: #e8edf2; overflow: hidden;
    }
    .meter-fill {
      display: block; height: 100%; background: #5b8def; border-radius: 99px;
    }
    .meter-fill.is-over { background: #c45c2a; }
    .axis-label { font-size: 7.5px; fill: var(--muted); }
    .daily-wrap { overflow: hidden; }
    .section { margin: 0 0 9px; }
    .section.tight { margin-bottom: 7px; }
    .note {
      font-size: var(--fs-sm); color: var(--muted);
      padding: 5px 7px; background: var(--fill); border-radius: 5px;
    }
    .footer {
      margin-top: 8px; padding-top: 6px;
      border-top: 1px solid var(--line);
      color: var(--muted); font-size: var(--fs-sm);
    }
    @media print {
      .no-print { display: none !important; }
      .panel, .section, tr { break-inside: avoid; }
      .detail-table { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button type="button" onclick="window.print()">儲存／列印 PDF</button>
    <button type="button" class="secondary" onclick="window.close()">關閉</button>
    <span class="muted">列印對話框請揀「儲存為 PDF」</span>
  </div>

  <header class="cover">
    <div>
      <h1>${escapeHtml(personLabel)} · 用咗明細報告</h1>
      <p class="cover-meta">旅行記帳 · ${escapeHtml(currency)} · ${escapeHtml(generatedText)}${rateText ? ` · ${rateText}` : ''}</p>
      <span class="badge">${escapeHtml(modeLabel)}</span>
    </div>
    <div class="cover-total">
      <div class="label">合共用咗</div>
      <div class="value">${escapeHtml(formatMoneyExact(total, currency))}</div>
      <div class="cover-meta">${rows.length} 筆</div>
    </div>
  </header>

  <div class="kpis">
    <div><span>預算</span><strong>${escapeHtml(formatMoneyExact(budget, currency))}</strong></div>
    <div><span>用咗</span><strong>${escapeHtml(formatMoneyExact(total, currency))}</strong></div>
    <div><span>剩餘</span><strong>${escapeHtml(formatMoneyExact(remaining, currency))}</strong></div>
    <div><span>筆數</span><strong>${rows.length}</strong></div>
  </div>

  <section class="section tight">
    <div class="grid-2">
      <div class="panel">
        <h3>分類占比</h3>
        <div class="chart-row">
          ${donutSvg}
          <div>${categoryBars || '<div class="chart-empty">未有資料</div>'}</div>
        </div>
      </div>
      <div class="panel">
        <h3>計法拆解</h3>
        ${partBars || '<div class="chart-empty">未有資料</div>'}
        ${budgetMeter}
      </div>
    </div>
  </section>

  <section class="section tight">
    <div class="grid-2">
      <div class="panel">
        <h3>分類一覽</h3>
        <table>
          <thead><tr><th>分類</th><th class="num">筆</th><th class="num">占比</th><th class="num">金額</th></tr></thead>
          <tbody>
            ${categoryLegend || '<tr><td colspan="4">未有資料</td></tr>'}
            <tr><th>合共</th><th class="num">${rows.length}</th><th class="num">${total > 0 ? '100%' : '—'}</th><th class="num">${escapeHtml(formatMoneyExact(total, currency))}</th></tr>
          </tbody>
        </table>
      </div>
      <div>
        ${walletHtml || `<div class="panel"><h3>報告說明</h3><p class="note">${escapeHtml(modeHint)}</p></div>`}
        ${walletHtml ? `<div class="panel" style="margin-top:8px"><h3>報告說明</h3><p class="note">${escapeHtml(modeHint)}</p></div>` : ''}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="panel">
      <h3>每日用咗趨勢</h3>
      <div class="daily-wrap">${dailySvg}</div>
    </div>
  </section>

  <section class="section detail-table">
    <h2>完整交易明細</h2>
    <p class="note" style="margin-bottom:6px">「${escapeHtml(personLabel)}計入」＝呢份報告合共入面每一筆實際計入嘅份額。</p>
    <table>
      <thead>
        <tr>
          <th class="num">#</th>
          <th>日期</th>
          <th>時間</th>
          <th>項目</th>
          <th>分類</th>
          <th>計法</th>
          <th>付款</th>
          <th>邊個俾</th>
          <th class="num">全額</th>
          <th class="num">${escapeHtml(personLabel)}計入</th>
          <th>地點</th>
        </tr>
      </thead>
      <tbody>${detailRows || '<tr><td colspan="11">未有資料</td></tr>'}</tbody>
    </table>
  </section>

  <section class="section">
    <h2>未計入／排除</h2>
    <p class="note">${excludedHtml}</p>
  </section>

  <footer class="footer">
    旅行記帳 · ${escapeHtml(personLabel)} · ${escapeHtml(currency)} · ${escapeHtml(modeLabel)} · ${escapeHtml(generatedText)}
  </footer>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`;
}

function exportPersonSpendPdfReport() {
  if (!personSpendView.person || !personSpendView.currency) {
    showToast('未有可匯出嘅用咗資料', 'error');
    return;
  }
  const html = buildPersonSpendReportHtml();
  if (!html) {
    showToast('產生報告失敗', 'error');
    return;
  }

  const reportWindow = window.open('', '_blank');
  if (!reportWindow) {
    showToast('瀏覽器阻擋咗彈窗，請允許彈窗後再試', 'error');
    return;
  }
  reportWindow.document.open();
  reportWindow.document.write(html);
  reportWindow.document.close();
  showToast('已開啟明細報告，請喺列印對話框揀「儲存為 PDF」', 'info');
}

function personSpendShareKindLabel(tx, person) {
  if (isWalletBalanceAdjust(tx)) return '餘額調整';
  if (isWalletTopUp(tx)) return `${walletForTx(tx)?.label || '錢包'} 增值`;
  if (tx.split_mode === 'SPLIT_5050') {
    const full = Number(tx.amount) || 0;
    const share = getPersonShare(tx, person);
    if (!isNegligibleMoney(full, tx.currency) && Math.abs(full - share * 2) <= moneyEpsilon(tx.currency) * 2) {
      return `一人一半 · 你份`;
    }
    return '一人一半 · 你份';
  }
  if (isHelpPaySplit(tx)) return '對方幫你俾';
  if (isSelfSplit(tx)) return '自己嘅';
  if (isWalletPayment(tx)) return `${walletForTx(tx)?.label || '錢包'} 俾`;
  return '';
}

function personSpendRowHtml(tx, person, currency, { hideDate = false } = {}) {
  const share = getPersonShare(tx, person);
  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';
  const key = escapeHtml(getTxKey(tx));
  const suicaBadge = personSpendSuicaBadgeHtml(tx);
  const time = formatRecordTime(tx.time);
  const kind = personSpendShareKindLabel(tx, person);
  const metaParts = [];
  if (!hideDate && tx.date) metaParts.push(tx.date);
  if (time) metaParts.push(time);
  metaParts.push(getCategoryLabel(tx.category) || '雜項');
  if (kind) metaParts.push(kind);

  return `<li class="person-spend-row">
        <button type="button" class="person-spend-row-btn" data-detail-key="${key}">
          <span class="person-spend-row-main">
            <span class="person-spend-row-title">${escapeHtml(getTransactionTitle(tx))}${suicaBadge}</span>
            <span class="person-spend-row-meta">${escapeHtml(metaParts.join(' · '))}</span>
          </span>
          <span class="person-spend-row-amount ${curClass}">${escapeHtml(formatMoney(share, currency))}</span>
        </button>
      </li>`;
}

function groupPersonSpendRowsByDate(rows) {
  const groups = [];
  const indexByDate = new Map();
  for (const tx of rows) {
    const date = tx.date || '';
    if (!indexByDate.has(date)) {
      indexByDate.set(date, groups.length);
      groups.push({ date, items: [] });
    }
    groups[indexByDate.get(date)].items.push(tx);
  }
  return groups;
}

function buildPersonSpendBreakdown(rows, person, currency) {
  const parts = {
    self: 0,
    half: 0,
    helped: 0,
    topup: 0,
    adjust: 0,
    other: 0,
  };
  for (const tx of rows) {
    const share = getPersonShare(tx, person);
    if (isWalletBalanceAdjust(tx)) parts.adjust += share;
    else if (isWalletTopUp(tx)) parts.topup += share;
    else if (tx.split_mode === 'SPLIT_5050') parts.half += share;
    else if (isHelpPaySplit(tx)) parts.helped += share;
    else if (isSelfSplit(tx)) parts.self += share;
    else parts.other += share;
  }
  return parts;
}

function formatPersonSpendBreakdownHtml(parts, currency) {
  const chips = [];
  const push = (label, amount) => {
    if (isNegligibleMoney(amount, currency)) return;
    chips.push(
      `<span class="person-spend-breakdown-chip"><span class="person-spend-breakdown-label">${escapeHtml(label)}</span> <strong>${escapeHtml(formatMoney(amount, currency))}</strong></span>`
    );
  };
  push('自己嘅', parts.self);
  push('一人一半（你份）', parts.half);
  push('對方幫你俾', parts.helped);
  push('餘額調整', parts.adjust);
  push(`${walletLabelForCurrency(personSpendView.currency)} 增值`, parts.topup);
  push('其他', parts.other);
  return chips.join('');
}

function getPersonSpendRows() {
  const { person, currency, category, sort } = personSpendView;
  if (!person || !currency) return [];

  let rows = transactions.filter((tx) => {
    if (tx.currency !== currency) return false;
    if (!isTxWithinTravelDates(tx)) return false;
    if (!isPersonSpendExpenseTx(tx)) return false;
    const share = getPersonShare(tx, person);
    if (isNegligibleMoney(share, currency)) return false;
    if (!matchesCategoryFilter(tx, category)) return false;
    return true;
  });

  rows = rows.slice().sort((a, b) => {
    const shareA = getPersonShare(a, person);
    const shareB = getPersonShare(b, person);
    if (sort === 'amount-desc') return shareB - shareA;
    if (sort === 'amount-asc') return shareA - shareB;
    const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
    const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
    const cmp = da.localeCompare(db);
    return sort === 'date-asc' ? cmp : -cmp;
  });

  return rows;
}

function getPersonSpendChartRows() {
  const { person, currency, category } = personSpendView;
  if (!person || !currency) return [];

  return transactions.filter((tx) => {
    if (tx.currency !== currency) return false;
    if (!isTxWithinTravelDates(tx)) return false;
    if (!isPersonSpendExpenseTx(tx)) return false;
    const share = getPersonShare(tx, person);
    if (isNegligibleMoney(share, currency)) return false;
    if (!matchesCategoryFilter(tx, category)) return false;
    return true;
  });
}

function normalizeChartCategoryKey(category) {
  const value = String(category || '雜項');
  if (value.startsWith('餐飲')) return '餐飲';
  if (isPredefinedCategory(value)) return value;
  return value;
}

function getChartCategoryLabel(key, sampleCategory) {
  if (key === '餐飲') return '餐飲';
  return getCategoryLabel(sampleCategory || key);
}

function getCategoryChartColor(key, sampleCategory, fallbackIndex) {
  if (CATEGORY_CHART_COLORS[key]) return CATEGORY_CHART_COLORS[key];
  const label = getChartCategoryLabel(key, sampleCategory);
  if (CATEGORY_CHART_COLORS[label]) return CATEGORY_CHART_COLORS[label];
  return CHART_FALLBACK_COLORS[fallbackIndex % CHART_FALLBACK_COLORS.length];
}

function buildPersonSpendChartSlices() {
  const { person, currency } = personSpendView;
  if (!person || !currency) return { slices: [], total: 0, currency };

  const totals = new Map();
  for (const tx of getPersonSpendChartRows()) {
    const key = normalizeChartCategoryKey(tx.category);
    const share = getPersonShare(tx, person);
    const existing = totals.get(key);
    if (existing) {
      existing.amount += share;
      existing.count += 1;
    } else {
      totals.set(key, { key, sampleCategory: tx.category, amount: share, count: 1 });
    }
  }

  const total = [...totals.values()].reduce((sum, item) => sum + item.amount, 0);
  const slices = [...totals.values()]
    .sort((a, b) => b.amount - a.amount)
    .map((item, index) => {
      const label = getChartCategoryLabel(item.key, item.sampleCategory);
      return {
        key: item.key,
        label,
        sampleCategory: item.sampleCategory,
        amount: item.amount,
        count: item.count,
        pct: total > 0 ? (item.amount / total) * 100 : 0,
        color: getCategoryChartColor(item.key, item.sampleCategory, index),
      };
    });

  return { slices, total, currency };
}

function getPersonSpendChartCategoryRows(categoryKey) {
  const { person } = personSpendView;
  if (!person || !categoryKey) return [];

  return getPersonSpendChartRows()
    .filter((tx) => normalizeChartCategoryKey(tx.category) === categoryKey)
    .slice()
    .sort((a, b) => {
      const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
      const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
      return db.localeCompare(da);
    });
}

function findChartSliceMeta(categoryKey) {
  const { slices } = buildPersonSpendChartSlices();
  return slices.find((slice) => slice.key === categoryKey) || null;
}

function renderPersonSpendChartCategoryDetail() {
  const titleEl = $('#person-spend-chart-detail-title');
  const totalEl = $('#person-spend-chart-detail-total');
  const list = $('#person-spend-chart-detail-list');
  const categoryKey = personSpendChartView.categoryKey;
  const person = personSpendView.person;
  const currency = personSpendView.currency;
  if (!titleEl || !totalEl || !list || !categoryKey || !person || !currency) return;

  const sliceMeta = findChartSliceMeta(categoryKey);
  const label = sliceMeta?.label || getChartCategoryLabel(categoryKey, categoryKey);
  const sampleCategory = sliceMeta?.sampleCategory || categoryKey;
  const rows = getPersonSpendChartCategoryRows(categoryKey);
  const total = rows.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);
  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';
  const icon =
    categoryIconHtml(sampleCategory, 'inline', label) ||
    `<span class="category-emoji-fallback" aria-hidden="true">${getCategoryEmoji(sampleCategory)}</span>`;

  titleEl.innerHTML = `${icon}<span>${escapeHtml(label)} · ${escapeHtml(currency)}</span>`;
  totalEl.textContent = `${rows.length} 筆 · 合共用咗 ${formatMoney(total, currency)}`;

  if (!rows.length) {
    list.innerHTML = `<li class="person-spend-empty">呢個分類未有紀錄</li>`;
    return;
  }

  list.innerHTML = rows.map((tx) => personSpendRowHtml(tx, person, currency)).join('');

  bindDetailTriggers(list);
}

function openPersonSpendChartCategoryModal(categoryKey) {
  if (!categoryKey || !personSpendView.person || !personSpendView.currency) return;
  personSpendChartView.categoryKey = categoryKey;
  renderPersonSpendChartCategoryDetail();
  openModal(els.personSpendChartDetailModal);
}

function closePersonSpendChartCategoryModal() {
  closeModal(els.personSpendChartDetailModal);
  personSpendChartView.categoryKey = null;
}

function describePieSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function formatChartPct(pct) {
  if (pct < 0) return `-${formatChartPct(-pct)}`;
  if (pct >= 10) return `${Math.round(pct)}%`;
  if (pct >= 1) return `${pct.toFixed(1)}%`;
  if (pct > 0) return '<1%';
  return '0%';
}

function renderPersonSpendChartInto({
  subtitleEl,
  svgEl,
  legendEl,
  wrapEl,
} = {}) {
  if (!subtitleEl || !svgEl || !legendEl || !wrapEl) return;

  const person = personSpendView.person;
  const currency = personSpendView.currency;
  if (!person || !currency) return;

  const { slices, total } = buildPersonSpendChartSlices();
  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';

  const totalLabel = personSpendView.showSuicaTopUp ? '合共用咗（增值＝用咗）' : '合共用咗（增值＝轉移）';
  subtitleEl.innerHTML = `${personImg(person, 'inline')} ${escapeHtml(currency)} · ${totalLabel} ${escapeHtml(formatMoney(total, currency))}`;

  if (!slices.length || isNegligibleMoney(total, currency)) {
    wrapEl.classList.add('hidden');
    svgEl.innerHTML = '';
    legendEl.innerHTML = '<li class="person-spend-chart-empty">未有消費紀錄，睇唔到圖表</li>';
    return;
  }

  wrapEl.classList.remove('hidden');

  const cx = 110;
  const cy = 110;
  const r = 96;
  let slicePaths = '';
  if (slices.length === 1) {
    const slice = slices[0];
    const title = `${slice.label} ${formatChartPct(slice.pct)} · ${formatMoney(slice.amount, currency)}`;
    const categoryKey = encodeURIComponent(slice.key);
    slicePaths = `<circle class="person-spend-chart-slice" cx="${cx}" cy="${cy}" r="${r}" fill="${escapeHtml(slice.color)}" data-chart-category-key="${categoryKey}" tabindex="0" role="button" aria-label="${escapeHtml(title)}"><title>${escapeHtml(title)}</title></circle>`;
  } else {
    let angle = 0;
    slicePaths = slices
      .map((slice) => {
        const sweep = total > 0 ? (slice.amount / total) * 360 : 0;
        if (sweep <= 0) return '';
        const start = angle;
        let end = angle + sweep;
        if (end - start >= 360) end = start + 359.999;
        angle = end;
        const path = describePieSlice(cx, cy, r, start, end);
        const title = `${slice.label} ${formatChartPct(slice.pct)} · ${formatMoney(slice.amount, currency)}`;
        const categoryKey = encodeURIComponent(slice.key);
        return `<path class="person-spend-chart-slice" d="${path}" fill="${escapeHtml(slice.color)}" data-chart-category-key="${categoryKey}" tabindex="0" role="button" aria-label="${escapeHtml(title)}"><title>${escapeHtml(title)}</title></path>`;
      })
      .join('');
  }

  svgEl.innerHTML = `${slicePaths}
    <circle cx="${cx}" cy="${cy}" r="34" fill="#fff"></circle>
    <text class="person-spend-chart-center-label" x="${cx}" y="${cy - 2}" text-anchor="middle">合共</text>
    <text class="person-spend-chart-center-value" x="${cx}" y="${cy + 12}" text-anchor="middle">${escapeHtml(formatMoney(total, currency))}</text>`;
  svgEl.setAttribute('aria-label', `分類圓形圖，合共 ${formatMoney(total, currency)}`);

  legendEl.innerHTML = slices
    .map((slice) => {
      const icon =
        categoryIconHtml(slice.sampleCategory, 'inline', slice.label) ||
        `<span class="category-emoji-fallback" aria-hidden="true">${getCategoryEmoji(slice.sampleCategory)}</span>`;
      return `<li class="person-spend-chart-legend-item">
        <button type="button" class="person-spend-chart-legend-btn" data-chart-category-key="${encodeURIComponent(slice.key)}" aria-label="睇 ${escapeHtml(slice.label)} 每筆明細">
        <span class="person-spend-chart-legend-swatch" style="background:${escapeHtml(slice.color)}" aria-hidden="true"></span>
        <span class="person-spend-chart-legend-label">${icon}<span>${escapeHtml(slice.label)}</span></span>
        <span class="person-spend-chart-legend-pct">${escapeHtml(formatChartPct(slice.pct))}</span>
        <span class="person-spend-chart-legend-amount ${curClass}">${escapeHtml(formatMoney(slice.amount, currency))}</span>
        <span class="person-spend-chart-legend-chevron" aria-hidden="true">›</span>
        </button>
      </li>`;
    })
    .join('');
}

function renderPersonSpendChart() {
  renderPersonSpendChartInto({
    subtitleEl: $('#person-spend-chart-subtitle'),
    svgEl: $('#person-spend-chart-svg'),
    legendEl: $('#person-spend-chart-legend'),
    wrapEl: $('#person-spend-chart-wrap'),
  });
}

function renderPersonSpendInlineChart() {
  renderPersonSpendChartInto({
    subtitleEl: $('#person-spend-inline-chart-subtitle'),
    svgEl: $('#person-spend-inline-chart-svg'),
    legendEl: $('#person-spend-inline-chart-legend'),
    wrapEl: $('#person-spend-inline-chart-wrap'),
  });
}

function openPersonSpendChartModal() {
  setPersonSpendView('chart');
}

function closePersonSpendChartModal() {
  closePersonSpendChartCategoryModal();
  closeModal(els.personSpendChartModal);
}

function syncPersonSpendViewTabs() {
  const view = personSpendView.view || 'day';
  $$('.person-spend-view-tab').forEach((btn) => {
    const active = btn.dataset.spendView === view;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  $$('[data-spend-panel]').forEach((panel) => {
    panel.classList.toggle('hidden', panel.dataset.spendPanel !== view);
  });
  const sortWrap = $('#person-spend-sort-wrap');
  sortWrap?.classList.toggle('hidden', view !== 'day');
}

function setPersonSpendView(view) {
  const next = ['day', 'category', 'calc', 'chart'].includes(view) ? view : 'day';
  personSpendView.view = next;
  syncPersonSpendViewTabs();
  renderPersonSpendList();
}

function renderPersonSpendDayPanel(rows, person, currency) {
  const list = $('#person-spend-list');
  if (!list) return;
  const sort = personSpendView.sort || 'date-desc';

  if (!rows.length) {
    list.innerHTML = `<li class="person-spend-empty">呢個篩選之下未有用咗紀錄</li>`;
    return;
  }

  const useDayGroups = sort === 'date-desc' || sort === 'date-asc';
  if (!useDayGroups) {
    list.innerHTML = rows.map((tx) => personSpendRowHtml(tx, person, currency)).join('');
    bindDetailTriggers(list);
    return;
  }

  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';
  list.innerHTML = groupPersonSpendRowsByDate(rows)
    .map((group) => {
      const dayTotal = group.items.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);
      const dayLabel = group.date ? formatDayHeader(group.date) : '無日期';
      const header = `<li class="person-spend-day-header">
        <span class="person-spend-day-label">${escapeHtml(dayLabel)}</span>
        <span class="person-spend-day-total ${curClass}">小計 ${escapeHtml(formatMoney(dayTotal, currency))}</span>
      </li>`;
      const items = group.items
        .map((tx) => personSpendRowHtml(tx, person, currency, { hideDate: true }))
        .join('');
      return `${header}${items}`;
    })
    .join('');

  bindDetailTriggers(list);
}

function renderPersonSpendCategoryPanel(rows, person, currency) {
  const host = $('#person-spend-category-table');
  if (!host) return;
  if (!rows.length) {
    host.innerHTML = `<p class="person-spend-empty">呢個篩選之下未有用咗紀錄</p>`;
    return;
  }

  const { slices, total } = buildPersonSpendChartSlices();
  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';
  const head = `<div class="person-spend-cat-row person-spend-cat-row-head" role="row">
    <span role="columnheader">分類</span>
    <span role="columnheader">筆數</span>
    <span role="columnheader">占比</span>
    <span role="columnheader">金額</span>
  </div>`;
  const body = slices
    .map((slice) => {
      const icon =
        categoryIconHtml(slice.sampleCategory, 'inline', slice.label) ||
        `<span class="category-emoji-fallback" aria-hidden="true">${getCategoryEmoji(slice.sampleCategory)}</span>`;
      return `<button type="button" class="person-spend-cat-row" role="row" data-chart-category-key="${encodeURIComponent(slice.key)}" aria-label="睇 ${escapeHtml(slice.label)} 明細">
        <span class="person-spend-cat-label">${icon}<span>${escapeHtml(slice.label)}</span></span>
        <span>${slice.count}</span>
        <span>${escapeHtml(formatChartPct(slice.pct))}</span>
        <span class="person-spend-cat-amount ${curClass}">${escapeHtml(formatMoney(slice.amount, currency))}</span>
      </button>`;
    })
    .join('');
  const foot = `<div class="person-spend-cat-row person-spend-cat-row-foot" role="row">
    <span>合共</span>
    <span>${rows.length}</span>
    <span>100%</span>
    <span class="person-spend-cat-amount ${curClass}">${escapeHtml(formatMoney(total, currency))}</span>
  </div>`;
  host.innerHTML = `${head}${body}${foot}`;
}

function renderPersonSpendCalcPanel(rows, person, currency) {
  const host = $('#person-spend-calc-body');
  if (!host) return;
  const total = rows.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);
  const parts = buildPersonSpendBreakdown(rows, person, currency);
  const modeLabel = personSpendView.showSuicaTopUp ? '增值＝用咗' : '增值＝轉移';
  const curClass = currency === 'JPY' ? 'jpy' : currency === 'KRW' ? 'krw' : 'hkd';

  if (!rows.length) {
    host.innerHTML = `<p class="person-spend-empty">呢個篩選之下未有用咗紀錄</p>`;
    return;
  }

  const line = (label, amount, note = '') => {
    if (isNegligibleMoney(amount, currency) && !note) return '';
    return `<div class="person-spend-calc-row">
      <span class="person-spend-calc-desc">${label}${note ? `<small>${escapeHtml(note)}</small>` : ''}</span>
      <span class="person-spend-calc-amount ${curClass}">${escapeHtml(formatMoney(amount, currency))}</span>
    </div>`;
  };

  const dayGroups = groupPersonSpendRowsByDate(
    rows.slice().sort((a, b) => {
      const da = `${a.date || ''}T${formatRecordTime(a.time) || '00:00'}`;
      const db = `${b.date || ''}T${formatRecordTime(b.time) || '00:00'}`;
      return db.localeCompare(da);
    })
  );

  const dayLines = dayGroups
    .map((group) => {
      const dayTotal = group.items.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);
      const dayLabel = group.date ? formatDayHeader(group.date) : '無日期';
      return line(escapeHtml(dayLabel), dayTotal, `${group.items.length} 筆`);
    })
    .join('');

  host.innerHTML = `
    <section class="person-spend-calc-section">
      <h4 class="person-spend-calc-title">合共點嚟</h4>
      <p class="person-spend-calc-lead">模式：${escapeHtml(modeLabel)} · 只計你真正用／買嘅份額</p>
      ${line('自己嘅', parts.self)}
      ${line('一人一半（你份）', parts.half)}
      ${line('對方幫你俾', parts.helped)}
      ${line('餘額調整', parts.adjust, personSpendView.showSuicaTopUp ? '' : '而家當用咗')}
      ${line(`${walletLabelForCurrency(personSpendView.currency)} 增值`, personSpendView.showSuicaTopUp ? parts.topup : getPersonWalletTopUpTotal(person, currency), personSpendView.showSuicaTopUp ? '而家計入用咗' : '而家當轉移，唔計入合共')}
      ${line('其他', parts.other)}
      <div class="person-spend-calc-row person-spend-calc-row-total">
        <span class="person-spend-calc-desc">合共用咗</span>
        <span class="person-spend-calc-amount ${curClass}">${escapeHtml(formatMoney(total, currency))}</span>
      </div>
    </section>
    <section class="person-spend-calc-section">
      <h4 class="person-spend-calc-title">每日小計加總</h4>
      ${dayLines || '<p class="person-spend-empty">未有按日資料</p>'}
    </section>
  `;
}

function getPersonWalletTopUpTotal(person, currency) {
  let total = 0;
  for (const tx of transactions) {
    if (tx.currency !== currency) continue;
    if (!isTxWithinTravelDates(tx)) continue;
    if (!isWalletTopUp(tx)) continue;
    total += getPersonShare(tx, person);
  }
  return total;
}

function renderPersonSpendList() {
  const totalEl = $('#person-spend-total');
  const breakdownEl = $('#person-spend-breakdown');
  const methodHintEl = $('#person-spend-method-hint');
  const titleEl = $('#person-spend-title');
  if (!personSpendView.person || !personSpendView.currency) return;

  const person = personSpendView.person;
  const currency = personSpendView.currency;
  const view = personSpendView.view || 'day';
  const rows = getPersonSpendRows();
  const total = rows.reduce((sum, tx) => sum + getPersonShare(tx, person), 0);

  if (titleEl) {
    titleEl.innerHTML = `${personImg(person, 'inline')} 啲錢用咗去邊 · ${escapeHtml(currency)}`;
  }
  if (totalEl) {
    totalEl.textContent = `合共用咗 ${formatMoney(total, currency)} · ${rows.length} 筆`;
  }
  if (breakdownEl) {
    let html = rows.length
      ? formatPersonSpendBreakdownHtml(buildPersonSpendBreakdown(rows, person, currency), currency)
      : '';
    // 增值＝轉移模式：增值唔計入合共，但要另外清楚標示，唔好消失
    if (!personSpendView.showSuicaTopUp) {
      const topUpTotal = getPersonWalletTopUpTotal(person, currency);
      if (!isNegligibleMoney(topUpTotal, currency)) {
        html += `<span class="person-spend-breakdown-chip"><span class="person-spend-breakdown-label">${escapeHtml(walletLabelForCurrency(currency))} 增值（轉移，唔計入用咗）</span> <strong>${escapeHtml(formatMoney(topUpTotal, currency))}</strong></span>`;
      }
    }
    breakdownEl.innerHTML = html;
  }
  if (methodHintEl) {
    methodHintEl.textContent = '';
    methodHintEl.hidden = true;
  }

  syncPersonSpendSummaryExpanded();
  syncPersonSpendViewTabs();

  if (view === 'category') {
    renderPersonSpendCategoryPanel(rows, person, currency);
    return;
  }
  if (view === 'calc') {
    renderPersonSpendCalcPanel(rows, person, currency);
    return;
  }
  if (view === 'chart') {
    renderPersonSpendInlineChart();
    return;
  }
  renderPersonSpendDayPanel(rows, person, currency);
}

function openPersonSpendModal(person, currency) {
  if (!person || !currency) return;
  personSpendView.person = person;
  personSpendView.currency = currency;
  personSpendView.category = '';
  personSpendView.sort = 'date-desc';
  personSpendView.view = 'day';
  // 預設：增值＝轉移，列真消費（啲錢用咗去邊）；撳 chip 可切「增值＝用咗」
  personSpendView.showSuicaTopUp = false;
  personSpendView.summaryExpanded = true;

  const catEl = $('#person-spend-category');
  const sortEl = $('#person-spend-sort');
  if (catEl) catEl.value = '';
  if (sortEl) sortEl.value = 'date-desc';
  syncPersonSpendSuicaTopUpBtn();
  syncPersonSpendViewTabs();

  renderPersonSpendList();
  openModal(els.personSpendModal);
}

function closePersonSpendModal() {
  closePersonSpendChartModal();
  closeModal(els.personSpendModal);
  personSpendView.person = null;
  personSpendView.currency = null;
  personSpendView.showSuicaTopUp = false;
  personSpendView.view = 'day';
}

function setupPersonSpendUI() {
  $$('.person-spend-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openPersonSpendModal(btn.dataset.person, btn.dataset.currency);
    });
  });

  $$('.person-spend-view-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      setPersonSpendView(btn.dataset.spendView || 'day');
    });
  });

  $('#person-spend-category')?.addEventListener('change', (e) => {
    personSpendView.category = e.target.value;
    renderPersonSpendList();
  });

  $('#person-spend-sort')?.addEventListener('change', (e) => {
    personSpendView.sort = e.target.value;
    renderPersonSpendList();
  });

  $('#person-spend-show-suica-topup')?.addEventListener('click', () => {
    personSpendView.showSuicaTopUp = !personSpendView.showSuicaTopUp;
    syncPersonSpendSuicaTopUpBtn();
    renderPersonSpendList();
    if (els.personSpendChartModal && !els.personSpendChartModal.classList.contains('hidden')) {
      renderPersonSpendChart();
    }
  });

  $('#person-spend-summary-toggle')?.addEventListener('click', togglePersonSpendSummaryExpanded);
  $('#person-spend-export-pdf')?.addEventListener('click', exportPersonSpendPdfReport);

  $$('[data-close-person-spend]').forEach((el) => {
    el.addEventListener('click', closePersonSpendModal);
  });

  $$('[data-close-person-spend-chart]').forEach((el) => {
    el.addEventListener('click', closePersonSpendChartModal);
  });

  $$('[data-close-person-spend-chart-detail]').forEach((el) => {
    el.addEventListener('click', closePersonSpendChartCategoryModal);
  });

  const openCategoryFromEvent = (e) => {
    const btn = e.target.closest('[data-chart-category-key]');
    if (!btn?.dataset.chartCategoryKey) return;
    openPersonSpendChartCategoryModal(decodeURIComponent(btn.dataset.chartCategoryKey));
  };

  $('#person-spend-chart-legend')?.addEventListener('click', openCategoryFromEvent);
  $('#person-spend-inline-chart-legend')?.addEventListener('click', openCategoryFromEvent);
  $('#person-spend-category-table')?.addEventListener('click', openCategoryFromEvent);

  $('#person-spend-chart-svg')?.addEventListener('click', openCategoryFromEvent);
  $('#person-spend-inline-chart-svg')?.addEventListener('click', openCategoryFromEvent);
}

function renderAll() {
  renderSummary();
  renderSettlementExplain();
  renderTransactionList();
  if (els.personSpendModal && !els.personSpendModal.classList.contains('hidden')) {
    renderPersonSpendList();
  }
  if (els.personSpendChartModal && !els.personSpendChartModal.classList.contains('hidden')) {
    renderPersonSpendChart();
  }
  if (els.personSpendChartDetailModal && !els.personSpendChartDetailModal.classList.contains('hidden')) {
    renderPersonSpendChartCategoryDetail();
  }
}

function populateBudgetForm() {
  $('#budget-a-jpy').value = budgets.A.JPY;
  $('#budget-b-jpy').value = budgets.B.JPY;
  $('#budget-a-hkd').value = budgets.A.HKD;
  $('#budget-b-hkd').value = budgets.B.HKD;
  if ($('#budget-a-suica')) $('#budget-a-suica').value = budgets.A.Suica || 0;
  if ($('#budget-b-suica')) $('#budget-b-suica').value = budgets.B.Suica || 0;
  if ($('#budget-a-krw')) $('#budget-a-krw').value = budgets.A.KRW;
  if ($('#budget-b-krw')) $('#budget-b-krw').value = budgets.B.KRW;
  if ($('#budget-a-wowpass')) $('#budget-a-wowpass').value = budgets.A.WOWPASS || 0;
  if ($('#budget-b-wowpass')) $('#budget-b-wowpass').value = budgets.B.WOWPASS || 0;
  const rateInput = $('#budget-exchange-rate');
  if (rateInput) {
    rateInput.value = exchangeRateJpyHkd;
    updateExchangeRateHint();
  }
  const krwRateInput = $('#budget-exchange-rate-krw');
  if (krwRateInput) {
    krwRateInput.value = exchangeRateKrwHkd;
    updateExchangeRateKrwHint();
  }
}

/* ===== Toggle Helpers ===== */
function setupToggle(groupId, hiddenId, attr, defaultVal) {
  const group = $(groupId);
  const hidden = $(hiddenId);
  group.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.toggle-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      hidden.value = btn.dataset[attr];
    });
  });
  hidden.value = defaultVal;
}

function getCurrencySymbol(currency) {
  return CURRENCY_SYMBOL[currency] || '$';
}

function sanitizeMoneyInputValue(value) {
  let v = String(value || '').replace(/[^\d.]/g, '');
  const dot = v.indexOf('.');
  let head = dot === -1 ? v : v.slice(0, dot);
  const tail = dot === -1 ? '' : '.' + v.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  head = head.replace(/^0+(?=\d)/, '');
  return head.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + tail;
}

function bindMoneyInput(input) {
  input.addEventListener('input', () => {
    input.value = sanitizeMoneyInputValue(input.value);
  });
}

function updateMoneyPrefix(prefixEl, currency) {
  if (!prefixEl) return;
  prefixEl.textContent = getCurrencySymbol(currency);
  prefixEl.classList.toggle('prefix-jpy', currency === 'JPY');
  prefixEl.classList.toggle('prefix-hkd', currency === 'HKD');
  prefixEl.classList.toggle('prefix-krw', currency === 'KRW');
  prefixEl.classList.toggle('prefix-wowpass', currency === 'WOWPASS');
}

function setupMoneyInputs() {
  $$('.money-input').forEach(bindMoneyInput);
  updateMoneyPrefix($('#expense-amount-prefix'), $('#expense-currency')?.value || 'JPY');
  updateMoneyPrefix($('#edit-amount-prefix'), $('#edit-currency')?.value || 'JPY');
}

function setToggleValue(groupId, hiddenId, attr, value) {
  const group = $(groupId);
  const hidden = $(hiddenId);
  group.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset[attr] === value);
  });
  hidden.value = value;
}

function updateExpenseSplitHint(prefix = 'expense') {
  const hint = $(`#${prefix}-split-hint`);
  if (!hint) return;

  const payer = $(`#${prefix}-payer`)?.value === 'B' ? 'B' : 'A';
  const split = getExpenseSplitModeValue(prefix);
  const category = getExpenseCategoryValue(prefix);
  const payment = getExpensePaymentMethodValue(prefix);
  const extras = getPartialExtras(prefix);

  let base = '';
  if (split === 'FOR_B' && payer === 'A') {
    base = `${personImg('A', 'inline')} 幫 ${personImg('B', 'inline')} 俾 → ${personImg('B', 'inline')} 要還全額`;
  } else if (split === 'FOR_A' && payer === 'B') {
    base = `${personImg('B', 'inline')} 幫 ${personImg('A', 'inline')} 俾 → ${personImg('A', 'inline')} 要還全額`;
  } else if (split === 'SPLIT_5050') {
    base =
      payer === 'A'
        ? `${personImg('A', 'inline')} 俾，${personImg('B', 'inline')} 還一半`
        : `${personImg('B', 'inline')} 俾，${personImg('A', 'inline')} 還一半`;
  } else if (split === 'FOR_A' && payer === 'A') {
    base = `${personImg('A', 'inline')} 自己嘅，自己俾 → 唔使還`;
  } else if (split === 'FOR_B' && payer === 'B') {
    base = `${personImg('B', 'inline')} 自己嘅，自己俾 → 唔使還`;
  }

  const hintTopUpWallet = walletByCategory(category);
  if (hintTopUpWallet) {
    const owner = split === 'FOR_B' ? 'B' : 'A';
    const isHelp = payer !== owner;
    const topUpHint = isHelp
      ? `${personImg(payer, 'inline')} 幫 ${personImg(owner, 'inline')} 增值 ${hintTopUpWallet.label}`
      : `${personImg(owner, 'inline')} 自己增值 ${hintTopUpWallet.label}`;
    hint.innerHTML = `${base ? `${base}<br>` : ''}${topUpHint} · 現金轉入錢包（計入現金用咗／扣剩餘）· 強制 ${hintTopUpWallet.currency}`;
    return;
  }
  const hintPayWallet = walletByPayment(payment);
  if (hintPayWallet) {
    hint.innerHTML = `${base ? `${base}<br>` : ''}${walletIconHtml(hintPayWallet)} 用 ${hintPayWallet.label} 俾：扣錢包餘額，唔再扣現金預算`;
    return;
  }

  if (extras.half > 0 && isExpenseSelfSplitMode(prefix)) {
    const total = parseMoneyValue($(`#${prefix}-amount`)?.value) || 0;
    const currency = $(`#${prefix}-currency`)?.value || 'JPY';
    const remain = total - extras.half;
    if (total > 0 && remain > moneyEpsilon(currency)) {
      const splitNote = `會記做兩筆：自己嘅 ${formatMoney(remain, currency)} + 一人一半 ${formatMoney(extras.half, currency)}（未除二）`;
      hint.innerHTML = base ? `${base}<br>${splitNote}` : splitNote;
      return;
    }
  }

  if (extras.forOther > 0 && isExpenseSelfSplitMode(prefix)) {
    const total = parseMoneyValue($(`#${prefix}-amount`)?.value) || 0;
    const currency = $(`#${prefix}-currency`)?.value || 'JPY';
    const remain = total - extras.forOther;
    const other = formOtherPerson(prefix);
    if (total > 0 && remain > moneyEpsilon(currency)) {
      const splitNote = `會記做兩筆：自己嘅 ${escapeHtml(formatMoney(remain, currency))} + ${personImg(other, 'inline')} 嘅 ${escapeHtml(formatMoney(extras.forOther, currency))}`;
      hint.innerHTML = base ? `${base}<br>${splitNote}` : splitNote;
      return;
    }
  }

  hint.innerHTML = base;
}


/* ===== 鍵盤避讓：彈窗推上去，唔好俾 iPhone 鍵盤遮住 =====
   部分係／部分一人一半等所有底部彈窗共用 .modal，統一喺呢度處理：
   visualViewport 縮細 = 鍵盤彈出，計出鍵盤高度寫入 --keyboard-offset，
   .modal 用 padding-bottom 推高成個彈窗；鍵盤收起自動還原。 */
function updateKeyboardOffset() {
  const vv = window.visualViewport;
  const root = document.documentElement;
  if (!vv) return;
  root.style.setProperty('--vv-height', `${Math.round(vv.height)}px`);
  const active = document.activeElement;
  const inModal = active && active.closest && active.closest('.modal') &&
    /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
  let keyboard = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  if (!inModal || keyboard < 80) keyboard = 0;
  root.style.setProperty('--keyboard-offset', `${Math.round(keyboard)}px`);
  if (keyboard > 0 && inModal) {
    const content = active.closest('.modal-content');
    if (content) {
      const inputRect = active.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      if (inputRect.bottom > contentRect.bottom - 8 || inputRect.top < contentRect.top) {
        active.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }
}

function setupKeyboardAvoidance() {
  const vv = window.visualViewport;
  if (vv) {
    vv.addEventListener('resize', updateKeyboardOffset);
    vv.addEventListener('scroll', updateKeyboardOffset);
  }
  window.addEventListener('resize', updateKeyboardOffset);
  document.addEventListener('focusin', () => {
    updateKeyboardOffset();
    setTimeout(updateKeyboardOffset, 60);
    setTimeout(updateKeyboardOffset, 320);
  });
  document.addEventListener('focusout', () => {
    setTimeout(updateKeyboardOffset, 60);
    setTimeout(updateKeyboardOffset, 320);
  });
  updateKeyboardOffset();
}

/* ===== Modals ===== */
const MODAL_BASE_Z = 1000;
const MODAL_SWIPE_DOWN_TRIGGER_DY = 96;
const MODAL_SWIPE_DOWN_MAX_DX_RATIO = 0.9;

function openModal(modal) {
  if (!modal) return;
  const wasOpen = !modal.classList.contains('hidden');
  if (!wasOpen) {
    openModalCount += 1;
    document.body.style.overflow = 'hidden';
  }
  modal.style.zIndex = String(MODAL_BASE_Z + openModalCount * 10);
  modal.classList.remove('hidden');
  updateKeyboardOffset();
}

function closeModal(modal) {
  if (!modal || modal.classList.contains('hidden')) return;
  const content = modal.querySelector('.modal-content');
  if (content) {
    content.style.transition = '';
    content.style.transform = '';
    content.classList.remove('is-swipe-closing');
  }
  if (modal.contains(document.activeElement)) document.activeElement.blur();
  modal.classList.add('hidden');
  modal.style.zIndex = '';
  if (typeof updateKeyboardOffset === 'function') updateKeyboardOffset();
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) document.body.style.overflow = '';
}

function getTopmostOpenModal() {
  let top = null;
  let topZ = -1;
  document.querySelectorAll('.modal').forEach((modal) => {
    if (modal.classList.contains('hidden')) return;
    const z = Number.parseInt(modal.style.zIndex || '0', 10);
    if (z >= topZ) {
      topZ = z;
      top = modal;
    }
  });
  return top;
}

function dismissModalCard(modal) {
  if (!modal || modal.classList.contains('hidden')) return;
  if (modal.id === 'detail-modal') {
    closeDetailModal();
    return;
  }
  if (modal.id === 'person-spend-modal') {
    closePersonSpendModal();
    return;
  }
  if (modal.id === 'person-spend-chart-modal') {
    closePersonSpendChartModal();
    return;
  }
  if (modal.id === 'person-spend-chart-detail-modal') {
    closePersonSpendChartCategoryModal();
    return;
  }
  if (modal.id === 'delete-confirm-modal') {
    deleteConfirmMode = 'delete-one';
    setDeleteConfirmButtonLabel('delete-one');
  }
  closeModal(modal);
}

function getModalScrollParent(content, startTarget) {
  let node = startTarget;
  while (node && node !== content) {
    if (node instanceof HTMLElement) {
      const style = window.getComputedStyle(node);
      const canScroll =
        /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1;
      if (canScroll) return node;
    }
    node = node.parentElement;
  }
  if (content instanceof HTMLElement && content.scrollHeight > content.clientHeight + 1) {
    return content;
  }
  return null;
}

function setupModalSwipeDownClose() {
  document.querySelectorAll('.modal').forEach((modal) => {
    const content = modal.querySelector('.modal-content');
    if (!content) return;

    let swipe = null;

    const resetSwipeVisual = (animate = false) => {
      if (animate) {
        content.style.transition = 'transform 0.2s ease';
      } else {
        content.style.transition = '';
      }
      content.style.transform = '';
      content.classList.remove('is-swipe-closing');
      if (animate) {
        window.setTimeout(() => {
          if (!content.classList.contains('is-swipe-closing')) {
            content.style.transition = '';
          }
        }, 220);
      }
    };

    content.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1 || modal.classList.contains('hidden')) {
          swipe = null;
          return;
        }
        const touch = e.touches[0];
        const scrollParent = getModalScrollParent(content, e.target);
        if (scrollParent && scrollParent.scrollTop > 0) {
          swipe = null;
          return;
        }
        swipe = {
          id: touch.identifier,
          x: touch.clientX,
          y: touch.clientY,
          armed: true,
          dragging: false,
        };
      },
      { passive: true }
    );

    content.addEventListener(
      'touchmove',
      (e) => {
        if (!swipe?.armed) return;
        const touch = [...e.touches].find((t) => t.identifier === swipe.id);
        if (!touch) return;
        const dx = Math.abs(touch.clientX - swipe.x);
        const dy = touch.clientY - swipe.y;
        if (!swipe.dragging) {
          if (dy < 10) return;
          if (dx > dy * MODAL_SWIPE_DOWN_MAX_DX_RATIO) {
            swipe.armed = false;
            return;
          }
          const scrollParent = getModalScrollParent(content, e.target);
          if (scrollParent && scrollParent.scrollTop > 0) {
            swipe.armed = false;
            return;
          }
          swipe.dragging = true;
          content.classList.add('is-swipe-closing');
        }
        if (e.cancelable) e.preventDefault();
        const pull = Math.max(0, dy);
        content.style.transition = 'none';
        content.style.transform = `translate3d(0, ${pull}px, 0)`;
      },
      { passive: false }
    );

    const endSwipe = (e) => {
      if (!swipe) return;
      const touch =
        (e.changedTouches && [...e.changedTouches].find((t) => t.identifier === swipe.id)) || null;
      const dy = touch ? touch.clientY - swipe.y : 0;
      const shouldClose = swipe.dragging && dy >= MODAL_SWIPE_DOWN_TRIGGER_DY;
      const wasDragging = swipe.dragging;
      swipe = null;
      if (shouldClose) {
        content.style.transition = 'transform 0.18s ease';
        content.style.transform = 'translate3d(0, 110%, 0)';
        window.setTimeout(() => {
          dismissModalCard(modal);
          resetSwipeVisual(false);
        }, 160);
        return;
      }
      if (wasDragging) resetSwipeVisual(true);
    };

    content.addEventListener('touchend', endSwipe, { passive: true });
    content.addEventListener('touchcancel', endSwipe, { passive: true });
  });
}

function setDeleteConfirmButtonLabel(mode) {
  const btn = $('#delete-confirm-btn');
  if (!btn) return;
  btn.innerHTML = mode === 'clear-all'
    ? `確定清空 ${uiIconHtml('delete', 'btn')}`
    : `確定刪除 ${uiIconHtml('delete', 'btn')}`;
}

function openBudgetModal() {
  populateBudgetForm();
  syncRemainDisplayToggleButtons();
  openModal(els.budgetModal);
}

function sanitizeRateInputValue(value) {
  let v = String(value || '').replace(/[^\d.]/g, '');
  const dot = v.indexOf('.');
  if (dot === -1) return v;
  const head = v.slice(0, dot + 1);
  const tail = v.slice(dot + 1).replace(/\./g, '').slice(0, 6);
  return head + tail;
}

function formatExchangeRateHkdPreview(rate) {
  const n = Number(rate);
  if (!Number.isFinite(n) || n <= 0) return '';
  // 0.4795 → 1000 日圓 = 47.95 港幣（即 rate × 100）
  const hkd = n * 100;
  return Number.isInteger(hkd) ? String(hkd) : hkd.toFixed(4).replace(/\.?0+$/, '');
}

function getExchangeRateJpyHkdNumber() {
  const n = Number(sanitizeRateInputValue(exchangeRateJpyHkd));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** rate 0.4795 → 1000 日圓 = 47.95 港幣 */
function convertJpyToHkd(jpyAmount) {
  const rate = getExchangeRateJpyHkdNumber();
  if (rate == null) return null;
  const jpy = Number(jpyAmount) || 0;
  if (jpy <= 0) return null;
  return roundMoney((jpy * rate) / 10, 'HKD');
}

function getExchangeRateKrwHkdNumber() {
  const n = Number(sanitizeRateInputValue(exchangeRateKrwHkd));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** 直接報價：rate 0.0059 → ₩10,000 = HK$59 */
function convertKrwToHkd(krwAmount) {
  const rate = getExchangeRateKrwHkdNumber();
  if (rate == null) return null;
  const krw = Number(krwAmount) || 0;
  if (krw <= 0) return null;
  return roundMoney(krw * rate, 'HKD');
}

function buildTransactionEquivHkdHtml(tx) {
  const hkd = tx.currency === 'JPY'
    ? convertJpyToHkd(tx.amount)
    : tx.currency === 'KRW'
      ? convertKrwToHkd(tx.amount)
      : null;
  if (hkd == null) return '';
  return `<span class="tx-record-equiv">≈ ${escapeHtml(formatMoney(hkd, 'HKD'))}</span>`;
}

function updateExchangeRateKrwHint() {
  const hint = $('#budget-exchange-rate-krw-hint');
  const rateInput = $('#budget-exchange-rate-krw');
  if (!hint || !rateInput) return;
  const n = Number(sanitizeRateInputValue(rateInput.value));
  if (Number.isFinite(n) && n > 0) {
    const preview = formatMoney(roundMoney(10000 * n, 'HKD'), 'HKD');
    hint.textContent = `即 1 韓圜 = ${rateInput.value} 港幣（₩10,000 ≈ ${preview}）`;
  } else {
    hint.textContent = '例如輸入 0.0059，即 1 韓圜 = 0.0059 港幣（₩10,000 ≈ HK$59）';
  }
}

function updateExchangeRateHint() {
  const hint = $('#budget-exchange-rate-hint');
  const rateInput = $('#budget-exchange-rate');
  if (!hint || !rateInput) return;
  const preview = formatExchangeRateHkdPreview(rateInput.value);
  if (preview) {
    hint.textContent = `即 1000 日圓 = ${preview} 港幣`;
  } else {
    hint.textContent = '例如輸入 0.4795，即 1000 日圓 = 47.95 港幣';
  }
}

function loadExchangeRatePref() {
  try {
    const raw = localStorage.getItem(EXCHANGE_RATE_STORAGE_KEY);
    if (raw != null && raw !== '') {
      const cleaned = sanitizeRateInputValue(raw);
      if (cleaned !== '') exchangeRateJpyHkd = cleaned;
    }
    const rawKrw = localStorage.getItem(EXCHANGE_RATE_KRW_STORAGE_KEY);
    if (rawKrw != null && rawKrw !== '') {
      const cleanedKrw = sanitizeRateInputValue(rawKrw);
      if (cleanedKrw !== '') exchangeRateKrwHkd = cleanedKrw;
    }
  } catch (_) {}
}

function saveExchangeRatePref(value) {
  const cleaned = sanitizeRateInputValue(value);
  exchangeRateJpyHkd = cleaned;
  try {
    if (cleaned === '') localStorage.removeItem(EXCHANGE_RATE_STORAGE_KEY);
    else localStorage.setItem(EXCHANGE_RATE_STORAGE_KEY, cleaned);
  } catch (_) {}
}

function saveExchangeRateKrwPref(value) {
  const cleaned = sanitizeRateInputValue(value);
  exchangeRateKrwHkd = cleaned;
  try {
    if (cleaned === '') localStorage.removeItem(EXCHANGE_RATE_KRW_STORAGE_KEY);
    else localStorage.setItem(EXCHANGE_RATE_KRW_STORAGE_KEY, cleaned);
  } catch (_) {}
}

function setupExchangeRateInput() {
  const rateInput = $('#budget-exchange-rate');
  if (rateInput) {
    rateInput.addEventListener('input', () => {
      rateInput.value = sanitizeRateInputValue(rateInput.value);
      updateExchangeRateHint();
    });
  }
  const krwRateInput = $('#budget-exchange-rate-krw');
  if (krwRateInput) {
    krwRateInput.addEventListener('input', () => {
      krwRateInput.value = sanitizeRateInputValue(krwRateInput.value);
      updateExchangeRateKrwHint();
    });
  }
}

function loadRemainDisplayPrefs() {
  try {
    const raw = localStorage.getItem(REMAIN_DISPLAY_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.JPY === 'boolean') remainDisplayPrefs.JPY = parsed.JPY;
    if (typeof parsed.HKD === 'boolean') remainDisplayPrefs.HKD = parsed.HKD;
    if (typeof parsed.KRW === 'boolean') remainDisplayPrefs.KRW = parsed.KRW;
  } catch (_) {}
}

function saveRemainDisplayPrefs() {
  try {
    localStorage.setItem(REMAIN_DISPLAY_STORAGE_KEY, JSON.stringify(remainDisplayPrefs));
  } catch (_) {}
}

function isRemainDisplayEnabled(currency) {
  return remainDisplayPrefs[currency] === true;
}

function applyRemainDisplayVisibility() {
  ['JPY', 'HKD', 'KRW'].forEach((cur) => {
    const lower = cur.toLowerCase();
    const show = isRemainDisplayEnabled(cur);
    document.querySelectorAll(`.remain-value[data-currency="${lower}"]`).forEach((el) => {
      el.classList.toggle('hidden', !show);
    });
    document.querySelectorAll(`.summary-card .currency-section[data-currency-panel="${lower}"]`).forEach((el) => {
      el.classList.toggle('summary-remain-off', !show);
    });
  });
}

function syncRemainDisplayToggleButtons() {
  $$('.budget-remain-toggle').forEach((btn) => {
    const cur = btn.dataset.remainCurrency;
    if (!cur) return;
    const show = isRemainDisplayEnabled(cur);
    btn.classList.toggle('active', show);
    btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    const textEl = btn.querySelector('.budget-remain-toggle-text');
    if (textEl) textEl.textContent = `${cur} 剩餘：${show ? '開' : '關'}`;
  });
}

function toggleRemainDisplay(currency) {
  if (currency !== 'JPY' && currency !== 'HKD' && currency !== 'KRW') return;
  remainDisplayPrefs[currency] = !isRemainDisplayEnabled(currency);
  saveRemainDisplayPrefs();
  syncRemainDisplayToggleButtons();
  applyRemainDisplayVisibility();
}

function formatMoneyInputPreset(amount, currency) {
  const rounded = roundMoney(amount, currency);
  if (currency === 'HKD') {
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  }
  return String(rounded);
}

function normalizeCalculatorNumberString(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return Math.abs(num) < 1e-9 ? '0' : String(Number(num.toFixed(10)));
}

function getCalculatorTokens(expr) {
  const matches = String(expr || '').match(/(\d+(?:\.\d+)?|\.\d+|[+\-*/])/g);
  return matches ? matches.slice() : [];
}

function buildCalculatorExpression(tokens) {
  return tokens.join('');
}

function getTrailingCalculatorNumberInfo(expr) {
  const source = String(expr || '');
  const match = source.match(/(\d+(?:\.\d+)?|\.\d+)$/);
  if (!match) return null;
  return {
    start: match.index,
    text: match[0],
  };
}

function sanitizeCalculatorExpression(expr) {
  const source = String(expr || '').replace(/\s+/g, '');
  if (!source) return '';
  const filtered = source.replace(/[^0-9.+\-*/]/g, '');
  return filtered.replace(/^[+*/]+/, '');
}

function evaluateCalculatorExpression(expr) {
  const sanitized = sanitizeCalculatorExpression(expr);
  if (!sanitized) return 0;
  if (!/^[0-9.+\-*/]+$/.test(sanitized)) throw new Error('invalid');
  if (/[*\/]{2,}/.test(sanitized)) throw new Error('invalid');
  if (/[+\-*/.]$/.test(sanitized)) throw new Error('incomplete');
  if (!/\d/.test(sanitized)) throw new Error('invalid');
  const result = Function(`"use strict"; return (${sanitized});`)();
  if (!Number.isFinite(result)) throw new Error('invalid');
  return result;
}

function formatCalculatorExpressionForDisplay(expr) {
  return String(expr || '0')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
}

function getCalculatorCurrency() {
  if (calculatorState.fixedCurrency) return calculatorState.fixedCurrency;
  if (calculatorState.targetCurrencySelector) {
    return $(calculatorState.targetCurrencySelector)?.value || 'JPY';
  }
  return 'JPY';
}

function renderCalculator() {
  const expressionEl = $('#calculator-expression');
  const resultEl = $('#calculator-result');
  const current = calculatorExpression || '0';
  if (expressionEl) {
    expressionEl.textContent = formatCalculatorExpressionForDisplay(current);
  }
  if (!resultEl) return;
  try {
    const result = evaluateCalculatorExpression(calculatorExpression || '0');
    resultEl.textContent = `= ${formatMoneyInputPreset(result, getCalculatorCurrency())}`;
  } catch (_) {
    resultEl.textContent = '= —';
  }
}

function appendCalculatorDigit(digit) {
  if (!/^[0-9]$/.test(digit)) return;
  calculatorExpression += digit;
}

function appendCalculatorDot() {
  if (!calculatorExpression || /[+\-*/]$/.test(calculatorExpression)) {
    calculatorExpression += '0.';
    return;
  }
  const trailing = getTrailingCalculatorNumberInfo(calculatorExpression);
  if (!trailing || trailing.text.includes('.')) return;
  calculatorExpression += '.';
}

function appendCalculatorOperator(operator) {
  if (!/[+\-*/]/.test(operator)) return;
  if (!calculatorExpression) {
    if (operator === '-') calculatorExpression = '-';
    return;
  }
  if (/[+\-*/]$/.test(calculatorExpression)) {
    if (operator === '-' && !/-$/.test(calculatorExpression)) {
      calculatorExpression += '-';
      return;
    }
    calculatorExpression = calculatorExpression.replace(/[+\-*/]+$/, operator);
    return;
  }
  calculatorExpression += operator;
}

function applyCalculatorPercent() {
  const trailing = getTrailingCalculatorNumberInfo(calculatorExpression);
  if (!trailing) return;
  const percentValue = Number(trailing.text) / 100;
  calculatorExpression =
    calculatorExpression.slice(0, trailing.start) + normalizeCalculatorNumberString(percentValue);
}

function backspaceCalculator() {
  if (!calculatorExpression) return;
  calculatorExpression = calculatorExpression.slice(0, -1);
}

function resolveCalculatorResult() {
  const result = evaluateCalculatorExpression(calculatorExpression || '0');
  calculatorExpression = normalizeCalculatorNumberString(result);
  return result;
}

function openCalculatorModal(options = {}) {
  const {
    inputSelector = '#expense-amount',
    currencySelector = null,
    fixedCurrency = null,
    contextText = '計完可以直接填返去金額',
  } = options;

  const amountInput = $(inputSelector);
  if (!amountInput) return;

  calculatorState.targetInputSelector = inputSelector;
  calculatorState.targetCurrencySelector = currencySelector;
  calculatorState.fixedCurrency = fixedCurrency || null;
  calculatorExpression = sanitizeCalculatorExpression(amountInput.value || '');

  const contextEl = $('#calculator-context');
  if (contextEl) {
    contextEl.textContent = contextText;
  }
  renderCalculator();
  openModal(els.calculatorModal);
}

function resolveCalculatorCurrencyOptions(btn) {
  if (!btn) return { currencySelector: null, fixedCurrency: null };

  if (btn.dataset.calcCurrencyFromPrefix) {
    const prefixEl = $(`#${btn.dataset.calcCurrencyFromPrefix}`);
    const prefix = prefixEl?.value === 'edit' ? 'edit' : 'expense';
    return {
      currencySelector: `#${prefix}-currency`,
      fixedCurrency: null,
    };
  }

  return {
    currencySelector: btn.dataset.calcCurrencyInput || null,
    fixedCurrency: btn.dataset.calcCurrency || null,
  };
}

function openCalculatorModalFromButton(btn) {
  const inputSelector = btn?.dataset?.calcTarget;
  if (!inputSelector) return;
  const { currencySelector, fixedCurrency } = resolveCalculatorCurrencyOptions(btn);
  openCalculatorModal({
    inputSelector,
    currencySelector,
    fixedCurrency,
  });
}

function applyCalculatorResultToTarget() {
  const targetInput = $(calculatorState.targetInputSelector);
  if (!targetInput) return;
  const currency = getCalculatorCurrency();
  const result = resolveCalculatorResult();
  targetInput.value = formatMoneyInputPreset(result, currency);
  targetInput.dispatchEvent(new Event('input', { bubbles: true }));
  renderCalculator();
  return targetInput;
}

function onCalculatorKeyPress(action, value) {
  try {
    if (action === 'clear') {
      calculatorExpression = '';
    } else if (action === 'backspace') {
      backspaceCalculator();
    } else if (action === 'percent') {
      applyCalculatorPercent();
    } else if (action === 'equals') {
      resolveCalculatorResult();
    } else if (value === '.') {
      appendCalculatorDot();
    } else if (/[0-9]/.test(value || '')) {
      appendCalculatorDigit(value);
    } else if (/[+\-*/]/.test(value || '')) {
      appendCalculatorOperator(value);
    }
    renderCalculator();
  } catch (_) {
    showToast('算式有啲問題，請再試', 'error');
  }
}

function updateRepayModalView() {
  const currency = $('#repay-currency').value;
  const debt = getDebtInfo(currency);
  const contextEl = $('#repay-context');
  const amountEl = $('#repay-amount');
  const payerEl = $('#repay-payer');
  const submitBtn = $('#repay-submit-btn');

  if (!debt) {
    contextEl.innerHTML = `${currencyUiIconHtml(currency, 'sm')} 呢個幣別已經還清，可以轉第二個幣別`;
    amountEl.value = '';
    amountEl.disabled = true;
    payerEl.value = '';
    submitBtn.disabled = true;
    return;
  }

  payerEl.value = debt.payer;
  amountEl.disabled = false;
  submitBtn.disabled = isMutating;
  contextEl.innerHTML = `目前 ${personImg(debt.payer, 'inline')} 欠 ${personImg(debt.payee, 'inline')} ${escapeHtml(formatMoney(debt.amount, currency))}`;
  if (!amountEl.dataset.touched) {
    amountEl.value = sanitizeMoneyInputValue(formatMoneyInputPreset(debt.amount, currency));
  }
  updateMoneyPrefix($('#repay-amount-prefix'), currency);
}

function openRepayModal() {
  const currency = pickRepayCurrency();
  setToggleValue('#repay-currency-toggle', '#repay-currency', 'currency', currency);
  resetRepayNoteFields();
  const amountEl = $('#repay-amount');
  amountEl.value = '';
  delete amountEl.dataset.touched;
  updateRepayModalView();
  openModal(els.repayModal);
}

function getLoanDirection() {
  const raw = $('#loan-direction')?.value || 'A_TO_B';
  return raw === 'B_TO_A' ? 'B_TO_A' : 'A_TO_B';
}

function getLoanLender(direction = getLoanDirection()) {
  return direction === 'B_TO_A' ? 'B' : 'A';
}

function updateLoanModalView() {
  const currency = $('#loan-currency').value;
  const direction = getLoanDirection();
  const lender = getLoanLender(direction);
  const borrower = lender === 'A' ? 'B' : 'A';
  const contextEl = $('#loan-context');
  const submitBtn = $('#loan-submit-btn');

  if (contextEl) {
    contextEl.innerHTML = `${personImg(lender, 'inline')} 借現金俾 ${personImg(borrower, 'inline')} · ${escapeHtml(currency)}`;
  }
  updateMoneyPrefix($('#loan-amount-prefix'), currency);
  if (submitBtn) submitBtn.disabled = isMutating;
}

function openLoanModal() {
  setToggleValue('#loan-currency-toggle', '#loan-currency', 'currency', currencyView === 'hkd' ? 'HKD' : currencyView === 'krw' ? 'KRW' : 'JPY');
  setToggleValue('#loan-direction-toggle', '#loan-direction', 'direction', 'A_TO_B');
  $('#loan-note').value = '';
  $('#loan-amount').value = '';
  updateLoanModalView();
  openModal(els.loanModal);
}

function resolveEditSplitMode(existing) {
  if (existing.split_mode === 'REPAY' || isRepayTransaction(existing)) return 'REPAY';
  if (existing.split_mode === 'LOAN' || isLoanTransaction(existing)) return 'LOAN';
  return getExpenseSplitModeValue('edit') || existing.split_mode || 'SPLIT_5050';
}

function openEditModal(key) {
  const tx = findTransactionByKey(key);
  if (!tx) return;

  clearAllExpensePartialExtras('edit');

  $('#edit-transaction-id').value = tx.transaction_id || '';
  $('#edit-transaction-key').value = getTxKey(tx);
  setFormDateValue('edit-date', tx.date);
  const editTimeEl = $('#edit-time');
  if (editTimeEl) editTimeEl.value = formatRecordTime(tx.time) || nowLocalTimeHM();
  setCategoryFields(
    $('#edit-category'),
    $('#edit-custom-category'),
    $('#edit-custom-category-row'),
    tx.category
  );
  $('#edit-description').value = getDisplayDescription(tx);
  $('#edit-amount').value = sanitizeMoneyInputValue(String(tx.amount));
  const essentialsRow = $('#edit-essentials-row');
  if (isCashTransferTransaction(tx)) {
    essentialsRow?.classList.add('hidden');
    $('#edit-currency').value = tx.currency;
    $('#edit-payer').value = tx.payer;
  } else {
    essentialsRow?.classList.remove('hidden');
    setExpenseEssentials('edit', {
      currency: walletForTx(tx) ? walletForTx(tx).currency : tx.currency,
      payer: tx.payer,
      split: tx.split_mode,
      payment: getPaymentMethod(tx),
    });
    applyExpenseCategoryConstraints('edit', {
      onCurrencyChange: (currency) => updateMoneyPrefix($('#edit-amount-prefix'), currency),
    });
  }
  updateMoneyPrefix($('#edit-amount-prefix'), $('#edit-currency').value || tx.currency);

  openModal(els.editModal);
}

function resetRepayNoteFields() {
  const select = $('#repay-note-select');
  const noteInput = $('#repay-note');
  if (select) select.value = '';
  if (noteInput) {
    noteInput.value = '';
    noteInput.classList.add('hidden');
  }
}

function getRepayNoteValue() {
  const select = $('#repay-note-select');
  const noteInput = $('#repay-note');
  if (!select) return noteInput?.value.trim() || '';
  if (select.value === REPAY_NOTE_CUSTOM) {
    return noteInput?.value.trim() || '';
  }
  return select.value.trim();
}

function setupRepayNoteSelect() {
  const select = $('#repay-note-select');
  const noteInput = $('#repay-note');
  if (!select || !noteInput) return;

  select.addEventListener('change', () => {
    const isCustom = select.value === REPAY_NOTE_CUSTOM;
    noteInput.classList.toggle('hidden', !isCustom);
    if (isCustom) {
      noteInput.focus();
    } else {
      noteInput.value = '';
    }
  });
}

async function deleteTransactionRecord() {
  const key = $('#edit-transaction-key').value;
  const tx = findTransactionByKey(key);
  if (!tx) return;

  const title = getTransactionTitle(tx);
  const msg = $('#delete-confirm-message');
  const titleEl = $('#delete-confirm-title');
  if (titleEl) titleEl.innerHTML = `${uiIconHtml('delete', 'title')} 確認刪除`;
  if (msg) {
    msg.textContent = `確定要刪除「${title}」？刪除後無法復原。`;
  }
  deleteConfirmMode = 'delete-one';
  setDeleteConfirmButtonLabel('delete-one');
  openModal(els.deleteConfirmModal);
}

function openClearAllDataConfirm() {
  const endpoint = getActiveEndpoint();
  const msg = $('#delete-confirm-message');
  const titleEl = $('#delete-confirm-title');
  if (titleEl) titleEl.innerHTML = `${uiIconHtml('delete', 'title')} 清空全部紀錄`;
  if (msg) {
    msg.textContent = `確定清空「${endpoint.label}」全部消費／還錢紀錄？預算會保留，刪除後無法復原。`;
  }
  deleteConfirmMode = 'clear-all';
  setDeleteConfirmButtonLabel('clear-all');
  openModal(els.deleteConfirmModal);
}

async function confirmDeleteTransaction() {
  if (deleteConfirmMode === 'clear-all') {
    await confirmClearAllData();
    return;
  }

  if (!beginMutation()) return;

  const key = $('#edit-transaction-key').value;
  const tx = findTransactionByKey(key);
  if (!tx) {
    endMutation();
    closeModal(els.deleteConfirmModal);
    return;
  }

  closeModal(els.deleteConfirmModal);
  enqueueDelete(tx);
  endMutation();
  SyncManager.scheduleSync();
  closeModal(els.editModal);
  dismissDetailModal();
  showToast(`${uiIconHtml('delete', 'btn')} 紀錄已刪除`, 'success');
  onRecordSyncComplete();
}

async function confirmClearAllData() {
  if (!beginMutation()) return;

  closeModal(els.deleteConfirmModal);
  closeModal($('#sheet-switcher-modal'));
  enqueueClearAll();
  listFilters.currentPage = 1;
  dismissDetailModal();
  closePersonSpendModal();
  closeModal(els.editModal);
  endMutation();
  SyncManager.scheduleSync();
  showToast(`${uiIconHtml('delete', 'btn')} 已清空「${getActiveEndpoint().label}」全部紀錄`, 'success');
  deleteConfirmMode = 'delete-one';
  setDeleteConfirmButtonLabel('delete-one');
}

function setupListFilters() {
  const resetPage = () => {
    listFilters.currentPage = 1;
    updateFilterActiveSummary();
    renderTransactionList();
  };

  applyListViewExpanded(loadListViewExpanded());
  const toggleListDetail = () => applyListViewExpanded(!listViewExpanded);
  $('#btn-list-detail-toggle-top')?.addEventListener('click', toggleListDetail);
  $('#btn-list-detail-toggle-bottom')?.addEventListener('click', toggleListDetail);
  $('#settlement-explain-details')?.addEventListener('toggle', updateExplainPreview);

  setupQuickFilterToggles(resetPage);
  setupDayRangePicker(resetPage);

  $('#filter-sort-amount').addEventListener('change', (e) => {
    listFilters.sortAmount = e.target.value;
    resetPage();
  });

  $('#filter-sort-date').addEventListener('change', (e) => {
    listFilters.sortDate = e.target.value;
    resetPage();
  });

  setupListFilterPickers(resetPage);

  const onPageSizeChange = (e) => {
    const value = e.target.value;
    if (!value || value === listFilters.pageSize) {
      syncPageSizeSelects(listFilters.pageSize);
      return;
    }
    listFilters.pageSize = value;
    listFilters.currentPage = 1;
    syncPageSizeSelects(value);
    renderTransactionList();
  };

  $('#filter-page-size')?.addEventListener('change', onPageSizeChange);
  syncPageSizeSelects(listFilters.pageSize);

  const onPageNumChange = (e) => {
    const page = Number(e.target.value);
    if (!page || page === listFilters.currentPage) return;
    listFilters.currentPage = page;
    syncPageSelects(page);
    renderTransactionList();
  };

  $('#filter-page-num').addEventListener('change', onPageNumChange);
  $('#filter-page-num-bottom').addEventListener('change', onPageNumChange);

  const goPrevPage = () => {
    if (listFilters.currentPage > 1) {
      listFilters.currentPage -= 1;
      renderTransactionList();
    }
  };

  const goNextPage = () => {
    const filtered = getFilteredTransactions();
    const meta = paginateList(filtered);
    if (listFilters.currentPage < meta.totalPages) {
      listFilters.currentPage += 1;
      renderTransactionList();
    }
  };

  $('#btn-prev').addEventListener('click', goPrevPage);
  $('#btn-prev-bottom').addEventListener('click', goPrevPage);
  $('#btn-next').addEventListener('click', goNextPage);
  $('#btn-next-bottom').addEventListener('click', goNextPage);

  updateFilterActiveSummary();
}

function switchTab(tabName) {
  $$('.tab-btn').forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  $$('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

/** After a record mutation sync finishes, jump to 明細 and show the latest list. */
function onRecordSyncComplete() {
  listFilters.currentPage = 1;
  switchTab('list');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollPageToTop() {
  const scrollables = [
    document.scrollingElement,
    document.documentElement,
    document.body,
    ...$$('.tab-panel'),
  ].filter(Boolean);
  const jump = () => {
    scrollables.forEach((el) => {
      try { el.scrollTop = 0; } catch (_) {}
    });
    window.scrollTo(0, 0);
  };
  jump();
  requestAnimationFrame(jump);
  setTimeout(jump, 50);
}

function setupTabs() {
  $$('.tab-btn').forEach((btn) => {
    let lastTouchAt = 0;
    const activate = () => {
      switchTab(btn.dataset.tab);
      // Cancel auto-focus: tapping 記賬 must not open the amount keyboard.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      scrollPageToTop();
    };
    btn.addEventListener(
      'touchend',
      (e) => {
        if (e.cancelable) e.preventDefault();
        lastTouchAt = Date.now();
        activate();
      },
      { passive: false }
    );
    btn.addEventListener('click', () => {
      if (Date.now() - lastTouchAt < 700) return;
      activate();
    });
  });
}

function focusExpenseDescriptionField() {
  const input = $('#expense-description');
  if (!input) return;
  input.focus({ preventScroll: false });
  try {
    const end = String(input.value || '').length;
    input.setSelectionRange(end, end);
  } catch (_) {}
}

function setupNativeKeyboardDoneBar() {
  const doneBar = $('#keyboard-done-bar');
  const doneBtn = $('#keyboard-done-btn');
  const amountInput = $('#expense-amount');
  const descriptionInput = $('#expense-description');
  const supportedSelectors = ['#expense-amount', '#expense-description'];

  const shouldShowFor = (el) =>
    el instanceof HTMLElement && supportedSelectors.some((selector) => el.matches(selector));

  const syncBar = () => {
    const active = document.activeElement;
    const show = shouldShowFor(active);
    doneBar?.classList.toggle('hidden', !show);
    if (doneBar) doneBar.setAttribute('aria-hidden', show ? 'false' : 'true');
  };

  const finishAmountKeyboard = () => {
    // Keep focus inside the user gesture so the description keyboard can open.
    focusExpenseDescriptionField();
    syncBar();
  };

  document.addEventListener('focusin', syncBar);
  document.addEventListener('focusout', () => {
    window.setTimeout(syncBar, 30);
  });

  // Native keyboard ✔ / Done / Enter on amount → jump to description.
  amountInput?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    finishAmountKeyboard();
  });

  descriptionInput?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    e.currentTarget.blur();
    syncBar();
  });

  doneBtn?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const active = document.activeElement;
    if (active === amountInput) {
      finishAmountKeyboard();
      return;
    }
    if (active instanceof HTMLElement) {
      active.blur();
    }
    syncBar();
  });

  syncBar();
}

const CURRENCY_VIEW_OPTIONS = [
  { value: 'jpy', label: 'JPY 日圓', icon: () => currencyUiIconHtml('JPY', 'currency') },
  { value: 'hkd', label: 'HKD 港幣', icon: () => currencyUiIconHtml('HKD', 'currency') },
  { value: 'krw', label: 'KRW 韓圜', icon: () => currencyUiIconHtml('KRW', 'currency') },
  { value: 'all', label: '全部幣別', icon: () => uiIconHtml('exchange', 'currency') },
  { value: 'suica', label: 'Suica', icon: () => uiIconHtml('suica', 'currency') },
  { value: 'wowpass', label: 'WOWPASS', icon: () => uiIconHtml('wowpass', 'currency') },
];

function applyCurrencyView() {
  const current = CURRENCY_VIEW_OPTIONS.find((o) => o.value === currencyView) || CURRENCY_VIEW_OPTIONS[0];
  document.querySelectorAll('[data-open-currency-view]').forEach((btn) => {
    const iconEl = btn.querySelector('.currency-view-trigger-icon');
    const labelEl = btn.querySelector('.currency-view-trigger-label');
    if (iconEl) iconEl.innerHTML = current.icon();
    if (labelEl) labelEl.textContent = current.label;
    btn.setAttribute('aria-label', `揀幣別：${current.label}`);
    btn.dataset.currencyView = current.value;
  });

  document.querySelectorAll('[data-currency-panel]').forEach((panel) => {
    const panelKey = panel.dataset.currencyPanel;
    const show =
      currencyView === 'all'
        ? panelKey === 'jpy' || panelKey === 'hkd' || panelKey === 'krw'
        : panelKey === currencyView;
    panel.classList.toggle('hidden', !show);
  });

  updateSettlementChromeVisibility();
  if (currencyView !== 'suica' && currencyView !== 'wowpass') {
    renderSettlementExplain();
  }
}

function setupCurrencyViewSelector() {
  document.querySelectorAll('[data-open-currency-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBigSelector({
        title: '睇邊種錢用咗幾多',
        current: currencyView,
        options: CURRENCY_VIEW_OPTIONS.map((o) => ({ value: o.value, label: o.label, iconHtml: o.icon() })),
        onPick: (value) => {
          currencyView = value;
          try { localStorage.setItem(CURRENCY_VIEW_STORAGE_KEY, currencyView); } catch (_) {}
          applyCurrencyView();
        },
      });
    });
  });
  applyCurrencyView();
}

/* ===== Event Handlers ===== */
function setupEventListeners() {
  setupExpenseEssentials('expense', {
    onCurrencyChange: (currency) => updateMoneyPrefix($('#expense-amount-prefix'), currency),
  });
  setupExpenseEssentials('edit', {
    onCurrencyChange: (currency) => updateMoneyPrefix($('#edit-amount-prefix'), currency),
  });

  $('#expense-partial-split-btn')?.addEventListener('click', () => openPartialSplitModal('5050', 'expense'));
  $('#expense-partial-for-other-btn')?.addEventListener('click', () => openPartialSplitModal('for_other', 'expense'));
  $('#edit-partial-split-btn')?.addEventListener('click', () => openPartialSplitModal('5050', 'edit'));
  $('#edit-partial-for-other-btn')?.addEventListener('click', () => openPartialSplitModal('for_other', 'edit'));
  $('#expense-amount')?.addEventListener('input', () => {
    const extras = getPartialExtras('expense');
    if (extras.half > 0 || extras.forOther > 0) clearAllExpensePartialExtras('expense');
  });
  $('#edit-amount')?.addEventListener('input', () => {
    const extras = getPartialExtras('edit');
    if (extras.half > 0 || extras.forOther > 0) clearAllExpensePartialExtras('edit');
  });
  $$('[data-open-calculator]').forEach((btn) => {
    btn.addEventListener('click', () => openCalculatorModalFromButton(btn));
  });
  $('#calculator-apply-btn')?.addEventListener('click', () => {
    try {
      const targetInput = applyCalculatorResultToTarget();
      closeModal(els.calculatorModal);
      targetInput?.focus();
    } catch (_) {
      showToast('算式未完成，未可以填入金額', 'error');
    }
  });
  $$('.calculator-key').forEach((btn) => {
    btn.addEventListener('click', () => {
      onCalculatorKeyPress(btn.dataset.calculatorAction || '', btn.dataset.calculatorValue || '');
    });
  });
  $('#partial-split-amount')?.addEventListener('input', updatePartialSplitRemainHint);
  $('#partial-split-clear-btn')?.addEventListener('click', () => {
    if (partialSplitModalKind === 'for_other') clearExpensePartialForOther(partialSplitModalPrefix);
    else clearExpensePartialSplit(partialSplitModalPrefix);
    closeModal(els.partialSplitModal);
  });
  $('#partial-split-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const prefix = $('#partial-split-prefix')?.value === 'edit' ? 'edit' : 'expense';
    const total = parseMoneyValue($(`#${prefix}-amount`)?.value);
    const partial = parseMoneyValue($('#partial-split-amount')?.value);
    const currency = $(`#${prefix}-currency`)?.value || 'JPY';
    const kind = $('#partial-split-kind')?.value === 'for_other' ? 'for_other' : '5050';
    const extras = getPartialExtras(prefix);

    if (!Number.isFinite(total) || total <= 0) {
      showToast('請先填寫總金額', 'error');
      return;
    }
    if (!Number.isFinite(partial) || partial <= 0) {
      showToast('請填寫有效金額', 'error');
      return;
    }
    if (partial >= total - moneyEpsilon(currency)) {
      showToast(kind === 'for_other' ? '部分金額要小過總金額' : '一人一半總額要小過總金額', 'error');
      return;
    }

    if (kind === 'for_other') {
      extras.forOther = partial;
      extras.half = 0;
    } else {
      // 輸入＝未除二前嘅一人一半總額；紀錄直接用呢個金額
      extras.half = partial;
      extras.forOther = 0;
    }
    partialSplitModalPrefix = prefix;
    updateExpensePartialSplitUi(prefix);
    updateExpenseSplitHint(prefix);
    closeModal(els.partialSplitModal);
  });

  setupListFilters();
  setupCategoryPicker('#expense-category', '#expense-custom-category-row', '#expense-custom-category', {
    onChange: () =>
      applyExpenseCategoryConstraints('expense', {
        onCurrencyChange: (currency) => updateMoneyPrefix($('#expense-amount-prefix'), currency),
      }),
  });
  setupCategoryPicker('#edit-category', '#edit-custom-category-row', '#edit-custom-category', {
    onChange: () =>
      applyExpenseCategoryConstraints('edit', {
        onCurrencyChange: (currency) => updateMoneyPrefix($('#edit-amount-prefix'), currency),
      }),
  });
  setupRepayNoteSelect();

  WALLET_LIST.forEach((walletDef) => {
    const slug = walletDef.view;
    $(`#${slug}-adjust-amount`)?.addEventListener('input', () => updateWalletAdjustDiffHint(walletDef));
    document.querySelectorAll(`.${slug}-wallet-edit-btn`).forEach((btn) => {
      btn.addEventListener('click', () => openWalletAdjustModal(btn.dataset[`${slug}Person`], walletDef));
    });
    $(`#${slug}-adjust-form`)?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!beginMutation()) return;

      const person = $(`#${slug}-adjust-person`)?.value === 'B' ? 'B' : 'A';
      const current = calcWallet(walletDef, person).balance;
      const next = parseMoneyValue($(`#${slug}-adjust-amount`)?.value);
      const category = SUICA_ADJUST_CATEGORY;
      const modal = slug === 'wowpass' ? els.wowpassAdjustModal : els.suicaAdjustModal;

      if (!Number.isFinite(next) || next < 0) {
        endMutation();
        showToast('請填寫有效餘額', 'error');
        return;
      }

      const diff = next - current;
      if (Math.abs(diff) <= moneyEpsilon(walletDef.currency)) {
        endMutation();
        closeModal(modal);
        showToast('餘額無變動', 'info');
        return;
      }

      const amount = Math.abs(diff);
      const isCredit = diff > 0;
      const tx = {
        date: todayISO(),
        category,
        description: isCredit
          ? encodeWalletCreditDescription(walletDef, walletDef.adjustNote)
          : encodeWalletPayDescription(walletDef, walletDef.adjustNote),
        currency: walletDef.currency,
        amount,
        payer: person,
        split_mode: selfSplitForPayer(person),
        payment_method: isCredit ? PAYMENT_CASH : walletDef.payment,
        time: nowLocalTimeHM(),
      };

      closeModal(modal);
      try {
        tx.location = await captureCurrentLocation();
      } catch (_) {}
      enqueueCreate(tx);
      endMutation();
      SyncManager.scheduleSync();
      showToast(
        `${personImg(person, 'inline')} ${walletDef.label} 餘額已改為 ${formatMoney(next, walletDef.currency)}`,
        'success'
      );
      onRecordSyncComplete();
    });
  });

  $('#btn-edit-budget').addEventListener('click', openBudgetModal);
  $$('.budget-remain-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cur = btn.dataset.remainCurrency;
      if (cur) toggleRemainDisplay(cur);
    });
  });
  $('#btn-refresh').addEventListener('click', async () => {
    if (isRefreshBlocked()) return;
    try {
      await fetchAllData({ showSuccessToast: true });
    } catch (err) {
      showToast(formatApiError(err), 'error');
    }
  });

  els.preloadAssetsBtn?.addEventListener('click', async () => {
    if (isAssetPreloading) return;
    try {
      await runAssetPreload({ force: true });
      showToast('貼圖同字體已加載', 'success');
    } catch (err) {
      console.error('asset preload failed:', err);
      showToast('加載貼圖失敗，請再試', 'error');
    }
  });

  $$('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => {
      const modal = el.closest('.modal');
      if (modal) dismissModalCard(modal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const topModal = getTopmostOpenModal();
    if (topModal) dismissModalCard(topModal);
  });

  $$('[data-close-detail]').forEach((el) => {
    el.addEventListener('click', closeDetailModal);
  });

  $('#sync-status')?.addEventListener('click', () => {
    if ($('#sync-status').disabled) return;
    openSheetSwitcher();
  });

  els.syncRefreshBtn?.addEventListener('click', () => {
    if (isRefreshBlocked()) return;
    manualSync();
  });

  $('#sheet-switcher-confirm')?.addEventListener('click', () => {
    const target = $('#sheet-switcher-confirm').dataset.target;
    switchApiEndpoint(target);
  });

  $('#btn-clear-all-data')?.addEventListener('click', openClearAllDataConfirm);

  $('#delete-confirm-btn')?.addEventListener('click', () => {
    if (isMutating) return;
    confirmDeleteTransaction();
  });

  $$('[data-close-delete-confirm]').forEach((el) => {
    el.addEventListener('click', () => {
      deleteConfirmMode = 'delete-one';
      setDeleteConfirmButtonLabel('delete-one');
      closeModal(els.deleteConfirmModal);
    });
  });

  $('#btn-open-repay')?.addEventListener('click', openRepayModal);
  $('#btn-open-loan')?.addEventListener('click', openLoanModal);

  setupToggle('#repay-currency-toggle', '#repay-currency', 'currency', 'JPY');
  $('#repay-currency-toggle').querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      delete $('#repay-amount').dataset.touched;
      updateRepayModalView();
    });
  });
  $('#repay-amount')?.addEventListener('input', (e) => {
    e.target.dataset.touched = '1';
  });

  $('#repay-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!beginMutation()) return;

    const currency = $('#repay-currency').value;
    const debt = getDebtInfo(currency);
    if (!debt) {
      endMutation();
      showToast('呢個幣別已經還清啦', 'info');
      return;
    }

    const inputAmount = roundMoney(parseMoneyValue($('#repay-amount').value), currency);
    if (inputAmount <= 0) {
      endMutation();
      showToast('請填寫有效金額', 'error');
      return;
    }
    if (inputAmount > debt.amount + moneyEpsilon(currency)) {
      endMutation();
      showToast(`還錢金額唔可以超過欠款 ${formatMoney(debt.amount, currency)}`, 'error');
      return;
    }

    const note = getRepayNoteValue();
    const defaultDesc = '還錢';
    const repayAmount =
      inputAmount >= debt.amount - moneyEpsilon(currency) ? debt.exactAmount : inputAmount;
    const tx = {
      date: todayISO(),
      category: REPAY_CATEGORY,
      description: note || defaultDesc,
      currency,
      amount: repayAmount,
      payer: debt.payer,
      split_mode: 'REPAY',
      time: nowLocalTimeHM(),
    };

    try {
      await withSubmitLoading(async () => {
        closeModal(els.repayModal);
        try {
          tx.location = await captureCurrentLocation();
        } catch (_) {}
        enqueueCreate(tx);
      }, 'repay');

      SyncManager.scheduleSync();
      showToast(`${uiIconHtml('confirm', 'btn')} 還錢紀錄已加入`, 'success');
      onRecordSyncComplete();
    } finally {
      endMutation();
    }
  });

  setupToggle('#loan-currency-toggle', '#loan-currency', 'currency', 'JPY');
  setupToggle('#loan-direction-toggle', '#loan-direction', 'direction', 'A_TO_B');
  $('#loan-currency-toggle')?.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateLoanModalView());
  });
  $('#loan-direction-toggle')?.querySelectorAll('.toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateLoanModalView());
  });

  $('#loan-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!beginMutation()) return;

    const currency = $('#loan-currency').value;
    const amount = parseMoneyValue($('#loan-amount').value);
    if (amount <= 0) {
      endMutation();
      showToast('請填寫有效金額', 'error');
      return;
    }

    const lender = getLoanLender();
    const borrower = lender === 'A' ? 'B' : 'A';
    const note = $('#loan-note').value.trim();
    const defaultDesc = '借錢';
    const tx = {
      date: todayISO(),
      category: LOAN_CATEGORY,
      description: note || defaultDesc,
      currency,
      amount,
      payer: lender,
      split_mode: 'LOAN',
      time: nowLocalTimeHM(),
    };

    closeModal(els.loanModal);
    try {
      tx.location = await captureCurrentLocation();
    } catch (_) {}
    enqueueCreate(tx);
    endMutation();
    SyncManager.scheduleSync();
    showToast(`${uiIconHtml('expense', 'btn')} 借錢紀錄已加入`, 'success');
    onRecordSyncComplete();
  });

  $('#detail-edit-btn').addEventListener('click', () => {
    if (!detailModalKey) return;
    const key = detailModalKey;
    dismissDetailModal();
    openEditModal(key);
  });

  $('#edit-delete-btn')?.addEventListener('click', deleteTransactionRecord);

  els.expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    openExpensePreview();
  });

  $('#expense-preview-confirm-btn')?.addEventListener('click', confirmExpensePreview);
  $('#expense-preview-cancel-btn')?.addEventListener('click', () => closeModal(els.expensePreviewModal));
  $$('[data-close-expense-preview]').forEach((el) => {
    el.addEventListener('click', () => closeModal(els.expensePreviewModal));
  });
  $('#expense-preview-edit-done-btn')?.addEventListener('click', doneExpensePreviewEdit);
  $('#expense-preview-edit-cancel-btn')?.addEventListener('click', closeExpensePreviewEdit);
  $$('[data-close-expense-preview-edit]').forEach((el) => {
    el.addEventListener('click', closeExpensePreviewEdit);
  });
  els.expensePreviewModal
    ?.querySelectorAll('.expense-preview-fields input, .expense-preview-fields select')
    .forEach((field) => {
      field.addEventListener('input', refreshExpensePreview);
      field.addEventListener('change', refreshExpensePreview);
    });

  els.budgetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!beginMutation()) return;

    const newBudgets = {
      A: {
        JPY: parseMoneyValue($('#budget-a-jpy').value),
        HKD: parseMoneyValue($('#budget-a-hkd').value),
        KRW: parseMoneyValue($('#budget-a-krw')?.value || 0),
        Suica: parseMoneyValue($('#budget-a-suica')?.value || 0),
        WOWPASS: parseMoneyValue($('#budget-a-wowpass')?.value || 0),
      },
      B: {
        JPY: parseMoneyValue($('#budget-b-jpy').value),
        HKD: parseMoneyValue($('#budget-b-hkd').value),
        KRW: parseMoneyValue($('#budget-b-krw')?.value || 0),
        Suica: parseMoneyValue($('#budget-b-suica')?.value || 0),
        WOWPASS: parseMoneyValue($('#budget-b-wowpass')?.value || 0),
      },
    };

    enqueueBudgetUpdate(
      newBudgets,
      $('#budget-exchange-rate')?.value || '',
      $('#budget-exchange-rate-krw')?.value || ''
    );
    endMutation();
    SyncManager.scheduleSync();
    closeModal(els.budgetModal);
    showToast(`${uiIconHtml('save', 'btn')} 預算已更新`, 'success');
  });

  els.editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!beginMutation()) return;

    const key = $('#edit-transaction-key').value;
    const idx = transactions.findIndex(
      (t) => t.transaction_id === key || t._uid === key
    );
    if (idx === -1) {
      endMutation();
      return;
    }

    const category = resolveCategory($('#edit-category'), $('#edit-custom-category'));
    if (!category) {
      endMutation();
      showToast('請輸入自定分類名稱', 'error');
      return;
    }

    const existing = transactions[idx];
    const transactionId = $('#edit-transaction-id').value || existing.transaction_id || '';

    const amount = parseMoneyValue($('#edit-amount').value);
    if (amount <= 0) {
      endMutation();
      showToast('請填寫有效金額', 'error');
      return;
    }

    const editDate = $('#edit-date')?.value || '';
    if (!editDate) {
      endMutation();
      showToast('請揀日期', 'error');
      return;
    }

    const editTime = normalizeTimeInput($('#edit-time')?.value, existing.time);

    const editTopUpWallet = walletByCategory(category);
    const paymentMethod = isCashTransferTransaction(existing)
      ? PAYMENT_CASH
      : editTopUpWallet
        ? PAYMENT_CASH
        : getExpensePaymentMethodValue('edit');
    const editPayWallet = walletByPayment(paymentMethod);
    let currency = $('#edit-currency').value;
    const payer = $('#edit-payer').value === 'B' ? 'B' : 'A';
    let splitMode = resolveEditSplitMode(existing);
    if (editTopUpWallet) {
      currency = editTopUpWallet.currency;
    } else if (editPayWallet) {
      currency = editPayWallet.currency;
    }
    if (editTopUpWallet) {
      if (splitMode === 'SPLIT_5050') splitMode = selfSplitForPayer(payer);
    }
    const rawDescription = $('#edit-description').value.trim();
    let description = stripWalletMarkers(rawDescription);
    const existingWallet = walletForTx(existing);
    if (editPayWallet) {
      description = encodeWalletPayDescription(editPayWallet, description);
    } else if (existingWallet && isWalletCredit(existing, existingWallet) && !editTopUpWallet) {
      description = encodeWalletCreditDescription(existingWallet, description || existingWallet.adjustNote);
    }

    // 編輯還錢唔可以加到超過欠款（原本已超還嘅舊紀錄改備註／日期唔受阻）
    if (splitMode === 'REPAY' && isRepayTransaction(existing)) {
      const increased = amount > (Number(existing.amount) || 0) + moneyEpsilon(currency);
      const changedTerms = currency !== existing.currency || payer !== (existing.payer === 'B' ? 'B' : 'A');
      if (increased || changedTerms) {
        const netExcludingSelf = transactions
          .filter((t) => t.currency === currency && getTxKey(t) !== getTxKey(existing))
          .reduce((sum, t) => sum + (Number(t.net_b_owes_a) || 0), 0);
        const maxRepay = payer === 'B' ? netExcludingSelf : -netExcludingSelf;
        if (amount > maxRepay + moneyEpsilon(currency)) {
          endMutation();
          showToast(
            maxRepay > moneyEpsilon(currency)
              ? `還錢金額唔可以超過欠款 ${formatMoneyExact(maxRepay, currency)}`
              : '呢個幣別已經冇欠款，唔可以再加還錢金額',
            'error'
          );
          return;
        }
      }
    }

    if (editPayWallet) {
      const wallet = calcWallet(editPayWallet, payer);
      const previousWalletAmount =
        isWalletPayment(existing, editPayWallet) &&
        existing.currency === editPayWallet.currency &&
        (existing.payer === 'B' ? 'B' : 'A') === payer
          ? Number(existing.amount) || 0
          : 0;
      const available = wallet.balance + previousWalletAmount;
      if (amount - available > moneyEpsilon(editPayWallet.currency)) {
        endMutation();
        openWalletAdjustModal(payer, editPayWallet, amount);
        showToast(
          `${personName(payer)} 嘅 ${editPayWallet.label} 餘額不足（而家 ${formatMoney(available, editPayWallet.currency)}）`,
          'error'
        );
        return;
      }
    }

    const extras = getPartialExtras('edit');
    const canPartial =
      !isCashTransferTransaction(existing) && canUseExpensePartialExtras('edit');
    const partialHalf = canPartial && extras.half > 0 ? extras.half : 0;
    const partialForOther = canPartial && extras.forOther > 0 ? extras.forOther : 0;
    const partialAmount = partialHalf || partialForOther;
    const selfPart = partialAmount > 0 ? amount - partialAmount : amount;
    if (partialAmount > 0) {
      if (selfPart <= moneyEpsilon(currency)) {
        endMutation();
        showToast(
          partialForOther > 0 ? '部分金額要小過總金額' : '一人一半總額要小過總金額',
          'error'
        );
        return;
      }
      if (partialAmount >= amount - moneyEpsilon(currency)) {
        endMutation();
        showToast(
          partialForOther > 0 ? '部分金額要小過總金額' : '一人一半總額要小過總金額',
          'error'
        );
        return;
      }
    }

    const otherPerson = expenseOtherPerson(payer);
    const updated = {
      transaction_id: transactionId,
      date: editDate,
      time: editTime,
      category,
      description,
      location: getLocationText(existing),
      currency,
      amount: partialAmount > 0 ? selfPart : amount,
      payer,
      split_mode: partialAmount > 0 ? selfSplitForPayer(payer) : splitMode,
      payment_method: paymentMethod,
    };

    const extraTx =
      partialHalf > 0
        ? {
            date: editDate,
            time: editTime,
            category,
            description,
            location: getLocationText(existing),
            currency,
            amount: partialHalf,
            payer,
            split_mode: 'SPLIT_5050',
            payment_method: paymentMethod,
          }
        : partialForOther > 0
          ? {
              date: editDate,
              time: editTime,
              category,
              description,
              location: getLocationText(existing),
              currency,
              amount: partialForOther,
              payer,
              split_mode: selfSplitForPayer(otherPerson),
              payment_method: paymentMethod,
            }
          : null;

    enqueueEdit(existing, updated);
    if (extraTx) enqueueCreate(extraTx);
    clearAllExpensePartialExtras('edit');
    endMutation();
    SyncManager.scheduleSync();
    closeModal(els.editModal);
    dismissDetailModal();
    showToast(
      `${uiIconHtml('save', 'btn')} 已更新${extraTx ? '（拆成 2 筆）' : ''}`,
      'success'
    );
    onRecordSyncComplete();
  });
}

/* ===== Particle Burst ===== */
let particleCtx = null;
let particleCanvas = null;
let particles = [];
let particleAnimId = 0;

function resizeParticleCanvas() {
  if (!particleCanvas) return;
  particleCanvas.width = window.innerWidth * (window.devicePixelRatio || 1);
  particleCanvas.height = window.innerHeight * (window.devicePixelRatio || 1);
  particleCanvas.style.width = `${window.innerWidth}px`;
  particleCanvas.style.height = `${window.innerHeight}px`;
  if (particleCtx) {
    particleCtx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
  }
}

function spawnParticles(x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 1.6 + Math.random() * 3.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      life: 1,
      decay: 0.018 + Math.random() * 0.02,
      size: 2 + Math.random() * 3.5,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      gravity: 0.06 + Math.random() * 0.04,
    });
  }
  if (!particleAnimId) particleAnimId = requestAnimationFrame(drawParticles);
}

function drawParticles() {
  if (!particleCtx || !particleCanvas) {
    particleAnimId = 0;
    return;
  }

  particleCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((p) => p.life > 0);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.98;
    p.life -= p.decay;

    particleCtx.globalAlpha = Math.max(p.life, 0);
    particleCtx.fillStyle = p.color;
    particleCtx.beginPath();
    particleCtx.arc(p.x, p.y, p.size * Math.max(p.life, 0.2), 0, Math.PI * 2);
    particleCtx.fill();
  });

  particleCtx.globalAlpha = 1;

  if (particles.length) {
    particleAnimId = requestAnimationFrame(drawParticles);
  } else {
    particleAnimId = 0;
    particleCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function setupParticleEffects() {
  particleCanvas = $('#particle-canvas');
  if (!particleCanvas) return;
  particleCtx = particleCanvas.getContext('2d');
  resizeParticleCanvas();
  window.addEventListener('resize', resizeParticleCanvas);

  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target.closest(
        '.btn, .toggle-btn, .tab-btn, .currency-label, .btn-page, .btn-edit, .sync-status, .sync-refresh-btn, .split-option, .budget-remain-toggle'
      );
      if (!target || target.disabled) return;
      spawnParticles(e.clientX, e.clientY, target.classList.contains('btn-primary') ? 18 : 12);
    },
    { passive: true }
  );
}

/* ===== Init ===== */
function playIconTapAnimation(icon) {
  if (!icon) return;
  icon.classList.remove('icon-tap-animate');
  void icon.offsetWidth;
  icon.classList.add('icon-tap-animate');
  icon.addEventListener(
    'animationend',
    () => icon.classList.remove('icon-tap-animate'),
    { once: true }
  );
}

function resolveTapIcon(target) {
  const icon = target.closest('.ui-icon, .person-avatar, .category-icon, .split-icon');
  if (!icon) return null;
  const host = icon.closest(
    'button, .tab-btn, [role="option"], .filter-quick-chip, label.split-option, .category-picker-card'
  );
  return host ? icon : null;
}

function setupIconTapFeedback() {
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      playIconTapAnimation(resolveTapIcon(e.target));
    },
    { passive: true }
  );
}

/* ===== Settings （設定） ===== */
const SETTINGS_STORAGE_KEY = 'money-settings';
const DEFAULT_SETTINGS = { payer: 'A', split: 'SPLIT_5050', currency: '', category: '餐飲-午餐', payment: PAYMENT_WOWPASS, paymentChosen: false };
let appSettings = { ...DEFAULT_SETTINGS };
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}');
    appSettings = { ...DEFAULT_SETTINGS, ...saved };
  } catch (_) { appSettings = { ...DEFAULT_SETTINGS }; }
  if (!['A', 'B'].includes(appSettings.payer)) appSettings.payer = 'A';
  if (!['SPLIT_5050', 'FOR_A', 'FOR_B', 'HELP'].includes(appSettings.split)) appSettings.split = 'SPLIT_5050';
  if (!['', 'JPY', 'HKD', 'KRW'].includes(appSettings.currency)) appSettings.currency = '';
  if (!['', PAYMENT_SUICA, PAYMENT_WOWPASS].includes(appSettings.payment)) appSettings.payment = PAYMENT_WOWPASS;
  // 未喺設定揀過付款方式（舊版存低嘅現金都算未揀）→ default WOWPASS；揀過就跟佢揀嗰個
  if (!appSettings.paymentChosen) appSettings.payment = PAYMENT_WOWPASS;
  return appSettings;
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings)); } catch (_) {}
}
function resolveSettingsSplit() {
  if (appSettings.split === 'HELP') return selfSplitForPayer(appSettings.payer === 'A' ? 'B' : 'A');
  return appSettings.split;
}
function applySettingsToExpenseForm() {
  const categoryInput = $('#expense-category');
  if (categoryInput && appSettings.category) {
    categoryInput.value = appSettings.category;
    syncCategoryPicker($('#expense-category-picker'), appSettings.category);
    $('#expense-custom-category-row')?.classList.add('hidden');
  }
  let currency = appSettings.currency
    || (currencyView === 'krw' ? 'KRW' : currencyView === 'hkd' ? 'HKD' : 'JPY');
  const payWallet = walletByPayment(appSettings.payment);
  if (payWallet) currency = payWallet.currency;
  setExpenseEssentials('expense', {
    currency,
    payer: appSettings.payer,
    split: resolveSettingsSplit(),
    payment: appSettings.payment,
  });
  applyExpenseCategoryConstraints('expense', {
    onCurrencyChange: (c) => updateMoneyPrefix($('#expense-amount-prefix'), c),
  });
  updateMoneyPrefix($('#expense-amount-prefix'), $('#expense-currency')?.value || currency);
}
function syncSettingsUi() {
  $$('#settings-modal .settings-options').forEach((group) => {
    const key = group.dataset.setting;
    group.querySelectorAll('button').forEach((btn) => {
      const active = String(appSettings[key] ?? '') === btn.dataset.value;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  });
  const endpointDesc = $('#settings-endpoint-desc');
  if (endpointDesc) endpointDesc.textContent = `資料來源：${getActiveEndpoint().label}`;
  const queueDesc = $('#settings-queue-desc');
  if (queueDesc) {
    const pending = typeof OfflineQueue !== 'undefined' ? OfflineQueue.size() : 0;
    queueDesc.textContent = `離線待同步：${pending} 筆`;
  }
  const assetsDesc = $('#settings-assets-desc');
  if (assetsDesc) {
    const ready = (() => { try { return ['20260802fullfont', ASSETS_PRELOAD_VERSION].includes(localStorage.getItem(ASSETS_PRELOADED_STORAGE_KEY)); } catch (_) { return false; } })();
    assetsDesc.textContent = ready ? '貼圖同字體：已加載' : '貼圖同字體：未加載晒';
  }
}
function setupSettings() {
  loadSettings();
  $$('#btn-open-settings').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncSettingsUi();
      openModal($('#settings-modal'));
    });
  });
  $$('#settings-modal .settings-options button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.closest('.settings-options')?.dataset.setting;
      if (!key) return;
      appSettings[key] = btn.dataset.value;
      if (key === 'payment') appSettings.paymentChosen = true;
      saveSettings();
      syncSettingsUi();
      applySettingsToExpenseForm();
      showToast('設定已儲存，記賬表單已更新', 'success');
    });
  });
  $('#settings-open-budget')?.addEventListener('click', () => {
    closeModal($('#settings-modal'));
    openBudgetModal();
  });
  $('#settings-open-endpoint')?.addEventListener('click', () => {
    closeModal($('#settings-modal'));
    openSheetSwitcher();
  });
  $('#settings-preload-assets')?.addEventListener('click', async () => {
    if (isAssetPreloading) return;
    try {
      await runAssetPreload({ force: true });
      showToast('貼圖同字體已加載', 'success');
    } catch (err) {
      showToast('加載貼圖失敗，請再試', 'error');
    }
    syncSettingsUi();
  });
  $('#settings-clear-cache')?.addEventListener('click', () => {
    if (!window.confirm('清除呢部電話嘅顯示快取？試算表資料同未同步紀錄唔會受影響。')) return;
    [ASSETS_PRELOADED_STORAGE_KEY, CURRENCY_VIEW_STORAGE_KEY, REMAIN_DISPLAY_STORAGE_KEY, SYNCED_SNAPSHOT_STORAGE_PREFIX + 'production', SYNCED_SNAPSHOT_STORAGE_PREFIX + 'tester'].forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    syncSettingsUi();
    showToast('本機快取已清除', 'success');
  });
}



// ===== Pull to refresh（下拉重新加載成頁） =====
function setupPullToRefresh() {
  const indicator = document.getElementById('pull-refresh');
  if (!indicator || !('ontouchstart' in window)) return;
  const textEl = indicator.querySelector('.pull-refresh-text');
  const THRESHOLD = 70;
  const MAX_PULL = 110;
  let startX = 0;
  let startY = 0;
  let pull = 0;
  let tracking = false;
  let pulling = false;
  let reloading = false;

  function blocked(target) {
    if (document.querySelector('.modal:not(.hidden)')) return true;
    if (target && target.closest && target.closest('input, select, textarea, [contenteditable]')) return true;
    return false;
  }
  function render() {
    const y = Math.min(pull, MAX_PULL);
    indicator.style.transform = `translate(-50%, ${y - 64}px)`;
    indicator.classList.toggle('visible', pull > 4);
    indicator.classList.toggle('ready', pull >= THRESHOLD && !reloading);
    if (textEl && !reloading) {
      textEl.textContent = pull >= THRESHOLD ? '放手重新加載' : '下拉重新加載';
    }
  }
  function reset() {
    pull = 0;
    tracking = false;
    pulling = false;
    indicator.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
    render();
    setTimeout(() => { indicator.style.transition = ''; }, 260);
  }

  document.addEventListener('touchstart', (e) => {
    if (reloading || e.touches.length !== 1) return;
    if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) return;
    if (blocked(e.target)) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    pull = 0;
    tracking = true;
    pulling = false;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!tracking || reloading || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (!pulling) {
      if (dy <= 6) return;
      if (Math.abs(dx) > dy) { tracking = false; return; } // 橫向滑動唔搶
      if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) { tracking = false; return; }
      pulling = true;
    }
    if (dy <= 0) { pull = 0; render(); return; }
    pull = dy * 0.5; // 阻力，拉得越遠越實
    if (e.cancelable) e.preventDefault();
    render();
  }, { passive: false });

  function finish() {
    if (!tracking) return;
    if (pulling && pull >= THRESHOLD && !reloading) {
      reloading = true;
      indicator.classList.add('loading', 'visible');
      indicator.classList.remove('ready');
      if (textEl) textEl.textContent = '加載中…';
      pull = THRESHOLD;
      indicator.style.transition = 'transform 0.2s ease';
      render();
      // 成頁重新加載：拎最新資料同最新版檔案；設定同離線佇列喺 localStorage，唔會唔見
      setTimeout(() => window.location.reload(), 350);
      return;
    }
    reset();
  }
  document.addEventListener('touchend', finish, { passive: true });
  document.addEventListener('touchcancel', () => { if (!reloading) reset(); }, { passive: true });
}


async function init() {
  // Stickers may preload beside sync; the full font waits until after the first
  // spreadsheet fetch so a ~12MB download cannot stall sync on mobile.
  const assetsReadyPromise = ensureAssetsPreloaded();
  // 字體即刻開始低優先級載入（唔等試算表同步完），載入好就自動換手寫字體。
  ensureAppFontLoaded();

  loadRemainDisplayPrefs();
  loadExchangeRatePref();
  applyRemainDisplayVisibility();
  setFormDateValue('expense-date', todayISO());
  initListDayFilter();
  setupTabs();
  setupCurrencyViewSelector();
  setupMoneyInputs();
  setupNativeKeyboardDoneBar();
  setupExchangeRateInput();
  setupEventListeners();
  setupPersonSpendUI();
  setupParticleEffects();
  setupKeyboardAvoidance();
  setupSettings();
  setupTravelDatesPersistence();
  syncTravelDateLine();
  applySettingsToExpenseForm();
  setupIconTapFeedback();
  setupModalSwipeDownClose();
  setupPullToRefresh();

  OfflineQueue.init(apiEndpointKey);
  SyncManager.init({
    beginServerApply,
    applyServerDataWithQueue,
    syncAddTransaction,
    syncEditTransaction,
    syncDeleteTransaction,
    syncBudgets,
    syncTravelDates,
    syncClearAllTransactions,
    updateSyncStatusFromQueue,
    isSyncBlocked: () => isMutating,
    onSyncPermanentFailure: (op, err) => {
      const detail = formatApiError(err);
      showToast(`${describeQueueOp(op)}同步失敗：${detail}（2 分鐘後會再試）`, 'error');
    },
    onSyncDropped: (op, err) => {
      const detail = formatApiError(err);
      showToast(`${describeQueueOp(op)}無法同步，已略過：${detail}`, 'error');
      updateSyncStatusFromQueue();
    },
    onSyncIdempotentSkip: () => {
      updateSyncStatusFromQueue();
    },
  });

  // 離線重開：先顯示上次同步快照（疊加未同步佇列），唔好一片空白
  const restoredSnapshot = restoreSyncedSnapshot();

  try {
    await fetchAllData();
    SyncManager.scheduleSync();
  } catch (err) {
    console.error('fetchAllData failed:', err);
    if (OfflineQueue.size() > 0) {
      if (!restoredSnapshot) reapplyPendingFromQueue();
      updateSyncStatusFromQueue();
    } else if (restoredSnapshot) {
      updateSyncStatus('cached');
      showToast('連唔到試算表，顯示上次同步快照', 'info');
    } else {
      showToast(formatApiError(err), 'error');
    }
    renderAll();
    SyncManager.scheduleSync();
  } finally {
    try {
      await assetsReadyPromise;
    } catch (_) {}
    // Fire-and-forget: apply handwriting after sync has finished using the network.
    ensureAppFontLoaded();
  }
  updateMutationControls();
}

document.addEventListener('DOMContentLoaded', init);

// PWA：註冊 service worker，快取 app shell 令離線都開到；
// 資料 API 唔入快取（見 sw.js），同步行為不變。
(function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((registration) => {
      // 開 app 同返嚟前景嗰陣主動查更新，新版唔使等
      registration.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update().catch(() => {});
        }
      });
    }).catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
})();
