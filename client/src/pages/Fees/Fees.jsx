import React, { useState } from 'react';
import { useFees } from '../../hooks/fees/useFees.js';
import { COURSES_MOCK } from '../../services/mockData.js';
import FeeStats from '../../components/fees/FeeStats.jsx';
import FeeStructures from '../../components/fees/FeeStructures.jsx';
import InstallmentManager from '../../components/fees/InstallmentManager.jsx';
import PaidPendingView from '../../components/fees/PaidPendingView.jsx';
import DueDateTracker from '../../components/fees/DueDateTracker.jsx';
import PaymentHistory from '../../components/fees/PaymentHistory.jsx';
import '../../components/students/students.css';
import '../../components/fees/fees.css';

const TABS = [
  { id: 'overview', label: 'Overview & Paid/Pending' },
  { id: 'structures', label: 'Course Fee Structures' },
  { id: 'installments', label: 'Installments' },
  { id: 'dues', label: 'Due Date Tracking' },
  { id: 'history', label: 'Payment History' },
];

function Fees() {
  const [activeTab, setActiveTab] = useState('overview');
  const {
    summary,
    structures,
    installments,
    payments,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    courseFilter,
    setCourseFilter,
    statusFilter,
    setStatusFilter,
    fetchFees,
  } = useFees();

  return (
    <div className="fee-wrapper">
      <div className="fee-header">
        <div>
          <h2 className="fee-title">Fees Management</h2>
          <p className="fee-subtitle">
            Monitor course fee structures, installments, due dates, and payment history
          </p>
        </div>
        <button type="button" className="sm-btn-outline" onClick={fetchFees}>
          Refresh Data
        </button>
      </div>

      <FeeStats summary={summary} />

      <div className="fee-tabs" role="tablist" aria-label="Fees sections">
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

      <section className="sm-card">
        <div className="sm-toolbar">
          <label className="sm-search-box" aria-label="Search fee records">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder="Search by student name, ID, or txn..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="sm-filters">
            <select
              className="sm-select"
              aria-label="Filter by course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="All">All Courses</option>
              {COURSES_MOCK.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="sm-select"
              aria-label="Filter by payment status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Partially Paid">Partially Paid</option>
            </select>
          </div>
        </div>

        {activeTab === 'overview' && (
          <PaidPendingView
            installments={installments}
            payments={payments}
            loading={loading}
            error={error}
            onRetry={fetchFees}
          />
        )}
        {activeTab === 'structures' && (
          <FeeStructures
            structures={structures}
            loading={loading}
            error={error}
            onRetry={fetchFees}
          />
        )}
        {activeTab === 'installments' && (
          <InstallmentManager
            installments={installments}
            loading={loading}
            error={error}
            onRetry={fetchFees}
          />
        )}
        {activeTab === 'dues' && (
          <DueDateTracker
            installments={installments}
            loading={loading}
            error={error}
            onRetry={fetchFees}
          />
        )}
        {activeTab === 'history' && (
          <PaymentHistory
            payments={payments}
            loading={loading}
            error={error}
            onRetry={fetchFees}
          />
        )}
      </section>
    </div>
  );
}

export default Fees;
