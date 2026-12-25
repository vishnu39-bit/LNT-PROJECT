function calculateItemTotal(price, quantity) {
  return price * quantity;
}

function calculateCartTotal(items) {
  return items.reduce((sum, item) => sum + calculateItemTotal(item.price, item.quantity), 0);
}

module.exports = {
  calculateItemTotal,
  calculateCartTotal,
};
