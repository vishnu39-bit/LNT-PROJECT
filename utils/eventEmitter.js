const EventEmitter = require('events');

const events = new EventEmitter();

events.on('orderPlaced', (order) => console.log('Order placed:', order.orderId));
events.on('paymentProcessed', (payment) => console.log('Payment processed:', payment.paymentId, payment.paymentStatus));
events.on('orderCancelled', (order) => console.log('Order cancelled:', order.orderId));
events.on('lowStockDetected', (products) => console.log('Low stock:', products.length, 'item(s)'));

module.exports = events;
