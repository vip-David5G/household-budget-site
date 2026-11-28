/* data.js — the sample household's figures. One job: hold the seed data.
   Amounts are USD. Spending is negative, income is positive. */
window.HearthData = (function () {
  var CATEGORIES = [
    'Housing', 'Groceries', 'Dining Out', 'Transport',
    'Utilities', 'Entertainment', 'Health', 'Shopping', 'Savings'
  ];

  var CATEGORY_COLORS = {
    'Housing': '#c2703d', 'Groceries': '#4e7a51', 'Dining Out': '#d9a441',
    'Transport': '#4a6fa5', 'Utilities': '#7a5fa0', 'Entertainment': '#c65b7c',
    'Health': '#3d8f8a', 'Shopping': '#8a6d4b', 'Savings': '#2f6f4f'
  };

  var MONTHS = [
    { id: '2026-11', label: 'November 2026' },
    { id: '2026-10', label: 'October 2026' },
    { id: '2026-09', label: 'September 2026' }
  ];

  /* Monthly budget limits per category. */
  var BUDGETS = {
    'Housing': 1850, 'Groceries': 720, 'Dining Out': 320, 'Transport': 260,
    'Utilities': 310, 'Entertainment': 180, 'Health': 220, 'Shopping': 250,
    'Savings': 900
  };

  var TRANSACTIONS = [
    /* November 2026 */
    { id: 'n01', month: '2026-11', date: '2026-11-01', desc: 'Monthly salary — Maya', cat: 'Income', amount: 4250 },
    { id: 'n02', month: '2026-11', date: '2026-11-01', desc: 'Monthly salary — Jordan', cat: 'Income', amount: 2600 },
    { id: 'n03', month: '2026-11', date: '2026-11-02', desc: 'Rent — Maple Court Apt 4B', cat: 'Housing', amount: -1850 },
    { id: 'n04', month: '2026-11', date: '2026-11-03', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -168.40 },
    { id: 'n05', month: '2026-11', date: '2026-11-05', desc: 'Electric bill — City Power', cat: 'Utilities', amount: -142.75 },
    { id: 'n06', month: '2026-11', date: '2026-11-07', desc: 'Fuel — Route 9 station', cat: 'Transport', amount: -52.10 },
    { id: 'n07', month: '2026-11', date: '2026-11-09', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -191.25 },
    { id: 'n08', month: '2026-11', date: '2026-11-11', desc: 'Dinner — Nonna’s Kitchen', cat: 'Dining Out', amount: -86.50 },
    { id: 'n09', month: '2026-11', date: '2026-11-13', desc: 'Internet + mobile', cat: 'Utilities', amount: -118.00 },
    { id: 'n10', month: '2026-11', date: '2026-11-15', desc: 'Cinema — family night', cat: 'Entertainment', amount: -48.00 },
    { id: 'n11', month: '2026-11', date: '2026-11-16', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -154.80 },
    { id: 'n12', month: '2026-11', date: '2026-11-18', desc: 'Pharmacy + dentist check', cat: 'Health', amount: -96.30 },
    { id: 'n13', month: '2026-11', date: '2026-11-20', desc: 'Kids’ winter jackets', cat: 'Shopping', amount: -129.99 },
    { id: 'n14', month: '2026-11', date: '2026-11-22', desc: 'Bus passes — monthly', cat: 'Transport', amount: -84.00 },
    { id: 'n15', month: '2026-11', date: '2026-11-23', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -143.60 },
    { id: 'n16', month: '2026-11', date: '2026-11-24', desc: 'Lunch — Bistro Verde', cat: 'Dining Out', amount: -54.20 },
    { id: 'n17', month: '2026-11', date: '2026-11-25', desc: 'Transfer to emergency fund', cat: 'Savings', amount: -900 },
    { id: 'n18', month: '2026-11', date: '2026-11-26', desc: 'Streaming subscriptions', cat: 'Entertainment', amount: -32.97 },
    /* October 2026 */
    { id: 'o01', month: '2026-10', date: '2026-10-01', desc: 'Monthly salary — Maya', cat: 'Income', amount: 4250 },
    { id: 'o02', month: '2026-10', date: '2026-10-01', desc: 'Monthly salary — Jordan', cat: 'Income', amount: 2600 },
    { id: 'o03', month: '2026-10', date: '2026-10-02', desc: 'Rent — Maple Court Apt 4B', cat: 'Housing', amount: -1850 },
    { id: 'o04', month: '2026-10', date: '2026-10-04', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -176.90 },
    { id: 'o05', month: '2026-10', date: '2026-10-06', desc: 'Electric bill — City Power', cat: 'Utilities', amount: -158.40 },
    { id: 'o06', month: '2026-10', date: '2026-10-08', desc: 'Fuel — Route 9 station', cat: 'Transport', amount: -61.30 },
    { id: 'o07', month: '2026-10', date: '2026-10-11', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -203.15 },
    { id: 'o08', month: '2026-10', date: '2026-10-13', desc: 'Dinner — Nonna’s Kitchen', cat: 'Dining Out', amount: -112.40 },
    { id: 'o09', month: '2026-10', date: '2026-10-15', desc: 'Internet + mobile', cat: 'Utilities', amount: -118.00 },
    { id: 'o10', month: '2026-10', date: '2026-10-17', desc: 'Concert tickets', cat: 'Entertainment', amount: -120.00 },
    { id: 'o11', month: '2026-10', date: '2026-10-19', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -188.55 },
    { id: 'o12', month: '2026-10', date: '2026-10-21', desc: 'Gym membership — quarterly', cat: 'Health', amount: -135.00 },
    { id: 'o13', month: '2026-10', date: '2026-10-23', desc: 'School supplies', cat: 'Shopping', amount: -87.60 },
    { id: 'o14', month: '2026-10', date: '2026-10-25', desc: 'Transfer to emergency fund', cat: 'Savings', amount: -900 },
    { id: 'o15', month: '2026-10', date: '2026-10-27', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -161.20 },
    { id: 'o16', month: '2026-10', date: '2026-10-29', desc: 'Takeaway — Thai Garden', cat: 'Dining Out', amount: -63.80 },
    /* September 2026 */
    { id: 's01', month: '2026-09', date: '2026-09-01', desc: 'Monthly salary — Maya', cat: 'Income', amount: 4120 },
    { id: 's02', month: '2026-09', date: '2026-09-01', desc: 'Monthly salary — Jordan', cat: 'Income', amount: 2600 },
    { id: 's03', month: '2026-09', date: '2026-09-02', desc: 'Rent — Maple Court Apt 4B', cat: 'Housing', amount: -1850 },
    { id: 's04', month: '2026-09', date: '2026-09-05', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -171.30 },
    { id: 's05', month: '2026-09', date: '2026-09-07', desc: 'Electric bill — City Power', cat: 'Utilities', amount: -171.90 },
    { id: 's06', month: '2026-09', date: '2026-09-10', desc: 'Fuel — Route 9 station', cat: 'Transport', amount: -58.45 },
    { id: 's07', month: '2026-09', date: '2026-09-12', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -184.70 },
    { id: 's08', month: '2026-09', date: '2026-09-14', desc: 'Dinner — Harbor Grill', cat: 'Dining Out', amount: -98.75 },
    { id: 's09', month: '2026-09', date: '2026-09-16', desc: 'Internet + mobile', cat: 'Utilities', amount: -118.00 },
    { id: 's10', month: '2026-09', date: '2026-09-19', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -159.40 },
    { id: 's11', month: '2026-09', date: '2026-09-21', desc: 'Doctor visit — flu shots', cat: 'Health', amount: -74.00 },
    { id: 's12', month: '2026-09', date: '2026-09-24', desc: 'New shoes — kids', cat: 'Shopping', amount: -112.30 },
    { id: 's13', month: '2026-09', date: '2026-09-25', desc: 'Transfer to emergency fund', cat: 'Savings', amount: -900 },
    { id: 's14', month: '2026-09', date: '2026-09-28', desc: 'GreenMart weekly shop', cat: 'Groceries', amount: -166.85 }
  ];

  var GOALS = [
    { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essentials, kept in a separate savings account.' },
    { id: 'g2', name: 'Summer holiday — coast trip', target: 3200, saved: 1980, note: 'Two weeks by the sea in July, flights and a cottage included.' },
    { id: 'g3', name: 'New family car', target: 15000, saved: 4200, note: 'Replacing the 2014 hatchback before next winter.' },
    { id: 'g4', name: 'Kids’ school fund', target: 5000, saved: 2750, note: 'Next school year’s fees, books and activities.' }
  ];

  return {
    CATEGORIES: CATEGORIES,
    CATEGORY_COLORS: CATEGORY_COLORS,
    MONTHS: MONTHS,
    BUDGETS: BUDGETS,
    TRANSACTIONS: TRANSACTIONS,
    GOALS: GOALS
  };
})();
