function simulatePayment() {
  const success = Math.random() < 0.9;
  return {
    success,
    transactionReference: success ? 'TXN-' + Math.floor(Math.random() * 1000000) : null,
  };
}

module.exports = { simulatePayment };
