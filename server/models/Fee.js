const mongoose = require('mongoose');

const installmentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    dueDate: { type: Date, required: true },
    paidAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
    },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const paymentSchema = new mongoose.Schema(
  {
    receiptNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    amount: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Card'],
      required: true,
    },
    transactionId: { type: String, trim: true, default: '' },
    remarks: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    studentId: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    batch: { type: String, required: true, trim: true },
    totalFee: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    pendingAmount: { type: Number, default: 0, min: 0 },
    installments: { type: [installmentSchema], default: [] },
    payments: { type: [paymentSchema], default: [] },
    status: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

feeSchema.index({ student: 1 }, { unique: true });

const Fee = mongoose.model('Fee', feeSchema);

module.exports = Fee;
