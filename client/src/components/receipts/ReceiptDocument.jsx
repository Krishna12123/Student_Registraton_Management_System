import React from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function ReceiptDocument({ receipt, onBack }) {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const prevTitle = document.title;
    document.title = `Receipt_${receipt.receiptNumber || 'Payment'}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  return (
    <div className="rcpt-wrapper">
      <div className="rcpt-header rcpt-no-print">
        <button type="button" className="sm-btn-outline" onClick={onBack}>
          Back to Receipt History
        </button>
        <div className="sm-filters">
          <button type="button" className="sm-btn-outline" onClick={handlePrint}>
            Print Receipt
          </button>
          <button type="button" className="sm-btn-primary" onClick={handleDownloadPdf}>
            Download PDF
          </button>
        </div>
      </div>

      <article className="rcpt-paper" aria-label="Fee receipt">
        <header className="rcpt-paper-head">
          <div>
            <div className="rcpt-brand-name">ACADEMY</div>
            <div className="rcpt-brand-sub">Student Portal · Official Fee Receipt</div>
          </div>
          <div className="rcpt-badge-box">
            <span className="rcpt-number-label">Receipt Number</span>
            <strong className="rcpt-number-val">{receipt.receiptNumber || '—'}</strong>
          </div>
        </header>

        <div className="rcpt-grid">
          <section>
            <h3 className="rcpt-section-title">Student Details</h3>
            <div className="rcpt-kv"><span>Student Name</span><strong>{receipt.studentName || '—'}</strong></div>
            <div className="rcpt-kv"><span>Student ID</span><strong>{receipt.studentId || '—'}</strong></div>
            <div className="rcpt-kv"><span>Course / Dept</span><strong>{receipt.course || '—'}</strong></div>
            <div className="rcpt-kv"><span>Academic Session</span><strong>{receipt.academicSession || '—'}</strong></div>
            {receipt.email && <div className="rcpt-kv"><span>Email</span><strong>{receipt.email}</strong></div>}
            {receipt.phone && <div className="rcpt-kv"><span>Phone</span><strong>{receipt.phone}</strong></div>}
          </section>

          <section>
            <h3 className="rcpt-section-title">Payment Details</h3>
            <div className="rcpt-kv"><span>Transaction ID</span><strong>{receipt.transactionId || '—'}</strong></div>
            <div className="rcpt-kv"><span>Payment Date</span><strong>{receipt.paymentDate || '—'}</strong></div>
            <div className="rcpt-kv"><span>Payment Method</span><strong>{receipt.paymentMethod || '—'}</strong></div>
            <div className="rcpt-kv"><span>Status</span><strong>{receipt.paymentStatus || receipt.status || 'Paid'}</strong></div>
            {receipt.installmentNumber != null && (
              <div className="rcpt-kv"><span>Installment No.</span><strong>#{receipt.installmentNumber}</strong></div>
            )}
            {receipt.remainingBalance != null && (
              <div className="rcpt-kv"><span>Remaining Balance</span><strong>{formatCurrency(receipt.remainingBalance)}</strong></div>
            )}
          </section>
        </div>

        <div className="rcpt-amount-box">
          <span className="rcpt-amount-label">Amount Paid</span>
          <strong className="rcpt-amount-val">{formatCurrency(receipt.amount)}</strong>
        </div>

        <footer className="rcpt-footer">
          <p>This receipt confirms a verified payment recorded by the backend.</p>
          <div className="rcpt-sig">Authorized Signature</div>
        </footer>
      </article>
    </div>
  );
}

export default ReceiptDocument;
