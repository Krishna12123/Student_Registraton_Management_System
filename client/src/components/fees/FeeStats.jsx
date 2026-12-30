import React from 'react';

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString()}`;

function FeeStats({ summary }) {
  const cards = [
    { label: 'Total Expected Fees', value: formatCurrency(summary.totalExpected), tone: 'fee-stat-ivory' },
    { label: 'Total Fees Collected', value: formatCurrency(summary.totalCollected), tone: 'fee-stat-celadon' },
    { label: 'Total Pending Fees', value: formatCurrency(summary.totalPending), tone: 'fee-stat-gold' },
    { label: 'Overdue Fees', value: formatCurrency(summary.overdueFees), tone: 'fee-stat-blush' },
    { label: 'Paid Students', value: Number(summary.paidStudents || 0).toLocaleString(), tone: 'fee-stat-celadon' },
    { label: 'Students with Pending Fees', value: Number(summary.pendingStudents || 0).toLocaleString(), tone: 'fee-stat-gold' },
  ];

  return (
    <section className="fee-stats-grid" aria-label="Fees statistics">
      {cards.map((card) => (
        <div key={card.label} className={`fee-stat-card ${card.tone}`}>
          <span className="fee-stat-label">{card.label}</span>
          <strong className="fee-stat-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}

export default FeeStats;
