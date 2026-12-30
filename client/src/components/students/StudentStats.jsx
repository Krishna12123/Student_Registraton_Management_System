import React from 'react';

function StudentStats({ stats }) {
  const cards = [
    { label: 'Total Students', value: stats.total, tone: 'sm-stat-celadon' },
    { label: 'Active Students', value: stats.active, tone: 'sm-stat-gold' },
    { label: 'Inactive Students', value: stats.inactive, tone: 'sm-stat-blush' },
    { label: 'Recently Registered (30d)', value: stats.recent, tone: 'sm-stat-ivory' },
  ];

  return (
    <section className="sm-stats-grid" aria-label="Student statistics">
      {cards.map((card) => (
        <div key={card.label} className={`sm-stat-card ${card.tone}`}>
          <span className="sm-stat-label">{card.label}</span>
          <strong className="sm-stat-value">{Number(card.value || 0).toLocaleString()}</strong>
        </div>
      ))}
    </section>
  );
}

export default StudentStats;
