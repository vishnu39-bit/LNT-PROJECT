const express = require('express');
const router = express.Router();
const storage = require('../services/storageService');
const { validateProduct } = require('../middleware/validator');

router.get('/', async (req, res) => {
  const products = await storage.readFile('products.json');
  if (req.query.category) {
    const filtered = products.filter((p) => p.category === req.query.category);
    return res.json(filtered);
  }
  res.json(products);
});

router.get('/:id', async (req, res) => {
  const products = await storage.readFile('products.json');
  const product = products.find((p) => p.productId == req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

router.post('/', validateProduct, async (req, res) => {
  const products = await storage.readFile('products.json');
  const productId = products.length > 0 ? Math.max(...products.map((p) => p.productId)) + 1 : 1;
  const product = { productId, ...req.body };
  products.push(product);
  await storage.writeFile('products.json', products);
  res.status(201).json(product);
});

router.put('/:id', validateProduct, async (req, res) => {
  const products = await storage.readFile('products.json');
  const index = products.findIndex((p) => p.productId == req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  products[index] = { ...products[index], ...req.body, productId: products[index].productId };
  await storage.writeFile('products.json', products);
  res.json(products[index]);
});

module.exports = router;
