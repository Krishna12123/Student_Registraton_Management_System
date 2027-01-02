import { useState, useEffect, useMemo, useCallback } from 'react';
import { studentService } from '../../services/students/studentService.js';

const PAGE_SIZE = 6;

export function useStudents(token) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [sortBy, setSortBy] = useState('admissionDate-desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, [token]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getAll(token);
      const list = Array.isArray(data) ? data : data?.students || [];
      setStudents(list);
    } catch (err) {
      setStudents([]);
      setError(
        err?.status === 404
          ? 'Student API endpoint (GET /api/students) is not available on the backend.'
          : err?.message || 'Unable to load students from the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Reset page when filters/search/sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, courseFilter, sortBy]);

  const stats = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => (s.status || 'Active') === 'Active').length;
    const inactive = students.filter((s) => s.status === 'Inactive').length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recent = students.filter((s) => {
      if (!s.admissionDate) return false;
      const d = new Date(s.admissionDate);
      return !Number.isNaN(d.getTime()) && d >= thirtyDaysAgo;
    }).length;

    return { total, active, inactive, recent };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = students.filter((s) => {
      const name = (s.fullName || '').toLowerCase();
      const id = (s.studentId || '').toLowerCase();
      const matchesSearch = !q || name.includes(q) || id.includes(q);
      const status = s.status || 'Active';
      const matchesStatus = statusFilter === 'All' || status === statusFilter;
      const matchesCourse = courseFilter === 'All' || s.course === courseFilter;
      return matchesSearch && matchesStatus && matchesCourse;
    });

    const [field, direction] = sortBy.split('-');
    const dir = direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      const valA = (a[field] || '').toString().toLowerCase();
      const valB = (b[field] || '').toString().toLowerCase();
      if (valA < valB) return -1 * dir;
      if (valA > valB) return 1 * dir;
      return 0;
    });
  }, [students, searchQuery, statusFilter, courseFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  const createStudent = useCallback(
    async (payload) => {
      try {
        const response = await studentService.create(payload, token);
        showNotification('success', 'Student registered successfully.');
        await fetchStudents();
        return { ok: true, data: response };
      } catch (err) {
        const msg = err?.message || 'Failed to register student.';
        showNotification('error', msg);
        return { ok: false, error: msg };
      }
    },
    [fetchStudents, showNotification, token]
  );
  const updateStudent = useCallback(
    async (studentId, payload) => {
      try {
        await studentService.update(studentId, payload, token);
        showNotification('success', 'Student details updated successfully.');
        await fetchStudents();
        return { ok: true };
      } catch (err) {
        const msg =
          err?.status === 404
            ? 'Update endpoint (PUT /api/students/:id) is not implemented in the backend.'
            : err?.message || 'Failed to update student details.';
        showNotification('error', msg);
        return { ok: false, error: msg };
      }
    },
    [fetchStudents, showNotification, token]
  );

  const deactivateStudent = useCallback(
    async (studentId) => {
      try {
        await studentService.deactivate(studentId, token);
        showNotification('success', `Student ${studentId} has been deactivated.`);
        await fetchStudents();
        return { ok: true };
      } catch (err) {
        const msg =
          err?.status === 404
            ? 'Deactivation endpoint (PATCH /api/students/:id/status) is not implemented in the backend.'
            : err?.message || 'Failed to deactivate student.';
        showNotification('error', msg);
        return { ok: false, error: msg };
      }
    },
    [fetchStudents, showNotification, token]
  );

  const deleteStudent = useCallback(
    async (studentId) => {
      try {
        await studentService.remove(studentId, token);
        showNotification('success', `Student ${studentId} has been deleted.`);
        await fetchStudents();
        return { ok: true };
      } catch (err) {
        const msg =
          err?.status === 404
            ? 'Delete endpoint (DELETE /api/students/:id) is not implemented in the backend.'
            : err?.message || 'Failed to delete student.';
        showNotification('error', msg);
        return { ok: false, error: msg };
      }
    },
    [fetchStudents, showNotification, token]
  );

  return {
    students,
    filteredStudents,
    paginatedStudents,
    stats,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    courseFilter,
    setCourseFilter,
    sortBy,
    setSortBy,
    currentPage,
    setCurrentPage,
    totalPages,
    pageSize: PAGE_SIZE,
    notification,
    setNotification,
    fetchStudents,
    createStudent,
    updateStudent,
    deactivateStudent,
    deleteStudent,
  };
}
