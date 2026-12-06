const pool = require('../config/db');

const getNotes = async (req, res) => {
  const { course_id, library_file_id } = req.query;
  try {
    let query = 'SELECT * FROM notes WHERE user_id = ?';
    const params = [req.user.id];
    if (course_id) { query += ' AND course_id = ?'; params.push(course_id); }
    if (library_file_id) { query += ' AND library_file_id = ?'; params.push(library_file_id); }
    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createNote = async (req, res) => {
  const { body, course_id, library_file_id } = req.body;
  if (!body?.trim()) return res.status(400).json({ message: 'Note body is required' });

  try {
    const [result] = await pool.query(
      'INSERT INTO notes (user_id, course_id, library_file_id, body) VALUES (?, ?, ?, ?)',
      [req.user.id, course_id || null, library_file_id || null, body.trim()]
    );
    const [[note]] = await pool.query('SELECT * FROM notes WHERE id = ?', [result.insertId]);
    res.status(201).json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteNote = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, req.user.id]);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getNotes, createNote, deleteNote };
