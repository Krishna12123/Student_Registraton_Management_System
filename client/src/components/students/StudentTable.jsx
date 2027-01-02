import React from 'react';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function StudentTable({
  students,
  totalCount,
  loading,
  error,
  onRetry,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onView,
  onEdit,
  onDownloadPDF,
  onDeactivate,
  onDelete,
}) {
  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading students">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="sm-skeleton-row" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="sm-state-box" role="alert">
        <h3 className="sm-state-title">Unable to Load Students</h3>
        <p className="sm-state-text">{error}</p>
        <button type="button" className="sm-btn-outline" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!students || students.length === 0) {
    return (
      <div className="sm-state-box">
        <h3 className="sm-state-title">No Students Found</h3>
        <p className="sm-state-text">
          There are no matching student records to display. Adjust your search or filters, or
          register a new student.
        </p>
      </div>
    );
  }

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalCount, currentPage * pageSize);

  return (
    <>
      <div className="sm-table-scroll">
        <table className="sm-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Email</th>
              <th>Phone Number</th>
              <th>Course / Department</th>
              <th>Admission Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const status = student.status || 'Active';
              const isInactive = status === 'Inactive';
              return (
                <tr key={student.studentId || student.id}>
                  <td>
                    <div className="sm-avatar" aria-hidden="true">
                      {student.photoPreview || student.photoUrl ? (
                        <img
                          src={student.photoPreview || student.photoUrl}
                          alt={student.fullName}
                        />
                      ) : (
                        getInitials(student.fullName)
                      )}
                    </div>
                  </td>
                  <td className="sm-id-mono">{student.studentId || '—'}</td>
                  <td className="sm-name-cell">{student.fullName || '—'}</td>
                  <td>{student.email || '—'}</td>
                  <td>{student.phone || '—'}</td>
                  <td>{student.department || student.course || '—'}</td>
                  <td>{student.admissionDate ? String(student.admissionDate).slice(0, 10) : '—'}</td>
                  <td>
                    <span
                      className={`sm-badge ${
                        isInactive ? 'sm-badge-inactive' : 'sm-badge-active'
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td>
                    <div className="sm-actions">
                      <button
                        type="button"
                        className="sm-icon-action"
                        title="View Profile"
                        aria-label={`View profile for ${student.fullName}`}
                        onClick={() => onView(student)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="sm-icon-action"
                        title="Download Admission PDF"
                        aria-label={`Download admission PDF for ${student.fullName}`}
                        onClick={() => onDownloadPDF(student)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="sm-icon-action"
                        title="Edit Student"
                        aria-label={`Edit ${student.fullName}`}
                        onClick={() => onEdit(student)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>                      {!isInactive && (
                        <button
                          type="button"
                          className="sm-icon-action"
                          title="Deactivate Student"
                          aria-label={`Deactivate ${student.fullName}`}
                          onClick={() => onDeactivate(student)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <circle cx="12" cy="12" r="9" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                          </svg>
                        </button>
                      )}
                      <button
                        type="button"
                        className="sm-icon-action danger"
                        title="Delete Student"
                        aria-label={`Delete ${student.fullName}`}
                        onClick={() => onDelete(student)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="sm-pagination">
        <span>
          Showing {start}â€“{end} of {totalCount} students
        </span>
        <div className="sm-page-btns">
          <button
            type="button"
            className="sm-btn-outline"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="sm-btn-outline"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}

export default StudentTable;
