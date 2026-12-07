* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: system-ui, -apple-system, sans-serif;
}

body {
  background-color: #f4f6f8;
  color: #1f2937;
}

.container {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px;
}

.auth-box {
  max-width: 400px;
  margin: 60px auto;
  background: #ffffff;
  padding: 28px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

input, textarea {
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
}

button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background-color: #2563eb;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background-color: #1d4ed8;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #1f2937;
}

.btn-danger {
  background-color: #dc2626;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.card {
  background: #ffffff;
  padding: 18px;
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 16px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.tag {
  display: inline-block;
  background: #eff6ff;
  color: #1d4ed8;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  margin-right: 6px;
  margin-top: 8px;
}

.actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
Use code with caution.

6. File path: frontend/src/App.jsx

(Includes Login/Register, Search, Create Note/Bookmark, Pin/Unpin, and Delete—all wired up to your backend API routes.)
jsx
import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [noteForm, setNoteForm] = useState({ title: '', content: '', url: '', tags: '' });
  const [error, setError] = useState('');

  const authConfig = user
    ? { headers: { Authorization: `Bearer ${user.token}` } }
    : {};

  useEffect(() => {
    if (user) fetchNotes();
  }, [user]);

  const fetchNotes = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/notes`, authConfig);
      setNotes(data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await axios.post(`${API_URL}${endpoint}`, authForm);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setNotes([]);
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...noteForm,
        tags: noteForm.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      await axios.post(`${API_URL}/notes`, payload, authConfig);
      setNoteForm({ title: '', content: '', url: '', tags: '' });
      fetchNotes();
    } catch (err) {
      setError('Failed to save note');
    }
  };

  const togglePin = async (note) => {
    await axios.put(
      `${API_URL}/notes/${note._id}`,
      { isPinned: !note.isPinned },
      authConfig
    );
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await axios.delete(`${API_URL}/notes/${id}`, authConfig);
    fetchNotes();
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase()) ||
      n.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  if (!user) {
    return (
      <div className="auth-box">
        <h2 style={{ marginBottom: '16px' }}>
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h2>
        {error && <p style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</p>}
        <form onSubmit={handleAuth}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              value={authForm.name}
              onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            required
          />
          <button type="submit" style={{ width: '100%' }}>
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <p style={{ marginTop: '14px', fontSize: '14px', textAlign: 'center' }}>
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span
            style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Login' : 'Register'}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Notes & Bookmarks</h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>Signed in as {user.name}</p>
        </div>
        <button className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Add Note or Bookmark</h3>
        <form onSubmit={handleCreateNote}>
          <input
            type="text"
            placeholder="Title *"
            value={noteForm.title}
            onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
            required
          />
          <textarea
            rows="3"
            placeholder="Write your note *"
            value={noteForm.content}
            onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
            required
          />
          <input
            type="url"
            placeholder="Bookmark URL (optional, e.g., https://github.com)"
            value={noteForm.url}
            onChange={(e) => setNoteForm({ ...noteForm, url: e.target.value })}
          />
          <input
            type="text"
            placeholder="Tags (comma-separated, e.g., react, ideas, work)"
            value={noteForm.tags}
            onChange={(e) => setNoteForm({ ...noteForm, tags: e.target.value })}
          />
          <button type="submit">Save Note</button>
        </form>
      </div>

      <input
        type="text"
        placeholder="Search notes by title, content, or tag..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '20px', background: '#fff' }}
      />

      <div className="grid">
        {filteredNotes.map((note) => (
          <div className="card" key={note._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3>{note.title}</h3>
              {note.isPinned && <span>📌</span>}
            </div>
            <p style={{ margin: '8px 0', color: '#374151', fontSize: '14px' }}>
              {note.content}
            </p>
            {note.url && (
              <a
                href={note.url}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: '13px', color: '#2563eb', display: 'block' }}
              >
                🔗 {note.url}
              </a>
            )}
            <div>
              {note.tags.map((tag, idx) => (
                <span className="tag" key={idx}>
                  #{tag}
                </span>
              ))}
            </div>
            <div className="actions">
              <button className="btn-secondary" onClick={() => togglePin(note)}>
                {note.isPinned ? 'Unpin' : 'Pin'}
              </button>
              <button className="btn-danger" onClick={() => deleteNote(note._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
