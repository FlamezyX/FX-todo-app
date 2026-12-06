const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { saveCodingLog, getCodingLogs } = require('../controllers/codingController');

router.put('/:date', protect, saveCodingLog);
router.get('/', protect, getCodingLogs);

module.exports = router;
