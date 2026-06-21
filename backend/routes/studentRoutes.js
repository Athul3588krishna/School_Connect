const express = require('express');
const router = express.Router();
const {
  getStudentClasses,
  getStudentAttendance,
  getStudentGrades,
  getParentChildren,
  getChildAttendance,
  getChildGrades,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

// Generic authentication required
router.use(protect);

// Student role checks
router.get('/classes', authorize('student'), getStudentClasses);
router.get('/attendance', authorize('student'), getStudentAttendance);
router.get('/grades', authorize('student'), getStudentGrades);

// Parent role checks
router.get('/parent/children', authorize('parent'), getParentChildren);
router.get('/parent/children/:childId/attendance', authorize('parent'), getChildAttendance);
router.get('/parent/children/:childId/grades', authorize('parent'), getChildGrades);

module.exports = router;
