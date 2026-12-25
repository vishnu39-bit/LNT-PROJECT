const express = require('express');
const router = express.Router();
const storage = require('../services/storageService');
const { validateOrderItems } = require('../middleware/validator');
const { validateStock, deductStock, restoreStock, getLowStock } = require('../services/inventoryService');
const { calculateCartTotal } = require('../services/pricingService');
const eventEmitter = require('../utils/eventEmitter');

router.get('/', async (req, res) => {
  const orders = await storage.readFile('orders.json');
  if (req.query.status) {
    return res.json(orders.filter((o) => o.status === req.query.status));
  }
  res.json(orders);
});

router.get('/:id', async (req, res) => {
  const orders = await storage.readFile('orders.json');
  const order = orders.find((o) => o.orderId == req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

router.get('/customer/:customerId', async (req, res) => {
  const orders = await storage.readFile('orders.json');
  const customerOrders = orders.filter((o) => o.customerId == req.params.customerId);
  res.json(customerOrders);
});

router.post('/', validateOrderItems, async (req, res) => {
  const { customerId, items } = req.body;
  const products = await storage.readFile('products.json');
  const orders = await storage.readFile('orders.json');

  const stockCheck = validateStock(products, items);
  if (!stockCheck) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  const orderItems = items.map((item) => {
    const product = products.find((p) => p.productId == item.productId);
    return { productId: item.productId, quantity: item.quantity, price: product.price };
  });
  const totalAmount = calculateCartTotal(orderItems);

  const orderId = orders.length > 0 ? Math.max(...orders.map((o) => o.orderId)) + 1 : 1;
  const order = {
    orderId,
    customerId,
    items: orderItems,
    totalAmount,
    orderDate: new Date().toISOString(),
    status: 'confirmed',
  };
  orders.push(order);
  await storage.writeFile('orders.json', orders);

  deductStock(products, items);
  await storage.writeFile('products.json', products);

  eventEmitter.emit('orderPlaced', order);
  const lowStock = getLowStock(products);
  if (lowStock.length > 0) {
    eventEmitter.emit('lowStockDetected', lowStock);
  }

  res.status(201).json(order);
});

router.patch('/:id/cancel', async (req, res) => {
  const orders = await storage.readFile('orders.json');
  const products = await storage.readFile('products.json');

  const orderIndex = orders.findIndex((o) => o.orderId == req.params.id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = orders[orderIndex];
  if (order.status === 'cancelled') {
    return res.status(400).json({ error: 'Order is already cancelled' });
  }

  restoreStock(products, order.items);
  await storage.writeFile('products.json', products);

  order.status = 'cancelled';
  await storage.writeFile('orders.json', orders);

  eventEmitter.emit('orderCancelled', order);
  res.json(order);
});

module.exports = router;
