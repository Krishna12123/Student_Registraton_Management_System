import React from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function FeeStructures({ structures, loading, error, onRetry }) {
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
        <h3 className="sm-state-title">Fee Structures Unavailable</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!structures.length) {
    return (
      <div className="sm-state-box">
        <h3 className="sm-state-title">No Fee Structures Found</h3>
        <p className="sm-state-text">
          No course-wise fee structures are available from the backend for the selected filters.
        </p>
      </div>
    );
  }

  return (
    <div className="fee-struct-grid">
      {structures.map((item) => (
        <article key={item.courseId || item.id} className="fee-struct-card">
          <div className="fee-struct-head">
            <div>
              <h3 className="fee-struct-name">{item.courseName}</h3>
              <span className="sm-id-mono">
                {item.courseId} · {item.academicSession || 'Session N/A'}
              </span>
            </div>
            <strong className="fee-struct-total">{formatCurrency(item.totalFees)}</strong>
          </div>
          {item.description && <p className="sm-state-text" style={{ textAlign: 'left' }}>{item.description}</p>}
          <div className="fee-struct-meta">
            <div>
              <span>Installment Count</span>
              <strong>{item.installmentCount ?? '—'}</strong>
            </div>
            <div>
              <span>Installment Amount</span>
              <strong>{item.installmentAmount != null ? formatCurrency(item.installmentAmount) : '—'}</strong>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default FeeStructures;
