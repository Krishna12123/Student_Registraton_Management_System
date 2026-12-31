import { useState, useEffect, useCallback, useMemo } from 'react';
import { feeService, FEE_BACKEND_LIMITATIONS } from '../../services/fees/feeService.js';

export function useFees() {
  const [students, setStudents] = useState([]);
  const [structures, setStructures] = useState([]);
  const [installments, setInstallments] = useState([]);
  const [payments, setPayments] = useState([]);

  const [summary, setSummary] = useState({
    totalExpected: 0,
    totalCollected: 0,
    totalPending: 0,
    overdueFees: 0,
    paidStudents: 0,
    pendingStudents: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchFees = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [sumRes, structRes, instRes, payRes, studentsRes] =
        await Promise.all([
          feeService.getSummary(),
          feeService.getStructures(),
          feeService.getInstallments(),
          feeService.getPayments(),
          feeService.getStudents(),
        ]);

      if (sumRes) setSummary(sumRes);

      setStructures(Array.isArray(structRes) ? structRes : []);
      setInstallments(Array.isArray(instRes) ? instRes : []);
      setPayments(Array.isArray(payRes) ? payRes : []);
      setStudents(Array.isArray(studentsRes) ? studentsRes : []);
    } catch (err) {
      setStructures([]);
      setInstallments([]);
      setPayments([]);
      setStudents([]);
      setError(
        err?.status === 404
          ? FEE_BACKEND_LIMITATIONS.summary
          : err?.message || 'Unable to load fee records from the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFees();
  }, [fetchFees]);

  const createFee = useCallback(async (payload) => {
    const result = await feeService.createFee(payload);
    await fetchFees();
    return result;
  }, [fetchFees]);

  const recordPayment = useCallback(async (studentId, payment) => {
    const result = await feeService.recordPayment(studentId, payment);
    await fetchFees();
    return result;
  }, [fetchFees]);

  const filteredStructures = useMemo(
    () =>
      structures.filter((s) => {
        const matchCourse =
          courseFilter === 'All' || s.courseName === courseFilter;
        const matchSession =
          sessionFilter === 'All' || s.academicSession === sessionFilter;

        return matchCourse && matchSession;
      }),
    [structures, courseFilter, sessionFilter]
  );

  const filteredInstallments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return installments.filter((i) => {
      const matchSearch =
        !q ||
        (i.studentName || '').toLowerCase().includes(q) ||
        (i.studentId || '').toLowerCase().includes(q);

      const matchCourse =
        courseFilter === 'All' || i.course === courseFilter;

      const matchStatus =
        statusFilter === 'All' || i.status === statusFilter;

      return matchSearch && matchCourse && matchStatus;
    });
  }, [installments, searchQuery, courseFilter, statusFilter]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return payments.filter((p) => {
      const matchSearch =
        !q ||
        (p.studentName || '').toLowerCase().includes(q) ||
        (p.studentId || '').toLowerCase().includes(q) ||
        (p.transactionId || '').toLowerCase().includes(q);

      const matchCourse =
        courseFilter === 'All' || p.course === courseFilter;

      const matchStatus =
        statusFilter === 'All' || p.status === statusFilter;

      return matchSearch && matchCourse && matchStatus;
    });
  }, [payments, searchQuery, courseFilter, statusFilter]);

  return {
    students,
    summary,
    structures: filteredStructures,
    installments: filteredInstallments,
    payments: filteredPayments,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    courseFilter,
    setCourseFilter,
    sessionFilter,
    setSessionFilter,
    statusFilter,
    setStatusFilter,
    fetchFees,
    createFee,
    recordPayment,
  };
}
