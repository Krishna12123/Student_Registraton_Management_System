import React, { useState } from 'react';
import AdminLoginSettings from '../../components/settings/AdminLoginSettings.jsx';
import InstituteDetails from '../../components/settings/InstituteDetails.jsx';
import CourseManagement from '../../components/settings/CourseManagement.jsx';
import BatchManagement from '../../components/settings/BatchManagement.jsx';
import '../../components/students/students.css';
import '../../components/fees/fees.css';

const TABS = [
  { id: 'admin', label: 'Admin Login' },
  { id: 'institute', label: 'Institute Details' },
  { id: 'courses', label: 'Course Management' },
  { id: 'batches', label: 'Batch Management' },
];

function Settings({ adminEmail, onLogout }) {
  const [activeTab, setActiveTab] = useState('admin');

  return (
    <div className="sm-wrapper">
      <div className="sm-header">
        <div>
          <h2 className="sm-title">Settings</h2>
          <p className="sm-subtitle">
            Manage administrator access, institute profile, courses, and batches
          </p>
        </div>
      </div>

      <div className="fee-tabs" role="tablist" aria-label="Settings sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`fee-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'admin' && (
        <AdminLoginSettings adminEmail={adminEmail} onLogout={onLogout} />
      )}
      {activeTab === 'institute' && <InstituteDetails />}
      {activeTab === 'courses' && <CourseManagement />}
      {activeTab === 'batches' && <BatchManagement />}
    </div>
  );
}

export default Settings;
