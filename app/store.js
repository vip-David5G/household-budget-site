/* store.js — one job: keep the household's transactions and budgets.
   Seed data comes from data.js; any change the household makes is saved
   in localStorage so it survives a reload. Nothing leaves the browser. */
window.HearthStore = (function () {
  var TX_KEY = 'hearth.transactions.v1';
  var BUDGET_KEY = 'hearth.budgets.v1';
  var GOAL_KEY = 'hearth.goals.v1';

  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }

  function loadTransactions() {
    var saved = readJson(TX_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return window.HearthData.TRANSACTIONS.slice();
  }

  function loadBudgets() {
    var saved = readJson(BUDGET_KEY, null);
    if (saved && typeof saved === 'object') return saved;
    var copy = {};
    var src = window.HearthData.BUDGETS;
    Object.keys(src).forEach(function (k) { copy[k] = src[k]; });
    return copy;
  }

  function loadGoals() {
    var saved = readJson(GOAL_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return window.HearthData.GOALS.map(function (g) {
      return { id: g.id, name: g.name, target: g.target, saved: g.saved, note: g.note };
    });
  }

  var state = {
    transactions: loadTransactions(),
    budgets: loadBudgets(),
    goals: loadGoals(),
    month: '2026-11',
    filterCategory: 'All'
  };

  function saveAll() {
    writeJson(TX_KEY, state.transactions);
    writeJson(BUDGET_KEY, state.budgets);
    writeJson(GOAL_KEY, state.goals);
  }

  function monthTransactions(monthId) {
    return state.transactions.filter(function (t) { return t.month === monthId; });
  }

  function monthSummary(monthId) {
    var rows = monthTransactions(monthId);
    var income = 0, spending = 0;
    rows.forEach(function (t) {
      if (t.amount >= 0) income += t.amount; else spending += -t.amount;
    });
    var budgetTotal = 0;
    Object.keys(state.budgets).forEach(function (k) { budgetTotal += state.budgets[k]; });
    return {
      income: income,
      spending: spending,
      saved: income - spending,
      budgetTotal: budgetTotal,
      remaining: budgetTotal - spending,
      count: rows.length
    };
  }

  function spendingByCategory(monthId) {
    var out = {};
    window.HearthData.CATEGORIES.forEach(function (c) { out[c] = 0; });
    monthTransactions(monthId).forEach(function (t) {
      if (t.amount < 0 && out.hasOwnProperty(t.cat)) out[t.cat] += -t.amount;
    });
    return out;
  }

  function addTransaction(tx) {
    tx.id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    state.transactions.push(tx);
    saveAll();
    return tx;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    saveAll();
  }

  function setBudget(cat, limit) {
    state.budgets[cat] = limit;
    saveAll();
  }

  function addToGoal(id, amount) {
    state.goals.forEach(function (g) {
      if (g.id === id) g.saved = Math.max(0, g.saved + amount);
    });
    saveAll();
  }

  function resetToSample() {
    state.transactions = window.HearthData.TRANSACTIONS.slice();
    state.budgets = loadBudgets();
    state.goals = loadGoals();
    try {
      window.localStorage.removeItem(TX_KEY);
      window.localStorage.removeItem(BUDGET_KEY);
      window.localStorage.removeItem(GOAL_KEY);
    } catch (e) { /* ignore */ }
    state.budgets = {};
    var src = window.HearthData.BUDGETS;
    Object.keys(src).forEach(function (k) { state.budgets[k] = src[k]; });
    state.goals = window.HearthData.GOALS.map(function (g) {
      return { id: g.id, name: g.name, target: g.target, saved: g.saved, note: g.note };
    });
  }

  return {
    state: state,
    monthTransactions: monthTransactions,
    monthSummary: monthSummary,
    spendingByCategory: spendingByCategory,
    addTransaction: addTransaction,
    deleteTransaction: deleteTransaction,
    setBudget: setBudget,
    addToGoal: addToGoal,
    resetToSample: resetToSample
  };
})();
