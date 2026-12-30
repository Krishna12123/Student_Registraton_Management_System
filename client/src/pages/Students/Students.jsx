import React, { useState } from 'react';
import { useStudents } from '../../hooks/students/useStudents.js';
import { COURSES_MOCK } from '../../services/mockData.js';
import StudentStats from '../../components/students/StudentStats.jsx';
import StudentSearch from '../../components/students/StudentSearch.jsx';
import StudentFilters from '../../components/students/StudentFilters.jsx';
import StudentTable from '../../components/students/StudentTable.jsx';
import StudentProfile from '../../components/students/StudentProfile.jsx';
import StudentForm from '../../components/students/StudentForm.jsx';
import DeleteConfirmation from '../../components/students/DeleteConfirmation.jsx';
import '../../components/students/students.css';

function Students() {
  const {
    filteredStudents,
    paginatedStudents,
    stats,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    courseFilter,
    setCourseFilter,
    sortBy,
    setSortBy,
    currentPage,
    setCurrentPage,
    totalPages,
    pageSize,
    notification,
    setNotification,
    fetchStudents,
    updateStudent,
    deactivateStudent,
    deleteStudent,
  } = useStudents();

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'profile' | 'edit'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [confirmState, setConfirmState] = useState(null); // { student, mode: 'delete' | 'deactivate' }
  const [confirmBusy, setConfirmBusy] = useState(false);

  const handleView = (student) => {
    setSelectedStudent(student);
    setViewMode('profile');
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setViewMode('edit');
  };

  const handleSave = async (studentId, values) => {
    const result = await updateStudent(studentId, values);
    if (result.ok) {
      setViewMode('list');
      setSelectedStudent(null);
    }
  };

  const handleConfirmAction = async (student, mode) => {
    setConfirmBusy(true);
    try {
      const result =
        mode === 'delete'
          ? await deleteStudent(student.studentId)
          : await deactivateStudent(student.studentId);
      if (result.ok && viewMode !== 'list') {
        setViewMode('list');
        setSelectedStudent(null);
      }
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  return (
    <div className="sm-wrapper">
      <div className="sm-header">
        <div>
          <h2 className="sm-title">Student Management</h2>
          <p className="sm-subtitle">Browse, review, and manage enrolled student records</p>
        </div>
        {viewMode === 'list' && (
          <button type="button" className="sm-btn-outline" onClick={fetchStudents}>
            Refresh List
          </button>
        )}
      </div>

      {notification && (
        <div
          className={`sm-toast ${
            notification.type === 'success' ? 'sm-toast-success' : 'sm-toast-error'
          }`}
          role="status"
        >
          <span>{notification.message}</span>
          <button
            type="button"
            className="sm-toast-close"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
          >
            ×
          </button>
        </div>
      )}

      {viewMode === 'list' && (
        <>
          <StudentStats stats={stats} />

          <section className="sm-card">
            <div className="sm-toolbar">
              <StudentSearch value={searchQuery} onChange={setSearchQuery} />
              <StudentFilters
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                courseFilter={courseFilter}
                onCourseChange={setCourseFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                courses={COURSES_MOCK}
              />
            </div>

            <StudentTable
              students={paginatedStudents}
              totalCount={filteredStudents.length}
              loading={loading}
              error={error}
              onRetry={fetchStudents}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onView={handleView}
              onEdit={handleEdit}
              onDeactivate={(student) => setConfirmState({ student, mode: 'deactivate' })}
              onDelete={(student) => setConfirmState({ student, mode: 'delete' })}
            />
          </section>
        </>
      )}

      {viewMode === 'profile' && (
        <StudentProfile
          student={selectedStudent}
          onBack={() => {
            setViewMode('list');
            setSelectedStudent(null);
          }}
          onEdit={handleEdit}
          onDeactivate={(student) => setConfirmState({ student, mode: 'deactivate' })}
          onDelete={(student) => setConfirmState({ student, mode: 'delete' })}
        />
      )}

      {viewMode === 'edit' && (
        <StudentForm
          student={selectedStudent}
          courses={COURSES_MOCK}
          onSave={handleSave}
          onCancel={() => {
            setViewMode('list');
            setSelectedStudent(null);
          }}
        />
      )}

      <DeleteConfirmation
        student={confirmState?.student}
        mode={confirmState?.mode}
        busy={confirmBusy}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

export default Students;
