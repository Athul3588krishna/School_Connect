const Class = require('../models/Class');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

// @desc    Get classes taught by the logged-in faculty
// @route   GET /api/faculty/classes
// @access  Private/Faculty
const getFacultyClasses = async (req, res) => {
  try {
    const classes = await Class.find({ faculty: req.user._id })
      .populate('students', 'name email studentId gradeLevel');
    res.json(classes);
  } catch (error) {
    console.error('Faculty classes fetch error:', error);
    res.status(500).json({ message: 'Server error fetching faculty classes' });
  }
};

// @desc    Get details & roster of a specific class
// @route   GET /api/faculty/classes/:id
// @access  Private/Faculty
const getClassDetails = async (req, res) => {
  try {
    const targetClass = await Class.findOne({ _id: req.params.id, faculty: req.user._id })
      .populate('students', 'name email studentId gradeLevel');
    
    if (!targetClass) {
      return res.status(404).json({ message: 'Class not found or unauthorized' });
    }
    res.json(targetClass);
  } catch (error) {
    console.error('Faculty class details fetch error:', error);
    res.status(500).json({ message: 'Server error fetching class details' });
  }
};

// @desc    Record/Update attendance for multiple students
// @route   POST /api/faculty/attendance
// @access  Private/Faculty
const recordAttendance = async (req, res) => {
  try {
    const { classId, date, attendanceData } = req.body; // attendanceData: [{ studentId, status, remarks }]

    if (!classId || !date || !attendanceData || !Array.isArray(attendanceData)) {
      return res.status(400).json({ message: 'Invalid attendance parameters' });
    }

    // Verify class ownership
    const classExists = await Class.findOne({ _id: classId, faculty: req.user._id });
    if (!classExists) {
      return res.status(401).json({ message: 'Unauthorized class access' });
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0); // normalize date

    const savedRecords = [];

    for (const record of attendanceData) {
      const { studentId, status, remarks } = record;

      // Update existing or insert new attendance record
      const updatedRecord = await Attendance.findOneAndUpdate(
        { student: studentId, classId, date: attendanceDate },
        { 
          status, 
          remarks: remarks || '', 
          markedBy: req.user._id 
        },
        { upsert: true, new: true, runValidators: true }
      );
      savedRecords.push(updatedRecord);
    }

    res.json({ message: 'Attendance recorded successfully', records: savedRecords });
  } catch (error) {
    console.error('Record attendance error:', error);
    res.status(500).json({ message: error.message || 'Server error recording attendance' });
  }
};

// @desc    Get attendance history for a class
// @route   GET /api/faculty/attendance/:classId
// @access  Private/Faculty
const getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date } = req.query; // optional date filter

    // Verify class ownership
    const classExists = await Class.findOne({ _id: classId, faculty: req.user._id });
    if (!classExists) {
      return res.status(401).json({ message: 'Unauthorized class access' });
    }

    const query = { classId };
    if (date) {
      const searchDate = new Date(date);
      searchDate.setHours(0, 0, 0, 0);
      query.date = searchDate;
    }

    const attendanceRecords = await Attendance.find(query)
      .populate('student', 'name email studentId')
      .sort({ date: -1 });

    res.json(attendanceRecords);
  } catch (error) {
    console.error('Fetch attendance error:', error);
    res.status(500).json({ message: 'Server error fetching attendance' });
  }
};

// @desc    Record/Update student grade
// @route   POST /api/faculty/grades
// @access  Private/Faculty
const recordGrade = async (req, res) => {
  try {
    const { studentId, classId, examName, marksObtained, maxMarks, grade, feedback } = req.body;

    // Verify class ownership
    const classExists = await Class.findOne({ _id: classId, faculty: req.user._id });
    if (!classExists) {
      return res.status(401).json({ message: 'Unauthorized class access' });
    }

    // Upsert the grade record for specific student + class + exam
    const updatedGrade = await Grade.findOneAndUpdate(
      { student: studentId, classId, examName },
      {
        marksObtained,
        maxMarks: maxMarks || 100,
        grade: grade || '',
        feedback: feedback || '',
        markedBy: req.user._id,
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ message: 'Grade recorded successfully', gradeRecord: updatedGrade });
  } catch (error) {
    console.error('Record grade error:', error);
    res.status(500).json({ message: error.message || 'Server error recording grade' });
  }
};

// @desc    Get grades for a specific class
// @route   GET /api/faculty/grades/:classId
// @access  Private/Faculty
const getClassGrades = async (req, res) => {
  try {
    const { classId } = req.params;

    // Verify class ownership
    const classExists = await Class.findOne({ _id: classId, faculty: req.user._id });
    if (!classExists) {
      return res.status(401).json({ message: 'Unauthorized class access' });
    }

    const grades = await Grade.find({ classId })
      .populate('student', 'name email studentId')
      .sort({ examName: 1 });

    res.json(grades);
  } catch (error) {
    console.error('Fetch grades error:', error);
    res.status(500).json({ message: 'Server error fetching grades' });
  }
};

module.exports = {
  getFacultyClasses,
  getClassDetails,
  recordAttendance,
  getClassAttendance,
  recordGrade,
  getClassGrades,
};
