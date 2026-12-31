import React, { useState, useEffect, useCallback } from 'react';
import { settingsService } from '../../services/settings/settingsService.js';

const EMPTY_FORM = {
  batchName: '',
  batchCode: '',
  course: '',
  startDate: '',
  endDate: '',
  startTime: '',
  endTime: '',
  capacity: 30,
};

function BatchManagement() {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [batchResult, courseResult] = await Promise.all([
        settingsService.getBatches(),
        settingsService.getCourses(),
      ]);

      setBatches(
        Array.isArray(batchResult)
          ? batchResult
          : batchResult?.data || batchResult?.batches || []
      );

      setCourses(
        (courseResult?.data || courseResult?.courses || [])
          .filter((course) => course.status === 'Active')
      );
    } catch (err) {
      setError(err.message || 'Unable to load batches.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMessage('');
    setShowForm(true);
  };

  const openEdit = (batch) => {
    setEditingId(batch._id);
    setForm({
      batchName: batch.batchName || '',
      batchCode: batch.batchCode || '',
      course: batch.course?._id || batch.course || '',
      startDate: batch.startDate ? batch.startDate.slice(0, 10) : '',
      endDate: batch.endDate ? batch.endDate.slice(0, 10) : '',
      startTime: batch.startTime || '',
      endTime: batch.endTime || '',
      capacity: batch.capacity || 30,
    });
    setMessage('');
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === 'capacity' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      if (new Date(form.endDate) < new Date(form.startDate)) {
        throw new Error('End date cannot be earlier than start date.');
      }

      if (form.endTime <= form.startTime) {
        throw new Error('End time must be later than start time.');
      }

      if (editingId) {
        await settingsService.updateBatch(editingId, form);
        setMessage('Batch updated successfully.');
      } else {
        await settingsService.createBatch(form);
        setMessage('Batch created successfully.');
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await load();
    } catch (err) {
      setMessage(err.message || 'Unable to save batch.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this batch?')) {
      return;
    }

    setMessage('');

    try {
      await settingsService.deleteBatch(id);
      setMessage('Batch deleted successfully.');
      await load();
    } catch (err) {
      setMessage(err.message || 'Unable to delete batch.');
    }
  };

  const filtered = batches.filter((batch) => {
    const q = search.trim().toLowerCase();

    return (
      !q ||
      (batch.batchName || '').toLowerCase().includes(q) ||
      (batch.batchCode || '').toLowerCase().includes(q) ||
      (batch.course?.courseName || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="sm-card">
      <div className="sm-toolbar">
        <h3 className="sm-section-heading" style={{ border: 'none', margin: 0 }}>
          Batch Management
        </h3>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="search"
            className="sm-select"
            placeholder="Search batch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="button" className="sm-btn-outline" onClick={load}>
            Refresh
          </button>

          <button type="button" className="sm-btn-primary" onClick={openAdd}>
            + Add Batch
          </button>
        </div>
      </div>

      {message && (
        <div className="sm-state-box" role="status">
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="sm-card"
          style={{ marginBottom: '20px', padding: '20px' }}
        >
          <h3 className="sm-section-heading">
            {editingId ? 'Edit Batch' : 'Add New Batch'}
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px'
          }}>
            <label>
              Batch Name *
              <input className="sm-select" name="batchName" value={form.batchName}
                onChange={handleChange} required />
            </label>

            <label>
              Batch Code *
              <input className="sm-select" name="batchCode" value={form.batchCode}
                onChange={handleChange} required />
            </label>

            <label>
              Course *
              <select className="sm-select" name="course" value={form.course}
                onChange={handleChange} required>
                <option value="">Select Course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.courseName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Start Date *
              <input className="sm-select" type="date" name="startDate"
                value={form.startDate} onChange={handleChange} required />
            </label>

            <label>
              End Date *
              <input className="sm-select" type="date" name="endDate"
                value={form.endDate} onChange={handleChange} required />
            </label>

            <label>
              Start Time *
              <input className="sm-select" type="time" name="startTime"
                value={form.startTime} onChange={handleChange} required />
            </label>

            <label>
              End Time *
              <input className="sm-select" type="time" name="endTime"
                value={form.endTime} onChange={handleChange} required />
            </label>

            <label>
              Capacity *
              <input className="sm-select" type="number" name="capacity"
                min="1" value={form.capacity} onChange={handleChange} required />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
            <button type="submit" className="sm-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Batch' : 'Create Batch'}
            </button>

            <button type="button" className="sm-btn-outline"
              onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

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
          <p className="sm-state-text">
            No batch records are available. Click Add Batch to create one.
          </p>
        </div>
      ) : (
        <div className="sm-table-scroll">
          <table className="sm-table">
            <thead>
              <tr>
                <th>Batch Code</th>
                <th>Batch Name</th>
                <th>Course</th>
                <th>Session</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Time</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((batch) => (
                <tr key={batch._id}>
                  <td className="sm-id-mono">{batch.batchCode}</td>
                  <td className="sm-name-cell">{batch.batchName}</td>
                  <td>{batch.course?.courseName || '—'}</td>
                  <td>—</td>
                  <td>{batch.startDate?.slice(0, 10) || '—'}</td>
                  <td>{batch.endDate?.slice(0, 10) || '—'}</td>
                  <td>{batch.startTime} - {batch.endTime}</td>
                  <td>{batch.capacity}</td>
                  <td>
                    <span className="sm-badge sm-badge-active">
                      {batch.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" className="sm-btn-outline"
                        onClick={() => openEdit(batch)}>
                        Edit
                      </button>
                      <button type="button" className="sm-btn-outline"
                        onClick={() => handleDelete(batch._id)}>
                        Delete
                      </button>
                    </div>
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
