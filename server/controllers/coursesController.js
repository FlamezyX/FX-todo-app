const pool = require('../config/db');

const getCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(
      'SELECT * FROM courses WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const coursesWithDeadlines = await Promise.all(
      courses.map(async (course) => {
        const [deadlines] = await pool.query(
          'SELECT * FROM course_deadlines WHERE course_id = ? ORDER BY due_at ASC',
          [course.id]
        );
        return { ...course, deadlines };
      })
    );
    res.json(coursesWithDeadlines);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createCourse = async (req, res) => {
  const { name, code, lecturer, semester, status } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });

  try {
    const [result] = await pool.query(
      'INSERT INTO courses (user_id, name, code, lecturer, semester, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, name, code || null, lecturer || null, semester || null, status || 'in-progress']
    );
    const [[course]] = await pool.query('SELECT * FROM courses WHERE id = ?', [result.insertId]);
    res.status(201).json({ ...course, deadlines: [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateCourse = async (req, res) => {
  const { id } = req.params;
  const { name, code, lecturer, semester, status } = req.body;

  try {
    const [existing] = await pool.query('SELECT id FROM courses WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!existing.length) return res.status(404).json({ message: 'Course not found' });

    await pool.query(
      'UPDATE courses SET name=?, code=?, lecturer=?, semester=?, status=? WHERE id=?',
      [name, code || null, lecturer || null, semester || null, status, id]
    );
    const [[course]] = await pool.query('SELECT * FROM courses WHERE id = ?', [id]);
    const [deadlines] = await pool.query('SELECT * FROM course_deadlines WHERE course_id = ? ORDER BY due_at ASC', [id]);
    res.json({ ...course, deadlines });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteCourse = async (req, res) => {
  const { id } = req.params;
  try {
    const [existing] = await pool.query('SELECT id FROM courses WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!existing.length) return res.status(404).json({ message: 'Course not found' });

    await pool.query('DELETE FROM courses WHERE id = ?', [id]);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const addDeadline = async (req, res) => {
  const { id } = req.params;
  const { title, due_at } = req.body;
  if (!title || !due_at) return res.status(400).json({ message: 'Title and due_at are required' });

  try {
    const [existing] = await pool.query('SELECT id FROM courses WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!existing.length) return res.status(404).json({ message: 'Course not found' });

    const [result] = await pool.query(
      'INSERT INTO course_deadlines (course_id, user_id, title, due_at) VALUES (?, ?, ?, ?)',
      [id, req.user.id, title, due_at]
    );
    const [[deadline]] = await pool.query('SELECT * FROM course_deadlines WHERE id = ?', [result.insertId]);
    res.status(201).json(deadline);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const toggleDeadline = async (req, res) => {
  const { deadlineId } = req.params;
  try {
    await pool.query('UPDATE course_deadlines SET completed = NOT completed WHERE id = ? AND user_id = ?', [deadlineId, req.user.id]);
    const [[deadline]] = await pool.query('SELECT * FROM course_deadlines WHERE id = ?', [deadlineId]);
    res.json(deadline);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteDeadline = async (req, res) => {
  const { deadlineId } = req.params;
  try {
    await pool.query('DELETE FROM course_deadlines WHERE id = ? AND user_id = ?', [deadlineId, req.user.id]);
    res.json({ message: 'Deadline deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCourses, createCourse, updateCourse, deleteCourse, addDeadline, toggleDeadline, deleteDeadline };
