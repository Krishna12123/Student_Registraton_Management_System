import API_BASE_URL from '../api.js';

const getToken = () => localStorage.getItem('ecs_admin_token');

async function request(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

const calculateSummary = (fees) => {
  const summary = {
    totalExpected: 0,
    totalCollected: 0,
    totalPending: 0,
    overdueFees: 0,
    paidStudents: 0,
    pendingStudents: 0,
  };

  fees.forEach((fee) => {
    summary.totalExpected += Number(fee.totalFee || 0);
    summary.totalCollected += Number(fee.paidAmount || 0);
    summary.totalPending += Number(fee.pendingAmount || 0);

    if (fee.status === 'Paid') summary.paidStudents += 1;
    if (Number(fee.pendingAmount || 0) > 0) summary.pendingStudents += 1;
  });

  return summary;
};

const flattenPayments = (fees) =>
  fees.flatMap((fee) =>
    (fee.payments || []).map((payment) => ({
      ...payment,
      studentId: fee.studentId,
      studentName: fee.student?.fullName || 'Unknown',
      course: fee.course,
      status: 'Paid',
      paymentDate: payment.paymentDate,
    }))
  );

const mapPendingFees = (fees) =>
  fees
    .filter((fee) => Number(fee.pendingAmount || 0) > 0)
    .map((fee) => ({
      studentId: fee.studentId,
      studentName: fee.student?.fullName || 'Unknown',
      course: fee.course,
      totalFees: fee.totalFee,
      remainingAmount: fee.pendingAmount,
      status: fee.status,
      dueDate: 'Not allocated',
    }));

export const FEE_BACKEND_LIMITATIONS = {
  summary: 'Fee summary is calculated from actual fee records.',
  structures: 'Separate course fee structures API is not implemented.',
  installments: 'Individual installment payment allocation is not implemented.',
  payments: 'Payment history is read from recorded fee payments.',
  studentFee: 'Student fee profile uses the student ID endpoint.',
  receipt: 'Receipt download endpoint is not implemented yet.',
};

export const feeService = {
  getAllFees: async () => {
    const result = await request('/fees');
    return result.data || [];
  },

  getStudents: async () => {
    const result = await request('/students');
    return result.students || [];
  },

  createFee: (payload) =>
    request('/fees', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSummary: async () => calculateSummary(await feeService.getAllFees()),

  getStructures: async () => [],

  getInstallments: async () =>
    mapPendingFees(await feeService.getAllFees()),

  getPayments: async () =>
    flattenPayments(await feeService.getAllFees()),

  getStudentFeeProfile: async (studentId) => {
    const result = await request(
      `/fees/student/${encodeURIComponent(studentId)}`
    );
    return result.data;
  },

  recordPayment: (studentId, payment) =>
    request(`/fees/student/${encodeURIComponent(studentId)}/payment`, {
      method: 'POST',
      body: JSON.stringify(payment),
    }),
};
