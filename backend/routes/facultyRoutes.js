const express = require('express');
const router = express.Router();
const {
  getFacultyClasses,
  getClassDetails,
  recordAttendance,
  getClassAttendance,
  recordGrade,
  getClassGrades,
} = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/auth');

// Apply faculty protection
router.use(protect);
router.use(authorize('faculty'));

router.get('/classes', getFacultyClasses);
router.get('/classes/:id', getClassDetails);
router.post('/attendance', recordAttendance);
router.get('/attendance/:classId', getClassAttendance);
router.post('/grades', recordGrade);
router.get('/grades/:classId', getClassGrades);

module.exports = router;
