import React from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function DueDateTracker({ installments, loading, error, onRetry }) {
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
        <h3 className="sm-state-title">Due Date Tracking Unavailable</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const buckets = {
    overdue: installments.filter((i) => (i.status || '').toLowerCase() !== 'paid' && i.dueDate && i.dueDate < today),
    dueToday: installments.filter((i) => (i.status || '').toLowerCase() !== 'paid' && i.dueDate === today),
    upcoming: installments.filter((i) => (i.status || '').toLowerCase() !== 'paid' && i.dueDate && i.dueDate > today),
    completed: installments.filter((i) => (i.status || '').toLowerCase() === 'paid'),
  };

  const renderBucket = (title, items, extraClass = '') => (
    <div className={`fee-due-card ${extraClass}`}>
      <h3 className="fee-due-heading">
        <span>{title}</span>
        <span className="fee-badge fee-badge-pending">{items.length}</span>
      </h3>
      {!items.length ? (
        <p className="sm-state-text" style={{ textAlign: 'left' }}>
          No records in this category.
        </p>
      ) : (
        <div className="dash-stat-lines">
          {items.slice(0, 5).map((item, idx) => (
            <div key={item.id || idx}>
              <span>
                {item.studentName} ({item.dueDate})
              </span>
              <strong>{formatCurrency(item.amount)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="fee-due-grid">
      {renderBucket('Overdue Payments', buckets.overdue, 'overdue')}
      {renderBucket('Due Today', buckets.dueToday)}
      {renderBucket('Upcoming Payments', buckets.upcoming)}
      {renderBucket('Completed Payments', buckets.completed)}
    </div>
  );
}

export default DueDateTracker;
