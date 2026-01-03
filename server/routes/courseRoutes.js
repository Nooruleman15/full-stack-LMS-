const express = require('express');
const router = express.Router();
const {
    getCourses,
    getMyCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
} = require('../controllers/courseController');
const { protect, admin, instructor } = require('../middleware/authMiddleware');

router.get('/my', protect, instructor, getMyCourses);
router.route('/').get(getCourses).post(protect, admin, createCourse);
router
    .route('/:id')
    .get(getCourseById)
    .put(protect, updateCourse)
    .delete(protect, deleteCourse);

module.exports = router;
