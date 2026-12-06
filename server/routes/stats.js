const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getStats, getConsistency } = require('../controllers/statsController');

router.get('/', protect, getStats);
router.get('/consistency', protect, getConsistency);

module.exports = router;
