import { useEffect, useState, useRef } from 'react';
import { fetchFiles, uploadFile, updateLastPage, deleteFile } from '../api/library';
import { fetchNotes, createNote, deleteNote } from '../api/notes';

const Library = () => {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const fileRef = useRef();

  useEffect(() => { loadFiles(); }, []);

  const loadFiles = async () => {
    const { data } = await fetchFiles();
    setFiles(data);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = fileRef.current.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title || file.name);
    setUploading(true);
    await uploadFile(fd);
    setUploading(false);
    setTitle('');
    fileRef.current.value = '';
    setShowUpload(false);
    loadFiles();
  };

  const handleSelect = async (f) => {
    setSelected(f);
    setNoteInput('');
    const { data } = await fetchNotes({ library_file_id: f.id });
    setNotes(data);
  };

  const handleAddNote = async () => {
    if (!noteInput.trim()) return;
    await createNote({ library_file_id: selected.id, body: noteInput.trim() });
    setNoteInput('');
    const { data } = await fetchNotes({ library_file_id: selected.id });
    setNotes(data);
  };

  const handleDeleteNote = async (id) => {
    await deleteNote(id);
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleDelete = async (id) => {
    await deleteFile(id);
    if (selected?.id === id) setSelected(null);
    loadFiles();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="neon-text text-2xl font-bold">📚 Library</h1>
        <button onClick={() => setShowUpload(v => !v)} className="px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm text-white transition-colors">
          {showUpload ? 'Cancel' : '+ Upload PDF'}
        </button>
      </div>

      {showUpload && (
        <form onSubmit={handleUpload} className="glass neon-border rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
          <input ref={fileRef} type="file" accept="application/pdf" required className="text-sm text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-violet-600 file:text-white file:text-sm file:cursor-pointer" />
          <button type="submit" disabled={uploading} className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-lg text-sm text-white transition-colors">
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* File list */}
        <div className="lg:col-span-1 space-y-2">
          {files.length === 0 && <p className="text-slate-500 text-sm">No files yet.</p>}
          {files.map(f => (
            <div
              key={f.id}
              onClick={() => handleSelect(f)}
              className={`glass rounded-xl p-4 cursor-pointer transition-all border ${selected?.id === f.id ? 'neon-border' : 'border-white/5 hover:border-white/20'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-slate-200 font-medium truncate">📄 {f.title}</p>
                  {f.course_name && <p className="text-xs text-slate-500 mt-0.5">{f.course_name}</p>}
                  <p className="text-xs text-slate-600 mt-0.5">{(f.size_bytes / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(f.id); }}
                  className="text-slate-600 hover:text-red-400 text-xs flex-shrink-0 transition-colors"
                >✕</button>
              </div>
            </div>
          ))}
        </div>

        {/* Viewer + notes */}
        <div className="lg:col-span-2 space-y-4">
          {selected ? (
            <>
              <div className="glass neon-border rounded-xl overflow-hidden" style={{ height: '60vh' }}>
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(selected.cloudinary_url)}&embedded=true`}
                  title={selected.title}
                  className="w-full h-full"
                />
              </div>
              <a
                href={selected.cloudinary_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs text-violet-400 hover:text-violet-300 transition-colors"
              >
                ↗ Open directly if viewer doesn't load
              </a>

              {/* Notes */}
              <div className="glass neon-border rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-slate-300">Notes</p>
                <div className="flex gap-2">
                  <input
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                    placeholder="Add a note..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                  />
                  <button onClick={handleAddNote} className="px-3 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm text-white transition-colors">Add</button>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {notes.map(n => (
                    <div key={n.id} className="flex items-start justify-between gap-2 bg-white/5 rounded-lg px-3 py-2">
                      <p className="text-sm text-slate-300">{n.body}</p>
                      <button onClick={() => handleDeleteNote(n.id)} className="text-slate-600 hover:text-red-400 text-xs flex-shrink-0 transition-colors">✕</button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="glass rounded-xl p-8 flex items-center justify-center text-slate-500 text-sm" style={{ height: '60vh' }}>
              Select a file to view it
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Library;
