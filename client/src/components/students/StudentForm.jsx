import React, { useState, useMemo } from 'react';
import { COURSES_MOCK } from '../../services/mockData.js';

function StudentForm({ student, onSave, onCancel, courses = COURSES_MOCK }) {
  const initialValues = useMemo(
    () => ({
      fullName: student?.fullName || '',
      dob: student?.dob || '',
      gender: student?.gender || '',
      email: student?.email || '',
      phone: student?.phone || '',
      course: student?.course || '',
      batch: student?.batch || '',
      admissionDate: student?.admissionDate ? String(student.admissionDate).slice(0, 10) : '',
      status: student?.status || 'Active',
      address: student?.address || '',
    }),
    [student]
  );

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initialValues),
    [values, initialValues]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!values.fullName.trim()) next.fullName = 'Full name is required.';
    if (!values.phone.trim()) next.phone = 'Contact number is required.';
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!values.course) next.course = 'Course is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(student.studentId, values);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelClick = () => {
    if (isDirty) {
      const leave = window.confirm('You have unsaved changes. Discard changes and leave?');
      if (!leave) return;
    }
    onCancel();
  };

  return (
    <form className="sm-card" onSubmit={handleSubmit} noValidate>
      <div className="sm-profile-head">
        <div>
          <h2 className="sm-title">Edit Student Details</h2>
          <p className="sm-subtitle">Student ID: {student?.studentId}</p>
        </div>
        {isDirty && <span className="sm-badge sm-badge-inactive">Unsaved Changes</span>}
      </div>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">1. Personal Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-fullName">Full Name *</label>
            <input
              id="sm-fullName"
              name="fullName"
              value={values.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="sm-field-error">{errors.fullName}</span>}
          </div>
          <div className="sm-field">
            <label htmlFor="sm-dob">Date of Birth</label>
            <input
              id="sm-dob"
              name="dob"
              type="date"
              value={values.dob}
              onChange={handleChange}
            />
          </div>
          <div className="sm-field">
            <label htmlFor="sm-gender">Gender</label>
            <select id="sm-gender" name="gender" value={values.gender} onChange={handleChange}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">2. Contact Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-phone">Contact Number *</label>
            <input
              id="sm-phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={handleChange}
            />
            {errors.phone && <span className="sm-field-error">{errors.phone}</span>}
          </div>
          <div className="sm-field">
            <label htmlFor="sm-email">Email Address</label>
            <input
              id="sm-email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
            />
            {errors.email && <span className="sm-field-error">{errors.email}</span>}
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">3. Academic Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-course">Course *</label>
            <select id="sm-course" name="course" value={values.course} onChange={handleChange}>
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.course && <span className="sm-field-error">{errors.course}</span>}
          </div>
          <div className="sm-field">
            <label htmlFor="sm-batch">Batch / Department</label>
            <input id="sm-batch" name="batch" value={values.batch} onChange={handleChange} />
          </div>
          <div className="sm-field">
            <label htmlFor="sm-admissionDate">Admission Date</label>
            <input
              id="sm-admissionDate"
              name="admissionDate"
              type="date"
              value={values.admissionDate}
              onChange={handleChange}
            />
          </div>
          <div className="sm-field">
            <label htmlFor="sm-status">Status</label>
            <select id="sm-status" name="status" value={values.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">4. Address Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field full">
            <label htmlFor="sm-address">Residential Address</label>
            <textarea
              id="sm-address"
              name="address"
              rows={3}
              value={values.address}
              onChange={handleChange}
            />
          </div>
        </div>
      </section>

      <div className="sm-form-actions">
        <button
          type="button"
          className="sm-btn-outline"
          onClick={handleCancelClick}
          disabled={saving}
        >
          Cancel
        </button>
        <button type="submit" className="sm-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
