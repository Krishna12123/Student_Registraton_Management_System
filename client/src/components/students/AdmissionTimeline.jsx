import React from 'react';

function AdmissionTimeline({ history = [], loading = false, error = null }) {
  if (loading) {
    return (
      <div>
        <div className="sm-skeleton-row" />
        <div className="sm-skeleton-row" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sm-notice">
        <span>
          <strong>Admission History Unavailable:</strong> {error}
        </span>
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <p className="sm-state-text">
        No admission history records are available from the backend for this student.
      </p>
    );
  }

  return (
    <div className="sm-timeline" aria-label="Admission history timeline">
      {history.map((item, idx) => (
        <div key={item.id || `${item.stage}-${idx}`} className="sm-timeline-item">
          <span className="sm-timeline-dot" aria-hidden="true" />
          <div className="sm-timeline-title">{item.stage || item.status || 'Status Update'}</div>
          {item.date && <div className="sm-timeline-date">{item.date}</div>}
          {item.note && <div className="sm-timeline-note">{item.note}</div>}
        </div>
      ))}
    </div>
  );
}

export default AdmissionTimeline;
