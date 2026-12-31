const Batch = require('../models/Batch');
const Course = require('../models/Course');

const createBatch = async (req, res) => {
  try {
    const {
      batchName,
      batchCode,
      course,
      startDate,
      endDate,
      startTime,
      endTime,
      capacity,
    } = req.body;

    if (!batchName || !batchCode || !course || !startDate ||
        !endDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'All required batch fields must be provided',
      });
    }

    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date',
      });
    }

    const courseExists = await Course.findById(course);

    if (!courseExists || courseExists.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'Valid active course not found',
      });
    }

    const batch = await Batch.create({
      batchName,
      batchCode,
      course,
      startDate,
      endDate,
      startTime,
      endTime,
      capacity,
    });

    res.status(201).json({
      success: true,
      message: 'Batch created successfully',
      data: batch,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({
      success: false,
      message: error.code === 11000
        ? 'Batch code already exists'
        : error.message,
    });
  }
};

const getAllBatches = async (req, res) => {
  try {
    const batches = await Batch.find()
      .populate('course', 'courseName courseCode')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBatchById = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('course', 'courseName courseCode');

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
    }

    res.json({ success: true, data: batch });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid batch ID' });
  }
};

const updateBatch = async (req, res) => {
  try {
    const allowedFields = [
      'batchName',
      'batchCode',
      'course',
      'startDate',
      'endDate',
      'startTime',
      'endTime',
      'capacity',
      'status',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const currentBatch = await Batch.findById(req.params.id);

    if (!currentBatch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
    }

    const startDate = updates.startDate || currentBatch.startDate;
    const endDate = updates.endDate || currentBatch.endDate;

    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date',
      });
    }

    if (updates.course) {
      const courseExists = await Course.findById(updates.course);

      if (!courseExists || courseExists.status !== 'Active') {
        return res.status(400).json({
          success: false,
          message: 'Valid active course not found',
        });
      }
    }

    const batch = await Batch.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('course', 'courseName courseCode');

    res.json({
      success: true,
      message: 'Batch updated successfully',
      data: batch,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 400).json({
      success: false,
      message: error.code === 11000
        ? 'Batch code already exists'
        : error.message,
    });
  }
};

const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
    }

    await batch.deleteOne();

    res.json({
      success: true,
      message: 'Batch deleted successfully',
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBatch,
  getAllBatches,
  getBatchById,
  updateBatch,
  deleteBatch,
};
