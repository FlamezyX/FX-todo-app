const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { uploadFile, getFiles, updateLastPage, deleteFile } = require('../controllers/libraryController');

router.get('/', protect, getFiles);
router.post('/', protect, upload.single('file'), uploadFile);
router.patch('/:id', protect, updateLastPage);
router.delete('/:id', protect, deleteFile);

module.exports = router;
