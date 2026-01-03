const express = require('express');
const router = express.Router();
const { authUser, registerUser, getUsers, deleteUser, adminCreateInstructor } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', authUser);
router.route('/').get(protect, admin, getUsers);
router.post('/instructors', protect, admin, adminCreateInstructor);
router.route('/:id').delete(protect, admin, deleteUser);

module.exports = router;
