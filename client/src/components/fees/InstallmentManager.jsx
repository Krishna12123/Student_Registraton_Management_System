import React from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function statusClass(status = '') {
  const s = status.toLowerCase();
  if (s === 'paid') return 'fee-badge-paid';
  if (s === 'overdue') return 'fee-badge-overdue';
  if (s === 'partially paid') return 'fee-badge-partial';
  return 'fee-badge-pending';
}

function InstallmentManager({ installments, loading, error, onRetry }) {
  if (loading) {
    return (
      <div aria-busy="true">
        <div className="sm-skeleton-row" />
        <div className="sm-skeleton-row" />
        <div className="sm-skeleton-row" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sm-state-box" role="alert">
        <h3 className="sm-state-title">Installment Records Unavailable</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!installments.length) {
    return (
      <div className="sm-state-box">
        <h3 className="sm-state-title">No Installments Found</h3>
        <p className="sm-state-text">
          No installment schedules are available from the backend for the selected filters.
        </p>
      </div>
    );
  }

  const sorted = [...installments].sort(
    (a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0)
  );

  return (
    <div className="sm-table-scroll">
      <table className="sm-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Course</th>
            <th>Installment</th>
            <th>Total Fees</th>
            <th>Amount</th>
            <th>Due Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((inst, idx) => (
            <tr key={inst.id || `${inst.studentId}-${idx}`}>
              <td className="sm-id-mono">{inst.studentId || '—'}</td>
              <td className="sm-name-cell">{inst.studentName || '—'}</td>
              <td>{inst.course || '—'}</td>
              <td>{inst.installmentNumber != null ? `#${inst.installmentNumber}` : '—'}</td>
              <td>{inst.totalFees != null ? formatCurrency(inst.totalFees) : '—'}</td>
              <td>{inst.amount != null ? formatCurrency(inst.amount) : '—'}</td>
              <td>{inst.dueDate || '—'}</td>
              <td>
                <span className={`fee-badge ${statusClass(inst.status)}`}>
                  {inst.status || 'Pending'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default InstallmentManager;
