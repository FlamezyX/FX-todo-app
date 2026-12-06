const pool = require('../config/db');
const { awardXP, XP_REWARDS } = require('../utils/gamification');

const saveSession = async (req, res) => {
  const { minutes, started_at, course_id } = req.body;
  if (!minutes || !started_at) return res.status(400).json({ message: 'minutes and started_at are required' });

  try {
    const [result] = await pool.query(
      'INSERT INTO study_sessions (user_id, course_id, minutes, started_at, completed) VALUES (?, ?, ?, ?, 1)',
      [req.user.id, course_id || null, minutes, started_at]
    );

    const xp = Math.floor(minutes / 25) * XP_REWARDS.task_completed;
    if (xp > 0) await awardXP(req.user.id, xp, `Completed ${minutes}-min study session`);

    res.status(201).json({ id: result.insertId, minutes, xp_earned: xp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSessionSummary = async (req, res) => {
  const days = parseInt(req.query.days) || 7;
  try {
    const [[totals]] = await pool.query(
      `SELECT COUNT(*) AS sessions, COALESCE(SUM(minutes), 0) AS total_minutes
       FROM study_sessions
       WHERE user_id = ? AND completed = 1 AND started_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [req.user.id, days]
    );

    const [[today]] = await pool.query(
      `SELECT COUNT(*) AS sessions, COALESCE(SUM(minutes), 0) AS total_minutes
       FROM study_sessions
       WHERE user_id = ? AND completed = 1 AND DATE(started_at) = CURDATE()`,
      [req.user.id]
    );

    res.json({
      today: { sessions: Number(today.sessions), minutes: Number(today.total_minutes) },
      period: { sessions: Number(totals.sessions), minutes: Number(totals.total_minutes), days },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { saveSession, getSessionSummary };
