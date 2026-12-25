const express = require('express');
const router = express.Router();
const storage = require('../services/storageService');
const { simulatePayment } = require('../services/paymentService');
const eventEmitter = require('../utils/eventEmitter');

router.post('/', async (req, res) => {
  const { orderId, method } = req.body;
  const orders = await storage.readFile('orders.json');
  const payments = await storage.readFile('payments.json');

  const order = orders.find((o) => o.orderId == orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const paymentId = payments.length > 0 ? Math.max(...payments.map((p) => p.paymentId)) + 1 : 1;
  const result = simulatePayment(order.totalAmount);
  const paymentStatus = result.success ? 'success' : 'failed';

  const payment = {
    paymentId,
    orderId,
    amount: order.totalAmount,
    method,
    paymentStatus,
    transactionReference: result.transactionReference,
  };
  payments.push(payment);
  await storage.writeFile('payments.json', payments);

  eventEmitter.emit('paymentProcessed', payment);

  if (!result.success) {
    return res.status(400).json({ error: 'Payment failed', payment });
  }

  res.json(payment);
});

router.get('/order/:orderId', async (req, res) => {
  const payments = await storage.readFile('payments.json');
  const payment = payments.find((p) => p.orderId == req.params.orderId);
  if (!payment) {
    return res.status(404).json({ error: 'Payment not found' });
  }
  res.json(payment);
});

module.exports = router;
