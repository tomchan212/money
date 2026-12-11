/**
 * 旅行記帳 — Google Apps Script 後端（正式 / Production）
 * 對應試算表分頁：Transactions / Budgets / Summary
 *
 * 試算表：
 * https://docs.google.com/spreadsheets/d/1zOCbb5gvBsom2p7KVSjFx3-SVyN6G5wQFBvI4cOWWh0/edit?gid=48656539#gid=48656539
 *
 * 部署步驟：
 * 1. 在「正式」專用 Apps Script 專案貼上此檔案（不要跟測試共用同一個專案）
 * 2. 確認 SPREADSHEET_ID 正確
 * 3. 部署 → 新增部署（或管理部署 → 新版本）→ 網頁應用程式
 * 4. 執行身分：我；存取權：任何人
 * 5. 若為全新部署，複製 URL 更新 app.js → API_ENDPOINTS.production.url
 *    若只更新程式碼，用「管理部署 → 新版本」即可，URL 唔使改
 *
 * 注意：除此檔案頂部 SOURCE / SPREADSHEET_ID 外，其餘程式邏輯必須與 Code.tester.gs 完全一致。
 */

const SPREADSHEET_ID = '1zOCbb5gvBsom2p7KVSjFx3-SVyN6G5wQFBvI4cOWWh0';
const SOURCE = 'production';

const SHEET_TX = 'Transactions';
const SHEET_BUDGET = 'Budgets';
const SHEET_SUMMARY = 'Summary';

const TX_HEADERS = [
  'transaction_id', 'date', 'time', 'category', 'description', 'currency',
  'amount', 'payer', 'split_mode', 'a_share', 'b_share', 'net_b_owes_a',
  'location', 'client_id',
];

function doGet(e) {
  return handleRequest_(e && e.parameter ? e.parameter : {});
}

function doPost(e) {
  try {
    const params = e && e.postData && e.postData.contents
      ? JSON.parse(e.postData.contents)
      : (e && e.parameter ? e.parameter : {});
    return handleRequest_(params);
  } catch (err) {
    return json_({ status: 'ERROR', message: String(err) });
  }
}

function handleRequest_(params) {
  try {
    const action = params.action || 'fetch';
    switch (action) {
      case 'whoami':
        return json_(whoAmI_());
      case 'fetch':
        return json_(getAllData_());
      case 'addTransaction':
        return json_(addTransaction_(params));
      case 'editTransaction':
        return json_(editTransaction_(params));
      case 'deleteTransaction':
        return json_(deleteTransaction_(params));
      case 'updateBudget':
        return json_(updateBudget_(params));
      case 'clearTransactions':
        return json_(clearTransactions_());
      default:
        return json_(getAllData_());
    }
  } catch (err) {
    return json_({ status: 'ERROR', message: String(err) });
  }
}

function whoAmI_() {
  var ss = getSpreadsheet_();
  return {
    status: 'SUCCESS',
    source: SOURCE,
    spreadsheet_id: SPREADSHEET_ID,
    actual_spreadsheet_id: ss.getId(),
    spreadsheet_name: ss.getName(),
    synced_at: new Date().toISOString(),
  };
}

function getAllData_() {
  const ss = getSpreadsheet_();
  const transactions = readTransactions_();
  const budgets = readBudgets_();
  return {
    status: 'SUCCESS',
    spreadsheet_id: ss.getId(),
    configured_spreadsheet_id: SPREADSHEET_ID,
    source: SOURCE,
    spreadsheet_name: ss.getName(),
    transactions: transactions,
    budgets: budgets,
    exchange_rate_jpy_hkd: readExchangeRate_(),
    exchange_rate_krw_hkd: readExchangeRateKrw_(),
    summary: buildSummary_(transactions, budgets),
    synced_at: new Date().toISOString(),
  };
}

function getHeaderIndexMap_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const map = {};
  headers.forEach(function(h, i) {
    var key = String(h || '').trim();
    if (key) map[key] = i;
  });
  return map;
}

function readTransactions_() {
  const sheet = getSheet_(SHEET_TX);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const map = getHeaderIndexMap_(sheet);
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const values = sheet.getRange(2, 1, lastRow, lastCol).getValues();
  const displays = sheet.getRange(2, 1, lastRow, lastCol).getDisplayValues();

  return values
    .map(function(row, idx) { return parseTransactionRow_(row, map, displays[idx]); })
    .filter(function(tx) { return tx.amount > 0; });
}

function parseTransactionRow_(row, map, displayRow) {
  if (map.time !== undefined) {
    return {
      transaction_id: txCell_(row, map, 'transaction_id'),
      date: formatDate_(txCellRaw_(row, map, 'date')),
      time: txTime_(row, displayRow, map),
      category: txCell_(row, map, 'category'),
      description: txCell_(row, map, 'description'),
      currency: txCell_(row, map, 'currency'),
      amount: txNum_(txCellRaw_(row, map, 'amount')),
      payer: txCell_(row, map, 'payer'),
      split_mode: txCell_(row, map, 'split_mode') || 'SPLIT_5050',
      a_share: txNum_(txCellRaw_(row, map, 'a_share')),
      b_share: txNum_(txCellRaw_(row, map, 'b_share')),
      net_b_owes_a: txNum_(txCellRaw_(row, map, 'net_b_owes_a')),
      location: txLocation_(row, map),
      client_id: txCell_(row, map, 'client_id'),
    };
  }

  return {
    transaction_id: String(row[0] || '').trim(),
    date: formatDate_(row[1]),
    time: '',
    category: String(row[2] || '').trim(),
    description: String(row[3] || '').trim(),
    currency: String(row[4] || '').trim(),
    amount: Number(row[5]) || 0,
    payer: String(row[6] || '').trim(),
    split_mode: String(row[7] || 'SPLIT_5050').trim(),
    a_share: Number(row[8]) || 0,
    b_share: Number(row[9]) || 0,
    net_b_owes_a: Number(row[10]) || 0,
    location: String(row[12] || '').trim(),
    client_id: String(row[13] || '').trim(),
  };
}

function txLocation_(row, map) {
  return txCell_(row, map, 'location') || txCell_(row, map, '地點');
}

function txCellRaw_(row, map, name) {
  var i = map[name];
  return i === undefined ? '' : row[i];
}

function txCell_(row, map, name) {
  return String(txCellRaw_(row, map, name) || '').trim();
}

function txTime_(row, displayRow, map) {
  var i = map.time;
  if (i === undefined) return '';
  var display = displayRow ? String(displayRow[i] || '').trim() : '';
  if (/^\d{1,2}:\d{2}/.test(display)) {
    return formatTime_(display);
  }
  return formatTime_(row[i]);
}

function writeTimeCell_(sheet, rowNum, map, timeStr) {
  var col = map.time !== undefined ? map.time + 1 : 3;
  sheet.getRange(rowNum, col).setNumberFormat('@').setValue(String(timeStr));
}

function txNum_(value) {
  return Number(value) || 0;
}

var SUICA_CATEGORY_ = '🐧Suica';
var SUICA_PAY_PREFIX_ = '「Suica」';
var SUICA_CREDIT_PREFIX_ = '「Suica+」';
var SUICA_ADJUST_NOTE_ = 'Suica 餘額調整';

var WOWPASS_CATEGORY_ = '💳WOWPASS';
var WOWPASS_PAY_PREFIX_ = '「WOWPASS」';
var WOWPASS_CREDIT_PREFIX_ = '「WOWPASS+」';
var WOWPASS_ADJUST_NOTE_ = 'WOWPASS 餘額調整';

function normalizeBudgetCurrency_(currency) {
  var value = String(currency || '').trim();
  if (/^suica$/i.test(value) || value === SUICA_CATEGORY_ || value === '🐧') return 'Suica';
  if (/^wowpass$/i.test(value) || value === WOWPASS_CATEGORY_ || value === '💳') return 'WOWPASS';
  return value;
}

function isSuicaTopUp_(tx) {
  return String(tx.category || '') === SUICA_CATEGORY_;
}

function isSuicaPayment_(tx) {
  return String(tx.description || '').indexOf(SUICA_PAY_PREFIX_) === 0;
}

function isSuicaCredit_(tx) {
  return String(tx.description || '').indexOf(SUICA_CREDIT_PREFIX_) === 0;
}

function stripSuicaMarkers_(description) {
  var text = String(description || '').trim();
  if (text.indexOf(SUICA_PAY_PREFIX_) === 0) {
    text = text.slice(SUICA_PAY_PREFIX_.length).trim();
  }
  if (text.indexOf(SUICA_CREDIT_PREFIX_) === 0) {
    text = text.slice(SUICA_CREDIT_PREFIX_.length).trim();
  }
  return text;
}

/** 手動改 Suica 餘額——計入現金用咗；普通 Suica 俾錢唔重複扣預算 */
function isSuicaBalanceAdjust_(tx) {
  if (isSuicaCredit_(tx)) return true;
  if (!isSuicaPayment_(tx)) return false;
  return stripSuicaMarkers_(tx.description) === SUICA_ADJUST_NOTE_;
}

function getSuicaWalletOwner_(tx) {
  if (isSuicaTopUp_(tx) || isSuicaCredit_(tx)) {
    if (tx.split_mode === 'FOR_B') return 'B';
    if (tx.split_mode === 'FOR_A') return 'A';
  }
  return tx.payer === 'B' ? 'B' : 'A';
}

function isWowpassTopUp_(tx) {
  return String(tx.category || '') === WOWPASS_CATEGORY_;
}

function isWowpassPayment_(tx) {
  return String(tx.description || '').indexOf(WOWPASS_PAY_PREFIX_) === 0;
}

function isWowpassCredit_(tx) {
  return String(tx.description || '').indexOf(WOWPASS_CREDIT_PREFIX_) === 0;
}

function stripWowpassMarkers_(description) {
  var text = String(description || '').trim();
  if (text.indexOf(WOWPASS_PAY_PREFIX_) === 0) {
    text = text.slice(WOWPASS_PAY_PREFIX_.length).trim();
  }
  if (text.indexOf(WOWPASS_CREDIT_PREFIX_) === 0) {
    text = text.slice(WOWPASS_CREDIT_PREFIX_.length).trim();
  }
  return text;
}

/** 手動改 WOWPASS 餘額——計入現金用咗；普通 WOWPASS 俾錢唔重複扣預算（同 Suica 一樣，靠前綴＋備註辨認，唔靠分類） */
function isWowpassBalanceAdjust_(tx) {
  if (isWowpassCredit_(tx)) return true;
  if (!isWowpassPayment_(tx)) return false;
  return stripWowpassMarkers_(tx.description) === WOWPASS_ADJUST_NOTE_;
}

function getWowpassWalletOwner_(tx) {
  if (isWowpassTopUp_(tx) || isWowpassCredit_(tx)) {
    if (tx.split_mode === 'FOR_B') return 'B';
    if (tx.split_mode === 'FOR_A') return 'A';
  }
  return tx.payer === 'B' ? 'B' : 'A';
}

function buildSummary_(transactions, budgets) {
  var budgetMap = {};
  budgets.forEach(function(b) {
    var person = String(b.person || '').trim();
    var currency = normalizeBudgetCurrency_(b.currency);
    // RATE/KRW_HKD 行係存 KRW 匯率，唔係任何人嘅預算
    if (person.toUpperCase() === 'RATE' || currency.toUpperCase() === 'KRW_HKD') return;
    budgetMap[person + '_' + currency] = Number(b.initial_budget) || 0;
  });

  var spent = {
    A: { JPY: 0, HKD: 0, KRW: 0 },
    B: { JPY: 0, HKD: 0, KRW: 0 },
  };
  var suica = {
    A: { toppedUp: 0, spent: 0 },
    B: { toppedUp: 0, spent: 0 },
  };
  var wowpass = {
    A: { toppedUp: 0, spent: 0 },
    B: { toppedUp: 0, spent: 0 },
  };
  var net = { JPY: 0, HKD: 0, KRW: 0 };

  transactions.forEach(function(tx) {
    var cur = tx.currency;
    if (cur !== 'JPY' && cur !== 'HKD' && cur !== 'KRW') return;
    net[cur] += tx.net_b_owes_a;

    if (isSuicaTopUp_(tx)) {
      if (cur === 'JPY') {
        suica[getSuicaWalletOwner_(tx)].toppedUp += Number(tx.amount) || 0;
      }
      // 增值＝現金轉入錢包，計入現金用咗／扣剩餘
      spent.A[cur] += tx.a_share;
      spent.B[cur] += tx.b_share;
      return;
    }
    if (isSuicaCredit_(tx)) {
      if (cur === 'JPY') {
        suica[getSuicaWalletOwner_(tx)].toppedUp += Number(tx.amount) || 0;
      }
      // 餘額調整（＋）當已使用
      spent.A[cur] += tx.a_share;
      spent.B[cur] += tx.b_share;
      return;
    }
    if (isSuicaPayment_(tx)) {
      if (cur === 'JPY') {
        suica[getSuicaWalletOwner_(tx)].spent += Number(tx.amount) || 0;
      }
      // 普通 Suica 俾錢只扣錢包；餘額調整（−）先計入現金用咗
      if (isSuicaBalanceAdjust_(tx)) {
        spent.A[cur] += tx.a_share;
        spent.B[cur] += tx.b_share;
      }
      return;
    }
    if (isWowpassTopUp_(tx)) {
      if (cur === 'KRW') {
        wowpass[getWowpassWalletOwner_(tx)].toppedUp += Number(tx.amount) || 0;
      }
      // 增值＝現金轉入錢包，計入現金用咗／扣剩餘
      spent.A[cur] += tx.a_share;
      spent.B[cur] += tx.b_share;
      return;
    }
    if (isWowpassCredit_(tx)) {
      if (cur === 'KRW') {
        wowpass[getWowpassWalletOwner_(tx)].toppedUp += Number(tx.amount) || 0;
      }
      // 餘額調整（＋）當已使用
      spent.A[cur] += tx.a_share;
      spent.B[cur] += tx.b_share;
      return;
    }
    if (isWowpassPayment_(tx)) {
      if (cur === 'KRW') {
        wowpass[getWowpassWalletOwner_(tx)].spent += Number(tx.amount) || 0;
      }
      // 普通 WOWPASS 俾錢只扣錢包；餘額調整（−）先計入現金用咗
      if (isWowpassBalanceAdjust_(tx)) {
        spent.A[cur] += tx.a_share;
        spent.B[cur] += tx.b_share;
      }
      return;
    }

    spent.A[cur] += tx.a_share;
    spent.B[cur] += tx.b_share;
  });

  var rows = [];
  ['A', 'B'].forEach(function(person) {
    ['JPY', 'HKD', 'KRW'].forEach(function(currency) {
      var initial = budgetMap[person + '_' + currency] || 0;
      var totalSpent = spent[person][currency];
      rows.push({
        person: person,
        currency: currency,
        initial_budget: initial,
        total_spent: totalSpent,
        remaining_budget: initial - totalSpent,
        net_balance: net[currency],
      });
    });

    var initialSuica = budgetMap[person + '_Suica'] || 0;
    var walletSpent = suica[person].spent;
    var walletBalance = initialSuica + suica[person].toppedUp - walletSpent;
    rows.push({
      person: person,
      currency: 'Suica',
      initial_budget: initialSuica,
      total_spent: walletSpent,
      remaining_budget: walletBalance,
      net_balance: 0,
    });

    var initialWowpass = budgetMap[person + '_WOWPASS'] || 0;
    var wowpassSpent = wowpass[person].spent;
    var wowpassBalance = initialWowpass + wowpass[person].toppedUp - wowpassSpent;
    rows.push({
      person: person,
      currency: 'WOWPASS',
      initial_budget: initialWowpass,
      total_spent: wowpassSpent,
      remaining_budget: wowpassBalance,
      net_balance: 0,
    });
  });

  return rows;
}

function readSummary_() {
  const sheet = getSheet_(SHEET_SUMMARY);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange('A2:F' + lastRow).getValues();
  return values
    .filter((row) => row[0] && row[1])
    .map((row) => ({
      person: String(row[0]).trim(),
      currency: String(row[1]).trim(),
      initial_budget: Number(row[2]) || 0,
      total_spent: Number(row[3]) || 0,
      remaining_budget: Number(row[4]) || 0,
      net_balance: Number(row[5]) || 0,
    }));
}

function readBudgets_() {
  const sheet = getSheet_(SHEET_BUDGET);
  ensureHeaders_(sheet, ['person', 'currency', 'initial_budget']);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return defaultBudgets_();

  const values = sheet.getRange('A2:C' + lastRow).getValues();
  const budgets = values
    .filter((row) => row[0] && row[1])
    .map((row) => ({
      person: String(row[0]).trim(),
      currency: String(row[1]).trim(),
      initial_budget: Number(row[2]) || 0,
    }))
    // RATE/KRW_HKD 行係存 KRW 匯率（見 readExchangeRateKrw_），唔係預算，唔好俾前端當預算行
    .filter((b) => !(b.person.toUpperCase() === 'RATE' && b.currency.toUpperCase() === 'KRW_HKD'));

  if (!budgets.length) return defaultBudgets_();

  // 舊表未有 KRW/WOWPASS 行：先俾返預設值（唔寫表、唔使遷移），
  // 前端儲存預算時經 updateBudget 先會真正寫入嗰幾行
  defaultBudgets_().forEach((d) => {
    if (d.currency !== 'KRW' && d.currency !== 'WOWPASS') return;
    const exists = budgets.some((b) =>
      b.person === d.person && normalizeBudgetCurrency_(b.currency) === d.currency);
    if (!exists) budgets.push(d);
  });

  return budgets;
}

function readExchangeRate_() {
  const sheet = getSheet_(SHEET_BUDGET);
  const raw = sheet.getRange('C2').getValue();
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return '';
  return String(n);
}

function writeExchangeRate_(rate) {
  const sheet = getSheet_(SHEET_BUDGET);
  const n = Number(rate);
  if (!Number.isFinite(n) || n <= 0) {
    sheet.getRange('C2').clearContent();
    return;
  }
  sheet.getRange('C2').setValue(n);
}

// KRW→HKD 匯率（直接報價：₩1 = x HKD）。唔可以共用 Budgets!C2（嗰格係 JPY 匯率），
// 改存喺 Budgets 一行 person='RATE', currency='KRW_HKD', initial_budget=匯率。
var KRW_HKD_DEFAULT_RATE_ = 0.0059;

function readExchangeRateKrw_() {
  const sheet = getSheet_(SHEET_BUDGET);
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const values = sheet.getRange('A2:C' + lastRow).getValues();
    for (let i = 0; i < values.length; i++) {
      if (
        String(values[i][0] || '').trim().toUpperCase() === 'RATE' &&
        String(values[i][1] || '').trim().toUpperCase() === 'KRW_HKD'
      ) {
        const n = Number(values[i][2]);
        if (Number.isFinite(n) && n > 0) return String(n);
        break;
      }
    }
  }
  return String(KRW_HKD_DEFAULT_RATE_);
}

function writeExchangeRateKrw_(rate) {
  const sheet = getSheet_(SHEET_BUDGET);
  ensureHeaders_(sheet, ['person', 'currency', 'initial_budget']);
  const n = Number(rate);
  const rowIndex = findBudgetRow_(sheet, 'RATE', 'KRW_HKD');
  if (!Number.isFinite(n) || n <= 0) {
    // 清走自訂匯率，之後 readExchangeRateKrw_ 會俾返預設值（同 JPY 清 C2 嘅做法對應）
    if (rowIndex > 0) sheet.getRange(rowIndex, 3).clearContent();
    return;
  }
  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 3).setValue(n);
  } else if (sheet.getLastRow() < 2) {
    // 唔好將 RATE 行放喺第 2 行：C2 係 JPY 匯率格，之後寫 JPY 匯率會覆蓋 KRW 匯率
    sheet.getRange(3, 1, 1, 3).setValues([['RATE', 'KRW_HKD', n]]);
  } else {
    sheet.appendRow(['RATE', 'KRW_HKD', n]);
  }
}

function defaultBudgets_() {
  return [
    { person: 'A', currency: 'JPY', initial_budget: 150000 },
    { person: 'B', currency: 'JPY', initial_budget: 150000 },
    { person: 'A', currency: 'HKD', initial_budget: 5000 },
    { person: 'B', currency: 'HKD', initial_budget: 5000 },
    { person: 'A', currency: 'KRW', initial_budget: 1000000 },
    { person: 'B', currency: 'KRW', initial_budget: 1000000 },
    { person: 'A', currency: 'Suica', initial_budget: 0 },
    { person: 'B', currency: 'Suica', initial_budget: 0 },
    { person: 'A', currency: 'WOWPASS', initial_budget: 0 },
    { person: 'B', currency: 'WOWPASS', initial_budget: 0 },
  ];
}

function clearTransactions_() {
  const sheet = getSheet_(SHEET_TX);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  return getAllData_();
}

function addTransaction_(params) {
  const sheet = getSheet_(SHEET_TX);
  ensureHeaders_(sheet, TX_HEADERS);

  const clientId = String(params.client_id || '').trim();
  if (clientId) {
    const existingRow = findTransactionByClientId_(sheet, clientId);
    if (existingRow > 0) {
      return getAllData_();
    }
  }

  const tx = normalizeTxInput_(params);
  const shares = computeShares_(tx.amount, tx.payer, tx.split_mode);
  const id = generateTransactionId_(sheet, tx.date);
  // Prefer device local time sent from app.js (params.time = HH:mm)
  const recordTime = resolveRecordTime_(params, new Date());

  sheet.appendRow([
    id,
    tx.date,
    recordTime,
    tx.category,
    tx.description,
    tx.currency,
    tx.amount,
    tx.payer,
    tx.split_mode,
    shares.a_share,
    shares.b_share,
    shares.net_b_owes_a,
    tx.location,
    clientId,
  ]);
  writeTimeCell_(sheet, sheet.getLastRow(), getHeaderIndexMap_(sheet), recordTime);

  return getAllData_();
}

function editTransaction_(params) {
  const sheet = getSheet_(SHEET_TX);
  ensureHeaders_(sheet, TX_HEADERS);
  const map = getHeaderIndexMap_(sheet);

  let id = String(params.transaction_id || '').trim();
  let rowIndex = id ? findTransactionRow_(sheet, id) : -1;

  if (rowIndex < 0) {
    const clientId = String(params.client_id || '').trim();
    if (clientId) {
      rowIndex = findTransactionByClientId_(sheet, clientId);
      if (rowIndex > 0) {
        id = String(sheet.getRange(rowIndex, 1).getValue() || '').trim();
      }
    }
  }

  if (!id) throw new Error('缺少 transaction_id');
  if (rowIndex < 0) throw new Error('找不到該筆紀錄：' + id);

  const tx = normalizeTxInput_(params);
  const shares = computeShares_(tx.amount, tx.payer, tx.split_mode);
  const existingRow = sheet.getRange(rowIndex, 1, 1, TX_HEADERS.length).getValues()[0];
  const recordTime = params.time
    ? resolveRecordTime_(params, existingRow[2] || new Date())
    : (existingRow[2] ? formatTime_(existingRow[2]) : formatTime_(new Date()));
  const existingClientId = txCell_(existingRow, map, 'client_id')
    || String(params.client_id || '').trim();

  sheet.getRange(rowIndex, 1, 1, TX_HEADERS.length).setValues([[
    id,
    tx.date,
    recordTime,
    tx.category,
    tx.description,
    tx.currency,
    tx.amount,
    tx.payer,
    tx.split_mode,
    shares.a_share,
    shares.b_share,
    shares.net_b_owes_a,
    tx.location,
    existingClientId,
  ]]);
  writeTimeCell_(sheet, rowIndex, map, recordTime);

  return getAllData_();
}

function updateBudget_(params) {
  let budgets = [];

  if (params.budgets) {
    budgets = typeof params.budgets === 'string'
      ? JSON.parse(params.budgets)
      : params.budgets;
  } else {
    budgets = [
      { person: 'A', currency: 'JPY', initial_budget: Number(params.A_JPY) },
      { person: 'B', currency: 'JPY', initial_budget: Number(params.B_JPY) },
      { person: 'A', currency: 'HKD', initial_budget: Number(params.A_HKD) },
      { person: 'B', currency: 'HKD', initial_budget: Number(params.B_HKD) },
      { person: 'A', currency: 'Suica', initial_budget: Number(params.A_Suica) || 0 },
      { person: 'B', currency: 'Suica', initial_budget: Number(params.B_Suica) || 0 },
    ];
    // KRW/WOWPASS 只喺呼叫者有傳先更新，舊版前端唔傳就唔好將新預算清零／重設
    if (params.A_KRW != null) {
      budgets.push({ person: 'A', currency: 'KRW', initial_budget: Number(params.A_KRW) || 0 });
    }
    if (params.B_KRW != null) {
      budgets.push({ person: 'B', currency: 'KRW', initial_budget: Number(params.B_KRW) || 0 });
    }
    if (params.A_WOWPASS != null) {
      budgets.push({ person: 'A', currency: 'WOWPASS', initial_budget: Number(params.A_WOWPASS) || 0 });
    }
    if (params.B_WOWPASS != null) {
      budgets.push({ person: 'B', currency: 'WOWPASS', initial_budget: Number(params.B_WOWPASS) || 0 });
    }
  }

  const budgetSheet = getSheet_(SHEET_BUDGET);
  ensureHeaders_(budgetSheet, ['person', 'currency', 'initial_budget']);

  budgets.forEach((b) => {
    const currency = normalizeBudgetCurrency_(b.currency);
    const rowIndex = findBudgetRow_(budgetSheet, b.person, currency);
    const amount = Number(b.initial_budget) || 0;
    if (rowIndex > 0) {
      budgetSheet.getRange(rowIndex, 3).setValue(amount);
    } else {
      budgetSheet.appendRow([b.person, currency, amount]);
    }
  });

  if (params.exchange_rate_jpy_hkd != null) {
    writeExchangeRate_(params.exchange_rate_jpy_hkd);
  }
  if (params.exchange_rate_krw_hkd != null) {
    writeExchangeRateKrw_(params.exchange_rate_krw_hkd);
  }

  return getAllData_();
}

function deleteTransaction_(params) {
  const sheet = getSheet_(SHEET_TX);
  ensureHeaders_(sheet, TX_HEADERS);

  const id = String(params.transaction_id || '').trim();
  let rowIndex = id ? findTransactionRow_(sheet, id) : -1;

  if (rowIndex < 0) {
    const clientId = String(params.client_id || '').trim();
    if (clientId) {
      rowIndex = findTransactionByClientId_(sheet, clientId);
    }
  }

  // Idempotent: if the row is already gone (e.g. timeout after a successful
  // delete), treat as success so the offline queue cannot get stuck.
  if (rowIndex < 0) {
    return getAllData_();
  }

  sheet.deleteRow(rowIndex);
  return getAllData_();
}

function normalizeTxInput_(params) {
  const tx = {
    date: formatDate_(params.date || new Date()),
    category: String(params.category || '雜項').trim(),
    description: String(params.description || '').trim(),
    currency: String(params.currency || 'JPY').trim(),
    amount: Number(params.amount) || 0,
    payer: String(params.payer || 'A').trim(),
    split_mode: String(params.split_mode || 'SPLIT_5050').trim(),
    location: String(params.location || '').trim(),
  };

  if (tx.amount <= 0) throw new Error('金額必須大於 0');
  if (!['JPY', 'HKD', 'KRW'].includes(tx.currency)) throw new Error('幣別不正確');
  if (!['A', 'B'].includes(tx.payer)) throw new Error('付款人不正確');

  return tx;
}

function computeShares_(amount, payer, splitMode) {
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
        net_b_owes_a: payer === 'A' ? amt / 2 : -amt / 2,
      };
  }
}

function generateTransactionId_(sheet, dateStr) {
  const datePart = formatDate_(dateStr).replace(/-/g, '');
  const lastRow = Math.max(sheet.getLastRow(), 1);
  let seq = 1;

  if (lastRow >= 2) {
    const ids = sheet.getRange('A2:A' + lastRow).getValues().flat();
    ids.forEach((id) => {
      const match = String(id).match(new RegExp('^TXN-' + datePart + '-(\\d{3})$'));
      if (match) seq = Math.max(seq, Number(match[1]) + 1);
    });
  }

  return 'TXN-' + datePart + '-' + String(seq).padStart(3, '0');
}

function findTransactionRow_(sheet, transactionId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange('A2:A' + lastRow).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === transactionId) return i + 2;
  }
  return -1;
}

function findTransactionByClientId_(sheet, clientId) {
  if (!clientId) return -1;
  const map = getHeaderIndexMap_(sheet);
  const col = map.client_id;
  if (col === undefined) return -1;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const values = sheet.getRange(2, col + 1, lastRow, col + 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === clientId) return i + 2;
  }
  return -1;
}

function findBudgetRow_(sheet, person, currency) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const wantCurrency = normalizeBudgetCurrency_(currency);
  const values = sheet.getRange('A2:B' + lastRow).getValues();
  for (let i = 0; i < values.length; i++) {
    if (
      String(values[i][0]).trim() === person &&
      normalizeBudgetCurrency_(values[i][1]) === wantCurrency
    ) {
      return i + 2;
    }
  }
  return -1;
}

/** Use client device time (HH:mm) when provided; otherwise fall back to script timezone. */
function resolveRecordTime_(params, fallbackValue) {
  var clientTime = params && params.time != null ? String(params.time).trim() : '';
  if (clientTime) {
    return formatTime_(clientTime);
  }
  return formatTime_(fallbackValue || new Date());
}

function formatTime_(value) {
  if (!value && value !== 0) return '';
  if (value instanceof Date) {
    var tz = getSpreadsheet_().getSpreadsheetTimeZone() || Session.getScriptTimeZone();
    return Utilities.formatDate(value, tz, 'HH:mm');
  }
  const str = String(value).trim();
  const hm = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hm) {
    return String(hm[1]).padStart(2, '0') + ':' + hm[2];
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, Session.getScriptTimeZone(), 'HH:mm');
  }
  return str;
}

function formatDate_(value) {
  if (!value) return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return str.slice(0, 10);
}

function ensureHeaders_(sheet, headers) {
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const needsWrite = headers.some((h, i) => String(firstRow[i] || '') !== h);
  if (needsWrite || sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

function getSpreadsheet_() {
  // 若腳本係喺試算表入面建立（容器綁定），優先用綁定嗰份表
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (err) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getSheet_(name) {
  const sheet = getSpreadsheet_().getSheetByName(name);
  if (!sheet) throw new Error('找不到工作表：' + name);
  return sheet;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
