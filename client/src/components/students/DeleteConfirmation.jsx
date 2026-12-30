import React from 'react';

function DeleteConfirmation({ student, mode = 'deactivate', onConfirm, onCancel, busy = false }) {
  if (!student) return null;

  const isDelete = mode === 'delete';

  return (
    <div className="sm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sm-modal-heading">
      <div className="sm-modal">
        <h3 id="sm-modal-heading" className="sm-modal-title">
          {isDelete ? 'Delete Student Record' : 'Deactivate Student'}
        </h3>
        <p className="sm-modal-body">
          {isDelete ? (
            <>
              Are you sure you want to permanently delete{' '}
              <strong>{student.fullName}</strong> ({student.studentId})? This action cannot be
              undone and is distinct from deactivation.
            </>
          ) : (
            <>
              Are you sure you want to deactivate <strong>{student.fullName}</strong> (
              {student.studentId})? Their academic record will be preserved with status set to{' '}
              <strong>Inactive</strong>.
            </>
          )}
        </p>
        <div className="sm-modal-actions">
          <button type="button" className="sm-btn-outline" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className={isDelete ? 'sm-btn-danger' : 'sm-btn-primary'}
            onClick={() => onConfirm(student, mode)}
            disabled={busy}
          >
            {busy ? 'Processing...' : isDelete ? 'Delete Permanently' : 'Deactivate Student'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmation;
