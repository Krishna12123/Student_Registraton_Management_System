import React, { useState, useEffect } from 'react';
import { settingsService, SETTINGS_BACKEND_LIMITATIONS } from '../../services/settings/settingsService.js';

const EMPTY = {
  instituteName: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  registrationNumber: '',
  academicSession: '',
};

function InstituteDetails() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    settingsService
      .getInstitute()
      .then((data) => {
        if (active && data) setForm({ ...EMPTY, ...data });
      })
      .catch((err) => {
        if (active) {
          setStatus({
            type: 'error',
            message:
              err?.status === 404
                ? SETTINGS_BACKEND_LIMITATIONS.institute
                : err?.message || 'Unable to load institute details.',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setStatus({ type: 'error', message: 'Please enter a valid official email address.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      await settingsService.updateInstitute(form);
      setStatus({ type: 'success', message: 'Institute details updated successfully.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err?.status === 404
            ? SETTINGS_BACKEND_LIMITATIONS.institute
            : err?.message || 'Unable to update institute details.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="sm-skeleton-row" />;

  return (
    <form className="sm-card" onSubmit={handleSubmit}>
      <h3 className="sm-section-heading">Institute Details</h3>
      {status && (
        <div
          className={`sm-toast ${
            status.type === 'success' ? 'sm-toast-success' : 'sm-toast-error'
          }`}
          style={{ marginBottom: '1rem' }}
          role="status"
        >
          <span>{status.message}</span>
        </div>
      )}
      <div className="sm-form-grid">
        <div className="sm-field">
          <label htmlFor="inst-name">Institute Name</label>
          <input id="inst-name" name="instituteName" value={form.instituteName} onChange={handleChange} />
        </div>
        <div className="sm-field">
          <label htmlFor="inst-reg">Registration Number</label>
          <input id="inst-reg" name="registrationNumber" value={form.registrationNumber} onChange={handleChange} />
        </div>
        <div className="sm-field">
          <label htmlFor="inst-email">Official Email</label>
          <input id="inst-email" name="email" type="email" value={form.email} onChange={handleChange} />
        </div>
        <div className="sm-field">
          <label htmlFor="inst-phone">Contact Number</label>
          <input id="inst-phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
        </div>
        <div className="sm-field">
          <label htmlFor="inst-web">Website URL</label>
          <input id="inst-web" name="website" type="url" value={form.website} onChange={handleChange} />
        </div>
        <div className="sm-field">
          <label htmlFor="inst-session">Academic Session</label>
          <input id="inst-session" name="academicSession" value={form.academicSession} onChange={handleChange} />
        </div>
        <div className="sm-field full">
          <label htmlFor="inst-address">Institute Address</label>
          <textarea id="inst-address" name="address" rows={3} value={form.address} onChange={handleChange} />
        </div>
      </div>
      <div className="sm-form-actions">
        <button type="submit" className="sm-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

export default InstituteDetails;
