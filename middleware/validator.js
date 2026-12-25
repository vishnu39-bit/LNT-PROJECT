function validateProduct(req, res, next) {
  const { name, category, price, stockQuantity, status } = req.body;
  if (!name || !category || price == null || price <= 0 || stockQuantity == null || stockQuantity < 0 || !status) {
    return res.status(400).json({ error: 'Invalid product data' });
  }
  next();
}

function validateCartQuantity(req, res, next) {
  const { quantity } = req.body;
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'quantity must be greater than zero' });
  }
  next();
}

function validateOrderItems(req, res, next) {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'items must be a non-empty array' });
  }
  for (const item of items) {
    if (!item.productId || !item.quantity || item.quantity <= 0) {
      return res.status(400).json({ error: 'Each item needs productId and quantity > 0' });
    }
  }
  next();
}

module.exports = { validateProduct, validateCartQuantity, validateOrderItems };
