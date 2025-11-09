const express = require('express');
const router = express.Router();
const products = require('./products');
const { calculate } = require('./calculator');

const redSetLock = new Map();
function getHourKey(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  return `${y}-${m}-${d}T${h}Z`;
}

router.get('/products', (req, res) => {
  res.json(products);
});

router.post('/calculate', (req, res) => {
  try {
    const order = req.body || {};
    const redQty = (order.items && order.items['red']) || 0;
    if (redQty > 0) {
      const hourKey = getHourKey();
      if (redSetLock.get(hourKey)) {
        return res.status(400).json({ error: 'Red set already ordered by another customer within this hour. Please try later.' });
      }
      redSetLock.set(hourKey, true);
    }
    const result = calculate(order);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
