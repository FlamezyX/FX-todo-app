const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getCourses, createCourse, updateCourse, deleteCourse, addDeadline, toggleDeadline, deleteDeadline } = require('../controllers/coursesController');

router.get('/', protect, getCourses);
router.post('/', protect, createCourse);
router.put('/:id', protect, updateCourse);
router.delete('/:id', protect, deleteCourse);
router.post('/:id/deadlines', protect, addDeadline);
router.patch('/deadlines/:deadlineId', protect, toggleDeadline);
router.delete('/deadlines/:deadlineId', protect, deleteDeadline);

module.exports = router;
