import { useState } from 'react';

export default function Board({ jobs, statuses, onMove, onOpen }) {
  const [overCol, setOverCol] = useState(null);

  return (
    <main className="board">
      {statuses.map((col) => {
        const items = jobs.filter((j) => j.status === col.id);
        return (
          <section
            key={col.id}
            className={`column ${overCol === col.id ? 'over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setOverCol(col.id);
            }}
            onDragLeave={() => setOverCol((c) => (c === col.id ? null : c))}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain');
              setOverCol(null);
              if (id) onMove(id, col.id);
            }}
          >
            <h2>
              {col.label} <span className="count">{items.length}</span>
            </h2>
            <div className="cards">
              {items.map((job) => (
                <article
                  key={job.id}
                  className="card"
                  draggable
                  tabIndex={0}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', job.id)}
                  onClick={() => onOpen(job)}
                  onKeyDown={(e) => e.key === 'Enter' && onOpen(job)}
                >
                  <strong>{job.company}</strong>
                  <span>{job.role}</span>
                  <div className="meta muted">
                    {job.location && <span>{job.location}</span>}
                    {job.salary && <span>{job.salary}</span>}
                    {job.dateApplied && <span>Applied {job.dateApplied}</span>}
                  </div>
                  <label className="move" onClick={(e) => e.stopPropagation()}>
                    <span className="sr">Move {job.company} to</span>
                    <select value={job.status} onChange={(e) => onMove(job.id, e.target.value)}>
                      {statuses.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </label>
                </article>
              ))}
              {items.length === 0 && <p className="muted placeholder">Drop here</p>}
            </div>
          </section>
        );
      })}
    </main>
  );
}
