import { useState, useEffect, useCallback, useMemo } from 'react';
import { receiptService, RECEIPT_BACKEND_LIMITATIONS } from '../../services/receipts/receiptService.js';

export function useReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');

  const fetchReceipts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await receiptService.getAll();
      const list = Array.isArray(data) ? data : data?.receipts || [];
      // Only expose confirmed paid receipts
      setReceipts(
        list.filter((r) => (r.paymentStatus || r.status || '').toLowerCase() === 'paid')
      );
    } catch (err) {
      setReceipts([]);
      setError(
        err?.status === 404
          ? RECEIPT_BACKEND_LIMITATIONS.list
          : err?.message || 'Unable to load fee receipts from the backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const filteredReceipts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return receipts.filter((r) => {
      const matchSearch =
        !q ||
        (r.receiptNumber || '').toLowerCase().includes(q) ||
        (r.studentName || '').toLowerCase().includes(q) ||
        (r.studentId || '').toLowerCase().includes(q);
      const matchCourse = courseFilter === 'All' || r.course === courseFilter;
      return matchSearch && matchCourse;
    });
  }, [receipts, searchQuery, courseFilter]);

  return {
    receipts: filteredReceipts,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    courseFilter,
    setCourseFilter,
    fetchReceipts,
  };
}
