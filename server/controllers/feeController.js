const Fee = require('../models/Fee');
const Student = require('../models/Student');
const { randomUUID } = require('crypto');
const PDFDocument = require('pdfkit');

// Create Fee Record
const createFee = async (req, res) => {
  try {
    const {
      studentId,
      totalFee,
      installments = [],
    } = req.body;

    if (!studentId || totalFee === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Student ID and total fee are required',
      });
    }

    if (!Number.isFinite(Number(totalFee)) || Number(totalFee) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Total fee must be a valid positive amount',
      });
    }

    if (!Array.isArray(installments)) {
      return res.status(400).json({
        success: false,
        message: 'Installments must be an array',
      });
    }

    for (const item of installments) {
      if (
        !item ||
        !Number.isFinite(Number(item.amount)) ||
        Number(item.amount) <= 0 ||
        !item.dueDate ||
        Number.isNaN(new Date(item.dueDate).getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: 'Each installment needs a positive amount and valid due date',
        });
      }
    }

    const installmentTotal = installments.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    if (
      installments.length > 0 &&
      Math.abs(installmentTotal - Number(totalFee)) > 0.01
    ) {
      return res.status(400).json({
        success: false,
        message: 'Installment total must equal the total course fee',
      });
    }

    const student = await Student.findOne({ studentId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const existingFee = await Fee.findOne({ student: student._id });

    if (existingFee) {
      return res.status(409).json({
        success: false,
        message: 'Fee record already exists for this student',
      });
    }

    const fee = await Fee.create({
      student: student._id,
      studentId: student.studentId,
      course: student.course,
      batch: student.batch,
      totalFee: Number(totalFee),
      paidAmount: 0,
      pendingAmount: Number(totalFee),
      installments: installments.map((item) => ({
        amount: Number(item.amount),
        dueDate: item.dueDate,
      })),
      status: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Fee record created successfully',
      data: fee,
    });
  } catch (error) {
    console.error('Create fee error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to create fee record',
    });
  }
};

// Get All Fee Records
const getAllFees = async (req, res) => {
  try {
    const fees = await Fee.find()
      .populate('student', 'fullName mobileNumber')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: fees.length,
      data: fees,
    });
  } catch (error) {
    console.error('Get fees error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch fee records',
    });
  }
};

// Get Fee by Student ID
const getStudentFee = async (req, res) => {
  try {
    const fee = await Fee.findOne({
      studentId: req.params.studentId,
    }).populate('student', 'fullName mobileNumber course batch');

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee record not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: fee,
    });
  } catch (error) {
    console.error('Get student fee error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch student fee',
    });
  }
};

const recordPayment = async (req, res) => {
  try {
    const { amount, paymentMethod, transactionId = '', remarks = '' } = req.body;
    const { studentId } = req.params;

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid positive payment amount',
      });
    }

    if (
      typeof transactionId !== 'string' ||
      typeof remarks !== 'string' ||
      transactionId.length > 100 ||
      remarks.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID or remarks length',
      });
    }

    const allowedMethods = ['Cash', 'UPI', 'Bank Transfer', 'Card'];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method',
      });
    }

    const fee = await Fee.findOne({ studentId });

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee record not found',
      });
    }

    if (paymentAmount > fee.pendingAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment cannot exceed pending fee',
      });
    }

    const receiptNumber = `ECS-${new Date().getFullYear()}-${randomUUID()}`;

    fee.payments.push({
      receiptNumber,
      amount: paymentAmount,
      paymentMethod,
      transactionId,
      remarks,
      paymentDate: new Date(),
    });

    fee.paidAmount += paymentAmount;
    fee.pendingAmount = Math.max(0, fee.totalFee - fee.paidAmount);

    fee.status =
      fee.pendingAmount === 0
        ? 'Paid'
        : fee.paidAmount > 0
          ? 'Partial'
          : 'Pending';

    await fee.save();

    return res.status(200).json({
      success: true,
      message: 'Payment recorded successfully',
      data: fee,
    });
  } catch (error) {
    console.error('Record payment error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to record payment',
    });
  }
};


// Download Fee Receipt PDF
const downloadReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;

    const fee = await Fee.findOne({
      'payments.receiptNumber': receiptNumber,
    }).populate('student', 'fullName mobileNumber');

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Receipt not found',
      });
    }

    const payment = fee.payments.find(
      (item) => item.receiptNumber === receiptNumber
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Receipt not found',
      });
    }

    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Receipt-${receiptNumber}.pdf"`
    );

    doc.pipe(res);

    doc.fontSize(22).text('ECS COACHING CLASSES', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(16).text('FEE PAYMENT RECEIPT', { align: 'center' });
    doc.moveDown();

    doc.fontSize(11);
    doc.text(`Receipt Number: ${payment.receiptNumber}`);
    doc.text(`Payment Date: ${new Date(payment.paymentDate).toLocaleDateString('en-IN')}`);
    doc.moveDown();

    doc.fontSize(13).text('STUDENT DETAILS');
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Student Name: ${fee.student?.fullName || 'N/A'}`);
    doc.text(`Student ID: ${fee.studentId}`);
    doc.text(`Mobile: ${fee.student?.mobileNumber || 'N/A'}`);
    doc.text(`Course: ${fee.course}`);
    doc.text(`Batch: ${fee.batch}`);
    doc.moveDown();

    doc.fontSize(13).text('PAYMENT DETAILS');
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Amount Paid: Rs. ${payment.amount.toFixed(2)}`);
    doc.text(`Payment Method: ${payment.paymentMethod}`);
    doc.text(`Transaction ID: ${payment.transactionId || 'N/A'}`);
    doc.text(`Remarks: ${payment.remarks || 'N/A'}`);
    doc.moveDown();

    doc.fontSize(13).text('FEE SUMMARY');
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Total Course Fee: Rs. ${fee.totalFee.toFixed(2)}`);
    doc.text(`Total Paid: Rs. ${fee.paidAmount.toFixed(2)}`);
    doc.text(`Pending Amount: Rs. ${fee.pendingAmount.toFixed(2)}`);
    doc.moveDown(2);

    doc.fontSize(10).text('Thank you for your payment.', { align: 'center' });
    doc.text('ECS Coaching Classes', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Download receipt error:', error.message);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate receipt',
      });
    }

    res.end();
  }
};
module.exports = { createFee, getAllFees, getStudentFee, recordPayment, downloadReceipt };






