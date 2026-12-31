const Course = require('../models/Course');
const Batch = require('../models/Batch');

const createCourse = async (req, res) => {
  try {
    const { courseName, courseCode, description, duration, baseFee } = req.body;

    if (!courseName || !courseCode || !duration || baseFee === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Course name, code, duration and base fee are required',
      });
    }

    const course = await Course.create({
      courseName,
      courseCode,
      description,
      duration,
      baseFee,
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({
      success: false,
      message: error.code === 11000
        ? 'Course code already exists'
        : error.message,
    });
  }
};

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid course ID' });
  }
};

const updateCourse = async (req, res) => {
  try {
    const allowedFields = [
      'courseName',
      'courseCode',
      'description',
      'duration',
      'baseFee',
      'status',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({
      success: false,
      message: error.code === 11000
        ? 'Course code already exists'
        : error.message,
    });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const linkedBatch = await Batch.exists({ course: course._id });

    if (linkedBatch) {
      return res.status(409).json({
        success: false,
        message: 'Course cannot be deleted because batches are linked to it',
      });
    }

    await course.deleteOne();

    res.json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};
