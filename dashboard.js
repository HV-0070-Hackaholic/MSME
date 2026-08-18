(() => {
  const $ = (id) => document.getElementById(id);
  const charts = {};
  const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  const colors = ['#236fd1', '#13937d', '#d38b2d', '#8067c7'];
  const base = { grid: { color: '#edf1f6' }, border: { display: false }, ticks: { color: '#98a5b6', callback: (value) => `₹${Math.round(value / 1000)}k` } };
  const createChart = (id, type, data, options = {}) => {
    if (charts[id]) charts[id].destroy();
    const canvas = $(id);
    if (canvas) charts[id] = new Chart(canvas, { type, data, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: '#172b4d', padding: 10, callbacks: { label: (context) => money(context.raw) } } }, ...options } });
  };
  const overviewSales = {
    2024: [228000, 246000, 282000, 269000, 312000, 338000, 326000, 374000],
    2025: [272000, 301000, 348000, 331000, 386000, 425000, 408000, 476000],
    2026: [310000, 355000, 420000, 395000, 468000, 515000, 490000, 585000]
  };
  const overviewLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const overviewOptions = { scales: { y: { ...base, beginAtZero: true }, x: { grid: { display: false }, ticks: { color: '#98a5b6' } } } };
  const overviewProducts = {
    2024: [['Cotton T-Shirts', '612 units sold', '₹2.1L'], ['Travel Bags', '488 units sold', '₹1.8L'], ['Smartphone Accessories', '466 units sold', '₹1.7L'], ['Wireless Earphones', '395 units sold', '₹1.4L']],
    2025: [['Smartphone Accessories', '704 units sold', '₹2.6L'], ['Cotton T-Shirts', '638 units sold', '₹2.3L'], ['Wireless Earphones', '512 units sold', '₹1.9L'], ['Travel Bags', '401 units sold', '₹1.5L']],
    2026: [['Smartphone Accessories', '842 units sold', '₹3.2L'], ['Cotton T-Shirts', '694 units sold', '₹2.6L'], ['Wireless Earphones', '581 units sold', '₹2.1L'], ['Travel Bags', '426 units sold', '₹1.7L']]
  };
  const renderOverviewProducts = (year) => document.querySelectorAll('.products .product').forEach((product, index) => {
    const values = overviewProducts[year][index];
    product.querySelector('b').textContent = values[0];
    product.querySelector('small').textContent = values[1];
    product.querySelector('.revenue').textContent = values[2];
  });
  const renderOverview = (year) => {
    createChart('salesChart', 'bar', { labels: overviewLabels, datasets: [{ label: `${year} sales`, data: overviewSales[year], backgroundColor: '#70a9ee', hoverBackgroundColor: '#236fd1', borderRadius: 6, maxBarThickness: 34 }] }, overviewOptions);
    renderOverviewProducts(year);
  };
  const salesMetrics = {
    'All Products': { sales: 4532100, orders: 2846, conversion: 3.45 },
    'Smartphone Accessories': { sales: 1864000, orders: 1042, conversion: 4.12 },
    'Cotton T-Shirts': { sales: 1298000, orders: 824, conversion: 3.76 }
  };
  const periodFactor = { 'Last 6 Months': 1, 'Year to Date': .72, 'Last 12 Months': 1.38 };
  const trendSales = {
    'All Products': [1800, 2350, 2100, 3200, 3900, 4300, 5150, 4800],
    'Smartphone Accessories': [1120, 1480, 1320, 2080, 2520, 2780, 3310, 3090],
    'Cotton T-Shirts': [760, 980, 860, 1260, 1510, 1690, 1940, 1810]
  };
  const renderSalesTrend = (period, product) => {
    const values = (trendSales[product] || trendSales['All Products']).map((value) => Math.round(value * (periodFactor[period] || 1)));
    createChart('trendChart', 'line', { labels: overviewLabels, datasets: [{ label: `${product} · ${period}`, data: values, borderColor: '#236fd1', backgroundColor: '#dcecff', fill: true, tension: .4, pointRadius: 3, borderWidth: 3 }] }, { scales: { y: { ...base, beginAtZero: true }, x: { grid: { display: false }, ticks: { color: '#98a5b6' } } } });
  };
  const renderSalesMetrics = (period, product) => {
    const selected = salesMetrics[product] || salesMetrics['All Products'];
    const factor = periodFactor[period] || 1;
    const sales = Math.round(selected.sales * factor);
    const orders = Math.round(selected.orders * factor);
    const average = Math.round(sales / orders);
    const conversion = (selected.conversion * (period === 'Year to Date' ? .96 : period === 'Last 12 Months' ? 1.04 : 1)).toFixed(2);
    const cards = document.querySelectorAll('.grid-kpi .kpi');
    if (cards.length !== 4 || !$('trendChart')) return;
    cards[0].querySelector('strong').textContent = money(sales);
    cards[1].querySelector('strong').textContent = money(average);
    cards[2].querySelector('strong').textContent = orders.toLocaleString('en-IN');
    cards[3].querySelector('strong').textContent = `${conversion}%`;
    cards[0].querySelector('.change').innerHTML = `↑ ${Math.max(8, Math.round(24.5 * factor))}% <em>vs previous period</em>`;
    cards[1].querySelector('.change').innerHTML = `↑ ${Math.max(4, Math.round(8.2 * factor))}% <em>growth</em>`;
    cards[2].querySelector('.change').innerHTML = `↑ ${Math.max(5, Math.round(12.8 * factor))}% <em>this period</em>`;
    cards[3].querySelector('.change').innerHTML = `↓ 0.5% <em>vs previous period</em>`;
    if (charts.trendChart) renderSalesTrend(period, product);
  };
  const productMetrics = {
    'All Categories': { total: 24, active: 20, rating: '4.5/5', revenue: '₹45.3L' },
    Electronics: { total: 8, active: 7, rating: '4.7/5', revenue: '₹21.8L' },
    Textiles: { total: 6, active: 5, rating: '4.4/5', revenue: '₹12.6L' },
    Handmade: { total: 5, active: 4, rating: '4.6/5', revenue: '₹7.4L' }
  };
  const productYearFactor = { 2024: .78, 2025: .91, 2026: 1 };
  const productYearPerformance = {
    2024: [['Smartphone Accessories Kit', '526', '₹20,80,000'], ['Premium Cotton T-Shirts', '488', '₹18,20,000'], ['Wireless Earphones', '398', '₹14,40,000'], ['Travel Bags Collection', '312', '₹12,50,000']],
    2025: [['Smartphone Accessories Kit', '704', '₹26,80,000'], ['Premium Cotton T-Shirts', '638', '₹23,90,000'], ['Wireless Earphones', '512', '₹18,90,000'], ['Travel Bags Collection', '401', '₹15,80,000']],
    2026: [['Smartphone Accessories Kit', '842', '₹32,00,000'], ['Premium Cotton T-Shirts', '694', '₹26,00,000'], ['Wireless Earphones', '581', '₹21,00,000'], ['Travel Bags Collection', '426', '₹17,00,000']]
  };
  const renderProductTable = (year) => document.querySelectorAll('tbody tr').forEach((row, index) => {
    const values = productYearPerformance[year][index];
    if (!values) return;
    row.cells[0].querySelector('strong').textContent = values[0];
    row.cells[3].textContent = values[1];
    row.cells[4].textContent = values[2];
  });
  const renderProductMetrics = (category, status, year = '2026') => {
    const selected = productMetrics[category] || productMetrics['All Categories'];
    const yearFactor = productYearFactor[year] || 1;
    const statusFactor = status === 'Inactive' ? .25 : status === 'Active' ? .83 : 1;
    const yearTotal = Math.max(1, Math.round(selected.total * yearFactor));
    const yearActive = Math.min(yearTotal, Math.round(selected.active * yearFactor));
    const total = status === 'Inactive' ? Math.max(1, yearTotal - yearActive) : status === 'Active' ? yearActive : yearTotal;
    const active = status === 'Inactive' ? 0 : Math.min(yearActive, total);
    const revenue = status === 'Inactive' ? Math.round(Number(selected.revenue.replace('₹', '').replace('L', '')) * yearFactor * .17 * 10) / 10 : Math.round(Number(selected.revenue.replace('₹', '').replace('L', '')) * yearFactor * statusFactor * 10) / 10;
    const cards = document.querySelectorAll('.grid-kpi .kpi');
    if (cards.length !== 4 || location.pathname.split('/').pop() !== 'products.html') return;
    cards[0].querySelector('strong').textContent = total;
    cards[1].querySelector('strong').textContent = active;
    cards[2].querySelector('strong').textContent = selected.rating;
    cards[3].querySelector('strong').textContent = `₹${revenue.toFixed(1)}L`;
    cards[0].querySelector('.change').innerHTML = status === 'All Status' ? '↑ 2 <em>new this month</em>' : `${status} view <em>selected</em>`;
    cards[1].querySelector('.change').textContent = total ? `${Math.round(active / total * 100)}% of selection` : '0% of selection';
    cards[2].querySelector('.change').innerHTML = category === 'All Categories' ? '↑ 0.3 <em>points</em>' : 'Category average <em>selected</em>';
    cards[3].querySelector('.change').innerHTML = '↑ 18.5% <em>YoY</em>';
    renderProductTable(year);
  };
  const demandYearMetrics = {
    2024: { forecast: '3,680 units', accuracy: '88.6%', inventory: '2,700 units', recommended: 'Recommended: 3,500 units' },
    2025: { forecast: '4,120 units', accuracy: '90.8%', inventory: '2,950 units', recommended: 'Recommended: 3,900 units' },
    2026: { forecast: '4,580 units', accuracy: '92.4%', inventory: '3,200 units', recommended: 'Recommended: 4,200 units' }
  };
  const renderDemandMetrics = (year) => {
    const values = demandYearMetrics[year] || demandYearMetrics[2026];
    const cards = document.querySelectorAll('.grid-kpi .kpi');
    if (cards.length !== 3 || !$('demandChart')) return;
    cards[0].querySelector('strong').textContent = values.forecast;
    cards[1].querySelector('strong').textContent = values.accuracy;
    cards[2].querySelector('strong').textContent = values.inventory;
    cards[2].querySelector('.notice').textContent = values.recommended;
  };
  const demandYearChart = {
    2024: { historical: [1880, 2140, 2460, 2320, 2780, 2960], forecast: [3120, 3340, 3560, 3680] },
    2025: { historical: [2120, 2460, 2780, 2640, 3160, 3420], forecast: [3580, 3820, 3980, 4120] },
    2026: { historical: [2400, 2750, 3100, 2920, 3480, 3650], forecast: [3820, 4100, 4350, 4580] }
  };
  const renderDemandChart = (year) => {
    const values = demandYearChart[year] || demandYearChart[2026];
    createChart('demandChart', 'line', { labels: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], datasets: [{ label: `${year} historical`, data: [...values.historical, null, null, null, null], borderColor: '#236fd1', backgroundColor: '#dcecff', fill: true, tension: .35, borderWidth: 3, pointRadius: 3 }, { label: `${year} AI forecast`, data: [null, null, null, null, null, null, ...values.forecast], borderColor: '#d38b2d', backgroundColor: '#fff0d1', fill: true, tension: .35, borderDash: [7, 5], borderWidth: 3, pointRadius: 3 }] }, { scales: { y: { ...base, beginAtZero: true }, x: { grid: { display: false }, ticks: { color: '#98a5b6' } } }, plugins: { legend: { display: true, position: 'top', align: 'end', labels: { boxWidth: 9, color: '#718096' } } } });
  };
  const productForecastByYear = {
    2024: [1460, 980, 640, 480],
    2025: [1660, 1110, 760, 550],
    2026: [1850, 1240, 860, 630]
  };
  const renderProductForecast = (year) => createChart('forecastChart', 'bar', { labels: ['Electronics', 'Textiles', 'Handmade', 'Software'], datasets: [{ label: `${year} forecast`, data: productForecastByYear[year] || productForecastByYear[2026], backgroundColor: colors, borderRadius: 6, maxBarThickness: 46 }] }, { scales: { y: { ...base, beginAtZero: true }, x: { grid: { display: false }, ticks: { color: '#98a5b6' } } } });
  const dashboardCopy = {
    en: { dashboard: 'Dashboard', sales: 'Sales Analysis', products: 'Products', forecast: 'Demand Forecast', admin: 'MS Business Admin', overview: 'OVERVIEW', overviewTitle: 'MSME Business Intelligence', salesTitle: 'Sales performance, clearly measured', forecastTitle: 'Plan inventory with confidence', productsTitle: 'Products management', panels: ['Sales Overview', 'Top Selling Products', 'Business Insights'], salesPanels: ['Sales Trend Analysis', 'Product Category Performance'], forecastPanels: ['Historical vs. Forecasted Demand', 'Product Wise Forecast'], productsPanels: ['Product Performance'], logout: '↪  Logout' },
    hi: { dashboard: 'डैशबोर्ड', sales: 'बिक्री विश्लेषण', products: 'उत्पाद', forecast: 'मांग पूर्वानुमान', admin: 'MS बिज़नेस एडमिन', overview: 'अवलोकन', overviewTitle: 'MSME बिज़नेस इंटेलिजेंस', salesTitle: 'बिक्री प्रदर्शन, स्पष्ट रूप से मापा गया', forecastTitle: 'विश्वास के साथ इन्वेंटरी की योजना बनाएं', productsTitle: 'उत्पाद प्रबंधन', panels: ['बिक्री अवलोकन', 'सबसे अधिक बिकने वाले उत्पाद', 'व्यावसायिक अंतर्दृष्टि'], salesPanels: ['बिक्री प्रवृत्ति विश्लेषण', 'उत्पाद श्रेणी प्रदर्शन'], forecastPanels: ['ऐतिहासिक बनाम पूर्वानुमानित मांग', 'उत्पादवार पूर्वानुमान'], productsPanels: ['उत्पाद प्रदर्शन'], logout: '↪  लॉग आउट' },
    te: { dashboard: 'డ్యాష్‌బోర్డ్', sales: 'అమ్మకాల విశ్లేషణ', products: 'ఉత్పత్తులు', forecast: 'డిమాండ్ అంచనా', admin: 'MS బిజినెస్ అడ్మిన్', overview: 'అవలోకనం', overviewTitle: 'MSME బిజినెస్ ఇంటెలిజెన్స్', salesTitle: 'అమ్మకాల పనితీరు, స్పష్టంగా కొలవబడింది', forecastTitle: 'నమ్మకంతో ఇన్వెంటరీని ప్లాన్ చేయండి', productsTitle: 'ఉత్పత్తుల నిర్వహణ', panels: ['అమ్మకాల అవలోకనం', 'అత్యధికంగా అమ్ముడైన ఉత్పత్తులు', 'వ్యాపార అంతర్దృష్టులు'], salesPanels: ['అమ్మకాల ట్రెండ్ విశ్లేషణ', 'ఉత్పత్తి వర్గ పనితీరు'], forecastPanels: ['చారిత్రక మరియు అంచనా డిమాండ్', 'ఉత్పత్తి వారీ అంచనా'], productsPanels: ['ఉత్పత్తి పనితీరు'], logout: '↪  లాగ్ అవుట్' }
  };
  const setElementText = (element, text) => { if (element) element.textContent = text; };
  const translateDashboard = (language) => {
    const copy = dashboardCopy[language] || dashboardCopy.en;
    const labels = [copy.dashboard, copy.sales, copy.products, copy.forecast];
    document.querySelectorAll('.nav a').forEach((link, index) => { const textNode = [...link.childNodes].find((node) => node.nodeType === Node.TEXT_NODE); if (textNode) textNode.textContent = labels[index] || textNode.textContent; });
    const path = location.pathname.split('/').pop() || 'index.html';
    const userName = localStorage.getItem('msmeBiUser');
    const admin = document.querySelector('.top-actions > span');
    setElementText(admin, userName ? `${userName.charAt(0).toUpperCase()}${userName.slice(1)}` : copy.admin);
    if (path === 'index.html') { setElementText(document.querySelector('.heading .eyebrow'), copy.overview); setElementText(document.querySelector('.heading h2'), copy.overviewTitle); }
    if (path === 'sales-analysis.html') setElementText(document.querySelector('.heading h2'), copy.salesTitle);
    if (path === 'demand-forecast.html') setElementText(document.querySelector('.heading h2'), copy.forecastTitle);
    if (path === 'products.html') setElementText(document.querySelector('.heading h2'), copy.productsTitle);
    const panelTitles = document.querySelectorAll('.panel h3');
    const pagePanels = path === 'sales-analysis.html' ? copy.salesPanels : path === 'demand-forecast.html' ? copy.forecastPanels : path === 'products.html' ? copy.productsPanels : copy.panels;
    pagePanels.forEach((title, index) => setElementText(panelTitles[index], title));
    const logout = document.querySelector('.side-foot button');
    setElementText(logout, copy.logout);
    document.documentElement.lang = language;
  };
  function setup() {
    const path = location.pathname.split('/').pop() || 'index.html';
    if (path === 'sales-analysis.html' || path === 'demand-forecast.html') document.querySelectorAll('.filterbar [data-action="apply"]').forEach((button) => button.remove());
    const topActions = document.querySelector('.top-actions');
    if (topActions) {
      const language = document.createElement('select');
      language.id = 'dashboardLanguage';
      language.title = 'Select language';
      language.innerHTML = '<option value="en">English</option><option value="hi">हिंदी</option><option value="te">తెలుగు</option>';
      language.value = localStorage.getItem('msmeBiLanguage') || 'en';
      language.style.cssText = 'padding:8px 28px 8px 9px;border:1px solid #e6ebf2;border-radius:7px;background:#fff;color:#526078;font-size:12px';
      language.addEventListener('change', (event) => { localStorage.setItem('msmeBiLanguage', event.target.value); translateDashboard(event.target.value); });
      topActions.prepend(language);
      translateDashboard(language.value);
    }
    const sideFoot = document.querySelector('.side-foot');
    if (sideFoot) {
      const logout = document.createElement('button');
      logout.type = 'button';
      logout.textContent = '↪  Logout';
      logout.style.cssText = 'width:100%;padding:11px 10px;border:0;background:transparent;color:#aebbd0;text-align:left;cursor:pointer;font:inherit';
      logout.addEventListener('click', () => { localStorage.removeItem('msmeBiLoggedIn'); localStorage.removeItem('msmeBiUser'); window.location.href = 'login.html'; });
      sideFoot.appendChild(logout);
    }
    document.querySelectorAll('[data-page]').forEach((link) => link.classList.toggle('active', link.dataset.page === path));
    $('menu')?.addEventListener('click', () => $('sidebar').classList.toggle('open'));
    document.querySelectorAll('[data-action="apply"]').forEach((button) => button.addEventListener('click', () => { button.textContent = 'Updated'; setTimeout(() => { button.textContent = path === 'index.html' ? 'Refresh data' : path === 'demand-forecast.html' ? 'Update Forecast' : 'Apply Filters'; }, 1000); }));
    document.querySelectorAll('[data-action="reset"]').forEach((button) => button.addEventListener('click', () => document.querySelectorAll('select').forEach((select) => { select.selectedIndex = 0; })));
    const salesFilterBar = $('trendChart')?.closest('.main')?.querySelector('.filterbar');
    if (salesFilterBar) {
      const salesSelects = salesFilterBar.querySelectorAll('select');
      const updateSalesMetrics = () => renderSalesMetrics(salesSelects[0].value, salesSelects[1].value);
      salesFilterBar.querySelector('[data-action="apply"]')?.remove();
      salesSelects.forEach((select) => select.addEventListener('change', updateSalesMetrics));
      salesFilterBar.querySelector('[data-action="reset"]')?.addEventListener('click', () => setTimeout(updateSalesMetrics, 0));
      updateSalesMetrics();
    }
    const overviewYear = $('salesChart')?.closest('.panel')?.querySelector('select');
    if (overviewYear) {
      overviewYear.id = 'overviewYear';
      overviewYear.innerHTML = '<option>2024</option><option>2025</option><option selected>2026</option>';
      overviewYear.addEventListener('change', (event) => renderOverview(event.target.value));
      renderOverview(overviewYear.value);
    }
    if ($('trendChart')) {
      renderSalesTrend(salesFilterBar?.querySelectorAll('select')[0]?.value || 'Last 6 Months', salesFilterBar?.querySelectorAll('select')[1]?.value || 'All Products');
    }
    if (path === 'products.html') {
      document.querySelector('.heading .btn.primary')?.remove();
      document.querySelector('.filterbar [data-action="apply"]')?.remove();
      const productFilterBar = document.querySelector('.filterbar');
      if (productFilterBar) {
        const yearLabel = document.createElement('label');
        yearLabel.innerHTML = '<span>Year</span><select><option>2024</option><option>2025</option><option selected>2026</option></select>';
        productFilterBar.prepend(yearLabel);
      }
      const productSelects = productFilterBar?.querySelectorAll('select');
      if (productSelects?.length === 3) {
        const updateProductMetrics = () => renderProductMetrics(productSelects[1].value, productSelects[2].value, productSelects[0].value);
        productSelects.forEach((select) => select.addEventListener('change', updateProductMetrics));
        updateProductMetrics();
      }
    }
    if ($('categoryChart')) createChart('categoryChart', 'doughnut', { labels: ['Electronics', 'Textiles', 'Handmade', 'Software'], datasets: [{ data: [42, 27, 18, 13], backgroundColor: colors, borderWidth: 0 }] }, { cutout: '70%', plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10, padding: 18, color: '#718096' } } } });
    if ($('demandChart')) renderDemandChart('2026');
    if ($('demandChart')) {
      const demandFilterBar = $('demandChart').closest('.main')?.querySelector('.filterbar');
      if (demandFilterBar) {
        const yearLabel = document.createElement('label');
        yearLabel.innerHTML = '<span>Year</span><select><option>2024</option><option>2025</option><option selected>2026</option></select>';
        demandFilterBar.prepend(yearLabel);
        demandFilterBar.querySelector('[data-action="apply"]')?.remove();
        const demandYear = yearLabel.querySelector('select');
        demandYear.addEventListener('change', (event) => { renderDemandMetrics(event.target.value); renderDemandChart(event.target.value); renderProductForecast(event.target.value); });
        renderDemandMetrics(demandYear.value);
      }
    }
    if ($('forecastChart')) renderProductForecast('2026');
  }
  setup();
})();
