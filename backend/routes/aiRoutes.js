const express = require('express');
const router = express.Router();
const { getStudentInsights, chatAdvisor } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Insights can be retrieved by Faculty, Students (self), or Parents (child)
router.get('/insights/:studentId', authorize('faculty', 'student', 'parent'), getStudentInsights);

// Chatbot advice can be requested by Students (self) or Parents (child context)
router.post('/chat', authorize('student', 'parent'), chatAdvisor);

module.exports = router;
