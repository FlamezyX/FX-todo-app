const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getNotes, createNote, deleteNote } = require('../controllers/notesController');

router.get('/', protect, getNotes);
router.post('/', protect, createNote);
router.delete('/:id', protect, deleteNote);

module.exports = router;
