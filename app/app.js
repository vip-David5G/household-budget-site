/* app.js — one job: wire the pages together. Hash routing, rendering
   each page from the store, and handling every form and button. */
(function () {
  var store = window.HearthStore;
  var charts = window.HearthCharts;
  var data = window.HearthData;

  var view = document.getElementById('view');
  var monthSelect = document.getElementById('month-select');

  function money(n) {
    var sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) { return charts.money(n); }

  function monthLabel(id) {
    var found = data.MONTHS.filter(function (m) { return m.id === id; })[0];
    return found ? found.label : id;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function setActiveNav(route) {
    var links = document.querySelectorAll('nav.mainnav a');
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '#/' + route) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  function monthOptions() {
    return data.MONTHS.map(function (m) {
      return '<option value="' + m.id + '"' + (m.id === store.state.month ? ' selected' : '') + '>' + esc(m.label) + '</option>';
    }).join('');
  }

  function greeting() {
    var h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  /* ---------- Dashboard ---------- */
  function renderDashboard() {
    var m = store.state.month;
    var s = store.monthSummary(m);
    var byCat = store.spendingByCategory(m);
    var top = Object.keys(byCat).map(function (c) { return { cat: c, value: byCat[c] }; })
      .sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
    var recent = store.monthTransactions(m).slice().sort(function (a, b) {
      return b.date.localeCompare(a.date);
    }).slice(0, 6);
    var trendMonths = data.MONTHS.slice().reverse().map(function (mo) {
      var sum = store.monthSummary(mo.id);
      return { short: mo.label.split(' ')[0].slice(0, 3), income: sum.income, spending: sum.spending };
    });

    view.innerHTML =
      '<div class="page-head"><h1>' + greeting() + ', Maya and Jordan</h1>'
      + '<p>Here is where the household stands in ' + esc(monthLabel(m)) + ' — what came in, what went out, and what is left for the rest of the month.</p></div>'
      + '<div class="cards">'
      + '<div class="card stat good"><div class="label">Income</div><div class="value">' + money0(s.income) + '</div><div class="sub">Two salaries, ' + s.count + ' transactions</div></div>'
      + '<div class="card stat warn"><div class="label">Spending</div><div class="value">' + money0(s.spending) + '</div><div class="sub">of a ' + money0(s.budgetTotal) + ' monthly plan</div></div>'
      + '<div class="card stat good"><div class="label">Saved</div><div class="value">' + money0(s.saved) + '</div><div class="sub">' + Math.round((s.saved / s.income) * 100) + '% of income kept</div></div>'
      + '<div class="card stat"><div class="label">Left in budget</div><div class="value">' + money0(s.remaining) + '</div><div class="sub">' + (s.remaining >= 0 ? 'On track for the month' : 'Over the monthly plan') + '</div></div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><h2>Where the money went</h2><div id="cat-chart"></div>'
      + '<p class="chart-note">Housing is the biggest slice, as usual. Groceries are the second — four weekly shops at GreenMart.</p></div>'
      + '<div class="card"><h2>Budget check</h2><div class="donut-wrap"><div id="donut"></div>'
      + '<div class="donut-legend"><b>' + money0(s.spending) + ' spent</b>out of ' + money0(s.budgetTotal) + ' planned.<br><a href="#/budgets">See every category</a></div></div></div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><h2>Three-month trend</h2><div id="trend-chart"></div>'
      + '<p class="chart-note">Income is steady. Spending dipped in November after the October concert tickets — the plan is working.</p></div>'
      + '<div class="card"><h2>Biggest costs this month</h2><table><thead><tr><th>Category</th><th class="amount">Spent</th></tr></thead><tbody>'
      + top.map(function (t) { return '<tr><td>' + esc(t.cat) + '</td><td class="amount">' + money0(t.value) + '</td></tr>'; }).join('')
      + '</tbody></table><p class="chart-note"><a href="#/reports">Read the full monthly report</a></p></div>'
      + '</div>'
      + '<div class="card"><h2>Latest transactions</h2><div class="table-scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>'
      + recent.map(function (t) { return txRow(t, false); }).join('')
      + '</tbody></table></div><p class="chart-note"><a href="#/transactions">See all transactions</a></p></div>';

    charts.categoryBars(document.getElementById('cat-chart'), byCat);
    charts.budgetDonut(document.getElementById('donut'), s.spending, s.budgetTotal);
    charts.monthlyTrend(document.getElementById('trend-chart'), trendMonths);
  }

  function txRow(t, withDelete) {
    var cls = t.amount < 0 ? 'neg' : 'pos';
    var del = withDelete ? '<td><button class="btn danger small" data-del="' + esc(t.id) + '">Delete</button></td>' : '';
    return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td><td><span class="pill">' + esc(t.cat) + '</span></td><td class="amount ' + cls + '">' + money(t.amount) + '</td>' + del + '</tr>';
  }

  /* ---------- Transactions ---------- */
  function renderTransactions() {
    var m = store.state.month;
    var cats = ['All'].concat(data.CATEGORIES).concat(['Income']);
    var filter = store.state.filterCategory;
    var rows = store.monthTransactions(m).slice().sort(function (a, b) {
      return b.date.localeCompare(a.date);
    });
    if (filter !== 'All') rows = rows.filter(function (t) { return t.cat === filter; });
    var spent = 0, earned = 0;
    rows.forEach(function (t) { if (t.amount < 0) spent += -t.amount; else earned += t.amount; });

    view.innerHTML =
      '<div class="page-head"><h1>Transactions</h1>'
      + '<p>Every dollar in and out for ' + esc(monthLabel(m)) + '. Add a new one below — it is saved in this browser and the totals update at once.</p></div>'
      + '<div class="card"><div class="table-tools"><label for="cat-filter">Show category</label>'
      + '<select id="cat-filter">' + cats.map(function (c) {
          return '<option' + (c === filter ? ' selected' : '') + '>' + esc(c) + '</option>';
        }).join('') + '</select>'
      + '<span>' + rows.length + ' shown · spent ' + money0(spent) + ' · earned ' + money0(earned) + '</span></div>'
      + '<div class="table-scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead><tbody>'
      + (rows.length ? rows.map(function (t) { return txRow(t, true); }).join('') : '<tr><td colspan="5">No transactions in this category this month. Try another category or add one below.</td></tr>')
      + '</tbody><tfoot><tr class="totals-row"><td colspan="3">Total for the filter</td><td class="amount">' + money(earned - spent) + '</td><td></td></tr></tfoot></table></div></div>'
      + '<div class="card" style="margin-top:14px"><h2>Add a transaction</h2>'
      + '<form id="add-form"><div class="form-grid">'
      + '<div><label for="f-date">Date</label><input type="date" id="f-date" value="' + m + '-27" required></div>'
      + '<div><label for="f-amount">Amount in dollars (use a minus for spending)</label><input type="number" id="f-amount" step="0.01" placeholder="-45.20" required></div>'
      + '<div class="full"><label for="f-desc">What was it?</label><input type="text" id="f-desc" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></div>'
      + '<div><label for="f-cat">Category</label><select id="f-cat">' + data.CATEGORIES.concat(['Income']).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></div>'
      + '<div><label>&nbsp;</label><button class="btn" type="submit">Add transaction</button></div>'
      + '</div></form><p class="form-note">Saved in this browser only — nothing is sent anywhere. Use “Reset sample data” below if you want the original figures back.</p>'
      + '<p><button class="btn ghost small" id="reset-btn" type="button">Reset sample data</button></p></div>';

    document.getElementById('cat-filter').addEventListener('change', function (e) {
      store.state.filterCategory = e.target.value;
      renderTransactions();
    });
    view.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.deleteTransaction(btn.getAttribute('data-del'));
        renderTransactions();
      });
    });
    document.getElementById('add-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var amount = parseFloat(document.getElementById('f-amount').value);
      var desc = document.getElementById('f-desc').value.trim();
      var date = document.getElementById('f-date').value || (m + '-27');
      if (!isFinite(amount) || amount === 0 || !desc) return;
      store.addTransaction({
        month: date.slice(0, 7), date: date, desc: desc,
        cat: document.getElementById('f-cat').value, amount: amount
      });
      store.state.month = date.slice(0, 7);
      monthSelect.value = store.state.month;
      renderTransactions();
    });
    document.getElementById('reset-btn').addEventListener('click', function () {
      store.resetToSample();
      renderTransactions();
    });
  }

  /* ---------- Budgets ---------- */
  function renderBudgets() {
    var m = store.state.month;
    var byCat = store.spendingByCategory(m);
    var totalLimit = 0, totalSpent = 0;
    var rows = data.CATEGORIES.map(function (cat) {
      var limit = store.state.budgets[cat] || 0;
      var spent = byCat[cat] || 0;
      totalLimit += limit; totalSpent += spent;
      var pct = limit > 0 ? spent / limit : 0;
      var cls = pct > 1 ? 'over' : (pct > 0.85 ? 'near' : '');
      var left = limit - spent;
      return '<div class="budget-row"><div class="budget-top"><span>' + esc(cat) + '</span>'
        + '<span class="spent">' + money0(spent) + ' of ' + money0(limit) + '</span></div>'
        + '<div class="bar"><span class="' + cls + '" style="width:' + Math.min(100, Math.round(pct * 100)) + '%"></span></div>'
        + '<div class="budget-meta"><span>' + Math.round(pct * 100) + '% used · ' + (left >= 0 ? money0(left) + ' left' : money0(-left) + ' over') + '</span>'
        + '<span><label>Monthly limit $ <input type="number" min="0" step="10" value="' + limit + '" data-budget="' + esc(cat) + '" aria-label="Monthly limit for ' + esc(cat) + '"></label></span></div></div>';
    }).join('');

    view.innerHTML =
      '<div class="page-head"><h1>Budgets</h1>'
      + '<p>Monthly limits for ' + esc(monthLabel(m)) + '. Change any limit and press Enter — the bar updates and the new limit is saved in this browser.</p></div>'
      + '<div class="card"><h2>' + money0(totalSpent) + ' spent of ' + money0(totalLimit) + ' planned</h2>' + rows + '</div>'
      + '<div class="card" style="margin-top:14px"><h2>How the limits are set</h2>'
      + '<p>Housing is fixed by the lease. Groceries are four weekly shops of about $180. The $900 savings transfer goes out on the 25th, before anything else can eat it. Dining out is the flexible one — when it runs over, the next month’s entertainment takes the cut, not the savings.</p></div>';

    view.querySelectorAll('[data-budget]').forEach(function (input) {
      input.addEventListener('change', function () {
        var v = parseFloat(input.value);
        if (isFinite(v) && v >= 0) store.setBudget(input.getAttribute('data-budget'), v);
        renderBudgets();
      });
    });
  }

  /* ---------- Goals ---------- */
  function renderGoals() {
    var cards = store.state.goals.map(function (g) {
      var pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      return '<div class="card goal"><h3>' + esc(g.name) + '</h3>'
        + '<div class="big">' + money0(g.saved) + ' <span style="font-size:15px;color:var(--muted)">of ' + money0(g.target) + '</span></div>'
        + '<div class="bar"><span style="width:' + pct + '%"></span></div>'
        + '<div class="budget-meta"><span>' + pct + '% there</span><span>' + money0(g.target - g.saved) + ' to go</span></div>'
        + '<p class="note">' + esc(g.note) + '</p>'
        + '<div class="add-row"><input type="number" min="0" step="10" placeholder="Add $" data-goal-amount="' + esc(g.id) + '" aria-label="Amount to add to ' + esc(g.name) + '">'
        + '<button class="btn small" data-goal-add="' + esc(g.id) + '">Add savings</button></div></div>';
    }).join('');
    var totalSaved = 0, totalTarget = 0;
    store.state.goals.forEach(function (g) { totalSaved += g.saved; totalTarget += g.target; });

    view.innerHTML =
      '<div class="page-head"><h1>Savings goals</h1>'
      + '<p>' + money0(totalSaved) + ' saved toward ' + money0(totalTarget) + ' of goals. Add to any goal below — the progress bar moves at once and stays saved.</p></div>'
      + '<div class="goal-grid">' + cards + '</div>'
      + '<div class="card" style="margin-top:14px"><h2>The rule that makes it work</h2>'
      + '<p>Save first, spend second. The $900 emergency-fund transfer leaves on the 25th of every month, the same day the second salary lands. Goals are never raided for everyday spending — if a goal slips, a cheaper month is planned instead.</p></div>';

    view.querySelectorAll('[data-goal-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-goal-add');
        var input = view.querySelector('[data-goal-amount="' + id + '"]');
        var v = parseFloat(input.value);
        if (isFinite(v) && v > 0) { store.addToGoal(id, v); renderGoals(); }
      });
    });
  }

  /* ---------- Reports ---------- */
  function renderReports() {
    var m = store.state.month;
    var s = store.monthSummary(m);
    var byCat = store.spendingByCategory(m);
    var topCat = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0];
    var saveRate = Math.round((s.saved / s.income) * 100);
    var prev = data.MONTHS.filter(function (mo) { return mo.id < m; })[0];
    var prevSpent = prev ? store.monthSummary(prev.id).spending : 0;
    var change = prevSpent ? Math.round(((s.spending - prevSpent) / prevSpent) * 100) : 0;
    var overCats = data.CATEGORIES.filter(function (c) { return (byCat[c] || 0) > (store.state.budgets[c] || 0); });

    view.innerHTML =
      '<div class="page-head"><h1>Monthly report — ' + esc(monthLabel(m)) + '</h1>'
      + '<p>What the numbers say, in plain words. No jargon, just what changed and what to do about it.</p></div>'
      + '<div class="cards">'
      + '<div class="card stat"><div class="label">Income</div><div class="value">' + money0(s.income) + '</div></div>'
      + '<div class="card stat"><div class="label">Spending</div><div class="value">' + money0(s.spending) + '</div><div class="sub">' + (change <= 0 ? Math.abs(change) + '% less than last month' : change + '% more than last month') + '</div></div>'
      + '<div class="card stat good"><div class="label">Saved</div><div class="value">' + money0(s.saved) + '</div><div class="sub">Save rate ' + saveRate + '%</div></div>'
      + '<div class="card stat"><div class="label">Transactions</div><div class="value">' + s.count + '</div><div class="sub">recorded this month</div></div>'
      + '</div>'
      + '<div class="card"><h2>What happened this month</h2>'
      + '<div class="insight"><h3>' + esc(topCat) + ' is still the biggest cost</h3><p>' + money0(byCat[topCat]) + ' went to ' + esc(topCat.toLowerCase()) + ' — that is where any cut has to come from if money gets tight. Groceries are the only other category over $500.</p></div>'
      + '<div class="insight"><h3>Spending is ' + (change <= 0 ? 'down ' + Math.abs(change) + '%' : 'up ' + change + '%') + ' on last month</h3><p>' + (prev ? 'Last month’s total was ' + money0(prevSpent) + '. The difference is mostly one-off costs, not a new habit — October had concert tickets, November did not.' : 'This is the first month in the record.') + '</p></div>'
      + '<div class="insight"><h3>Save rate: ' + saveRate + '%</h3><p>A household saving ' + saveRate + '% of income is building a cushion fast. At this rate the emergency fund reaches its $12,000 target in about four more months.</p></div>'
      + (overCats.length
          ? '<div class="insight"><h3>Over budget: ' + overCats.map(esc).join(', ') + '</h3><p>These categories passed their monthly limit. Either raise the limit honestly or plan a cheaper week — do not quietly move money out of savings.</p></div>'
          : '<div class="insight"><h3>Nothing over budget</h3><p>Every category stayed inside its limit this month. That is the plan working, not luck — the limits were set from real spending, not wishes.</p></div>')
      + '</div>'
      + '<div class="card" style="margin-top:14px"><h2>Three things to do next month</h2><ol class="tip-list">'
      + '<li>Keep the $900 savings transfer on the 25th — it is the single habit that matters most.</li>'
      + '<li>Plan one grocery shop around what is already in the cupboard; the weekly shop has crept up $15 on average.</li>'
      + '<li>Check the dining-out total on the 15th, not the 30th — catching it mid-month leaves time to cook at home instead.</li>'
      + '</ol></div>';
  }

  /* ---------- router ---------- */
  function route() {
    var hash = window.location.hash || '#/dashboard';
    var name = hash.replace('#/', '').split('/')[0] || 'dashboard';
    var known = ['dashboard', 'transactions', 'budgets', 'goals', 'reports'];
    if (known.indexOf(name) < 0) name = 'dashboard';
    monthSelect.innerHTML = monthOptions();
    setActiveNav(name);
    if (name === 'dashboard') renderDashboard();
    else if (name === 'transactions') renderTransactions();
    else if (name === 'budgets') renderBudgets();
    else if (name === 'goals') renderGoals();
    else renderReports();
    window.scrollTo(0, 0);
  }

  monthSelect.addEventListener('change', function () {
    store.state.month = monthSelect.value;
    route();
  });
  window.addEventListener('hashchange', route);
  route();
})();
