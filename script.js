(() => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const categories = ['Retail','Food & Beverage','Textiles','Electronics'];
  const products = [['Mobile Accessories','Electronics',1.23],['Cotton T-Shirts','Textiles',.92],['Packaged Foods','Food & Beverage',1.08],['Travel Bags','Retail',.78],['Wireless Earphones','Electronics',1.16],['Bakery Products','Food & Beverage',.74],['Home Organizers','Retail',.62],['Handloom Stoles','Textiles',.58]];
  const state = { year: 2026, category: 'All Categories', period: 'Monthly', seed: 0, view: 'dashboard', currency: 'INR' };
  const charts = {};
  const money = (value) => new Intl.NumberFormat('en-IN',{style:'currency',currency:state.currency,maximumFractionDigits:0}).format(value);
  const number = (value) => Math.round(value).toLocaleString('en-IN');
  const baseFactor = (year) => ({2024:.78,2025:.91,2026:1.08}[year] || 1);
  function getData() {
    const factor = baseFactor(state.year) * (1 + state.seed * .035);
    const selected = products.filter((item) => state.category === 'All Categories' || item[1] === state.category);
    const monthly = months.map((month,index) => { const season = 1 + [0,.03,.07,.02,.11,.17,.13,.1,.18,.24,.32,.4][index]; const categoryBoost = state.category === 'Food & Beverage' && [3,4,5,10,11].includes(index) ? 1.16 : 1; const sales = selected.reduce((sum,item,productIndex) => sum + item[2] * 100000 * season * categoryBoost * (1 + productIndex * .025),0) * factor; return {month,sales:Math.round(sales),units:Math.round(sales/540),orders:Math.round(sales/1850)}; });
    const totalSales = monthly.reduce((sum,item) => sum + item.sales,0);
    const weight = selected.reduce((sum,item) => sum + item[2],0);
    const productRows = selected.map((item,index) => { const sales = Math.round(item[2] * totalSales / weight * (.9 + index * .025)); return {name:item[0],category:item[1],sales,units:Math.round(sales/(390 + index*33)),growth:Math.round(8 + item[2]*9 + state.seed)}; }).sort((a,b) => b.sales-a.sales);
    const forecast = Array.from({length:6},(_,index) => ({label:months[(new Date().getMonth()+index+1)%12],value:Math.round(monthly[(11+index)%12].sales*(1.05+index*.025))}));
    const orders = monthly.reduce((sum,item) => sum + item.orders,0);
    return {monthly,totalSales,totalUnits:monthly.reduce((sum,item) => sum+item.units,0),orders,products:productRows,forecast,accuracy:Math.min(97,88+state.year-2024+(state.seed%3))};
  }
  const kpi = (icon,iconClass,label,value,change) => `<article class="kpi-card"><div class="kpi-icon ${iconClass}">${icon}</div><span class="kpi-label">${label}</span><strong>${value}</strong><span class="kpi-change positive">↑ ${change}% <em>vs last period</em></span></article>`;
  function groupedData(data) { return state.period === 'Monthly' ? data.monthly : [0,1,2,3].map((quarter) => ({month:`Q${quarter+1}`,sales:data.monthly.slice(quarter*3,quarter*3+3).reduce((sum,item) => sum+item.sales,0)})); }
  function renderKpis(data) {
    const aov = data.totalSales / data.orders;
    const common = [kpi('₹','','Total Sales',money(data.totalSales),12+state.seed),kpi('⌁','green','Total Orders',number(data.orders),8+state.seed),kpi('◈','orange','Units Sold',number(data.totalUnits),10),kpi('◎','purple','Average Order Value',money(aov),6)];
    document.getElementById('kpiGrid').innerHTML = [common[0],common[1],kpi('◎','purple','Average Order',money(aov),6),kpi('⌁','green','Forecast Demand',number(data.forecast[0].value/540),12),kpi('↻','green','Repeat Customer Rate','68.4%',5),kpi('◉','orange','Customer Acquisition Cost',money(1860),4)].join('');
    document.getElementById('salesKpis').innerHTML = [common[0],common[1],common[2],kpi('★','purple','Best Month',data.monthly.reduce((a,b) => a.sales>b.sales?a:b).month,11)].join('');
    document.getElementById('forecastKpis').innerHTML = [kpi('⌁','','Historical Demand',number(data.totalUnits),9),kpi('↗','green','Next Month Forecast',number(data.forecast[0].value/540),12),kpi('◷','orange','3-Month Forecast',money(data.forecast.slice(0,3).reduce((sum,item) => sum+item.value,0)),15),kpi('✓','purple','Forecast Accuracy',`${data.accuracy}%`,3)].join('');
    document.getElementById('forecastConfidence').textContent = `${data.accuracy}%`;
  }
  function chart(id,config) { if (charts[id]) charts[id].destroy(); const canvas = document.getElementById(id); if (canvas) charts[id] = new Chart(canvas,config); }
  const chartOptions = (currency = true) => ({responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'#122541',padding:10,callbacks:{label:(ctx) => currency ? money(ctx.raw) : number(ctx.raw)}}},scales:{y:{beginAtZero:true,grid:{color:'#edf1f6'},border:{display:false},ticks:{color:'#98a5b6',callback:(value) => currency ? `${state.currency==='INR'?'₹':'$'}${Math.round(value/1000)}k` : number(value)}},x:{grid:{display:false},border:{display:false},ticks:{color:'#98a5b6'}}}});
  function renderCharts(data) {
    const grouped = groupedData(data);
    const line = {labels:grouped.map((item) => item.month),datasets:[{data:grouped.map((item) => item.sales),backgroundColor:'#2476d9',borderColor:'#1c5fb1',borderRadius:5,borderSkipped:false,maxBarThickness:34}]};
    chart('salesChart',{type:'bar',data:line,options:chartOptions()}); chart('analysisChart',{type:'bar',data:line,options:chartOptions()});
    chart('categoryChart',{type:'doughnut',data:{labels:categories,datasets:[{data:categories.map((category) => { const ratio=products.filter((item) => item[1]===category).reduce((sum,item) => sum+item[2],0); return Math.round(data.totalSales*ratio/products.reduce((sum,item) => sum+item[2],0)); }),backgroundColor:['#2476d9','#159a77','#d6852e','#7665c2'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:'68%',plugins:{legend:{position:'bottom',labels:{boxWidth:10,color:'#728097',font:{size:10}}}}}});
    const labels = [...data.monthly.map((item) => item.month),...data.forecast.map((item) => item.label)];
    chart('demandChart',{type:'line',data:{labels,datasets:[{label:'Historical',data:[...data.monthly.map((item) => item.units),...Array(6).fill(null)],borderColor:'#2476d9',borderWidth:3,tension:.35},{label:'Predicted',data:[...Array(12).fill(null),...data.forecast.map((item) => item.value/540)],borderColor:'#159a77',borderDash:[6,5],borderWidth:3,tension:.35}]},options:chartOptions(false)});
  }
  function renderTables(data) {
    document.getElementById('productsTable').innerHTML = data.products.slice(0,6).map((item,index) => `<tr><td><span class="rank ${index===0?'first':''}">${index+1}</span></td><td><strong>${item.name}</strong></td><td>${number(item.units)}</td><td>${money(item.sales)}</td><td class="positive">↑ ${item.growth}%</td></tr>`).join('');
    document.getElementById('productsGrid').innerHTML = data.products.map((item,index) => `<article class="product-card"><div class="product-top"><div><div class="product-name">${item.name}</div><div class="product-category">${item.category}</div></div><span class="rank ${index===0?'first':''}">${index+1}</span></div><div class="product-value">${money(item.sales)}</div><div class="product-meta"><span>${number(item.units)} units</span><b class="positive">↑ ${item.growth}%</b></div></article>`).join('');
    const max = Math.max(...data.forecast.map((item) => item.value)); document.getElementById('forecastBars').innerHTML = data.forecast.map((item) => `<i style="height:${Math.max(20,item.value/max*100)}%" title="${item.label}: ${money(item.value)}"></i>`).join(''); document.getElementById('forecastTotal').textContent = money(data.forecast.reduce((sum,item) => sum+item.value,0));
  }
  function renderInsights(data) {
    const best=data.products[0],peak=data.monthly.reduce((a,b) => a.sales>b.sales?a:b),first=data.monthly[0].sales,growth=Math.round((data.monthly.at(-1).sales-first)/first*100);
    const items=[['↗','Sales momentum',`Sales ${growth>=0?'increased':'changed'} by ${Math.abs(growth)}% across the selected period.`],['★','Demand leader',`${best.name} has the highest demand with ${number(best.units)} units sold.`],['⌁','Next month signal',`Demand is expected to increase next month, led by ${best.category.toLowerCase()}.`],['▣','Inventory planning',`Increase inventory ahead of ${peak.month}, your strongest sales month.`],['₹','Revenue opportunity',`Bundle ${best.name} with complementary products to lift order value.`],['✦','Growth action','Use the upward trend to expand your best-performing channels.']];
    document.getElementById('insightsGrid').innerHTML = items.map((item) => `<article class="insight-card"><div class="insight-head"><span class="insight-symbol">${item[0]}</span><h4>${item[1]}</h4></div><p>${item[2]}</p></article>`).join(''); document.getElementById('pulseGrowth').textContent = `${growth>=0?'+':''}${growth}%`; document.getElementById('growthBar').style.width = `${Math.max(20,Math.min(96,50+growth))}%`; document.getElementById('pulseHeadline').textContent = `${best.name} is leading`; document.getElementById('pulseText').textContent = `${peak.month} is the strongest month in this view.`;
  }
  function render() { const data=getData(); renderKpis(data); renderTables(data); renderInsights(data); renderCharts(data); const nav=document.querySelector(`[data-view="${state.view}"]`); const navLabel=nav ? nav.textContent.trim() : 'Dashboard'; const setText=(id,value) => { const element=document.getElementById(id); if (element) element.textContent=value; }; setText('breadcrumb',state.view==='dashboard'?'Overview':navLabel); setText('pageEyebrow',state.view==='dashboard'?'OVERVIEW':state.view.toUpperCase()); setText('pageTitle',state.view==='dashboard'?'Your business at a glance':navLabel); setText('pageSubtitle',`${state.category} · ${state.period} view · ${state.year}`); document.querySelectorAll('.view').forEach((view) => view.classList.remove('active-view')); const activeView=document.getElementById(`${state.view}View`); if (activeView) activeView.classList.add('active-view'); }
  const showToast = (message) => { const toast=document.getElementById('appMessage'); toast.textContent=message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'),2600); };
  document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click',() => { state.view=item.dataset.view; document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.toggle('active',nav===item)); render(); document.getElementById('sidebar').classList.remove('open'); }));
  document.querySelectorAll('[data-view-jump]').forEach((item) => item.addEventListener('click',() => document.querySelector(`[data-view="${item.dataset.viewJump}"]`).click()));
  ['yearFilter','categoryFilter','periodFilter'].forEach((id) => document.getElementById(id).addEventListener('change',(event) => { state[id==='yearFilter'?'year':id==='categoryFilter'?'category':'period']=id==='yearFilter'?Number(event.target.value):event.target.value; render(); }));
  document.getElementById('refreshButton').addEventListener('click',() => { state.seed=(state.seed+1)%5; render(); showToast('Demo data refreshed with a new realistic sample.'); });
  document.getElementById('menuButton').addEventListener('click',() => document.getElementById('sidebar').classList.toggle('open'));
  document.getElementById('languageSetting').addEventListener('change',(event) => { document.getElementById('settingsNote').textContent=event.target.value==='en'?'Changes are saved automatically.':'Language preference saved automatically.'; showToast('Language preference updated.'); });
  document.getElementById('currencySetting').addEventListener('change',(event) => { state.currency=event.target.value; render(); showToast('Currency preference updated.'); });
  const loginScreen = document.getElementById('loginScreen');
  const appShell = document.getElementById('appShell');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const passwordInput = document.getElementById('loginPassword');
  const enterWorkspace = (email) => { localStorage.setItem('msmeBiLoggedIn','true'); localStorage.setItem('msmeBiUser',email.split('@')[0]); loginScreen.style.display='none'; appShell.classList.add('logged-in'); };
  document.getElementById('logoutButton').addEventListener('click',() => showToast('Demo mode does not require sign in.'));
  loginForm.addEventListener('submit',(event) => { event.preventDefault(); const email=document.getElementById('loginEmail').value.trim(); if (!email || passwordInput.value.length < 4) { loginError.textContent='Enter a valid email and a password with at least 4 characters.'; return; } loginError.textContent=''; enterWorkspace(email); });
  document.getElementById('passwordToggle').addEventListener('click',() => { const visible=passwordInput.type==='text'; passwordInput.type=visible?'password':'text'; document.getElementById('passwordToggle').textContent=visible?'Show':'Hide'; });
  if (localStorage.getItem('msmeBiLoggedIn') === 'true') enterWorkspace(`${localStorage.getItem('msmeBiUser') || 'business'}@demo.local`);
  render();
})();
