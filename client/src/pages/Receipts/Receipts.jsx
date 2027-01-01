import React, { useState } from 'react';
import { useReceipts } from '../../hooks/receipts/useReceipts.js';
import { COURSES_MOCK } from '../../services/mockData.js';
import { receiptService } from '../../services/receipts/receiptService.js';
import ReceiptDocument from '../../components/receipts/ReceiptDocument.jsx';
import '../../components/students/students.css';
import '../../components/receipts/receipts.css';

const formatCurrency = (n) => `â‚¹${Number(n || 0).toLocaleString()}`;

function Receipts() {
  const {
    receipts,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    courseFilter,
    setCourseFilter,
    fetchReceipts,
  } = useReceipts();

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [downloading, setDownloading] = useState(null);

  if (selectedReceipt) {
    return (
      <ReceiptDocument
        receipt={selectedReceipt}
        onBack={() => setSelectedReceipt(null)}
      />
    );
  }

  return (
    <div className="rcpt-wrapper">
      <div className="rcpt-header">
        <div>
          <h2 className="rcpt-title">Fee Receipts</h2>
          <p className="rcpt-subtitle">
            View, print, and download official receipts for confirmed fee payments
          </p>
        </div>
        <button type="button" className="sm-btn-outline" onClick={fetchReceipts}>
          Refresh Receipts
        </button>
      </div>

      <section className="sm-card">
        <div className="sm-toolbar">
          <label className="sm-search-box" aria-label="Search receipts">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder="Search by receipt no., name, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="sm-filters">
            <select
              className="sm-select"
              aria-label="Filter receipts by course"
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
          </div>
        </div>

        {loading ? (
          <div aria-busy="true">
            <div className="sm-skeleton-row" />
            <div className="sm-skeleton-row" />
          </div>
        ) : error ? (
          <div className="sm-state-box" role="alert">
            <h3 className="sm-state-title">Receipt History Unavailable</h3>
            <p className="sm-state-text">{error}</p>
            <button type="button" className="sm-btn-outline" onClick={fetchReceipts}>
              Retry
            </button>
          </div>
        ) : !receipts.length ? (
          <div className="sm-state-box">
            <h3 className="sm-state-title">No Receipts Found</h3>
            <p className="sm-state-text">
              No confirmed payment receipts are available from the backend.
            </p>
          </div>
        ) : (
          <div className="sm-table-scroll">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Receipt No.</th>
                  <th>Student Name</th>
                  <th>Student ID</th>
                  <th>Payment Amount</th>
                  <th>Payment Date</th>
                  <th>Method</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.receiptNumber || r.transactionId}>
                    <td className="sm-id-mono">{r.receiptNumber || 'â€”'}</td>
                    <td className="sm-name-cell">{r.studentName || 'â€”'}</td>
                    <td className="sm-id-mono">{r.studentId || 'â€”'}</td>
                    <td>{formatCurrency(r.amount)}</td>
                    <td>{r.paymentDate || 'â€”'}</td>
                    <td>{r.paymentMethod || 'â€”'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="sm-btn-outline"
                          style={{ padding: '0.32rem 0.75rem', whiteSpace: 'nowrap' }}
                          onClick={() => setSelectedReceipt(r)}
                        >
                          View Receipt
                        </button>
                        <button
                          type="button"
                          className="sm-btn-outline"
                          style={{ padding: '0.32rem 0.75rem', whiteSpace: 'nowrap' }}
                          disabled={downloading === r.receiptNumber}
                          onClick={async () => {
                            try {
                              setDownloading(r.receiptNumber);
                              const blob = await receiptService.download(r.receiptNumber);
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `Receipt-${r.receiptNumber}.pdf`;
                              document.body.appendChild(link);
                              link.click();
                              link.remove();
                              URL.revokeObjectURL(url);
                            } catch (err) {
                              window.alert(err.message || 'Receipt download failed');
                            } finally {
                              setDownloading(null);
                            }
                          }}
                        >
                          {downloading === r.receiptNumber ? 'Downloading...' : 'Download PDF'}
                        </button>
                      </div>
                    </td>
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

export default Receipts;



