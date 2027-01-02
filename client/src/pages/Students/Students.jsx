import React, { useState, useEffect } from 'react';
import { useStudents } from '../../hooks/students/useStudents.js';
import { settingsService } from '../../services/settings/settingsService.js';
import { studentService } from '../../services/students/studentService.js';
import StudentStats from '../../components/students/StudentStats.jsx';
import StudentSearch from '../../components/students/StudentSearch.jsx';
import StudentFilters from '../../components/students/StudentFilters.jsx';
import StudentTable from '../../components/students/StudentTable.jsx';
import StudentProfile from '../../components/students/StudentProfile.jsx';
import StudentForm from '../../components/students/StudentForm.jsx';
import DeleteConfirmation from '../../components/students/DeleteConfirmation.jsx';
import '../../components/students/students.css';

function Students({ token }) {
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    let isMounted = true;

    Promise.all([settingsService.getCourses(), settingsService.getBatches()])
      .then(([courseResult, batchResult]) => {
        if (!isMounted) return;
        const courseList = Array.isArray(courseResult?.data) ? courseResult.data : [];
        const batchList = Array.isArray(batchResult?.data) ? batchResult.data : [];
        setCourses(courseList.map((course) => ({ id: course._id, name: course.courseName })));
        setBatches(batchList);
      })
      .catch((error) => console.error('Unable to load courses and batches:', error));

    return () => {
      isMounted = false;
    };
  }, []);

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
    createStudent,
    updateStudent,
    deactivateStudent,
    deleteStudent,
  } = useStudents(token);

  const [viewMode, setViewMode] = useState('list');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const handleView = (student) => {
    setSelectedStudent(student);
    setViewMode('profile');
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setViewMode('edit');
  };

  const handleAdd = () => {
    setSelectedStudent(null);
    setViewMode('add');
  };

  const handleSave = async (studentId, values) => {
    const result = studentId
      ? await updateStudent(studentId, values)
      : await createStudent(values);

    if (!result.ok) return;

    if (!studentId) {
      const createdStudent = result.data?.student;

      if (createdStudent?._id) {
        try {
          const pdfBlob = await studentService.downloadAdmissionPDF(
            createdStudent._id,
            token
          );

          const pdfUrl = URL.createObjectURL(pdfBlob);
          const link = document.createElement('a');
          link.href = pdfUrl;
          link.download = `${createdStudent.studentId || 'Student'}_Admission.pdf`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
        } catch (pdfError) {
          console.error('Admission PDF download failed:', pdfError);
          window.alert('Student registered successfully, but PDF download failed. You can try downloading it again later.');
        }
      } else {
        console.error('Registration response did not contain the student record.');
      }
    }

    setViewMode('list');
    setSelectedStudent(null);
  };

  const handleDownloadPDF = async (student) => {
    try {
      if (!student?._id) {
        window.alert('Student record ID is missing.');
        return;
      }

      const pdfBlob = await studentService.downloadAdmissionPDF(student._id, token);
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');

      link.href = pdfUrl;
      link.download = `${student.studentId || 'Student'}_Admission.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
    } catch (downloadError) {
      console.error('Admission PDF download failed:', downloadError);
      window.alert(downloadError.message || 'Unable to download admission PDF.');
    }
  };
  const handleConfirmAction = async (student, mode) => {
    setConfirmBusy(true);
    try {
      const result =
        mode === 'delete'
          ? await deleteStudent(student._id)
          : await deactivateStudent(student._id);

      if (result.ok) {
        setViewMode('list');
        setSelectedStudent(null);
      }
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const handleCancelForm = () => {
    setViewMode('list');
    setSelectedStudent(null);
  };

  return (
    <div className="sm-wrapper">
      <div className="sm-header">
        <div>
          <h2 className="sm-title">Student Management</h2>
          <p className="sm-subtitle">Browse, review, and manage enrolled student records</p>
        </div>

        {viewMode === 'list' && (
          <div className="sm-form-actions">
            <button type="button" className="sm-btn-outline" onClick={fetchStudents}>
              Refresh List
            </button>
            <button type="button" className="sm-btn-primary" onClick={handleAdd}>
              + Add Student
            </button>
          </div>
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
                courses={courses}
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
              onDownloadPDF={handleDownloadPDF}
              onDeactivate={(student) => setConfirmState({ student, mode: 'deactivate' })}
              onDelete={(student) => setConfirmState({ student, mode: 'delete' })}
            />
          </section>
        </>
      )}

      {viewMode === 'profile' && (
        <StudentProfile
          student={selectedStudent}
          onBack={handleCancelForm}
          onEdit={handleEdit}
          onDeactivate={(student) => setConfirmState({ student, mode: 'deactivate' })}
          onDelete={(student) => setConfirmState({ student, mode: 'delete' })}
        />
      )}

      {(viewMode === 'edit' || viewMode === 'add') && (
        <StudentForm
          student={selectedStudent}
          courses={courses}
          batches={batches}
          onSave={handleSave}
          onCancel={handleCancelForm}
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
