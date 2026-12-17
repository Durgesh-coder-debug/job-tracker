import { useEffect, useState } from 'react';
import { STATUSES } from '../lib/store.js';

const EMPTY = { company: '', role: '', status: 'wishlist', location: '', link: '', salary: '', dateApplied: '', notes: '' };

export default function JobModal({ job, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({ ...EMPTY, ...(job || {}) });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit(e) {
    e.preventDefault();
    const { id, createdAt, ...fields } = form;
    onSave({
      ...fields,
      company: fields.company.trim(),
      role: fields.role.trim(),
      dateApplied: fields.dateApplied || (fields.status !== 'wishlist' ? new Date().toISOString().slice(0, 10) : ''),
    });
  }

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit} role="dialog" aria-modal="true" aria-label={job ? 'Edit job' : 'Add job'}>
        <h2>{job ? 'Edit job' : 'Add job'}</h2>
        <div className="grid">
          <label>Company *<input required autoFocus value={form.company} onChange={set('company')} /></label>
          <label>Role *<input required value={form.role} onChange={set('role')} /></label>
          <label>Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <label>Date applied<input type="date" value={form.dateApplied} onChange={set('dateApplied')} /></label>
          <label>Location<input value={form.location} onChange={set('location')} /></label>
          <label>Salary<input value={form.salary} onChange={set('salary')} placeholder="e.g. 12 LPA" /></label>
        </div>
        <label>Job link<input type="url" value={form.link} onChange={set('link')} placeholder="https://..." /></label>
        <label>Notes<textarea rows="4" value={form.notes} onChange={set('notes')} /></label>
        <div className="actions end">
          {onDelete && <button type="button" className="danger" onClick={onDelete}>Delete</button>}
          <span className="spacer" />
          {form.link && <a href={form.link} target="_blank" rel="noopener noreferrer">Open link</a>}
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary">Save</button>
        </div>
      </form>
    </div>
  );
}
