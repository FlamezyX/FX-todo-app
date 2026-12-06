const pool = require('../config/db');

const saveCheckin = async (req, res) => {
  const { priority_1, priority_2, priority_3, studied, worked_on_project, reached_out } = req.body;
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  try {
    await pool.query(
      `INSERT INTO daily_checkins (user_id, date, priority_1, priority_2, priority_3, studied, worked_on_project, reached_out)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         priority_1 = VALUES(priority_1), priority_2 = VALUES(priority_2), priority_3 = VALUES(priority_3),
         studied = VALUES(studied), worked_on_project = VALUES(worked_on_project), reached_out = VALUES(reached_out)`,
      [req.user.id, date, priority_1 || null, priority_2 || null, priority_3 || null,
       studied ? 1 : 0, worked_on_project ? 1 : 0, reached_out ? 1 : 0]
    );

    const [[checkin]] = await pool.query(
      'SELECT * FROM daily_checkins WHERE user_id = ? AND date = ?',
      [req.user.id, date]
    );
    res.json(checkin);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getCheckins = async (req, res) => {
  const { from, to } = req.query;
  try {
    let query = 'SELECT * FROM daily_checkins WHERE user_id = ?';
    const params = [req.user.id];
    if (from) { query += ' AND date >= ?'; params.push(from); }
    if (to) { query += ' AND date <= ?'; params.push(to); }
    query += ' ORDER BY date DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { saveCheckin, getCheckins };
