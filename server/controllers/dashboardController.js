const Student = require('../models/Student');

// Get Dashboard Summary
const getDashboardSummary = async (req, res) => {
  try {
    const [
      totalStudents,
      genderStats,
      courseStats,
      recentAdmissions,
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
    ]);

    const genderCounts = {
      male: 0,
      female: 0,
      other: 0,
    };

    genderStats.forEach((item) => {
      if (item._id === 'Male') genderCounts.male = item.count;
      if (item._id === 'Female') genderCounts.female = item.count;
      if (item._id === 'Other') genderCounts.other = item.count;
    });

    const studentsByGroup = courseStats.map((item) => ({
      group: item._id,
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
        unavailableModules: [
          'teachers',
          'attendance',
          'fees',
          'expenses',
        ],
      },
    });
  } catch (error) {
    console.error('Dashboard summary error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard summary',
    });
  }
};

module.exports = { getDashboardSummary };
