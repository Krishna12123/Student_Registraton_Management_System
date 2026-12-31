require('dotenv').config();

const mongoose = require('mongoose');
const { randomUUID } = require('crypto');
const Fee = require('../models/Fee');

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const fees = await Fee.find({ 'payments.0': { $exists: true } });

    let updated = 0;

    for (const fee of fees) {
      let changed = false;

      for (const payment of fee.payments) {
        if (!payment.receiptNumber) {
          payment.receiptNumber = `ECS-${new Date().getFullYear()}-${randomUUID()}`;
          changed = true;
          updated++;
          console.log(`Receipt assigned for student ${fee.studentId}`);
        }
      }

      if (changed) {
        await fee.save();
      }
    }

    console.log(`Migration complete. Payments updated: ${updated}`);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
