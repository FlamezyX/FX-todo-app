import { useState, useEffect } from 'react';
import { fetchCourses, createCourse, updateCourse, deleteCourse, addDeadline, toggleDeadline, deleteDeadline } from '../api/courses';
import { fetchNotes, createNote, deleteNote } from '../api/notes';
import { useToast } from '../context/ToastContext';

const EMPTY_COURSE = { name: '', code: '', lecturer: '', semester: '', status: 'in-progress' };
const EMPTY_DEADLINE = { title: '', due_at: '' };

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [deadlineForm, setDeadlineForm] = useState({});
  const [notesByCourse, setNotesByCourse] = useState({});
  const { toast } = useToast();

  useEffect(() => {
    fetchCourses()
      .then(({ data }) => setCourses(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => { setEditingCourse(null); setForm(EMPTY_COURSE); setShowForm(true); };
  const openEdit = (course) => { setEditingCourse(course); setForm({ name: course.name, code: course.code || '', lecturer: course.lecturer || '', semester: course.semester || '', status: course.status }); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCourse) {
        const { data } = await updateCourse(editingCourse.id, form);
        setCourses((prev) => prev.map((c) => c.id === editingCourse.id ? data : c));
        toast('Course updated!', 'success');
      } else {
        const { data } = await createCourse(form);
        setCourses((prev) => [data, ...prev]);
        toast('Course added!', 'success');
      }
      setShowForm(false);
    } catch {
      toast('Failed to save course', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      toast('Course deleted', 'success');
    } catch {
      toast('Failed to delete course', 'error');
    }
  };

  const handleAddDeadline = async (courseId) => {
    const df = deadlineForm[courseId];
    if (!df?.title || !df?.due_at) return;
    try {
      const { data } = await addDeadline(courseId, df);
      setCourses((prev) => prev.map((c) => c.id === courseId ? { ...c, deadlines: [...c.deadlines, data] } : c));
      setDeadlineForm((prev) => ({ ...prev, [courseId]: EMPTY_DEADLINE }));
      toast('Deadline added!', 'success');
    } catch {
      toast('Failed to add deadline', 'error');
    }
  };

  const handleToggleDeadline = async (courseId, dlId) => {
    try {
      const { data } = await toggleDeadline(dlId);
      setCourses((prev) => prev.map((c) => c.id === courseId ? { ...c, deadlines: c.deadlines.map((d) => d.id === dlId ? data : d) } : c));
    } catch {
      toast('Failed to update deadline', 'error');
    }
  };

  const handleDeleteDeadline = async (courseId, dlId) => {
    try {
      await deleteDeadline(dlId);
      setCourses((prev) => prev.map((c) => c.id === courseId ? { ...c, deadlines: c.deadlines.filter((d) => d.id !== dlId) } : c));
    } catch {
      toast('Failed to delete deadline', 'error');
    }
  };

  const handleToggle = async (courseId) => {
    const next = expandedId === courseId ? null : courseId;
    setExpandedId(next);
    if (next && !notesByCourse[courseId]) {
      fetchNotes({ course_id: courseId })
        .then(({ data }) => setNotesByCourse((p) => ({ ...p, [courseId]: data })))
        .catch(() => {});
    }
  };

  const handleAddNote = async (courseId, body) => {
    try {
      const { data } = await createNote({ body, course_id: courseId });
      setNotesByCourse((p) => ({ ...p, [courseId]: [data, ...(p[courseId] || [])] }));
    } catch {
      toast('Failed to save note', 'error');
    }
  };

  const handleDeleteNote = async (courseId, noteId) => {
    try {
      await deleteNote(noteId);
      setNotesByCourse((p) => ({ ...p, [courseId]: p[courseId].filter((n) => n.id !== noteId) }));
    } catch {
      toast('Failed to delete note', 'error');
    }
  };

  const inProgress = courses.filter((c) => c.status === 'in-progress');
  const completed = courses.filter((c) => c.status === 'completed');

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Courses <span className="neon-text">📖</span></h2>
          <p className="text-slate-500 text-sm mt-1">Track your courses and deadlines</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all neon-glow">
          + Add Course
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="glass neon-border rounded-xl p-6 mb-6">
          <h3 className="text-slate-300 font-semibold mb-4">{editingCourse ? 'Edit Course' : 'New Course'}</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input required placeholder="Course name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Course code (e.g. CS101)" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors" />
              <input placeholder="Lecturer" value={form.lecturer} onChange={(e) => setForm((p) => ({ ...p, lecturer: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Semester (e.g. Fall 2025)" value={form.semester} onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors" />
              <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition-colors">
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="flex gap-3 mt-1">
              <button type="submit" disabled={saving} className="flex-1 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50">
                {saving ? 'Saving...' : editingCourse ? 'Update' : 'Add Course'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-white/5 text-slate-400 hover:text-slate-200 text-sm rounded-xl transition-all">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <div className="glass neon-border rounded-xl p-12 text-center">
          <p className="text-4xl mb-3">📖</p>
          <p className="text-slate-400">No courses yet. Add your first one!</p>
        </div>
      ) : (
        <>
          {inProgress.length > 0 && (
            <div className="mb-8">
              <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-3">In Progress ({inProgress.length})</h3>
              <div className="flex flex-col gap-4">
                {inProgress.map((course) => <CourseCard key={course.id} course={course} expanded={expandedId === course.id} onToggle={() => handleToggle(course.id)} onEdit={openEdit} onDelete={handleDelete} deadlineForm={deadlineForm[course.id] || EMPTY_DEADLINE} onDeadlineFormChange={(val) => setDeadlineForm((p) => ({ ...p, [course.id]: val }))} onAddDeadline={() => handleAddDeadline(course.id)} onToggleDeadline={handleToggleDeadline} onDeleteDeadline={handleDeleteDeadline} notes={notesByCourse[course.id] || []} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />)}
              </div>
            </div>
          )}
          {completed.length > 0 && (
            <div>
              <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-3">Completed ({completed.length})</h3>
              <div className="flex flex-col gap-4">
                {completed.map((course) => <CourseCard key={course.id} course={course} expanded={expandedId === course.id} onToggle={() => handleToggle(course.id)} onEdit={openEdit} onDelete={handleDelete} deadlineForm={deadlineForm[course.id] || EMPTY_DEADLINE} onDeadlineFormChange={(val) => setDeadlineForm((p) => ({ ...p, [course.id]: val }))} onAddDeadline={() => handleAddDeadline(course.id)} onToggleDeadline={handleToggleDeadline} onDeleteDeadline={handleDeleteDeadline} notes={notesByCourse[course.id] || []} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const CourseCard = ({ course, expanded, onToggle, onEdit, onDelete, deadlineForm, onDeadlineFormChange, onAddDeadline, onToggleDeadline, onDeleteDeadline, notes, onAddNote, onDeleteNote }) => {
  const pending = course.deadlines.filter((d) => !d.completed).length;
  const [noteInput, setNoteInput] = useState('');

  return (
    <div className="glass neon-border rounded-xl overflow-hidden">
      <div className="p-5 flex items-start gap-4 cursor-pointer" onClick={onToggle}>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-slate-100 font-semibold">{course.name}</p>
            {course.code && <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{course.code}</span>}
            <span className={`text-xs px-2 py-0.5 rounded-full ${course.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
              {course.status === 'completed' ? 'Completed' : 'In Progress'}
            </span>
          </div>
          <div className="flex gap-4 mt-1.5 text-xs text-slate-500 flex-wrap">
            {course.lecturer && <span>👤 {course.lecturer}</span>}
            {course.semester && <span>📅 {course.semester}</span>}
            {pending > 0 && <span className="text-red-400">⚠️ {pending} deadline{pending !== 1 ? 's' : ''} pending</span>}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => onEdit(course)} className="text-xs text-slate-400 hover:text-violet-400 transition-colors px-2 py-1 rounded-lg hover:bg-violet-500/10">Edit</button>
          <button onClick={() => onDelete(course.id)} className="text-xs text-slate-400 hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10">Delete</button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/10 p-5">
          <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Notes</h4>
          <div className="flex gap-2 mb-3">
            <textarea
              placeholder="Add a note..."
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              rows={2}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"
            />
            <button
              onClick={() => { if (noteInput.trim()) { onAddNote(course.id, noteInput.trim()); setNoteInput(''); } }}
              className="px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-all self-end"
            >Add</button>
          </div>
          {notes.length === 0 ? (
            <p className="text-slate-600 text-sm mb-4">No notes yet.</p>
          ) : (
            <div className="flex flex-col gap-2 mb-4">
              {notes.map((note) => (
                <div key={note.id} className="flex items-start gap-2 bg-white/3 rounded-lg p-3">
                  <p className="flex-1 text-sm text-slate-300 whitespace-pre-wrap">{note.body}</p>
                  <button onClick={() => onDeleteNote(course.id, note.id)} className="text-slate-600 hover:text-red-400 transition-colors text-xs flex-shrink-0">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {expanded && (
        <div className="border-t border-white/10 p-5">
          <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Deadlines</h4>
          {course.deadlines.length === 0 ? (
            <p className="text-slate-600 text-sm mb-4">No deadlines yet.</p>
          ) : (
            <div className="flex flex-col gap-2 mb-4">
              {course.deadlines.map((dl) => (
                <div key={dl.id} className={`flex items-center gap-3 p-3 rounded-lg ${dl.completed ? 'opacity-50' : 'bg-white/3'}`}>
                  <button onClick={() => onToggleDeadline(course.id, dl.id)}
                    className={`w-4 h-4 rounded border-2 flex-shrink-0 transition-all ${dl.completed ? 'bg-green-500 border-green-500' : 'border-slate-600 hover:border-violet-400'}`} />
                  <div className="flex-1">
                    <p className={`text-sm ${dl.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{dl.title}</p>
                    <p className="text-xs text-slate-500">{new Date(dl.due_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <button onClick={() => onDeleteDeadline(course.id, dl.id)} className="text-slate-600 hover:text-red-400 transition-colors text-xs">✕</button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input placeholder="Deadline title" value={deadlineForm.title}
              onChange={(e) => onDeadlineFormChange({ ...deadlineForm, title: e.target.value })}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors" />
            <input type="datetime-local" value={deadlineForm.due_at}
              onChange={(e) => onDeadlineFormChange({ ...deadlineForm, due_at: e.target.value })}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition-colors" />
            <button onClick={onAddDeadline} className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-all">Add</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
