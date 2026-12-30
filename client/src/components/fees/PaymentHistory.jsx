import React, { useState } from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function PaymentHistory({ payments, loading, error, onRetry }) {
  const [selected, setSelected] = useState(null);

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
        <h3 className="sm-state-title">Payment History Unavailable</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!payments.length) {
    return (
      <div className="sm-state-box">
        <h3 className="sm-state-title">No Transactions Found</h3>
        <p className="sm-state-text">
          No payment transaction records are available from the backend.
        </p>
      </div>
    );
  }

  const sorted = [...payments].sort(
    (a, b) => new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0)
  );

  return (
    <>
      <div className="sm-table-scroll">
        <table className="sm-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Course</th>
              <th>Amount</th>
              <th>Payment Date</th>
              <th>Method</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, idx) => (
              <tr key={p.transactionId || idx}>
                <td className="sm-id-mono">{p.transactionId || '—'}</td>
                <td className="sm-id-mono">{p.studentId || '—'}</td>
                <td className="sm-name-cell">{p.studentName || '—'}</td>
                <td>{p.course || '—'}</td>
                <td>{formatCurrency(p.amount)}</td>
                <td>{p.paymentDate || '—'}</td>
                <td>{p.paymentMethod || '—'}</td>
                <td>
                  <span className="fee-badge fee-badge-paid">{p.status || '—'}</span>
                </td>
                <td>
                  <button
                    type="button"
                    className="sm-btn-outline"
                    style={{ padding: '0.32rem 0.75rem' }}
                    onClick={() => setSelected(p)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="sm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sm-modal">
            <h3 className="sm-modal-title">Payment Details</h3>
            <div className="dash-stat-lines">
              <div><span>Transaction ID</span><strong>{selected.transactionId || '—'}</strong></div>
              <div><span>Student</span><strong>{selected.studentName} ({selected.studentId})</strong></div>
              <div><span>Course</span><strong>{selected.course || '—'}</strong></div>
              <div><span>Amount Paid</span><strong>{formatCurrency(selected.amount)}</strong></div>
              <div><span>Payment Date</span><strong>{selected.paymentDate || '—'}</strong></div>
              <div><span>Method</span><strong>{selected.paymentMethod || '—'}</strong></div>
              <div><span>Receipt No.</span><strong>{selected.receiptNumber || 'Unavailable'}</strong></div>
            </div>
            <div className="sm-modal-actions">
              <button type="button" className="sm-btn-primary" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PaymentHistory;
