const pool = require('../config/db');
const { cloudinary } = require('../config/cloudinary');
const { Readable } = require('stream');

const uploadToCloudinary = (buffer, originalname) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'fx-library', resource_type: 'raw', access_mode: 'public', public_id: `${Date.now()}-${originalname}` },
      (error, result) => { if (error) reject(error); else resolve(result); }
    );
    Readable.from(buffer).pipe(stream);
  });
};

const uploadFile = async (req, res) => {
  try {
    const { title, course_id } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const result = await uploadToCloudinary(req.file.buffer, req.file.originalname);

    await pool.query(
      `INSERT INTO library_files (user_id, course_id, title, original_name, cloudinary_url, cloudinary_public_id, size_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, course_id || null, title || req.file.originalname, req.file.originalname, result.secure_url, result.public_id, req.file.size || 0]
    );
    res.status(201).json({ message: 'File uploaded' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFiles = async (req, res) => {
  try {
    const { course_id } = req.query;
    let query = `SELECT lf.*, c.name as course_name FROM library_files lf
                 LEFT JOIN courses c ON lf.course_id = c.id
                 WHERE lf.user_id = ?`;
    const params = [req.user.id];
    if (course_id) { query += ' AND lf.course_id = ?'; params.push(course_id); }
    query += ' ORDER BY lf.uploaded_at DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateLastPage = async (req, res) => {
  try {
    const { last_page } = req.body;
    await pool.query(
      'UPDATE library_files SET last_page = ? WHERE id = ? AND user_id = ?',
      [last_page, req.params.id, req.user.id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const [[file]] = await pool.query(
      'SELECT cloudinary_public_id FROM library_files WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (!file) return res.status(404).json({ message: 'File not found' });

    await cloudinary.uploader.destroy(file.cloudinary_public_id, { resource_type: 'raw' });
    await pool.query('DELETE FROM library_files WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { uploadFile, getFiles, updateLastPage, deleteFile };
