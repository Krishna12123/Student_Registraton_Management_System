import React from 'react';

function StudentFilters({
  statusFilter,
  onStatusChange,
  courseFilter,
  onCourseChange,
  sortBy,
  onSortChange,
  courses = [],
}) {
  return (
    <div className="sm-filters">
      <select
        className="sm-select"
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="All">All Statuses</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>

      <select
        className="sm-select"
        aria-label="Filter by course"
        value={courseFilter}
        onChange={(e) => onCourseChange(e.target.value)}
      >
        <option value="All">All Courses</option>
        {courses.map((course) => (
          <option key={course.id || course} value={course.name || course}>
            {course.name || course}
          </option>
        ))}
      </select>

      <select
        className="sm-select"
        aria-label="Sort students"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <option value="admissionDate-desc">Newest Admission</option>
        <option value="admissionDate-asc">Oldest Admission</option>
        <option value="fullName-asc">Name (A–Z)</option>
        <option value="fullName-desc">Name (Z–A)</option>
        <option value="studentId-asc">Student ID (Asc)</option>
      </select>
    </div>
  );
}

export default StudentFilters;
