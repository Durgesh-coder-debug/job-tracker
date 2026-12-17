import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  reducer,
  filterJobs,
  computeStats,
  sanitize,
  createJob,
  moveChanges,
  newId,
  STATUSES,
} from '../lib/store.js';
import * as api from '../lib/api.js';
import { applyTheme } from '../lib/theme.js';
import { useAuth } from '../lib/AuthContext.jsx';
import Board from '../components/Board.jsx';
import JobModal from '../components/JobModal.jsx';
import Stats from '../components/Stats.jsx';

export default function Tracker() {
  const { user, signOut } = useAuth();
  const [jobs, dispatch] = useReducer(reducer, []);
  const [phase, setPhase] = useState('loading'); // loading | ready | failed
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | job
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const list = await api.fetchJobs();
      dispatch({ type: 'import', jobs: list });
      setPhase('ready');
    } catch (e) {
      setError(e.message || 'Could not load your jobs.');
      setPhase('failed');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Run a server write; if it fails, show the error and re-sync from the database. */
  async function sync(write) {
    try {
      await write();
    } catch (e) {
      setError(e.message || 'Could not save your changes.');
      load();
    }
  }

  const visible = useMemo(() => filterJobs(jobs, query), [jobs, query]);
  const stats = useMemo(() => computeStats(jobs), [jobs]);

  function addJobs(list) {
    const created = list.map((fields) => createJob(fields));
    created.forEach((job) => dispatch({ type: 'add', job }));
    sync(() => api.insertJobs(created));
  }

  function updateJob(id, changes) {
    dispatch({ type: 'update', id, changes });
    sync(() => api.updateJob(id, changes));
  }

  function moveJob(id, status) {
    const job = jobs.find((j) => j.id === id);
    const changes = job && moveChanges(job, status);
    if (changes) updateJob(id, changes);
  }

  function deleteJob(id) {
    dispatch({ type: 'delete', id });
    sync(() => api.deleteJob(id));
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(jobs, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `job-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importJson(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let parsed;
    try {
      // Fresh ids so imported rows never collide with existing ones.
      parsed = sanitize(JSON.parse(await file.text())).map((j) => ({ ...j, id: newId() }));
    } catch {
      alert('That file is not valid JSON.');
      return;
    }
    if (!parsed.length) return alert('No valid jobs found in that file.');
    if (jobs.length && !confirm(`Replace your ${jobs.length} current jobs with ${parsed.length} imported ones?`)) return;
    dispatch({ type: 'import', jobs: parsed });
    sync(() => api.replaceAll(parsed));
  }

  function loadSamples() {
    addJobs([
      { company: 'Stripe', role: 'Backend Engineer', status: 'interview', location: 'Remote', salary: '$140k', notes: 'System design round next week.' },
      { company: 'Figma', role: 'Frontend Engineer', status: 'applied', location: 'Bengaluru', notes: 'Referred by a friend.' },
      { company: 'Notion', role: 'Full-Stack Developer', status: 'wishlist', location: 'Remote' },
      { company: 'Vercel', role: 'Software Engineer', status: 'offer', location: 'Remote', salary: '$150k' },
      { company: 'Acme Corp', role: 'SDE I', status: 'rejected', location: 'Delhi' },
    ]);
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Job Tracker</h1>
          <p className="muted">Signed in as {user?.email}</p>
        </div>
        <div className="actions">
          <input
            type="search"
            placeholder="Search company, role, notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search jobs"
          />
          <button className="primary" onClick={() => setEditing('new')} disabled={phase !== 'ready'}>+ Add job</button>
          <button onClick={exportJson} disabled={!jobs.length}>Export</button>
          <button onClick={() => fileRef.current?.click()} disabled={phase !== 'ready'}>Import</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />
          <button onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? 'Light' : 'Dark'}</button>
          <button onClick={() => signOut()}>Log out</button>
        </div>
      </header>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      {phase === 'loading' && <p className="screen-msg muted">Loading your jobs...</p>}

      {phase === 'failed' && (
        <div className="empty">
          <h2>Could not load your jobs</h2>
          <p className="muted">Check that you ran supabase/schema.sql in your project, then try again.</p>
          <button className="primary" onClick={() => { setError(''); setPhase('loading'); load(); }}>Retry</button>
        </div>
      )}

      {phase === 'ready' && (
        <>
          <Stats stats={stats} />
          {jobs.length === 0 ? (
            <div className="empty">
              <h2>No applications yet</h2>
              <p className="muted">Add your first job, or load a few samples to see how the board works.</p>
              <div className="actions center">
                <button className="primary" onClick={() => setEditing('new')}>+ Add job</button>
                <button onClick={loadSamples}>Load sample data</button>
              </div>
            </div>
          ) : (
            <Board jobs={visible} statuses={STATUSES} onMove={moveJob} onOpen={(job) => setEditing(job)} />
          )}
        </>
      )}

      {editing && (
        <JobModal
          job={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(fields) => {
            if (editing === 'new') addJobs([fields]);
            else updateJob(editing.id, fields);
            setEditing(null);
          }}
          onDelete={
            editing === 'new'
              ? undefined
              : () => {
                  if (confirm(`Delete ${editing.company}?`)) {
                    deleteJob(editing.id);
                    setEditing(null);
                  }
                }
          }
        />
      )}
    </div>
  );
}
