import React, { useState, useEffect, useCallback } from 'react';
import { reportService, REPORT_BACKEND_LIMITATIONS } from '../../services/reports/reportService.js';
import { COURSES_MOCK } from '../../services/mockData.js';
import { exportToCsv, exportToExcel } from '../../utils/exportReport.js';
import '../../components/students/students.css';
import '../../components/fees/fees.css';
import '../../components/reports/reports.css';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

const REPORT_TABS = [
  { id: 'monthlyFees', label: 'Monthly Fee Collection', file: 'monthly_fee_collection' },
  { id: 'pendingFees', label: 'Pending Fees Report', file: 'pending_fees_report' },
  { id: 'courseStudents', label: 'Course-Wise Students', file: 'course_wise_students' },
  { id: 'admissions', label: 'Admission Report', file: 'admission_report' },
];

const COLUMNS = {
  monthlyFees: [
    { key: 'month', label: 'Month' },
    { key: 'totalCollection', label: 'Total Collection (₹)' },
    { key: 'paymentCount', label: 'Successful Payments' },
    { key: 'studentCount', label: 'Students Paid' },
  ],
  pendingFees: [
    { key: 'studentId', label: 'Student ID' },
    { key: 'studentName', label: 'Student Name' },
    { key: 'course', label: 'Course' },
    { key: 'pendingAmount', label: 'Pending Amount (₹)' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'status', label: 'Status' },
  ],
  courseStudents: [
    { key: 'courseId', label: 'Course ID' },
    { key: 'courseName', label: 'Course Name' },
    { key: 'totalStudents', label: 'Total Students' },
    { key: 'activeStudents', label: 'Active Students' },
    { key: 'inactiveStudents', label: 'Inactive Students' },
  ],
  admissions: [
    { key: 'studentId', label: 'Student ID' },
    { key: 'studentName', label: 'Student Name' },
    { key: 'course', label: 'Course' },
    { key: 'admissionDate', label: 'Admission Date' },
    { key: 'admissionStatus', label: 'Status' },
  ],
};

function Reports({ token }) {
  const [activeTab, setActiveTab] = useState('monthlyFees');
  const [courseFilter, setCourseFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exportMsg, setExportMsg] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (activeTab === 'monthlyFees') data = await reportService.getMonthlyFeeCollection(token);
      else if (activeTab === 'pendingFees') data = await reportService.getPendingFees(token);
      else if (activeTab === 'courseStudents') data = await reportService.getCourseWiseStudents(token);
      else data = await reportService.getAdmissions(token);

      setRows(Array.isArray(data) ? data : data?.records || []);
    } catch (err) {
      setRows([]);
      setError(
        err?.status === 404
          ? REPORT_BACKEND_LIMITATIONS[activeTab]
          : err?.message || 'Unable to load report data from the backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, token]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const filteredRows = rows.filter((row) => {
    const matchCourse =
      courseFilter === 'All' ||
      row.course === courseFilter ||
      row.courseName === courseFilter;
    const dateVal = row.admissionDate || row.dueDate || '';
    const matchFrom = !dateFrom || !dateVal || dateVal >= dateFrom;
    const matchTo = !dateTo || !dateVal || dateVal <= dateTo;
    return matchCourse && matchFrom && matchTo;
  });

  const currentTabMeta = REPORT_TABS.find((t) => t.id === activeTab);
  const currentCols = COLUMNS[activeTab];

  const handleExportCsv = () => {
    exportToCsv(currentTabMeta.file, currentCols, filteredRows);
    setExportMsg(`Exported ${currentTabMeta.file}.csv`);
    setTimeout(() => setExportMsg(''), 3000);
  };

  const handleExportExcel = () => {
    exportToExcel(currentTabMeta.file, currentCols, filteredRows);
    setExportMsg(`Exported ${currentTabMeta.file}.xls`);
    setTimeout(() => setExportMsg(''), 3000);
  };

  const clearFilters = () => {
    setCourseFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="rpt-wrapper">
      <div className="rpt-header">
        <div>
          <h2 className="rpt-title">Reports & Analytics</h2>
          <p className="rpt-subtitle">
            Monitor fee collections, pending balances, enrollments, and admissions
          </p>
        </div>

        <div className="rpt-export-bar">
          <button
            type="button"
            className="sm-btn-outline"
            onClick={handleExportCsv}
            disabled={!filteredRows.length}
          >
            Export CSV
          </button>
          <button
            type="button"
            className="sm-btn-primary"
            onClick={handleExportExcel}
            disabled={!filteredRows.length}
          >
            Export Excel
          </button>
        </div>
      </div>

      {exportMsg && (
        <div className="sm-toast sm-toast-success" role="status">
          <span>{exportMsg}</span>
        </div>
      )}

      <section className="rpt-kpi-grid" aria-label="Report summary">
        <div className="rpt-kpi">
          <span className="rpt-kpi-label">Active Report Records</span>
          <strong className="rpt-kpi-val">{filteredRows.length}</strong>
        </div>
        <div className="rpt-kpi">
          <span className="rpt-kpi-label">Total Fees Collected</span>
          <strong className="rpt-kpi-val">
            {activeTab === 'monthlyFees'
              ? formatCurrency(
                  filteredRows.reduce((sum, r) => sum + Number(r.totalCollection || 0), 0)
                )
              : '—'}
          </strong>
        </div>
        <div className="rpt-kpi">
          <span className="rpt-kpi-label">Total Pending Fees</span>
          <strong className="rpt-kpi-val">
            {activeTab === 'pendingFees'
              ? formatCurrency(
                  filteredRows.reduce((sum, r) => sum + Number(r.pendingAmount || 0), 0)
                )
              : '—'}
          </strong>
        </div>
        <div className="rpt-kpi">
          <span className="rpt-kpi-label">Selected Course</span>
          <strong className="rpt-kpi-val" style={{ fontSize: '1.25rem' }}>
            {courseFilter}
          </strong>
        </div>
      </section>

      <div className="fee-tabs" role="tablist" aria-label="Report types">
        {REPORT_TABS.map((tab) => (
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
            <input
              type="date"
              className="sm-select"
              aria-label="Start date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <input
              type="date"
              className="sm-select"
              aria-label="End date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <button type="button" className="sm-btn-outline" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {loading ? (
          <div aria-busy="true">
            <div className="sm-skeleton-row" />
            <div className="sm-skeleton-row" />
            <div className="sm-skeleton-row" />
          </div>
        ) : error ? (
          <div className="sm-state-box" role="alert">
            <h3 className="sm-state-title">{currentTabMeta.label} Unavailable</h3>
            <p className="sm-state-text">{error}</p>
            <button type="button" className="sm-btn-outline" onClick={loadReport}>
              Retry
            </button>
          </div>
        ) : !filteredRows.length ? (
          <div className="sm-state-box">
            <h3 className="sm-state-title">No Matching Records</h3>
            <p className="sm-state-text">
              No records match the selected filters for this report.
            </p>
          </div>
        ) : (
          <div className="sm-table-scroll">
            <table className="sm-table">
              <thead>
                <tr>
                  {currentCols.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, idx) => (
                  <tr key={row.id || row.studentId || row.courseId || idx}>
                    {currentCols.map((c) => (
                      <td key={c.key}>{row[c.key] ?? '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;
