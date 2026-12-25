const express = require('express');
const router = express.Router();
const storage = require('../services/storageService');

router.post('/', async (req, res) => {
  const customers = await storage.readFile('customers.json');
  const customerId = customers.length > 0 ? Math.max(...customers.map((c) => c.customerId)) + 1 : 1;
  const customer = { customerId, ...req.body };
  customers.push(customer);
  await storage.writeFile('customers.json', customers);
  res.status(201).json(customer);
});

router.get('/:id', async (req, res) => {
  const customers = await storage.readFile('customers.json');
  const customer = customers.find((c) => c.customerId == req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(customer);
});

module.exports = router;
