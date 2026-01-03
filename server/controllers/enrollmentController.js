const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const User = require('../models/User');

// @desc    Enroll in a course
// @route   POST /api/enrollments
// @access  Private
const enrollCourse = async (req, res) => {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    const enrollmentExists = await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
    });

    if (enrollmentExists) {
        res.status(400);
        throw new Error('Already enrolled');
    }

    const enrollment = await Enrollment.create({
        student: req.user._id,
        course: courseId,
    });

    // Add student to course's studentsEnrolled
    course.studentsEnrolled.push(req.user._id);
    await course.save();

    res.status(201).json(enrollment);
};

// @desc    Get my enrollments
// @route   GET /api/enrollments/my
// @access  Private
const getMyEnrollments = async (req, res) => {
    const enrollments = await Enrollment.find({ student: req.user._id })
        .populate('course')
        .populate('completedLessons');
    res.json(enrollments);
};

// @desc    Update progress (mark lesson as completed)
// @route   PUT /api/enrollments/progress
// @access  Private
const updateProgress = async (req, res) => {
    const { courseId, lessonId } = req.body;

    const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
    });

    if (!enrollment) {
        res.status(404);
        throw new Error('Enrollment not found');
    }

    if (!enrollment.completedLessons.includes(lessonId)) {
        enrollment.completedLessons.push(lessonId);

        // Recalculate progress
        const totalLessons = await Lesson.countDocuments({ course: courseId });
        const completedCount = enrollment.completedLessons.length;

        enrollment.progress = totalLessons === 0 ? 100 : (completedCount / totalLessons) * 100;
        if (enrollment.progress === 100) {
            enrollment.isCompleted = true;
        }

        await enrollment.save();
    }

    res.json(enrollment);
};

// @desc    Admin: Enroll a student by email
// @route   POST /api/enrollments/admin
// @access  Private/Admin
const adminEnroll = async (req, res) => {
    const { courseId, email } = req.body;

    const student = await User.findOne({ email });
    if (!student) {
        res.status(404);
        throw new Error('Student not found with this email');
    }

    const course = await Course.findById(courseId);
    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    const enrollmentExists = await Enrollment.findOne({ student: student._id, course: courseId });
    if (enrollmentExists) {
        res.status(400);
        throw new Error('Student already enrolled');
    }

    const enrollment = await Enrollment.create({
        student: student._id,
        course: courseId,
    });

    if (!course.studentsEnrolled.includes(student._id)) {
        course.studentsEnrolled.push(student._id);
        await course.save();
    }

    res.status(201).json(enrollment);
};

// @desc    Admin: Unenroll a student
// @route   DELETE /api/enrollments/admin
// @access  Private/Admin
const adminUnenroll = async (req, res) => {
    const { courseId, studentId } = req.body;

    const enrollment = await Enrollment.findOneAndDelete({ student: studentId, course: courseId });
    if (!enrollment) {
        res.status(404);
        throw new Error('Enrollment not found');
    }

    const course = await Course.findById(courseId);
    if (course) {
        course.studentsEnrolled = course.studentsEnrolled.filter(s => s.toString() !== studentId.toString());
        await course.save();
    }

    res.json({ message: 'Student unenrolled' });
};

// @desc    Get all students for a course (Instructor/Admin)
// @route   GET /api/enrollments/course/:courseId
// @access  Private/Instructor
const getCourseEnrollments = async (req, res) => {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
        .populate('student', 'name email')
        .populate('completedLessons');
    res.json(enrollments);
};

module.exports = { enrollCourse, getMyEnrollments, updateProgress, adminEnroll, adminUnenroll, getCourseEnrollments };
