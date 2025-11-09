const products = require('./products');
const priceMap = products.reduce((acc, p) => ({ ...acc, [p.id]: p.price }), {});

function calculate(order) {
  const items = order.items || {};
  let totalBefore = 0;
  const itemDiscounts = [];

  // Total before discount
  for (const [id, qty] of Object.entries(items)) {
    const p = priceMap[id];
    if (!p) throw new Error(`Unknown product ${id}`);
    if (qty <= 0) continue;
    totalBefore += p * qty;
  }

  // Item discount
  const pairDiscountable = ['orange', 'pink', 'green'];
  let totalPairDiscount = 0;
  for (const id of pairDiscountable) {
    const qty = items[id] || 0;
    if (qty <= 1) continue;
    const pairs = Math.trunc(qty / 2);
    const unitPrice = priceMap[id];
    const pairSubtotal = 2 * unitPrice;
    const discountPerPair = pairSubtotal * 0.05;
    const discountForId = discountPerPair * pairs;
    if (discountForId > 0) {
      itemDiscounts.push({ id, qty, discountAmount: round(discountForId), description: `${pairs} pair(s) of ${id} => 5% off each pair` });
      totalPairDiscount += discountForId;
    }
  }

  // Member discount
  const subtotalAfterItemDiscounts = totalBefore - totalPairDiscount;
  let memberDiscount = 0;
  if (order.memberCard && order.memberCard.trim() !== '') {
    memberDiscount = round(subtotalAfterItemDiscounts * 0.10);
  }

  // Total after discount
  const finalTotal = round(subtotalAfterItemDiscounts - memberDiscount);

  return {
    totalBefore: round(totalBefore),
    itemDiscounts: itemDiscounts.map(d => ({ ...d, discountAmount: round(d.discountAmount) })),
    totalItemDiscount: round(totalPairDiscount),
    memberDiscount: round(memberDiscount),
    finalTotal
  };
}

function round(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

module.exports = { calculate, round };
