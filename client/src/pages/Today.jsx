import { useState, useEffect } from 'react';
import { fetchTasks, updateTask } from '../api/tasks';
import { fetchHabits, toggleHabitLog } from '../api/habits';
import { fetchTodayCheckin, saveCheckin } from '../api/checkins';
import { fetchCodingLogs, saveCodingLog } from '../api/coding';
import { useToast } from '../context/ToastContext';

const Today = () => {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkin, setCheckin] = useState({ priority_1: '', priority_2: '', priority_3: '', studied: false, worked_on_project: false, reached_out: false });
  const [checkinSaved, setCheckinSaved] = useState(false);
  const [checkinSaving, setCheckinSaving] = useState(false);
  const [codingLog, setCodingLog] = useState({ hours: '', note: '' });
  const [codingLogSaved, setCodingLogSaved] = useState(false);
  const [codingLogSaving, setCodingLogSaving] = useState(false);
  const { toast } = useToast();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    Promise.all([fetchTasks({ status: 'pending' }), fetchHabits(), fetchTodayCheckin()])
      .then(([tasksRes, habitsRes, checkinRes]) => {
        const todayTasks = tasksRes.data.filter((t) => {
          if (!t.deadline) return false;
          return t.deadline.slice(0, 10) <= todayStr;
        });
        setTasks(todayTasks);
        setHabits(habitsRes.data.filter((h) => h.frequency === 'daily'));
        if (checkinRes.data.length) {
          const c = checkinRes.data[0];
          setCheckin({ priority_1: c.priority_1 || '', priority_2: c.priority_2 || '', priority_3: c.priority_3 || '', studied: !!c.studied, worked_on_project: !!c.worked_on_project, reached_out: !!c.reached_out });
          setCheckinSaved(true);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCompleteTask = async (task) => {
    try {
      const { data } = await updateTask(task.id, { ...task, status: 'completed' });
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      toast('Task completed! 🎉', 'success');
    } catch {
      toast('Failed to update task', 'error');
    }
  };

  const handleToggleHabit = async (id) => {
    try {
      const { data } = await toggleHabitLog(id);
      setHabits((prev) => prev.map((h) => h.id === id ? { ...h, completedToday: data.completedToday, current_streak: data.current_streak } : h));
      if (data.completedToday) toast('Habit done! 🔥', 'success');
    } catch {
      toast('Failed to update habit', 'error');
    }
  };

  useEffect(() => {
    fetchCodingLogs(todayStr, todayStr)
      .then(({ data }) => {
        if (data.length) {
          setCodingLog({ hours: data[0].hours, note: data[0].note || '' });
          setCodingLogSaved(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveCheckin = async () => {
    setCheckinSaving(true);
    try {
      await saveCheckin(checkin);
      setCheckinSaved(true);
      toast('Check-in saved! 🙌', 'success');
    } catch {
      toast('Failed to save check-in', 'error');
    } finally {
      setCheckinSaving(false);
    }
  };

  const handleSaveCodingLog = async () => {
    setCodingLogSaving(true);
    try {
      await saveCodingLog(todayStr, codingLog);
      setCodingLogSaved(true);
      toast('Coding log saved! 💻', 'success');
    } catch {
      toast('Failed to save coding log', 'error');
    } finally {
      setCodingLogSaving(false);
    }
  };

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const completedHabits = habits.filter((h) => h.completedToday).length;
  const totalItems = tasks.length + habits.length;
  const completedItems = completedTasks + completedHabits;
  const overallProgress = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;

  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100">{greeting()} <span className="neon-text">📅</span></h2>
        <p className="text-slate-500 text-sm mt-1">{dateStr}</p>
      </div>

      {/* Daily Check-in */}
      <div className="glass neon-border rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-300 font-semibold">🌅 Daily Check-in</h3>
          {checkinSaved && <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">✓ Saved</span>}
        </div>
        <div className="flex flex-col gap-3 mb-4">
          {['priority_1', 'priority_2', 'priority_3'].map((key, i) => (
            <input
              key={key}
              type="text"
              placeholder={`Priority ${i + 1} for today...`}
              value={checkin[key]}
              onChange={(e) => setCheckin((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mb-4">
          {[
            { key: 'studied', label: '📚 Studied' },
            { key: 'worked_on_project', label: '💻 Worked on a project' },
            { key: 'reached_out', label: '🤝 Reached out to someone' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setCheckin((prev) => ({ ...prev, [key]: !prev[key] }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                checkin[key] ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={handleSaveCheckin}
          disabled={checkinSaving}
          className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all disabled:opacity-50"
        >
          {checkinSaving ? 'Saving...' : checkinSaved ? 'Update Check-in' : 'Save Check-in'}
        </button>
      </div>

      {/* Coding Log */}
      <div className="glass neon-border rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-300 font-semibold">💻 Coding Log</h3>
          {codingLogSaved && <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">✓ Saved</span>}
        </div>
        <div className="flex flex-col gap-3 mb-4">
          <input
            type="number"
            min="0.5"
            max="24"
            step="0.5"
            placeholder="Hours coded today (e.g. 2.5)"
            value={codingLog.hours}
            onChange={(e) => setCodingLog((prev) => ({ ...prev, hours: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
          />
          <textarea
            placeholder="What did you build or learn today?"
            value={codingLog.note}
            onChange={(e) => setCodingLog((prev) => ({ ...prev, note: e.target.value }))}
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"
          />
        </div>
        <button
          onClick={handleSaveCodingLog}
          disabled={codingLogSaving || !codingLog.hours}
          className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all disabled:opacity-50"
        >
          {codingLogSaving ? 'Saving...' : codingLogSaved ? 'Update Log' : 'Save Log'}
        </button>
      </div>

      {/* Overall progress */}
      <div className="glass neon-border rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-slate-300 font-semibold">Today's Progress</p>
          <p className="text-violet-400 font-bold">{overallProgress}%</p>
        </div>
        <div className="w-full bg-white/5 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-violet-600 to-violet-400 h-3 rounded-full transition-all duration-700 neon-glow"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2">{completedItems} of {totalItems} items completed</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tasks due today */}
          <div>
            <h3 className="text-slate-300 font-semibold mb-4 flex items-center gap-2">
              ✅ Tasks Due Today
              <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{tasks.length}</span>
            </h3>
            {tasks.length === 0 ? (
              <div className="glass neon-border rounded-xl p-6 text-center">
                <p className="text-2xl mb-2">🎉</p>
                <p className="text-slate-400 text-sm">No tasks due today!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {tasks.map((task) => {
                  const isOverdue = task.deadline.slice(0, 10) < todayStr;
                  return (
                    <div key={task.id} className={`glass rounded-xl p-4 border transition-all ${isOverdue ? 'border-red-500/30' : 'border-white/8'}`}>
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleCompleteTask(task)}
                          className="mt-0.5 w-5 h-5 rounded-full border-2 border-slate-600 hover:border-violet-400 flex-shrink-0 transition-all"
                        />
                        <div className="flex-1">
                          <p className="text-sm text-slate-200">{task.title}</p>
                          <div className="flex gap-2 mt-1.5 flex-wrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              task.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                              task.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-400' :
                              'bg-green-500/10 text-green-400'
                            }`}>{task.priority}</span>
                            {isOverdue && <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400">overdue</span>}
                            <span className="text-xs text-slate-500">{task.category}</span>
                          </div>
                        </div>
                        {task.deadline && (
                          <p className={`text-xs flex-shrink-0 ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                            {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Daily habits */}
          <div>
            <h3 className="text-slate-300 font-semibold mb-4 flex items-center gap-2">
              🔁 Daily Habits
              <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{completedHabits}/{habits.length}</span>
            </h3>
            {habits.length === 0 ? (
              <div className="glass neon-border rounded-xl p-6 text-center">
                <p className="text-2xl mb-2">🔁</p>
                <p className="text-slate-400 text-sm">No daily habits yet. Add some!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {habits.map((habit) => (
                  <div key={habit.id} className={`glass rounded-xl p-4 border transition-all ${habit.completedToday ? 'border-green-500/20 opacity-75' : 'border-white/8'}`}
                    style={{ borderLeftColor: habit.color, borderLeftWidth: '3px' }}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{habit.icon}</span>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${habit.completedToday ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {habit.title}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: habit.color }}>
                          🔥 {habit.current_streak} day streak
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggleHabit(habit.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          habit.completedToday ? 'text-white' : 'bg-white/5 text-slate-400 hover:text-slate-200'
                        }`}
                        style={habit.completedToday ? { backgroundColor: habit.color } : {}}
                      >
                        {habit.completedToday ? '✓ Done' : 'Mark Done'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Today;
