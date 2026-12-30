import React, { useState, useEffect, useCallback } from 'react';
import { settingsService, SETTINGS_BACKEND_LIMITATIONS } from '../../services/settings/settingsService.js';

function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await settingsService.getCourses();
      setCourses(Array.isArray(data) ? data : data?.courses || []);
    } catch (err) {
      setCourses([]);
      setError(
        err?.status === 404
          ? SETTINGS_BACKEND_LIMITATIONS.courses
          : err?.message || 'Unable to load courses.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || (c.name || '').toLowerCase().includes(q) || (c.id || '').toLowerCase().includes(q);
  });

  return (
    <div className="sm-card">
      <div className="sm-toolbar">
        <h3 className="sm-section-heading" style={{ border: 'none', margin: 0 }}>
          Course Management
        </h3>
        <input
          type="search"
          className="sm-select"
          placeholder="Search course name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="sm-skeleton-row" />
      ) : error ? (
        <div className="sm-state-box" role="alert">
          <h3 className="sm-state-title">Courses Unavailable</h3>
          <p className="sm-state-text">{error}</p>
          <button type="button" className="sm-btn-outline" onClick={load}>
            Retry
          </button>
        </div>
      ) : !filtered.length ? (
        <div className="sm-state-box">
          <h3 className="sm-state-title">No Courses Found</h3>
          <p className="sm-state-text">No course records are available from the backend.</p>
        </div>
      ) : (
        <div className="sm-table-scroll">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Course ID</th>
                <th>Course Name</th>
                <th>Code</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="sm-id-mono">{c.id}</td>
                  <td className="sm-name-cell">{c.name}</td>
                  <td>{c.code || '—'}</td>
                  <td>{c.duration || '—'}</td>
                  <td>
                    <span className="sm-badge sm-badge-active">{c.status || 'Active'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CourseManagement;
