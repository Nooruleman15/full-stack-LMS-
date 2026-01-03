const express = require('express');
const router = express.Router();
const { enrollCourse, getMyEnrollments, updateProgress, adminEnroll, adminUnenroll, getCourseEnrollments } = require('../controllers/enrollmentController');
const { protect, admin, instructor } = require('../middleware/authMiddleware');

router.route('/').post(protect, enrollCourse);
router.get('/my', protect, getMyEnrollments);
router.put('/progress', protect, updateProgress);

// Admin & Instructor Management
router.route('/admin')
    .post(protect, admin, adminEnroll)
    .delete(protect, admin, adminUnenroll);

router.get('/course/:courseId', protect, instructor, getCourseEnrollments);

module.exports = router;
