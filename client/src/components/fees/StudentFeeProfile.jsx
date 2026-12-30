import React, { useEffect, useState } from 'react';
import { feeService, FEE_BACKEND_LIMITATIONS } from '../../services/fees/feeService.js';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function StudentFeeProfile({ studentId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!studentId) return;
    let active = true;
    setLoading(true);
    setError(null);

    feeService
      .getStudentFeeProfile(studentId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) {
          setData(null);
          setError(FEE_BACKEND_LIMITATIONS.studentFee);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [studentId]);

  if (loading) return <div className="sm-skeleton-row" />;

  if (error) {
    return (
      <div className="sm-notice">
        <span>
          <strong>Fee Summary Unavailable:</strong> {error}
        </span>
      </div>
    );
  }

  if (!data) {
    return <p className="sm-state-text">No fee profile data is available for this student.</p>;
  }

  return (
    <div className="sm-detail-list">
      <div className="sm-detail-item">
        <span>Total Course Fees</span>
        <strong>{formatCurrency(data.totalFees)}</strong>
      </div>
      <div className="sm-detail-item">
        <span>Total Amount Paid</span>
        <strong>{formatCurrency(data.totalPaid)}</strong>
      </div>
      <div className="sm-detail-item">
        <span>Pending Balance</span>
        <strong>{formatCurrency(data.pendingAmount)}</strong>
      </div>
      <div className="sm-detail-item">
        <span>Next Due Date</span>
        <strong>{data.nextDueDate || '—'}</strong>
      </div>
    </div>
  );
}

export default StudentFeeProfile;
