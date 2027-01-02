const PDFDocument = require('pdfkit');
const mongoose = require('mongoose');
const { getGridFSBucket } = require('../config/db');

const getPhotoBuffer = async (photoId) => {
  if (!photoId) return null;

  try {
    const bucket = getGridFSBucket();

    const objectId = new mongoose.mongo.ObjectId(photoId);
    const file = await mongoose.connection.db.collection('studentPhotos.files').findOne({ _id: objectId });

    if (!file) {
      console.log('PDF PHOTO CHECK: GridFS file not found for photo ID:', photoId);
      return null;
    }
    console.log('PDF PHOTO CHECK: GridFS file found');

    const buffer = await new Promise((resolve, reject) => {
      const chunks = [];
      const stream = bucket.openDownloadStream(objectId);

      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });

    // Validate actual image signature instead of GridFS contentType.
    const isPNG = buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
    const isJPEG = buffer[0] === 0xFF && buffer[1] === 0xD8;

    if (!isPNG && !isJPEG) {
      console.error('Unsupported student photo format');
      return null;
    }

    return buffer;
  } catch (error) {
    console.error('Student photo retrieval error:', error.message);
    return null;
  }
};

const generateAdmissionPDF = async (student) => {
  console.log('PDF PHOTO CHECK: Student has photo ID:', Boolean(student.profilePhoto));
  const photoBuffer = await getPhotoBuffer(student.profilePhoto);
  console.log('PDF PHOTO CHECK: Photo buffer loaded:', Boolean(photoBuffer));

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 45,
          bottom: 45,
          left: 45,
          right: 45,
        },
        info: {
          Title: 'Student Admission Form',
          Author: 'ECS Coaching Classes',
        },
        bufferPages: true,
      });

      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('error', reject);
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      const left = 45;
      const right = 550;
      const pageWidth = right - left;
      const bottomLimit = 785;

      let y = 145;

      const safeValue = (value) => {
        if (value === undefined || value === null || value === '') {
          return 'N/A';
        }

        return String(value);
      };

      const formatDate = (value) => {
        if (!value) return 'N/A';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return 'N/A';

        return date.toLocaleDateString('en-IN');
      };

      const ensureSpace = (height) => {
        if (y + height > bottomLimit) {
          doc.addPage();
          y = 55;
        }
      };

      // Header
      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .text('ECS COACHING CLASSES', left, 45, {
          width: pageWidth,
          align: 'center',
        });

      doc
        .font('Helvetica')
        .fontSize(10)
        .text('STUDENT ADMISSION FORM', left, 75, {
          width: pageWidth,
          align: 'center',
        });

      doc.moveTo(left, 100).lineTo(right, 100).stroke();

      doc.font('Helvetica-Bold').fontSize(10);

      doc.text(
        `Student ID: ${safeValue(student.studentId)}`,
        left,
        115
      );

      doc.text(
        `Admission Date: ${formatDate(student.admissionDate)}`,
        330,
        115,
        { width: 220 }
      );

      // Photo in a separate area to avoid overlapping student details.
      if (photoBuffer) {
        doc.rect(455, 140, 85, 110).stroke();

        doc.image(photoBuffer, 458, 143, {
          fit: [79, 104],
          align: 'center',
          valign: 'center',
        });
      }

      y = 265;

      const section = (heading) => {
        ensureSpace(40);

        y += 8;

        doc
          .font('Helvetica-Bold')
          .fontSize(11)
          .fillColor('#17365D')
          .text(heading, left, y);

        y += 21;

        doc
          .strokeColor('#AAB7C4')
          .moveTo(left, y - 5)
          .lineTo(right, y - 5)
          .stroke();

        doc.fillColor('#000000');

        y += 5;
      };

      const field = (label, value) => {
        const labelText = `${label}:`;
        const valueText = safeValue(value);

        const labelWidth = 140;
        const valueWidth = pageWidth - labelWidth;

        doc.font('Helvetica-Bold').fontSize(9);

        const labelHeight = doc.heightOfString(labelText, {
          width: labelWidth - 10,
        });

        doc.font('Helvetica').fontSize(9);

        const valueHeight = doc.heightOfString(valueText, {
          width: valueWidth,
          lineGap: 2,
        });

        const fieldHeight = Math.max(
          labelHeight,
          valueHeight,
          13
        ) + 9;

        ensureSpace(fieldHeight);

        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#222222')
          .text(labelText, left, y, {
            width: labelWidth - 10,
          });

        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#000000')
          .text(valueText, left + labelWidth, y, {
            width: valueWidth,
            lineGap: 2,
          });

        y += fieldHeight;
      };

      // Student details
      section('STUDENT PERSONAL DETAILS');

      field('Full Name', student.fullName);
      field('Father Name', student.fatherName);
      field('Date of Birth', formatDate(student.dateOfBirth));
      field('Gender', student.gender);
      field('Blood Group', student.bloodGroup);
      field('Mobile Number', student.mobileNumber);
      field('Email', student.email);
      field('Residential Address', student.address);

      // Guardian details
      section('PARENT / GUARDIAN DETAILS');

      field('Guardian Name', student.guardianFullName);
      field('Relationship', student.guardianRelationship);
      field('Guardian Phone', student.guardianPhone);
      field('Guardian Email', student.guardianEmail);
      field('Occupation', student.guardianOccupation);

      // Course and batch details
      section('COURSE & BATCH DETAILS');

      field('Course / Stream', student.course);
      field('Batch', student.batch);
      field('Previous Institute', student.previousInstitute);

      // Signature
      ensureSpace(75);

      y += 30;

      doc
        .font('Helvetica')
        .fontSize(9)
        .text('Authorized Signature', 390, y, {
          width: 150,
          align: 'center',
        });

      doc
        .moveTo(390, y - 8)
        .lineTo(540, y - 8)
        .stroke();

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateAdmissionPDF };
