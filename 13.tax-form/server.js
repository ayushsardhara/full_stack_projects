// server.js
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

function parseAmount(value) {
  if (typeof value !== 'string') return NaN;
  const trimmed = value.trim();
  if (trimmed === '') return NaN;
  const normalized = trimmed.replace(/,/g, '').replace(/\s+/g, '');
  const num = Number(normalized);
  return Number.isFinite(num) ? num : NaN;
}

app.get('/', (req, res) => {
  res.render('form', { data: { source1: '', source2: '' }, errors: {} });
});

app.post('/calculate', (req, res) => {
  const { source1 = '', source2 = '' } = req.body;
  const data = { source1, source2 };
  const errors = {};

  const num1 = parseAmount(source1);
  const num2 = parseAmount(source2);

  if (!Number.isFinite(num1) || num1 < 0) errors.source1 = 'Invalid Source 1 income.';
  if (!Number.isFinite(num2) || num2 < 0) errors.source2 = 'Invalid Source 2 income.';

  if (Object.keys(errors).length > 0)
    return res.status(400).render('form', { data, errors });

  const total = num1 + num2;

  const fmt = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  res.render('result', {
    source1: fmt.format(num1),
    source2: fmt.format(num2),
    total: fmt.format(total),
  });
});

app.listen(PORT, () => console.log(`Server running → http://localhost:${PORT}`));
