import React, { useState, useMemo, useEffect } from 'react';

function StudentForm({ student, onSave, onCancel, courses = [], batches = [] }) {
  const initialValues = useMemo(() => ({
    fullName: student?.fullName || '',
    fatherName: student?.fatherName || '',
    mobileNumber: student?.mobileNumber || '',
    email: student?.email || '',
    dateOfBirth: student?.dateOfBirth ? String(student.dateOfBirth).slice(0, 10) : '',
    gender: student?.gender || '',
    bloodGroup: student?.bloodGroup || '',
    address: student?.address || '',
    guardianFullName: student?.guardianFullName || '',
    guardianRelationship: student?.guardianRelationship || 'Father',
    guardianPhone: student?.guardianPhone || '',
    guardianEmail: student?.guardianEmail || '',
    guardianOccupation: student?.guardianOccupation || '',
    courseId: student?.courseRef?._id || student?.courseRef || '',
    batchId: student?.batchRef?._id || student?.batchRef || '',
    admissionDate: student?.admissionDate
      ? String(student.admissionDate).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    previousInstitute: student?.previousInstitute || '',
  }), [student]);

  const [values, setValues] = useState(initialValues);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview.startsWith('blob:')) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const availableBatches = batches.filter((batch) => {
    const batchCourseId = batch.course?._id || batch.course;
    return batchCourseId === values.courseId && batch.status === 'Active';
  });

  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues) || !!photo;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setValues((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'courseId' ? { batchId: '' } : {}),
    }));

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({ ...prev, profilePhoto: 'Only JPG, PNG and WebP images are allowed.' }));
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, profilePhoto: 'Photo size must be below 5 MB.' }));
      e.target.value = '';
      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, profilePhoto: '' }));
  };

  const validate = () => {
    const next = {};

    if (!values.fullName.trim()) next.fullName = 'Student name is required.';
    if (!values.fatherName.trim()) next.fatherName = "Father's name is required.";

    if (!/^[6-9]\d{9}$/.test(values.mobileNumber.trim())) {
      next.mobileNumber = 'Enter a valid 10-digit student mobile number.';
    }

    if (values.guardianPhone && !/^[6-9]\d{9}$/.test(values.guardianPhone.trim())) {
      next.guardianPhone = 'Enter a valid 10-digit guardian mobile number.';
    }

    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Enter a valid email address.';
    }

    if (values.guardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.guardianEmail)) {
      next.guardianEmail = 'Enter a valid guardian email address.';
    }

    if (!values.courseId) next.courseId = 'Please select a course.';
    if (!values.batchId) next.batchId = 'Please select a batch.';
    if (values.guardianRelationship && !values.guardianFullName.trim()) {
      next.guardianFullName = 'Guardian name is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);

    try {
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null) formData.append(key, value);
      });

      const selectedCourse = courses.find((course) => course.id === values.courseId);
      const selectedBatch = batches.find((batch) => batch._id === values.batchId);

      formData.append('courseId', values.courseId);
      formData.append('batchId', values.batchId);
      formData.append('course', selectedCourse?.name || '');
      formData.append('batch', selectedBatch?.batchName || '');

      if (photo) formData.append('profilePhoto', photo);

      if (student) {
        const editPayload = {
          fullName: values.fullName,
          fatherName: values.fatherName,
          mobileNumber: values.mobileNumber,
          email: values.email,
          dateOfBirth: values.dateOfBirth,
          gender: values.gender,
          bloodGroup: values.bloodGroup,
          address: values.address,
          guardianFullName: values.guardianFullName,
          guardianRelationship: values.guardianRelationship,
          guardianPhone: values.guardianPhone,
          guardianEmail: values.guardianEmail,
          guardianOccupation: values.guardianOccupation,
          previousInstitute: values.previousInstitute,
        };
        if (photo) {
          await onSave(student._id, formData);
        } else {
          await onSave(student._id, editPayload);
        }
      } else {
        await onSave(null, formData);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    if (window.confirm('Clear all entered form details?')) {
      setValues(initialValues);
      setPhoto(null);
      setPhotoPreview('');
      setErrors({});
      const fileInput = document.getElementById('sm-profilePhoto');
      if (fileInput) fileInput.value = '';
    }
  };

  const handleCancelClick = () => {
    if (isDirty && !window.confirm('You have unsaved changes. Discard changes and leave?')) return;
    onCancel();
  };

  return (
    <form className="sm-card" onSubmit={handleSubmit} noValidate>
      <div className="sm-profile-head">
        <div>
          <h2 className="sm-title">
            {student ? 'Edit Student Details' : 'New Student Admission'}
          </h2>
          {student?.studentId && <p className="sm-subtitle">Student ID: {student.studentId}</p>}
        </div>
        {isDirty && <span className="sm-badge sm-badge-inactive">Unsaved Changes</span>}
      </div>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">1. Student Personal Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-fullName">Full Name *</label>
            <input id="sm-fullName" name="fullName" value={values.fullName} onChange={handleChange} />
            {errors.fullName && <span className="sm-field-error">{errors.fullName}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-fatherName">Father's Name *</label>
            <input id="sm-fatherName" name="fatherName" value={values.fatherName} onChange={handleChange} />
            {errors.fatherName && <span className="sm-field-error">{errors.fatherName}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-dateOfBirth">Date of Birth</label>
            <input id="sm-dateOfBirth" type="date" name="dateOfBirth" value={values.dateOfBirth} onChange={handleChange} />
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

          <div className="sm-field">
            <label htmlFor="sm-bloodGroup">Blood Group</label>
            <select id="sm-bloodGroup" name="bloodGroup" value={values.bloodGroup} onChange={handleChange}>
              <option value="">Select blood group</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">2. Student Contact Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-mobileNumber">Student Mobile Number *</label>
            <input id="sm-mobileNumber" name="mobileNumber" type="tel" maxLength={10} value={values.mobileNumber} onChange={handleChange} />
            {errors.mobileNumber && <span className="sm-field-error">{errors.mobileNumber}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-email">Student Email</label>
            <input id="sm-email" name="email" type="email" value={values.email} onChange={handleChange} />
            {errors.email && <span className="sm-field-error">{errors.email}</span>}
          </div>

          <div className="sm-field full">
            <label htmlFor="sm-address">Residential Address</label>
            <textarea id="sm-address" name="address" rows={3} value={values.address} onChange={handleChange} />
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">3. Parent / Guardian Details</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-guardianFullName">Guardian Full Name</label>
            <input id="sm-guardianFullName" name="guardianFullName" value={values.guardianFullName} onChange={handleChange} />
            {errors.guardianFullName && <span className="sm-field-error">{errors.guardianFullName}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-guardianRelationship">Relationship</label>
            <select id="sm-guardianRelationship" name="guardianRelationship" value={values.guardianRelationship} onChange={handleChange}>
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Legal Guardian">Legal Guardian</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="sm-field">
            <label htmlFor="sm-guardianPhone">Guardian Mobile Number</label>
            <input id="sm-guardianPhone" name="guardianPhone" type="tel" maxLength={10} value={values.guardianPhone} onChange={handleChange} />
            {errors.guardianPhone && <span className="sm-field-error">{errors.guardianPhone}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-guardianEmail">Guardian Email</label>
            <input id="sm-guardianEmail" name="guardianEmail" type="email" value={values.guardianEmail} onChange={handleChange} />
            {errors.guardianEmail && <span className="sm-field-error">{errors.guardianEmail}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-guardianOccupation">Occupation</label>
            <input id="sm-guardianOccupation" name="guardianOccupation" value={values.guardianOccupation} onChange={handleChange} />
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">4. Course & Batch Selection</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-courseId">Course / Stream *</label>
            <select id="sm-courseId" name="courseId" value={values.courseId} onChange={handleChange}>
              <option value="">Select course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>{course.name}</option>
              ))}
            </select>
            {errors.courseId && <span className="sm-field-error">{errors.courseId}</span>}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-batchId">Batch Timing *</label>
            <select id="sm-batchId" name="batchId" value={values.batchId} onChange={handleChange} disabled={!values.courseId}>
              <option value="">Select batch</option>
              {availableBatches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.batchName} ({batch.startTime} - {batch.endTime})
                </option>
              ))}
            </select>
            {errors.batchId && <span className="sm-field-error">{errors.batchId}</span>}
            {values.courseId && availableBatches.length === 0 && (
              <span className="sm-field-error">No active batches available for this course.</span>
            )}
          </div>

          <div className="sm-field">
            <label htmlFor="sm-admissionDate">Admission Date</label>
            <input id="sm-admissionDate" type="date" name="admissionDate" value={values.admissionDate} onChange={handleChange} />
          </div>

          <div className="sm-field">
            <label htmlFor="sm-previousInstitute">Previous School / Institute</label>
            <input id="sm-previousInstitute" name="previousInstitute" value={values.previousInstitute} onChange={handleChange} />
          </div>
        </div>
      </section>

      <section className="sm-form-section">
        <h3 className="sm-section-heading">5. Student Photo</h3>
        <div className="sm-form-grid">
          <div className="sm-field">
            <label htmlFor="sm-profilePhoto">Upload Photo (JPG, PNG, WebP; max 5 MB)</label>
            <input id="sm-profilePhoto" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} />
            {errors.profilePhoto && <span className="sm-field-error">{errors.profilePhoto}</span>}
          </div>

          {photoPreview && (
            <div className="sm-field">
              <label>Photo Preview</label>
              <img src={photoPreview} alt="Student preview" style={{ width: 120, height: 150, objectFit: 'cover', borderRadius: 10 }} />
            </div>
          )}
        </div>
      </section>

      <div className="sm-form-actions">
        <button type="button" className="sm-btn-outline" onClick={handleClear} disabled={saving}>
          Clear Form
        </button>
        <button type="button" className="sm-btn-outline" onClick={handleCancelClick} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="sm-btn-primary" disabled={saving}>
          {saving ? 'Registering...' : student ? 'Save Changes' : 'Register Student'}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
