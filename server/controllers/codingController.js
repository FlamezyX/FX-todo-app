const pool = require('../config/db');

const saveCodingLog = async (req, res) => {
  const { date } = req.params;
  const { hours, note } = req.body;

  if (!hours || isNaN(hours) || hours <= 0) return res.status(400).json({ message: 'Valid hours required' });

  try {
    await pool.query(
      `INSERT INTO coding_logs (user_id, date, hours, note)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE hours = VALUES(hours), note = VALUES(note)`,
      [req.user.id, date, hours, note || null]
    );

    const [[log]] = await pool.query(
      'SELECT * FROM coding_logs WHERE user_id = ? AND date = ?',
      [req.user.id, date]
    );
    res.json(log);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getCodingLogs = async (req, res) => {
  const { from, to } = req.query;
  try {
    let query = 'SELECT * FROM coding_logs WHERE user_id = ?';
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

module.exports = { saveCodingLog, getCodingLogs };
