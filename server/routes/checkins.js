const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { saveCheckin, getCheckins } = require('../controllers/checkinsController');

router.post('/', protect, saveCheckin);
router.get('/', protect, getCheckins);

module.exports = router;
