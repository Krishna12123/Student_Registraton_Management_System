import React, { useEffect, useState } from 'react';
import AdmissionTimeline from './AdmissionTimeline.jsx';
import StudentFeeProfile from '../fees/StudentFeeProfile.jsx';
import { studentService, BACKEND_LIMITATIONS } from '../../services/students/studentService.js';

function StudentProfile({ student, onBack, onEdit, onDeactivate, onDelete }) {
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  useEffect(() => {
    if (!student?.studentId) return;
    let active = true;
    setHistoryLoading(true);
    setHistoryError(null);

    studentService
      .getAdmissionHistory(student.studentId)
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.history || [];
        setHistory(list);
      })
      .catch(() => {
        if (!active) return;
        setHistory([]);
        setHistoryError(BACKEND_LIMITATIONS.history);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [student?.studentId]);

  if (!student) return null;
  const status = student.status || 'Active';

  return (
    <div className="sm-card">
      <div className="sm-profile-head">
        <div className="sm-profile-identity">
          <div className="sm-profile-avatar">
            {student.photoPreview || student.photoUrl ? (
              <img src={student.photoPreview || student.photoUrl} alt={student.fullName} />
            ) : (
              (student.fullName || 'S').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h2 className="sm-title">{student.fullName || 'Student Profile'}</h2>
            <p className="sm-subtitle">
              {student.studentId} ·{' '}
              <span
                className={`sm-badge ${
                  status === 'Inactive' ? 'sm-badge-inactive' : 'sm-badge-active'
                }`}
              >
                {status}
              </span>
            </p>
          </div>
        </div>

        <div className="sm-filters">
          <button type="button" className="sm-btn-outline" onClick={onBack}>
            Back to List
          </button>
          <button type="button" className="sm-btn-primary" onClick={() => onEdit(student)}>
            Edit Details
          </button>
          {status !== 'Inactive' && (
            <button
              type="button"
              className="sm-btn-outline"
              onClick={() => onDeactivate(student)}
            >
              Deactivate
            </button>
          )}
          <button type="button" className="sm-btn-danger" onClick={() => onDelete(student)}>
            Delete
          </button>
        </div>
      </div>

      <div className="sm-profile-grid">
        <section>
          <h3 className="sm-section-heading">Personal Information</h3>
          <div className="sm-detail-list">
            <div className="sm-detail-item">
              <span>Full Name</span>
              <strong>{student.fullName || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Date of Birth</span>
              <strong>{student.dob || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Gender</span>
              <strong>{student.gender || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Contact Number</span>
              <strong>{student.phone || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Email</span>
              <strong>{student.email || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Address</span>
              <strong>{student.address || '—'}</strong>
            </div>
          </div>
        </section>

        <section>
          <h3 className="sm-section-heading">Academic Information</h3>
          <div className="sm-detail-list">
            <div className="sm-detail-item">
              <span>Student ID</span>
              <strong>{student.studentId || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Course</span>
              <strong>{student.course || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Department / Batch</span>
              <strong>{student.department || student.batch || '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Admission Date</span>
              <strong>{student.admissionDate ? String(student.admissionDate).slice(0, 10) : '—'}</strong>
            </div>
            <div className="sm-detail-item">
              <span>Academic Status</span>
              <strong>{status}</strong>
            </div>
          </div>
        </section>
      </div>

      <section style={{ marginTop: '1.6rem' }}>
        <h3 className="sm-section-heading">Fee Summary</h3>
        <StudentFeeProfile studentId={student.studentId} />
      </section>

      <section style={{ marginTop: '1.6rem' }}>
        <h3 className="sm-section-heading">Admission History</h3>
        <AdmissionTimeline
          history={history}
          loading={historyLoading}
          error={historyError}
        />
      </section>
    </div>
  );
}

export default StudentProfile;
