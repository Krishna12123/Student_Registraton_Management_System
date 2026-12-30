import React, { useState, useEffect, useCallback } from 'react';
import { settingsService, SETTINGS_BACKEND_LIMITATIONS } from '../../services/settings/settingsService.js';

function BatchManagement() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await settingsService.getBatches();
      setBatches(Array.isArray(data) ? data : data?.batches || []);
    } catch (err) {
      setBatches([]);
      setError(
        err?.status === 404
          ? SETTINGS_BACKEND_LIMITATIONS.batches
          : err?.message || 'Unable to load batches.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = batches.filter((b) => {
    const q = search.trim().toLowerCase();
    return !q || (b.name || '').toLowerCase().includes(q) || (b.id || '').toLowerCase().includes(q);
  });

  return (
    <div className="sm-card">
      <div className="sm-toolbar">
        <h3 className="sm-section-heading" style={{ border: 'none', margin: 0 }}>
          Batch Management
        </h3>
        <input
          type="search"
          className="sm-select"
          placeholder="Search batch name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="sm-skeleton-row" />
      ) : error ? (
        <div className="sm-state-box" role="alert">
          <h3 className="sm-state-title">Batches Unavailable</h3>
          <p className="sm-state-text">{error}</p>
          <button type="button" className="sm-btn-outline" onClick={load}>
            Retry
          </button>
        </div>
      ) : !filtered.length ? (
        <div className="sm-state-box">
          <h3 className="sm-state-title">No Batches Found</h3>
          <p className="sm-state-text">No batch records are available from the backend.</p>
        </div>
      ) : (
        <div className="sm-table-scroll">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Batch Name</th>
                <th>Course</th>
                <th>Session</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td className="sm-id-mono">{b.id}</td>
                  <td className="sm-name-cell">{b.name}</td>
                  <td>{b.courseName || '—'}</td>
                  <td>{b.academicSession || '—'}</td>
                  <td>{b.startDate || '—'}</td>
                  <td>{b.endDate || '—'}</td>
                  <td>
                    <span className="sm-badge sm-badge-active">{b.status || 'Active'}</span>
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

export default BatchManagement;
