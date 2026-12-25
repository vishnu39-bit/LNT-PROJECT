function generateId(entities) {
  if (entities.length === 0) return 1;
  const maxId = Math.max(...entities.map((e) => e.id || 0));
  return maxId + 1;
}

module.exports = {
  generateId,
};
