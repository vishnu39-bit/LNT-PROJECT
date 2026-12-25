const express = require('express');
const router = express.Router();
const storage = require('../services/storageService');
const { validateCartQuantity } = require('../middleware/validator');
const { calculateCartTotal } = require('../services/pricingService');

router.get('/:customerId', async (req, res) => {
  const carts = await storage.readFile('carts.json');
  let cart = carts.find((c) => c.customerId == req.params.customerId);
  if (!cart) {
    cart = {
      cartId: Number(req.params.customerId),
      customerId: Number(req.params.customerId),
      items: [],
      totalAmount: 0,
      updatedAt: new Date().toISOString(),
    };
  }
  res.json(cart);
});

router.post('/:customerId/items', validateCartQuantity, async (req, res) => {
  const carts = await storage.readFile('carts.json');
  const products = await storage.readFile('products.json');
  const { productId, quantity } = req.body;

  const product = products.find((p) => p.productId == productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  let cart = carts.find((c) => c.customerId == req.params.customerId);
  if (!cart) {
    cart = {
      cartId: Number(req.params.customerId),
      customerId: Number(req.params.customerId),
      items: [],
      totalAmount: 0,
      updatedAt: new Date().toISOString(),
    };
    carts.push(cart);
  }

  const existingItem = cart.items.find((i) => i.productId == productId);
  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({ productId, quantity: Number(quantity), price: product.price });
  }

  cart.totalAmount = calculateCartTotal(cart.items);
  cart.updatedAt = new Date().toISOString();
  await storage.writeFile('carts.json', carts);
  res.json(cart);
});

router.put('/:customerId/items/:productId', validateCartQuantity, async (req, res) => {
  const carts = await storage.readFile('carts.json');
  const { quantity } = req.body;

  const cart = carts.find((c) => c.customerId == req.params.customerId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  const item = cart.items.find((i) => i.productId == req.params.productId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  item.quantity = Number(quantity);
  cart.totalAmount = calculateCartTotal(cart.items);
  cart.updatedAt = new Date().toISOString();
  await storage.writeFile('carts.json', carts);
  res.json(cart);
});

router.delete('/:customerId/items/:productId', async (req, res) => {
  const carts = await storage.readFile('carts.json');

  const cart = carts.find((c) => c.customerId == req.params.customerId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  cart.items = cart.items.filter((i) => i.productId != req.params.productId);
  cart.totalAmount = calculateCartTotal(cart.items);
  cart.updatedAt = new Date().toISOString();
  await storage.writeFile('carts.json', carts);
  res.json(cart);
});

module.exports = router;
