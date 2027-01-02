const Student = require('../models/Student');
const Fee = require('../models/Fee');

// Get Dashboard Summary
const getDashboardSummary = async (req, res) => {
  console.log('ECS UPDATED DASHBOARD CONTROLLER HIT');

  try {
    const [
      totalStudents,
      genderStats,
      courseStats,
      recentAdmissions,
      allFees,
    ] = await Promise.all([
      Student.countDocuments(),

      Student.aggregate([
        {
          $group: {
            _id: '$gender',
            count: { $sum: 1 },
          },
        },
      ]),

      Student.aggregate([
        {
          $group: {
            _id: '$course',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      Student.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('studentId fullName course admissionDate'),

      Fee.find().select(
        'totalFee paidAmount pendingAmount payments status'
      ),
    ]);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let monthlyRevenue = 0;
    let totalCollected = 0;
    let totalPending = 0;
    let totalPaymentRecords = 0;

    allFees.forEach((fee) => {
      totalCollected += Number(fee.paidAmount || 0);
      totalPending += Number(fee.pendingAmount || 0);

      if (Array.isArray(fee.payments)) {
        totalPaymentRecords += fee.payments.length;

        fee.payments.forEach((payment) => {
          const paymentDate = new Date(payment.paymentDate);

          if (
            !Number.isNaN(paymentDate.getTime()) &&
            paymentDate.getMonth() === currentMonth &&
            paymentDate.getFullYear() === currentYear
          ) {
            monthlyRevenue += Number(payment.amount || 0);
          }
        });
      }
    });

    const genderCounts = {
      male: 0,
      female: 0,
      other: 0,
    };

    genderStats.forEach((item) => {
      const gender = String(item._id || '').toLowerCase();

      if (gender === 'male') genderCounts.male = item.count;
      if (gender === 'female') genderCounts.female = item.count;
      if (gender === 'other') genderCounts.other = item.count;
    });

    const studentsByGroup = courseStats.map((item) => ({
      group: item._id || 'Unassigned',
      count: item.count,
      percentage: totalStudents
        ? Number(((item.count / totalStudents) * 100).toFixed(1))
        : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        studentOverview: {
          totalStudents,
          totalMaleStudents: genderCounts.male,
          totalFemaleStudents: genderCounts.female,
          totalOtherStudents: genderCounts.other,
          studentsByGroup,
          recentAdmissions,
        },

        feesOverview: {
          monthlyRevenue,
          totalCollected,
          totalPending,
          totalPaymentRecords,
        },

        unavailableModules: [
          'teachers',
          'attendance',
          'expenses',
        ],
      },
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard summary',
    });
  }
};

module.exports = { getDashboardSummary };
