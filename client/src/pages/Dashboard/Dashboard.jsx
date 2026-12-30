import React, { useState } from 'react';
import StudentRegistration from '../Registration/StudentRegistration.jsx';
import Students from '../Students/Students.jsx';
import Fees from '../Fees/Fees.jsx';
import Receipts from '../Receipts/Receipts.jsx';
import Reports from '../Reports/Reports.jsx';
import Settings from '../Settings/Settings.jsx';
import { DASHBOARD_SUMMARY_MOCK } from '../../services/mockData.js';
import './Dashboard.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'registration', label: 'Student Registration', icon: 'user-plus' },
  { id: 'students', label: 'Student Management', icon: 'users' },
  { id: 'fees', label: 'Fees Management', icon: 'wallet' },
  { id: 'receipt', label: 'Fee Receipt', icon: 'file' },
  { id: 'reports', label: 'Reports & Analytics', icon: 'chart' },
];

const BOTTOM_NAV_ITEMS = [
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'help', label: 'Help', icon: 'help' },
];

const ATTENDANCE_COLORS = [
  'var(--color-deep-bronze)',
  'var(--color-burnt-amber)',
  'var(--color-deep-bronze)',
  'var(--color-burnt-amber)',
  'var(--color-oxidized-gold)',
];

const GROUP_COLORS = {
  Science: 'var(--color-deep-bronze)',
  Commerce: 'var(--color-celadon-green)',
  Arts: 'var(--color-burnt-amber)',
};

const formatNumber = (n) => Number(n || 0).toLocaleString();
const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function NavIcon({ name }) {
  const props = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'grid':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'user-plus':
      return (
        <svg {...props}>
          <circle cx="9" cy="7" r="4" />
          <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="16" y1="11" x2="22" y2="11" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <circle cx="9" cy="7" r="4" />
          <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.85" />
        </svg>
      );
    case 'wallet':
      return (
        <svg {...props}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20" />
          <circle cx="17" cy="14.5" r="1" />
        </svg>
      );
    case 'file':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0A1.65 1.65 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'help':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}

function Dashboard({ onLogout, adminEmail, data = DASHBOARD_SUMMARY_MOCK }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [search, setSearch] = useState('');

  const {
    kpis,
    studentOverview,
    paymentsOverview,
    profitOverview,
    teachersOverview,
  } = data;

  const allItems = [...NAV_ITEMS, ...BOTTOM_NAV_ITEMS];
  const currentTitle =
    allItems.find((item) => item.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="dash-shell">
      {/* Left Sidebar Navigation */}
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <span className="dash-brand-title">ACADEMY</span>
          <span className="dash-brand-sub">Student Portal</span>
        </div>

        <nav className="dash-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dash-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          {BOTTOM_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`dash-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}

          <button
            type="button"
            className="dash-nav-item dash-logout"
            onClick={onLogout}
          >
            <NavIcon name="logout" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dash-main">
        <header className="dash-topbar">
          <h1 className="dash-page-title">{currentTitle}</h1>

          <div className="dash-topbar-actions">
            <div className="dash-search">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button type="button" className="dash-icon-btn" aria-label="Notifications">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            <div className="dash-avatar" title={adminEmail || 'Admin'}>
              {(adminEmail || 'A').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="dash-content">
          {activeTab === 'dashboard' ? (
            <>
              {/* Row 1: KPI Cards */}
              <section className="dash-kpi-grid">
                <div className="dash-kpi-card kpi-celadon">
                  <span className="dash-kpi-label">Total Students</span>
                  <strong className="dash-kpi-value">{formatNumber(kpis.totalStudents.value)}</strong>
                  <span className="dash-kpi-meta">{kpis.totalStudents.change}</span>
                </div>
                <div className="dash-kpi-card kpi-blush">
                  <span className="dash-kpi-label">Total Teachers</span>
                  <strong className="dash-kpi-value">{formatNumber(kpis.totalTeachers.value)}</strong>
                  <span className="dash-kpi-meta">{kpis.totalTeachers.change}</span>
                </div>
                <div className="dash-kpi-card kpi-gold">
                  <span className="dash-kpi-label">Monthly Revenue</span>
                  <strong className="dash-kpi-value">{formatCurrency(kpis.monthlyRevenue.value)}</strong>
                  <span className="dash-kpi-meta">{kpis.monthlyRevenue.change}</span>
                </div>
                <div className="dash-kpi-card kpi-celadon">
                  <span className="dash-kpi-label">Net Profit</span>
                  <strong className="dash-kpi-value">{formatCurrency(kpis.netProfit.value)}</strong>
                  <span className="dash-kpi-meta">{kpis.netProfit.change}</span>
                </div>
              </section>

              {/* Row 2: Student Overview & Payments Overview */}
              <section className="dash-grid-mid">
                <div className="dash-card">
                  <h2 className="dash-card-title">Student Overview</h2>
                  <div className="dash-student-split">
                    <div className="dash-subpanel">
                      <div className="dash-subpanel-head">
                        <span>Percentage of Attendance</span>
                        <span className="dash-chip">Week ▾</span>
                      </div>
                      <div className="dash-hbar-list">
                        {studentOverview.attendanceByDay.map((row, idx) => (
                          <div key={row.day} className="dash-hbar-row">
                            <span className="dash-hbar-day">{row.day}</span>
                            <div className="dash-hbar-track">
                              <div
                                className="dash-hbar-fill"
                                style={{
                                  width: `${row.percentage}%`,
                                  backgroundColor: ATTENDANCE_COLORS[idx % ATTENDANCE_COLORS.length],
                                }}
                              />
                            </div>
                            <span className="dash-hbar-val">{row.percentage}%</span>
                          </div>
                        ))}
                      </div>
                      <div className="dash-stat-lines">
                        <div>
                          <span>Total Male Students</span>
                          <strong>{formatNumber(studentOverview.totalMaleStudents)}</strong>
                        </div>
                        <div>
                          <span>Total Female Students</span>
                          <strong>{formatNumber(studentOverview.totalFemaleStudents)}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="dash-subpanel dash-center">
                      <span className="dash-subpanel-title">Students by Group</span>
                      <div className="dash-donut" aria-label="Students by group chart">
                        <div className="dash-donut-hole" />
                      </div>
                      <div className="dash-legend">
                        {studentOverview.studentsByGroup.map((g) => (
                          <div key={g.group}>
                            <span
                              className="dot"
                              style={{ background: GROUP_COLORS[g.group] || 'var(--color-oxidized-gold)' }}
                            />
                            <span>{g.group}</span>
                            <strong>{formatNumber(g.count)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="dash-card-footer">
                    <button
                      type="button"
                      className="dash-btn-primary"
                      onClick={() => setActiveTab('students')}
                    >
                      Student Management
                    </button>
                  </div>
                </div>

                <div className="dash-card">
                  <h2 className="dash-card-title">Payments Overview</h2>
                  <div className="dash-stat-lines">
                    <div>
                      <span>Pending Payments</span>
                      <strong>{formatCurrency(paymentsOverview.pendingPayments)}</strong>
                    </div>
                    <div>
                      <span>Amount Collected this Month</span>
                      <strong>{formatCurrency(paymentsOverview.amountCollectedThisMonth)}</strong>
                    </div>
                  </div>

                  <div className="dash-ring-wrap">
                    <span className="dash-subpanel-title">Payment Status</span>
                    <div
                      className="dash-ring"
                      style={{
                        background: `conic-gradient(var(--color-burnt-amber) 0% ${paymentsOverview.paymentStatus.paidPercentage}%, rgba(241, 227, 217, 0.9) ${paymentsOverview.paymentStatus.paidPercentage}% 100%)`,
                      }}
                    >
                      <div className="dash-ring-hole" />
                    </div>
                    <div className="dash-ring-legend">
                      <span>
                        <i className="dot" style={{ background: 'var(--color-burnt-amber)' }} />
                        Paid: {paymentsOverview.paymentStatus.paidPercentage}%
                      </span>
                      <span>
                        <i className="dot" style={{ background: 'var(--color-misty-blush)' }} />
                        Unpaid: {paymentsOverview.paymentStatus.unpaidPercentage}%
                      </span>
                    </div>
                  </div>

                  <div className="dash-card-footer">
                    <button
                      type="button"
                      className="dash-btn-primary"
                      onClick={() => setActiveTab('fees')}
                    >
                      Payment Details
                    </button>
                  </div>
                </div>
              </section>

              {/* Row 3: Profit Overview & Teachers Overview */}
              <section className="dash-grid-bottom">
                <div className="dash-card">
                  <h2 className="dash-card-title">Profit Overview</h2>
                  <div className="dash-stat-lines" style={{ marginBottom: '0.75rem' }}>
                    <div>
                      <span>Profit this Month</span>
                      <strong>{formatCurrency(profitOverview.profitThisMonth)}</strong>
                    </div>
                  </div>
                  <span className="dash-subpanel-title" style={{ display: 'block', textAlign: 'center', marginBottom: '0.6rem' }}>
                    Expenses This Month
                  </span>
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Categories</th>
                        <th>Percentage</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitOverview.expensesThisMonth.map((row) => (
                        <tr key={row.category}>
                          <td>{row.category}</td>
                          <td>{row.percentage}%</td>
                          <td>{formatCurrency(row.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="dash-card-footer">
                    <button
                      type="button"
                      className="dash-btn-primary"
                      onClick={() => setActiveTab('reports')}
                    >
                      Financial Reports
                    </button>
                  </div>
                </div>

                <div className="dash-card">
                  <h2 className="dash-card-title">Teachers Overview</h2>
                  <div className="dash-student-split">
                    <div>
                      <div className="dash-stat-lines" style={{ marginBottom: '1rem' }}>
                        <div>
                          <span>Total Teachers</span>
                          <strong>{formatNumber(teachersOverview.totalTeachers)}</strong>
                        </div>
                        <div>
                          <span>Salary Distributed</span>
                          <strong>{formatCurrency(teachersOverview.salaryDistributed)}</strong>
                        </div>
                        <div>
                          <span>Recently Hired</span>
                          <strong>{teachersOverview.recentlyHired}</strong>
                        </div>
                      </div>

                      <span className="dash-subpanel-title">Top Teachers</span>
                      <div className="dash-teacher-list">
                        {teachersOverview.topTeachers.map((t) => (
                          <div key={t.id || t.name} className="dash-teacher-row">
                            <span>{t.name}</span>
                            <span className="dash-rating">★ {t.rating}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="dash-subpanel dash-center">
                      <span className="dash-subpanel-title">Salary Statistics</span>
                      <div className="dash-vbars">
                        <div className="dash-vbar-col">
                          <span className="dash-vbar-val">
                            {teachersOverview.salaryStatistics.unpaidPercentage}%
                          </span>
                          <div
                            className="dash-vbar"
                            style={{
                              height: `${teachersOverview.salaryStatistics.unpaidPercentage}%`,
                              background: 'var(--color-celadon-green)',
                            }}
                          />
                          <span className="dash-vbar-label">Unpaid</span>
                        </div>
                        <div className="dash-vbar-col">
                          <span className="dash-vbar-val">
                            {teachersOverview.salaryStatistics.paidPercentage}%
                          </span>
                          <div
                            className="dash-vbar"
                            style={{
                              height: `${teachersOverview.salaryStatistics.paidPercentage}%`,
                              background: 'var(--color-deep-bronze)',
                            }}
                          />
                          <span className="dash-vbar-label">Paid</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="dash-card-footer">
                    <button type="button" className="dash-btn-outline">
                      Teacher Management
                    </button>
                  </div>
                </div>
              </section>
            </>
          ) : activeTab === 'registration' ? (
            <StudentRegistration />
          ) : activeTab === 'students' ? (
            <Students />
          ) : activeTab === 'fees' ? (
            <Fees />
          ) : activeTab === 'receipt' ? (
            <Receipts />
          ) : activeTab === 'reports' ? (
            <Reports />
          ) : activeTab === 'settings' ? (
            <Settings adminEmail={adminEmail} onLogout={onLogout} />
          ) : (
            <section className="dash-card dash-placeholder">
              <h2 className="dash-card-title">{currentTitle}</h2>
              <p className="dash-placeholder-text">
                This module is ready to be built using the Kaya Mantra editorial palette and typography.
              </p>
              <button
                type="button"
                className="dash-btn-primary"
                onClick={() => setActiveTab('dashboard')}
              >
                Back to Dashboard
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
