const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const User = require('../models/User');

// ==========================================
// STUDENT SERVICES
// ==========================================

// @desc    Get classes enrolled by the logged-in student
// @route   GET /api/student/classes
// @access  Private/Student
const getStudentClasses = async (req, res) => {
  try {
    const classes = await Class.find({ students: req.user._id })
      .populate('faculty', 'name email department');
    res.json(classes);
  } catch (error) {
    console.error('Student classes fetch error:', error);
    res.status(500).json({ message: 'Server error fetching enrolled classes' });
  }
};

// @desc    Get attendance history and metrics for the logged-in student
// @route   GET /api/student/attendance
// @access  Private/Student
const getStudentAttendance = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find({ student: req.user._id })
      .populate('classId', 'name code')
      .sort({ date: -1 });

    // Calculate rates
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const absent = attendanceRecords.filter(r => r.status === 'absent').length;

    let percentage = 100;
    if (total > 0) {
      percentage = ((present + (late * 0.5)) / total) * 100;
    }

    res.json({
      summary: {
        total,
        present,
        late,
        absent,
        percentage: Math.round(percentage * 10) / 10,
      },
      records: attendanceRecords,
    });
  } catch (error) {
    console.error('Student attendance fetch error:', error);
    res.status(500).json({ message: 'Server error fetching attendance metrics' });
  }
};

// @desc    Get grade/exam details for the logged-in student
// @route   GET /api/student/grades
// @access  Private/Student
const getStudentGrades = async (req, res) => {
  try {
    const grades = await Grade.find({ student: req.user._id })
      .populate('classId', 'name code')
      .sort({ createdAt: -1 });
    res.json(grades);
  } catch (error) {
    console.error('Student grades fetch error:', error);
    res.status(500).json({ message: 'Server error fetching grades' });
  }
};


// ==========================================
// PARENT SERVICES
// ==========================================

// @desc    Get parent's linked student children
// @route   GET /api/student/parent/children
// @access  Private/Parent
const getParentChildren = async (req, res) => {
  try {
    const parentUser = await User.findById(req.user._id)
      .populate('children', 'name email studentId gradeLevel');
    
    if (!parentUser) {
      return res.status(404).json({ message: 'Parent record not found' });
    }

    res.json(parentUser.children || []);
  } catch (error) {
    console.error('Parent children fetch error:', error);
    res.status(500).json({ message: 'Server error fetching children statistics' });
  }
};

// @desc    Get attendance for a linked child student
// @route   GET /api/student/parent/children/:childId/attendance
// @access  Private/Parent
const getChildAttendance = async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify parent owns this child
    const parentUser = await User.findOne({ _id: req.user._id, children: childId });
    if (!parentUser) {
      return res.status(401).json({ message: 'Access denied: student not linked to this parent' });
    }

    const attendanceRecords = await Attendance.find({ student: childId })
      .populate('classId', 'name code')
      .sort({ date: -1 });

    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const absent = attendanceRecords.filter(r => r.status === 'absent').length;

    let percentage = 100;
    if (total > 0) {
      percentage = ((present + (late * 0.5)) / total) * 100;
    }

    res.json({
      summary: {
        total,
        present,
        late,
        absent,
        percentage: Math.round(percentage * 10) / 10,
      },
      records: attendanceRecords,
    });
  } catch (error) {
    console.error('Child attendance fetch error:', error);
    res.status(500).json({ message: 'Server error fetching child attendance data' });
  }
};

// @desc    Get grades for a linked child student
// @route   GET /api/student/parent/children/:childId/grades
// @access  Private/Parent
const getChildGrades = async (req, res) => {
  try {
    const { childId } = req.params;

    // Verify parent owns this child
    const parentUser = await User.findOne({ _id: req.user._id, children: childId });
    if (!parentUser) {
      return res.status(401).json({ message: 'Access denied: student not linked to this parent' });
    }

    const grades = await Grade.find({ student: childId })
      .populate('classId', 'name code')
      .sort({ createdAt: -1 });
    res.json(grades);
  } catch (error) {
    console.error('Child grades fetch error:', error);
    res.status(500).json({ message: 'Server error fetching child grades data' });
  }
};

module.exports = {
  getStudentClasses,
  getStudentAttendance,
  getStudentGrades,
  getParentChildren,
  getChildAttendance,
  getChildGrades,
};
