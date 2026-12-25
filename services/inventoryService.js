function validateStock(products, items) {
  for (const item of items) {
    const product = products.find((p) => p.productId == item.productId);
    if (!product || product.stockQuantity < item.quantity) {
      return false;
    }
  }
  return true;
}

function deductStock(products, items) {
  for (const item of items) {
    const product = products.find((p) => p.productId == item.productId);
    if (product) product.stockQuantity -= item.quantity;
  }
}

function restoreStock(products, items) {
  for (const item of items) {
    const product = products.find((p) => p.productId == item.productId);
    if (product) product.stockQuantity += item.quantity;
  }
}

function getLowStock(products) {
  return products.filter((p) => p.status === 'active' && p.stockQuantity <= 5);
}

module.exports = { validateStock, deductStock, restoreStock, getLowStock };
