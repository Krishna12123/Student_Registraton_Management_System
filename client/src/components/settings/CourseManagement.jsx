import { useState, useCallback, useEffect } from 'react';
import { settingsService, SETTINGS_BACKEND_LIMITATIONS } from '../../services/settings/settingsService';

const emptyForm = {
  courseName: '',
  courseCode: '',
  description: '',
  duration: '',
  baseFee: '',
};

function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await settingsService.getCourses();
      setCourses(result?.data || result?.courses || []);
    } catch (err) {
      setCourses([]);
      setError(err.message || 'Unable to load courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage('');
    setShowForm(true);
  };

  const openEdit = (course) => {
    setEditingId(course._id || course.id);
    setForm({
      courseName: course.courseName || course.name || '',
      courseCode: course.courseCode || course.code || '',
      description: course.description || '',
      duration: course.duration || '',
      baseFee: course.baseFee ?? '',
    });
    setMessage('');
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = {
      ...form,
      baseFee: Number(form.baseFee),
    };

    try {
      if (editingId) {
        await settingsService.updateCourse(editingId, payload);
        setMessage('Course updated successfully.');
      } else {
        await settingsService.createCourse(payload);
        setMessage('Course added successfully.');
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (err) {
      setMessage(err.message || 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    const id = course._id || course.id;
    if (!window.confirm(`Delete course "${course.courseName || course.name}"?`)) return;

    setMessage('');
    try {
      await settingsService.deleteCourse(id);
      setMessage('Course deleted successfully.');
      await load();
    } catch (err) {
      setMessage(err.message || 'Unable to delete course.');
    }
  };

  const filtered = courses.filter((course) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      (course.courseName || course.name || '').toLowerCase().includes(q) ||
      (course.courseCode || course.code || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="sm-card">
      <div className="sm-toolbar">
        <h3 className="sm-section-heading" style={{ border: 'none', margin: 0 }}>
          Course Management
        </h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="search"
            className="sm-select"
            placeholder="Search course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="sm-btn-outline" onClick={load}>
            Refresh
          </button>
          <button type="button" className="sm-btn-primary" onClick={openAdd}>
            + Add Course
          </button>
        </div>
      </div>

      {message && <p role="status" className="sm-state-text">{message}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ padding: 16, marginBottom: 20, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3>{editingId ? 'Edit Course' : 'Add New Course'}</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <label>
              Course Name *
              <input className="sm-select" name="courseName" value={form.courseName} onChange={handleChange} required />
            </label>

            <label>
              Course Code *
              <input className="sm-select" name="courseCode" value={form.courseCode} onChange={handleChange} required />
            </label>

            <label>
              Duration *
              <input className="sm-select" name="duration" value={form.duration} onChange={handleChange} placeholder="e.g. 3 Months" required />
            </label>

            <label>
              Base Fee *
              <input className="sm-select" type="number" min="0" name="baseFee" value={form.baseFee} onChange={handleChange} required />
            </label>
          </div>

          <label style={{ display: 'block', marginTop: 12 }}>
            Description
            <textarea className="sm-select" name="description" value={form.description} onChange={handleChange} rows="3" style={{ width: '100%' }} />
          </label>

          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button type="submit" className="sm-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Course' : 'Save Course'}
            </button>
            <button type="button" className="sm-btn-outline" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="sm-skeleton-row" />
      ) : error ? (
        <div className="sm-state-box" role="alert">
          <h3 className="sm-state-title">Courses Unavailable</h3>
          <p className="sm-state-text">{error}</p>
          <button type="button" className="sm-btn-outline" onClick={load}>Retry</button>
        </div>
      ) : !filtered.length ? (
        <div className="sm-state-box">
          <h3 className="sm-state-title">No Courses Found</h3>
          <p className="sm-state-text">No course records are available from the backend.</p>
          <button type="button" className="sm-btn-primary" onClick={openAdd}>+ Add First Course</button>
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
                <th>Base Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => (
                <tr key={course._id || course.id}>
                  <td className="sm-id-mono">{course._id || course.id}</td>
                  <td className="sm-name-cell">{course.courseName || course.name}</td>
                  <td>{course.courseCode || course.code || '—'}</td>
                  <td>{course.duration || '—'}</td>
                  <td>₹{Number(course.baseFee || 0).toLocaleString('en-IN')}</td>
                  <td>
                    <span className="sm-badge sm-badge-active">{course.status || 'Active'}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="sm-btn-outline" onClick={() => openEdit(course)}>Edit</button>
                      <button type="button" className="sm-btn-outline" onClick={() => handleDelete(course)}>Delete</button>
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

export default CourseManagement;
