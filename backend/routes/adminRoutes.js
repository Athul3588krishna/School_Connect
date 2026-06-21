const express = require('express');
const router = express.Router();
const {
  getStats,
  getUsers,
  createUser,
  deleteUser,
  createClass,
  enrollStudents,
  getClasses,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Apply admin protection to all routes
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.post('/users', createUser);
router.delete('/users/:id', deleteUser);
router.get('/classes', getClasses);
router.post('/classes', createClass);
router.post('/classes/:id/enroll', enrollStudents);

module.exports = router;
