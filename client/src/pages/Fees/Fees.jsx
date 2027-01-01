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

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  marginTop: '14px',
  marginBottom: '14px',
};

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '13px',
  fontWeight: 600,
  color: '#4a4036',
};

const fieldStyle = {
  width: '100%',
  height: '42px',
  padding: '0 12px',
  border: '1px solid #d8d0c2',
  borderRadius: '8px',
  background: '#fff',
  color: '#333',
  fontSize: '14px',
  lineHeight: '42px',
  boxSizing: 'border-box',
};

function Fees() {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeForm, setActiveForm] = useState(null);

  const {
    students,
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
    createFee,
    recordPayment,
  } = useFees();

  const [feeStudentId, setFeeStudentId] = useState('');
  const [totalFee, setTotalFee] = useState('');
  const [feeDueDate, setFeeDueDate] = useState('');

  const [paymentStudentId, setPaymentStudentId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [remarks, setRemarks] = useState('');

  const [savingFee, setSavingFee] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  const handleCreateFee = async (event) => {
    event.preventDefault();
    setFormMessage('');
    setFormError('');

    if (!feeStudentId || !totalFee || Number(totalFee) <= 0) {
      setFormError('Please select a student and enter a valid total fee.');
      return;
    }

    setSavingFee(true);

    try {
      const payload = {
        studentId: feeStudentId,
        totalFee: Number(totalFee),
        installments: feeDueDate
          ? [{ amount: Number(totalFee), dueDate: feeDueDate }]
          : [],
      };

      await createFee(payload);

      setFeeStudentId('');
      setTotalFee('');
      setFeeDueDate('');
      setFormMessage('Fee record created successfully.');
    } catch (err) {
      setFormError(err.message || 'Unable to create fee record.');
    } finally {
      setSavingFee(false);
    }
  };

  const handleRecordPayment = async (event) => {
    event.preventDefault();
    setFormMessage('');
    setFormError('');

    if (!paymentStudentId || !paymentAmount || Number(paymentAmount) <= 0) {
      setFormError('Please select a student and enter a valid payment amount.');
      return;
    }

    setSavingPayment(true);

    try {
      await recordPayment(paymentStudentId, {
        amount: Number(paymentAmount),
        paymentMethod,
        transactionId: transactionId.trim(),
        remarks: remarks.trim(),
      });

      setPaymentAmount('');
      setTransactionId('');
      setRemarks('');
      setFormMessage('Payment recorded successfully.');
    } catch (err) {
      setFormError(err.message || 'Unable to record payment.');
    } finally {
      setSavingPayment(false);
    }
  };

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

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button
          type="button"
          className="sm-btn-outline"
          style={activeForm === 'create' ? { background: '#c58a55', color: '#fff', borderColor: '#c58a55' } : undefined}
          onClick={() => setActiveForm(activeForm === 'create' ? null : 'create')}
        >
          {activeForm === 'create' ? 'Close Create Fee' : '+ Create Student Fee'}
        </button>
        <button
          type="button"
          className="sm-btn-outline"
          style={activeForm === 'payment' ? { background: '#c58a55', color: '#fff', borderColor: '#c58a55' } : undefined}
          onClick={() => setActiveForm(activeForm === 'payment' ? null : 'payment')}
        >
          {activeForm === 'payment' ? 'Close Record Payment' : '+ Record Fee Payment'}
        </button>
      </div>

      {activeForm === 'create' && (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => setActiveForm(null)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(38, 30, 24, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          zIndex: 1000,
        }}
      >
      <section
        className="sm-card"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: '24px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h3 style={{ margin: 0 }}>Create Student Fee</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setActiveForm(null)}
            style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b6259', lineHeight: 1 }}
          >
            ×
          </button>
        </div>
        <p style={{ marginTop: 0 }}>Select a registered student and create their fee record.</p>

        <form onSubmit={handleCreateFee} style={formStyle}>
          <label style={labelStyle}>
            Student
            <select
              style={fieldStyle}
              value={feeStudentId}
              onChange={(e) => setFeeStudentId(e.target.value)}
              required
            >
              <option value="">Select student</option>
              {students.map((student) => (
                <option key={student._id} value={student.studentId}>
                  {student.fullName} ({student.studentId})
                </option>
              ))}
            </select>
          </label>

          <label style={labelStyle}>
            Total Fee (₹)
            <input
              style={fieldStyle}
              type="number"
              min="1"
              step="0.01"
              value={totalFee}
              onChange={(e) => setTotalFee(e.target.value)}
              placeholder="Enter total fee"
              required
            />
          </label>

          <label style={labelStyle}>
            Optional Due Date
            <input
              style={fieldStyle}
              type="date"
              value={feeDueDate}
              onChange={(e) => setFeeDueDate(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="sm-btn-outline"
            disabled={savingFee || loading}
            style={{ width: '100%', padding: '11px', marginTop: '4px', background: '#c58a55', color: '#fff', borderColor: '#c58a55', fontWeight: 600 }}
          >
            {savingFee ? 'Creating...' : 'Create Fee'}
          </button>
        </form>
      </section>
      </div>
      )}

      {activeForm === 'payment' && (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => setActiveForm(null)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(38, 30, 24, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          zIndex: 1000,
        }}
      >
      <section
        className="sm-card"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: '24px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h3 style={{ margin: 0 }}>Record Fee Payment</h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setActiveForm(null)}
            style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b6259', lineHeight: 1 }}
          >
            ×
          </button>
        </div>
        <p style={{ marginTop: 0 }}>Record a payment against a student's pending fee balance.</p>

        <form onSubmit={handleRecordPayment} style={formStyle}>
          <label>
            Student with Pending Fee
            <select
              style={fieldStyle}
              value={paymentStudentId}
              onChange={(e) => setPaymentStudentId(e.target.value)}
              required
            >
              <option value="">Select student</option>
              {installments.map((item) => (
                <option key={item.studentId} value={item.studentId}>
                  {item.studentName} ({item.studentId}) — Pending ₹{item.remainingAmount}
                </option>
              ))}
            </select>
          </label>

          <label>
            Payment Amount (₹)
            <input
              style={fieldStyle}
              type="number"
              min="1"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </label>

          <label>
            Payment Method
            <select
              style={fieldStyle}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
            </select>
          </label>

          <label>
            Transaction ID (Optional)
            <input
              style={fieldStyle}
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              maxLength="100"
              placeholder="Transaction reference"
            />
          </label>

          <label>
            Remarks (Optional)
            <input
              style={fieldStyle}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              maxLength="500"
              placeholder="Payment remarks"
            />
          </label>

          <button
            type="submit"
            className="sm-btn-outline"
            disabled={savingPayment || loading}
            style={{ width: '100%', padding: '11px', marginTop: '4px', background: '#c58a55', color: '#fff', borderColor: '#c58a55', fontWeight: 600 }}
          >
            {savingPayment ? 'Saving...' : 'Record Payment'}
          </button>
        </form>
      </section>
      </div>
      )}

      {formMessage && (
        <p role="status" style={{ color: 'green', marginBottom: '12px' }}>
          {formMessage}
        </p>
      )}

      {formError && (
        <p role="alert" style={{ color: 'crimson', marginBottom: '12px' }}>
          {formError}
        </p>
      )}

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
          <FeeStructures structures={structures} loading={loading} error={error} onRetry={fetchFees} />
        )}

        {activeTab === 'installments' && (
          <InstallmentManager installments={installments} loading={loading} error={error} onRetry={fetchFees} />
        )}

        {activeTab === 'dues' && (
          <DueDateTracker installments={installments} loading={loading} error={error} onRetry={fetchFees} />
        )}

        {activeTab === 'history' && (
          <PaymentHistory payments={payments} loading={loading} error={error} onRetry={fetchFees} />
        )}
      </section>
    </div>
  );
}

export default Fees;
