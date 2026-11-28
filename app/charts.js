/* charts.js — one job: draw the site's charts as inline SVG.
   No chart library, no images: every bar and line is SVG built here
   from markup strings, so the browser parses them into SVG. */
window.HearthCharts = (function () {
  function money(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* Horizontal bars: one per category, longest bar scaled to the biggest value. */
  function categoryBars(container, byCat) {
    var entries = Object.keys(byCat).map(function (c) {
      return { cat: c, value: byCat[c] };
    }).sort(function (a, b) { return b.value - a.value; });
    var max = 1;
    entries.forEach(function (e) { if (e.value > max) max = e.value; });
    var rowH = 34, labelW = 108, valueW = 74;
    var w = 640, h = entries.length * rowH + 8;
    var rows = '';
    entries.forEach(function (e, i) {
      var y = 8 + i * rowH;
      var barW = Math.max(2, (w - labelW - valueW - 16) * (e.value / max));
      var color = window.HearthData.CATEGORY_COLORS[e.cat] || '#4a6fa5';
      rows += '<text x="0" y="' + (y + 15) + '" font-size="13" fill="#3d3428">' + esc(e.cat) + '</text>'
        + '<rect x="' + labelW + '" y="' + y + '" width="' + barW.toFixed(1) + '" height="20" rx="4" fill="' + color + '"></rect>'
        + '<text x="' + (labelW + barW + 8).toFixed(1) + '" y="' + (y + 15) + '" font-size="13" font-weight="600" fill="#3d3428">' + money(e.value) + '</text>';
    });
    container.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Spending by category chart">' + rows + '</svg>';
  }

  /* Monthly trend: bars for spending, dots for income, three months. */
  function monthlyTrend(container, months) {
    var w = 640, h = 220, pad = 34;
    var max = 1;
    months.forEach(function (m) {
      if (m.income > max) max = m.income;
      if (m.spending > max) max = m.spending;
    });
    var bw = 52, gap = (w - pad * 2) / months.length;
    var rows = '<text x="' + pad + '" y="16" font-size="12" fill="#c2703d">Spending (bars)</text>'
      + '<text x="' + (pad + 130) + '" y="16" font-size="12" fill="#2f6f4f">Income (dots)</text>';
    months.forEach(function (m, i) {
      var cx = pad + gap * i + gap / 2;
      var spendH = (h - pad * 2) * (m.spending / max);
      var iy = h - pad - (h - pad * 2) * (m.income / max);
      rows += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (h - pad - spendH).toFixed(1) + '" width="' + bw + '" height="' + spendH.toFixed(1) + '" rx="5" fill="#c2703d"></rect>'
        + '<circle cx="' + cx.toFixed(1) + '" cy="' + iy.toFixed(1) + '" r="6" fill="#2f6f4f" stroke="#fff" stroke-width="2"></circle>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (h - 10) + '" font-size="12" fill="#3d3428" text-anchor="middle">' + esc(m.short) + '</text>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (h - pad - spendH - 8).toFixed(1) + '" font-size="12" font-weight="600" fill="#c2703d" text-anchor="middle">' + money(m.spending) + '</text>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (iy - 10).toFixed(1) + '" font-size="12" font-weight="600" fill="#2f6f4f" text-anchor="middle">' + money(m.income) + '</text>';
    });
    container.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Monthly income and spending trend">' + rows + '</svg>';
  }

  /* Small donut: share of the month's budget already spent. */
  function budgetDonut(container, spent, total) {
    var pct = total > 0 ? Math.min(1, spent / total) : 0;
    var r = 52, c = 2 * Math.PI * r;
    var color = pct > 0.9 ? '#b3402e' : '#2f6f4f';
    container.innerHTML = '<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Budget used">'
      + '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#e8dfd2" stroke-width="14"></circle>'
      + '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="14" stroke-dasharray="' + (c * pct).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-linecap="round" transform="rotate(-90 70 70)"></circle>'
      + '<text x="70" y="66" font-size="22" font-weight="700" fill="#2e2620" text-anchor="middle">' + Math.round(pct * 100) + '%</text>'
      + '<text x="70" y="86" font-size="11" fill="#6d5f4f" text-anchor="middle">of budget used</text>'
      + '</svg>';
  }

  return {
    money: money,
    categoryBars: categoryBars,
    monthlyTrend: monthlyTrend,
    budgetDonut: budgetDonut
  };
})();
