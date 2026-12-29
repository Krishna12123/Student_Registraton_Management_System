/**
 * Centralized mock data matching the backend contract in dashbardBackend.md.
 * Replace these objects with API responses from client/src/services/api.js
 * when connecting to the backend.
 */

export const DASHBOARD_SUMMARY_MOCK = {
  kpis: {
    totalStudents: {
      value: 5690,
      change: '↑ 10% this month',
    },
    totalTeachers: {
      value: 200,
      change: '↑ 5 new hires',
    },
    monthlyRevenue: {
      value: 45000,
      currency: 'USD',
      change: '↑ $5,000 from last month',
    },
    netProfit: {
      value: 15000,
      currency: 'USD',
      change: '↑ $500 this month',
    },
  },
  studentOverview: {
    attendanceByDay: [
      { day: 'Sun', percentage: 85 },
      { day: 'Mon', percentage: 80 },
      { day: 'Tue', percentage: 83 },
      { day: 'Wed', percentage: 76 },
      { day: 'Thu', percentage: 79 },
    ],
    totalMaleStudents: 3040,
    totalFemaleStudents: 2650,
    studentsByGroup: [
      { group: 'Science', count: 3000, percentage: 53 },
      { group: 'Commerce', count: 1440, percentage: 25 },
      { group: 'Arts', count: 1250, percentage: 22 },
    ],
  },
  paymentsOverview: {
    pendingPayments: 7000,
    amountCollectedThisMonth: 45000,
    paymentStatus: {
      paidPercentage: 70,
      unpaidPercentage: 30,
    },
  },
  profitOverview: {
    profitThisMonth: 45000,
    expensesThisMonth: [
      { category: 'Salaries', percentage: 60, amount: 9000 },
      { category: 'Utilities', percentage: 20, amount: 3000 },
      { category: 'Miscellaneous', percentage: 20, amount: 3000 },
    ],
  },
  teachersOverview: {
    totalTeachers: 200,
    salaryDistributed: 14000,
    recentlyHired: 5,
    topTeachers: [
      { id: 't_01', name: 'Mr. Wilson', rating: 4.9 },
      { id: 't_02', name: 'Mr. Abdullah', rating: 4.7 },
      { id: 't_03', name: 'Fatema Begum', rating: 4.6 },
    ],
    salaryStatistics: {
      paidPercentage: 85,
      unpaidPercentage: 35,
    },
  },
};

export const COURSES_MOCK = [
  {
    id: 'science',
    name: 'Science',
    batches: ['Morning (8:00 AM)', 'Afternoon (2:00 PM)', 'Evening (5:30 PM)'],
  },
  {
    id: 'commerce',
    name: 'Commerce',
    batches: ['Morning (9:00 AM)', 'Afternoon (1:30 PM)', 'Weekend Batch'],
  },
  {
    id: 'arts',
    name: 'Arts & Humanities',
    batches: ['Morning (10:00 AM)', 'Evening (4:30 PM)'],
  },
  {
    id: 'computer',
    name: 'Computer Science',
    batches: ['Morning (8:30 AM)', 'Evening (6:00 PM)', 'Weekend Batch'],
  },
];
