const User = require('../models/User');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const studentCount = await User.countDocuments({ role: 'student' });
    const facultyCount = await User.countDocuments({ role: 'faculty' });
    const parentCount = await User.countDocuments({ role: 'parent' });
    const classCount = await Class.countDocuments();

    // Calculate average attendance across the campus
    const totalAttendanceDocs = await Attendance.countDocuments();
    const presentAttendanceDocs = await Attendance.countDocuments({ status: 'present' });
    const lateAttendanceDocs = await Attendance.countDocuments({ status: 'late' });
    
    let averageAttendance = 100;
    if (totalAttendanceDocs > 0) {
      averageAttendance = ((presentAttendanceDocs + (lateAttendanceDocs * 0.5)) / totalAttendanceDocs) * 100;
    }

    res.json({
      students: studentCount,
      faculty: facultyCount,
      parents: parentCount,
      classes: classCount,
      averageAttendance: Math.round(averageAttendance * 10) / 10,
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({ message: 'Server error fetching statistics' });
  }
};

// @desc    Get all users, optionally filtered by role
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    
    const users = await User.find(filter)
      .select('-password')
      .populate('parent', 'name email')
      .populate('children', 'name email studentId');

    res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// @desc    Create a new user manually by Admin
// @route   POST /api/admin/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, studentId, gradeLevel, parentEmail, department, facultyId, childEmails } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const userFields = { name, email, password, role };

    if (role === 'student') {
      userFields.studentId = studentId || `STU${Math.floor(1000 + Math.random() * 9000)}`;
      userFields.gradeLevel = gradeLevel || 'Grade 10';
      if (parentEmail) {
        const parentUser = await User.findOne({ email: parentEmail, role: 'parent' });
        if (parentUser) {
          userFields.parent = parentUser._id;
        }
      }
    } else if (role === 'faculty') {
      userFields.facultyId = facultyId || `FAC${Math.floor(1000 + Math.random() * 9000)}`;
      userFields.department = department || 'General Education';
    }

    const user = await User.create(userFields);

    // Link relationships
    if (role === 'student' && userFields.parent) {
      await User.findByIdAndUpdate(userFields.parent, {
        $push: { children: user._id }
      });
    }

    if (role === 'parent' && childEmails && childEmails.length > 0) {
      const childrenUsers = await User.find({ email: { $in: childEmails }, role: 'student' });
      const childrenIds = childrenUsers.map(child => child._id);
      user.children = childrenIds;
      await user.save();

      await User.updateMany(
        { _id: { $in: childrenIds } },
        { $set: { parent: user._id } }
      );
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: error.message || 'Server error creating user' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Clean up references
    if (user.role === 'student' && user.parent) {
      await User.findByIdAndUpdate(user.parent, {
        $pull: { children: user._id }
      });
    }

    if (user.role === 'parent') {
      await User.updateMany(
        { parent: user._id },
        { $unset: { parent: "" } }
      );
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

// @desc    Create academic class
// @route   POST /api/admin/classes
// @access  Private/Admin
const createClass = async (req, res) => {
  try {
    const { name, code, facultyEmail, schedule, room, syllabus } = req.body;

    const classExists = await Class.findOne({ code: code.toUpperCase() });
    if (classExists) {
      return res.status(400).json({ message: 'Class with this code already exists' });
    }

    const facultyUser = await User.findOne({ email: facultyEmail, role: 'faculty' });
    if (!facultyUser) {
      return res.status(400).json({ message: 'Faculty member with provided email not found' });
    }

    const newClass = await Class.create({
      name,
      code: code.toUpperCase(),
      faculty: facultyUser._id,
      schedule,
      room: room || 'TBD',
      syllabus: syllabus || '',
      students: [],
    });

    res.status(201).json(newClass);
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ message: error.message || 'Server error creating class' });
  }
};

// @desc    Enroll students into a class
// @route   POST /api/admin/classes/:id/enroll
// @access  Private/Admin
const enrollStudents = async (req, res) => {
  try {
    const { studentEmails } = req.body;
    const targetClass = await Class.findById(req.params.id);

    if (!targetClass) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const students = await User.find({ email: { $in: studentEmails }, role: 'student' });
    if (students.length === 0) {
      return res.status(400).json({ message: 'No valid students found with the provided emails' });
    }

    const studentIds = students.map(student => student._id);

    // Add unique students to enrollment
    studentIds.forEach(id => {
      if (!targetClass.students.includes(id)) {
        targetClass.students.push(id);
      }
    });

    await targetClass.save();

    res.json({
      message: `Enrolled ${students.length} students successfully`,
      class: targetClass,
    });
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ message: 'Server error enrolling students' });
  }
};

// @desc    Get all classes
// @route   GET /api/admin/classes
// @access  Private/Admin
const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('faculty', 'name email department')
      .populate('students', 'name email studentId gradeLevel');
    res.json(classes);
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ message: 'Server error fetching classes' });
  }
};

module.exports = {
  getStats,
  getUsers,
  createUser,
  deleteUser,
  createClass,
  enrollStudents,
  getClasses,
};
