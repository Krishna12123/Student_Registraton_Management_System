import React, { useState } from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function PaidPendingView({ installments, payments, loading, error, onRetry }) {
  const [subTab, setSubTab] = useState('paid');

  if (loading) {
    return (
      <div aria-busy="true">
        <div className="sm-skeleton-row" />
        <div className="sm-skeleton-row" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sm-state-box" role="alert">
        <h3 className="sm-state-title">Payment Status Unavailable</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  const paidRows = payments.filter((p) => (p.status || '').toLowerCase() === 'paid');
  const pendingRows = installments.filter((i) => (i.status || '').toLowerCase() !== 'paid');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="fee-tabs">
        <button
          type="button"
          className={`fee-tab ${subTab === 'paid' ? 'active' : ''}`}
          onClick={() => setSubTab('paid')}
        >
          Paid Fees ({paidRows.length})
        </button>
        <button
          type="button"
          className={`fee-tab ${subTab === 'pending' ? 'active' : ''}`}
          onClick={() => setSubTab('pending')}
        >
          Pending Fees ({pendingRows.length})
        </button>
      </div>

      {subTab === 'paid' ? (
        !paidRows.length ? (
          <div className="sm-state-box">
            <h3 className="sm-state-title">No Paid Fee Records</h3>
            <p className="sm-state-text">No confirmed paid transactions are available from the backend.</p>
          </div>
        ) : (
          <div className="sm-table-scroll">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Amount Paid</th>
                  <th>Payment Date</th>
                  <th>Method</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {paidRows.map((row, idx) => (
                  <tr key={row.transactionId || idx}>
                    <td className="sm-id-mono">{row.studentId || '—'}</td>
                    <td className="sm-name-cell">{row.studentName || '—'}</td>
                    <td>{row.course || '—'}</td>
                    <td>{formatCurrency(row.amount)}</td>
                    <td>{row.paymentDate || '—'}</td>
                    <td>{row.paymentMethod || '—'}</td>
                    <td className="sm-id-mono">{row.transactionId || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : !pendingRows.length ? (
        <div className="sm-state-box">
          <h3 className="sm-state-title">No Pending Fees</h3>
          <p className="sm-state-text">No pending fee balances are available from the backend.</p>
        </div>
      ) : (
        <div className="sm-table-scroll">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Total Fees</th>
                <th>Remaining</th>
                <th>Next Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pendingRows.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="sm-id-mono">{row.studentId || '—'}</td>
                  <td className="sm-name-cell">{row.studentName || '—'}</td>
                  <td>{row.course || '—'}</td>
                  <td>{row.totalFees != null ? formatCurrency(row.totalFees) : '—'}</td>
                  <td>{row.remainingAmount != null ? formatCurrency(row.remainingAmount) : formatCurrency(row.amount)}</td>
                  <td>{row.dueDate || '—'}</td>
                  <td>
                    <span className="fee-badge fee-badge-pending">{row.status || 'Pending'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PaidPendingView;
