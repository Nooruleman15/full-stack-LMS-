const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
    const keyword = req.query.keyword
        ? {
            title: {
                $regex: req.query.keyword,
                $options: 'i',
            },
        }
        : {};

    const courses = await Course.find({ ...keyword }).populate('instructor', 'name email role');
    res.json(courses);
};

// @desc    Get courses for logged in instructor
// @route   GET /api/courses/my
// @access  Private/Instructor
const getMyCourses = async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id }).populate('instructor', 'name email role');
    res.json(courses);
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res) => {
    const course = await Course.findById(req.params.id)
        .populate('instructor', 'name email role')
        .populate('studentsEnrolled', 'name email');

    if (course) {
        res.json(course);
    } else {
        res.status(404).json({ message: 'Course not found' });
    }
};

// @desc    Create a course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
    const { title, description, instructorId } = req.body;

    if (req.user.role !== 'admin') {
        res.status(401);
        throw new Error('Not authorized as an admin');
    }

    if (!instructorId) {
        res.status(400);
        throw new Error('Please assign an instructor');
    }

    const assignedInstructor = await User.findById(instructorId);
    if (!assignedInstructor || assignedInstructor.role !== 'instructor') {
        res.status(400);
        throw new Error('Assigned user must have the Instructor role');
    }

    const course = new Course({
        title,
        description,
        instructor: instructorId,
    });

    const createdCourse = await course.save();
    const populatedCourse = await Course.findById(createdCourse._id).populate('instructor', 'name email role');
    res.status(201).json(populatedCourse);
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private/Instructor
const updateCourse = async (req, res) => {
    const { title, description, instructorId } = req.body;
    const course = await Course.findById(req.params.id);

    if (course) {
        const currentInstructorId = (course.instructor?._id || course.instructor).toString();
        const canUpdate = req.user.role === 'admin' || currentInstructorId === req.user._id.toString();
        if (!canUpdate) {
            res.status(401).json({ message: 'Not authorized to update this course' });
            return;
        }

        course.title = title || course.title;
        course.description = description || course.description;

        // Allow Admin to reassign instructor
        if (req.user.role === 'admin' && instructorId) {
            const newInstructor = await User.findById(instructorId);
            if (newInstructor && newInstructor.role === 'instructor') {
                course.instructor = instructorId;
            } else if (newInstructor) {
                res.status(400);
                throw new Error(`Assigned user must be an Instructor (Current role: ${newInstructor.role})`);
            }
        }

        const updatedCourse = await course.save();
        const populatedCourse = await Course.findById(updatedCourse._id).populate('instructor', 'name email role');
        res.json(populatedCourse);
    } else {
        res.status(404).json({ message: 'Course not found' });
    }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Instructor
const deleteCourse = async (req, res) => {
    const course = await Course.findById(req.params.id);

    if (course) {
        const currentInstructorId = (course.instructor?._id || course.instructor).toString();
        const canDelete = req.user.role === 'admin' || currentInstructorId === req.user._id.toString();
        if (!canDelete) {
            res.status(401).json({ message: 'Not authorized to delete this course' });
            return;
        }
        await Enrollment.deleteMany({ course: req.params.id });
        await Lesson.deleteMany({ course: req.params.id });
        await course.deleteOne();
        res.json({ message: 'Course removed' });
    } else {
        res.status(404).json({ message: 'Course not found' });
    }
};

module.exports = { getCourses, getMyCourses, getCourseById, createCourse, updateCourse, deleteCourse };
