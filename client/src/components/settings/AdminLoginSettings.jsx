import React, { useState } from 'react';
import { settingsService, SETTINGS_BACKEND_LIMITATIONS } from '../../services/settings/settingsService.js';

function AdminLoginSettings({ adminEmail, onLogout }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setStatus({ type: 'error', message: 'All password fields are required.' });
      return;
    }
    if (newPassword.length < 8) {
      setStatus({ type: 'error', message: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      await settingsService.changePassword({ currentPassword, newPassword });
      setStatus({ type: 'success', message: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err?.status === 404
            ? SETTINGS_BACKEND_LIMITATIONS.password
            : err?.message || 'Unable to change password.',
      });
    } finally {
      setSaving(false);
    }
  };

  const inputType = showPasswords ? 'text' : 'password';

  return (
    <div className="sm-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="sm-profile-head" style={{ marginBottom: 0 }}>
        <div>
          <h3 className="sm-section-heading" style={{ border: 'none', marginBottom: '0.2rem' }}>
            Admin Login
          </h3>
          <p className="sm-subtitle">Signed in as: {adminEmail || 'Administrator'}</p>
        </div>
        <button type="button" className="sm-btn-outline" onClick={onLogout}>
          Log Out
        </button>
      </div>

      {status && (
        <div
          className={`sm-toast ${
            status.type === 'success' ? 'sm-toast-success' : 'sm-toast-error'
          }`}
          role="status"
        >
          <span>{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="sm-form-grid">
        <div className="sm-field full">
          <label htmlFor="st-current-pw">Current Password</label>
          <input
            id="st-current-pw"
            type={inputType}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="sm-field">
          <label htmlFor="st-new-pw">New Password</label>
          <input
            id="st-new-pw"
            type={inputType}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div className="sm-field">
          <label htmlFor="st-confirm-pw">Confirm New Password</label>
          <input
            id="st-confirm-pw"
            type={inputType}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <div className="sm-field full" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <input
            id="st-show-pw"
            type="checkbox"
            checked={showPasswords}
            onChange={(e) => setShowPasswords(e.target.checked)}
          />
          <label htmlFor="st-show-pw" style={{ textTransform: 'none', letterSpacing: 0 }}>
            Show passwords
          </label>
        </div>
        <div className="sm-field full sm-form-actions">
          <button type="submit" className="sm-btn-primary" disabled={saving}>
            {saving ? 'Updating...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminLoginSettings;
