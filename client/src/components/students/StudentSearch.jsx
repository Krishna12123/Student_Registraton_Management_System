import React from 'react';

function StudentSearch({ value, onChange }) {
  return (
    <label className="sm-search-box" aria-label="Search students by name or ID">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="search"
        placeholder="Search by student name or ID..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export default StudentSearch;
