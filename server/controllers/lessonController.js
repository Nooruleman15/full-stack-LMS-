const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get lessons for a course
// @route   GET /api/lessons?courseId=:courseId
// @access  Private
const getLessons = async (req, res) => {
    const { courseId } = req.query;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    // Check Access: Admin, Instructor (owner), or Enrolled Student
    let hasAccess = false;
    if (req.user.role === 'admin') hasAccess = true;
    if (req.user.role === 'instructor' && course.instructor.toString() === req.user._id.toString()) hasAccess = true;

    if (!hasAccess) {
        const enrollment = await Enrollment.findOne({ student: req.user._id, course: courseId });
        if (enrollment) hasAccess = true;
    }

    if (!hasAccess) {
        res.status(403);
        throw new Error('Not authorized to view lessons for this course');
    }

    const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });
    res.json(lessons);
};

// @desc    Create a lesson
// @route   POST /api/lessons
// @access  Private/Instructor
const createLesson = async (req, res) => {
    const { title, content, courseId, order } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(401);
        throw new Error('Not authorized to add lessons to this course');
    }

    const lesson = new Lesson({
        title,
        content,
        course: courseId,
        order
    });

    const createdLesson = await lesson.save();
    res.status(201).json(createdLesson);
};

// @desc    Update a lesson
// @route   PUT /api/lessons/:id
// @access  Private/Instructor
const updateLesson = async (req, res) => {
    const { title, content, order } = req.body;
    const lesson = await Lesson.findById(req.params.id);

    if (lesson) {
        const course = await Course.findById(lesson.course);
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            res.status(401);
            throw new Error('Not authorized');
        }

        lesson.title = title || lesson.title;
        lesson.content = content || lesson.content;
        lesson.order = order || lesson.order;

        const updatedLesson = await lesson.save();
        res.json(updatedLesson);
    } else {
        res.status(404);
        throw new Error('Lesson not found');
    }
};

// @desc    Delete a lesson
// @route   DELETE /api/lessons/:id
// @access  Private/Instructor
const deleteLesson = async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);

    if (lesson) {
        const course = await Course.findById(lesson.course);
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            res.status(401);
            throw new Error('Not authorized');
        }
        await lesson.deleteOne();
        res.json({ message: 'Lesson removed' });
    } else {
        res.status(404);
        throw new Error('Lesson not found');
    }
};

module.exports = { getLessons, createLesson, updateLesson, deleteLesson };
