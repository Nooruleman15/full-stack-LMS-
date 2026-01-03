const express = require('express');
const router = express.Router();
const {
    getLessons,
    createLesson,
    updateLesson,
    deleteLesson,
} = require('../controllers/lessonController');
const { protect, instructor } = require('../middleware/authMiddleware');

router.route('/').get(protect, getLessons).post(protect, instructor, createLesson);
router
    .route('/:id')
    .put(protect, instructor, updateLesson)
    .delete(protect, instructor, deleteLesson);

module.exports = router;
