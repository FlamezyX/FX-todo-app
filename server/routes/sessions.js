const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { saveSession, getSessionSummary } = require('../controllers/sessionsController');

router.post('/', protect, saveSession);
router.get('/summary', protect, getSessionSummary);

module.exports = router;
