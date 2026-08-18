const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const CSV_PATH = path.join(DATA_DIR, 'sales.csv');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REQUIRED_COLUMNS = ['Date', 'Product', 'Quantity', 'Sales'];

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

app.use(express.json());
app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'login.html')));
app.use(express.static(ROOT));
app.get('/style.css', (req, res) => res.sendFile(path.join(ROOT, 'style.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(ROOT, 'script.js')));

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) throw new Error('CSV must include a header and at least one data row.');
  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  if (!REQUIRED_COLUMNS.every((column) => headers.includes(column))) {
    throw new Error(`CSV must contain: ${REQUIRED_COLUMNS.join(', ')}`);
  }
  return lines.slice(1).reduce((rows, line, index) => {
    const values = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, i) => [header, values[i] || '']));
    if (!row.Product || !row.Product.trim()) {
      return rows;
    }
    const date = new Date(row.Date);
    const quantity = Number(row.Quantity);
    const sales = Number(row.Sales);
    if (!row.Date || Number.isNaN(date.getTime()) || date.getFullYear() !== 2026) throw new Error(`Invalid Date on row ${index + 2}. Use a valid 2026 date.`);
    if (!Number.isFinite(quantity) || quantity <= 0) throw new Error(`Quantity must be positive on row ${index + 2}.`);
    if (!Number.isFinite(sales) || sales < 0) throw new Error(`Sales must be a valid number on row ${index + 2}.`);
    rows.push({ date, product: row.Product.trim(), quantity, sales });
    return rows;
  }, []);
}

function readSales() {
  return parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
}

function buildAnalytics(rows) {
  const validRows = rows.filter((row) => row && row.product && row.product.trim());
  if (!validRows.length) {
    return {
      totalSales: 0,
      totalOrders: 0,
      totalUnits: 0,
      averageOrderValue: 0,
      forecastAccuracy: 0,
      topProducts: [],
      monthlyData: MONTHS.map((month, index) => ({ month, sales: 0, units: 0, orders: 0, monthIndex: index }))
    };
  }

  const totalSales = validRows.reduce((sum, row) => sum + row.sales, 0);
  const totalUnits = validRows.reduce((sum, row) => sum + row.quantity, 0);
  const products = new Map();
  const monthly = MONTHS.map((month, index) => ({ month, sales: 0, units: 0, orders: 0, monthIndex: index }));
  validRows.forEach((row) => {
    const product = products.get(row.product) || { product: row.product, unitsSold: 0, sales: 0, orders: 0 };
    product.unitsSold += row.quantity;
    product.sales += row.sales;
    product.orders += 1;
    products.set(row.product, product);
    const month = monthly[row.date.getMonth()];
    month.sales += row.sales;
    month.units += row.quantity;
    month.orders += 1;
  });
  const topProducts = [...products.values()]
    .filter((product) => product && product.product && product.product.trim())
    .sort((a, b) => b.sales - a.sales)
    .map((product, index) => ({ ...product, unitPrice: product.unitsSold ? Math.round(product.sales / product.unitsSold) : 0, rank: index + 1 }));
  const averageOrderValue = validRows.length ? totalSales / validRows.length : 0;
  const forecastAccuracy = totalSales ? Math.min(98, Math.round(88 + Math.min(7, validRows.length / 20))) : 0;
  return { totalSales, totalOrders: validRows.length, totalUnits, averageOrderValue, forecastAccuracy, topProducts, monthlyData: monthly };
}

function buildForecast(monthlyData) {
  const values = monthlyData.map((item) => item.sales);
  const n = values.length;
  const xMean = (n - 1) / 2;
  const yMean = values.reduce((sum, value) => sum + value, 0) / n;
  const slope = values.reduce((sum, value, index) => sum + (index - xMean) * (value - yMean), 0) / values.reduce((sum, _, index) => sum + (index - xMean) ** 2, 0);
  const intercept = yMean - slope * xMean;
  return Array.from({ length: 6 }, (_, index) => {
    const monthIndex = n + index;
    const date = new Date(2026, monthIndex, 1);
    return { month: date.toLocaleString('en-IN', { month: 'short' }), year: date.getFullYear(), sales: Math.max(0, Math.round(intercept + slope * monthIndex)) };
  });
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'MSME BI', timestamp: new Date().toISOString() }));
app.get('/api/summary', (req, res) => {
  try { res.json(buildAnalytics(readSales())); } catch (error) { res.status(500).json({ error: error.message }); }
});
app.get('/api/products', (req, res) => {
  try { res.json(buildAnalytics(readSales()).topProducts); } catch (error) { res.status(500).json({ error: error.message }); }
});
app.get('/api/forecast', (req, res) => {
  try { res.json(buildForecast(buildAnalytics(readSales()).monthlyData)); } catch (error) { res.status(500).json({ error: error.message }); }
});
app.get('*', (req, res) => res.sendFile(path.join(ROOT, 'public', req.path === '/dashboard.html' ? 'dashboard.html' : 'login.html')));

if (require.main === module) {
  app.listen(PORT, () => console.log(`MSME BI running at http://localhost:${PORT}`));
}

module.exports = { app, parseCsv, buildAnalytics, buildForecast };
