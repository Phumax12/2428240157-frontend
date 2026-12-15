const Counter = require('../models/counterModel');

async function nextSequence(counterId, Model, field, prefix) {
  const existingValues = await Model.distinct(field);
  const pattern = new RegExp(`^${prefix}(\\d+)$`, 'i');
  const highestExisting = existingValues.reduce((highest, value) => {
    const match = String(value).match(pattern);
    const sequence = match ? Number(match[1]) : 0;
    return Number.isSafeInteger(sequence) ? Math.max(highest, sequence) : highest;
  }, 0);

  await Counter.updateOne(
    { _id: counterId },
    { $max: { sequence: highestExisting } },
    { upsert: true }
  );
  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true }
  );

  return `${prefix}${String(counter.sequence).padStart(4, '0')}`;
}

module.exports = nextSequence;