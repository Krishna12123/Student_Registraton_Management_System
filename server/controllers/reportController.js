const Fee = require('../models/Fee');
const Student = require('../models/Student');

// 1. Monthly Fee Collection Report
const getMonthlyFeeCollection = async (req, res) => {
  try {
    const result = await Fee.aggregate([
      { $unwind: '$payments' },
      {
        $group: {
          _id: {
            year: { $year: '$payments.paymentDate' },
            month: { $month: '$payments.paymentDate' },
          },
          totalCollection: { $sum: '$payments.amount' },
          paymentCount: { $sum: 1 },
          students: { $addToSet: '$student' },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      {
        $project: {
          _id: 0,
          month: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          totalCollection: 1,
          paymentCount: 1,
          studentCount: { $size: '$students' },
        },
      },
    ]);

    res.json({ success: true, records: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Pending Fees Report
const getPendingFees = async (req, res) => {
  try {
    const fees = await Fee.find({ pendingAmount: { $gt: 0 } })
      .populate('student', 'fullName mobileNumber')
      .sort({ pendingAmount: -1 });

    const records = fees.map((fee) => ({
      studentId: fee.studentId,
      studentName: fee.student?.fullName || 'Unknown',
      course: fee.course,
      pendingAmount: fee.pendingAmount,
      dueDate: fee.installments
        .filter((item) => item.status !== 'Paid')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0]?.dueDate || null,
      status: fee.status,
    }));

    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Course-Wise Students Report
const getCourseWiseStudents = async (req, res) => {
  try {
    const records = await Student.aggregate([
      {
        $group: {
          _id: '$course',
          totalStudents: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          courseId: '$_id',
          courseName: '$_id',
          totalStudents: 1,
          activeStudents: '$totalStudents',
          inactiveStudents: { $literal: 0 },
        },
      },
    ]);

    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Student Admission Report
const getAdmissions = async (req, res) => {
  try {
    const students = await Student.find()
      .sort({ admissionDate: -1 });

    const records = students.map((student) => ({
      studentId: student.studentId,
      studentName: student.fullName,
      course: student.course,
      admissionDate: student.admissionDate,
      admissionStatus: 'Active',
    }));

    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMonthlyFeeCollection,
  getPendingFees,
  getCourseWiseStudents,
  getAdmissions,
};
