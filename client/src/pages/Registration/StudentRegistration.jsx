import React, { useState, useEffect } from 'react';
import { settingsService } from '../../services/settings/settingsService.js';
import './StudentRegistration.css';

const generateStudentId = () => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `STU-${year}-${rand}`;
};

const getTodayDate = () => new Date().toISOString().split('T')[0];

const INITIAL_FORM = {
  studentId: generateStudentId(),
  admissionDate: getTodayDate(),
  fullName: '',
  dob: '',
  gender: '',
  email: '',
  phone: '',
  bloodGroup: '',
  address: '',
  guardianName: '',
  guardianRelation: '',
  guardianPhone: '',
  guardianEmail: '',
  guardianOccupation: '',
  course: '',
  batch: '',
  previousSchool: '',
  photoPreview: null,
  photoName: '',
};

function StudentRegistration({ onRegisterSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRegistrationData = async () => {
      try {
        setCoursesLoading(true);
        setDataError('');
        const [courseResult, batchResult] = await Promise.all([
          settingsService.getCourses(),
          settingsService.getBatches(),
        ]);
        setCourses((courseResult.data || []).filter((course) => course.status === 'Active'));
        setBatches((batchResult.data || []).filter((batch) => batch.status === 'Active'));
      } catch (err) {
        setDataError(err.message || 'Unable to load courses and batches.');
      } finally {
        setCoursesLoading(false);
      }
    };
    loadRegistrationData();
  }, []);

  const selectedCourse = courses.find((c) => c.courseName === form.course);
  const selectedBatches = batches.filter((b) => b.course?._id === selectedCourse?._id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'course' ? { batch: '' } : {}),
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photoPreview: reader.result,
        photoName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRegenerateId = () => {
    setForm((prev) => ({ ...prev, studentId: generateStudentId() }));
  };

  const handleReset = () => {
    setForm({
      ...INITIAL_FORM,
      studentId: generateStudentId(),
      admissionDate: getTodayDate(),
    });
    setError('');
    setSubmitted(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.course || !form.batch) {
      setError('Please fill in Student Name, Phone, Course, and Batch.');
      return;
    }
    setError('');
    setSubmitted({
      studentId: form.studentId,
      fullName: form.fullName,
      course: selectedCourse?.courseName || form.course,
      batch: form.batch,
      admissionDate: form.admissionDate,
    });
    if (onRegisterSuccess) {
      onRegisterSuccess(form);
    }
  };

  return (
    <div className="reg-wrapper">
      <div className="reg-header">
        <div>
          <h2 className="reg-title">New Student Admission</h2>
          <p className="reg-subtitle">Complete the editorial enrollment ledger below</p>
        </div>

        <div className="reg-id-badge">
          <div className="reg-id-text">
            <span className="reg-id-label">Auto-Generated Student ID</span>
            <strong className="reg-id-value">{form.studentId}</strong>
          </div>
          <button
            type="button"
            className="reg-id-refresh"
            onClick={handleRegenerateId}
            title="Generate new Student ID"
          >
            â†»
          </button>
        </div>
      </div>

      {submitted && (
        <div className="reg-banner-success">
          <div>
            <strong>Admission Recorded:</strong> {submitted.fullName} ({submitted.studentId}) enrolled in{' '}
            {submitted.course} â€” {submitted.batch} on {submitted.admissionDate}.
          </div>
          <button type="button" className="reg-banner-btn" onClick={handleReset}>
            Register Another
          </button>
        </div>
      )}

      {error && <div className="reg-banner-error">{error}</div>}

      <form className="reg-form" onSubmit={handleSubmit}>
        <div className="reg-grid">
          {/* Left Column: Details */}
          <div className="reg-sections">
            {/* Section 1: Student Personal Details */}
            <section className="reg-card">
              <h3 className="reg-section-title">Student Personal Details</h3>
              <div className="reg-fields-grid">
                <div className="reg-field">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="e.g. Aarav Sharma"
                    value={form.fullName}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="dob">Date of Birth</label>
                  <input
                    id="dob"
                    name="dob"
                    type="date"
                    value={form.dob}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="gender">Gender</label>
                  <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="reg-field">
                  <label htmlFor="bloodGroup">Blood Group (Optional)</label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={form.bloodGroup}
                    onChange={handleChange}
                  >
                    <option value="">Select group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div className="reg-field">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="student@example.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field reg-field-full">
                  <label htmlFor="address">Residential Address</label>
                  <textarea
                    id="address"
                    name="address"
                    rows="2"
                    placeholder="Street, city, state, postal code"
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Parent / Guardian Details */}
            <section className="reg-card">
              <h3 className="reg-section-title">Parent / Guardian Details</h3>
              <div className="reg-fields-grid">
                <div className="reg-field">
                  <label htmlFor="guardianName">Guardian Full Name</label>
                  <input
                    id="guardianName"
                    name="guardianName"
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={form.guardianName}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="guardianRelation">Relationship</label>
                  <select
                    id="guardianRelation"
                    name="guardianRelation"
                    value={form.guardianRelation}
                    onChange={handleChange}
                  >
                    <option value="">Select relation</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Guardian">Legal Guardian</option>
                  </select>
                </div>

                <div className="reg-field">
                  <label htmlFor="guardianPhone">Guardian Phone</label>
                  <input
                    id="guardianPhone"
                    name="guardianPhone"
                    type="tel"
                    placeholder="+91 98765 00000"
                    value={form.guardianPhone}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="guardianEmail">Guardian Email</label>
                  <input
                    id="guardianEmail"
                    name="guardianEmail"
                    type="email"
                    placeholder="guardian@example.com"
                    value={form.guardianEmail}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field reg-field-full">
                  <label htmlFor="guardianOccupation">Occupation</label>
                  <input
                    id="guardianOccupation"
                    name="guardianOccupation"
                    type="text"
                    placeholder="e.g. Architect, Business Owner"
                    value={form.guardianOccupation}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Course & Batch Selection */}
            <section className="reg-card">
              <h3 className="reg-section-title">Course &amp; Batch Selection</h3>
              <div className="reg-fields-grid">
                <div className="reg-field">
                  <label htmlFor="course">Course / Stream *</label>
                  <select id="course" name="course" value={form.course} onChange={handleChange}>
                    <option value="">{coursesLoading ? 'Loading courses...' : 'Select a course'}</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c.courseName}>
                        {c.courseName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="reg-field">
                  <label htmlFor="batch">Batch Timing *</label>
                  <select
                    id="batch"
                    name="batch"
                    value={form.batch}
                    onChange={handleChange}
                    disabled={!selectedCourse}
                  >
                    <option value="">
                      {selectedCourse ? 'Select a batch' : 'Select a course first'}
                    </option>
                    {selectedBatches.map((b) => (
                      <option key={b._id} value={b.batchName}>
                        {b.batchName} ({b.startTime} - {b.endTime})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="reg-field">
                  <label htmlFor="admissionDate">Admission Date</label>
                  <input
                    id="admissionDate"
                    name="admissionDate"
                    type="date"
                    value={form.admissionDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="reg-field">
                  <label htmlFor="previousSchool">Previous School / Institute</label>
                  <input
                    id="previousSchool"
                    name="previousSchool"
                    type="text"
                    placeholder="Optional"
                    value={form.previousSchool}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Student Photo & Summary */}
          <aside className="reg-aside">
            <section className="reg-card reg-photo-card">
              <h3 className="reg-section-title">Student Photo</h3>
              <div className="reg-photo-frame">
                {form.photoPreview ? (
                  <img src={form.photoPreview} alt="Student preview" className="reg-photo-img" />
                ) : (
                  <div className="reg-photo-placeholder">
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <span>Portrait Preview</span>
                  </div>
                )}
              </div>

              <label className="reg-upload-btn" htmlFor="student-photo-input">
                {form.photoPreview ? 'Change Photo' : 'Upload Photo'}
              </label>
              <input
                id="student-photo-input"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="reg-file-input"
              />
              {form.photoName && <span className="reg-photo-name">{form.photoName}</span>}
              <p className="reg-photo-hint">JPG, PNG, or WebP. Recommended ratio 3:4.</p>
            </section>

            <section className="reg-card reg-summary-card">
              <h3 className="reg-section-title">Admission Summary</h3>
              <div className="reg-summary-rows">
                <div>
                  <span>Student ID</span>
                  <strong>{form.studentId}</strong>
                </div>
                <div>
                  <span>Admission Date</span>
                  <strong>{form.admissionDate}</strong>
                </div>
                <div>
                  <span>Course</span>
                  <strong>{selectedCourse?.courseName || 'null'}</strong>
                </div>
                <div>
                  <span>Batch</span>
                  <strong>{form.batch || 'null'}</strong>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <div className="reg-actions">
          <button type="button" className="dash-btn-outline" onClick={handleReset}>
            Clear Form
          </button>
          <button type="submit" className="dash-btn-primary">
            Register Student
          </button>
        </div>
      </form>
    </div>
  );
}

export default StudentRegistration;



