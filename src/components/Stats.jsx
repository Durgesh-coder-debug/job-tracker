import { STATUSES } from '../lib/store.js';

export default function Stats({ stats }) {
  return (
    <section className="stats" aria-label="Summary">
      <div className="stat"><span className="num">{stats.total}</span><span className="muted">Total</span></div>
      <div className="stat"><span className="num">{stats.applied}</span><span className="muted">Applied</span></div>
      <div className="stat"><span className="num">{stats.responseRate}%</span><span className="muted">Response rate</span></div>
      <div className="stat"><span className="num">{stats.offerRate}%</span><span className="muted">Offer rate</span></div>
      <div className="bar" role="img" aria-label="Pipeline breakdown">
        {STATUSES.map((s) =>
          stats.byStatus[s.id] ? (
            <span key={s.id} className={`seg ${s.id}`} style={{ flexGrow: stats.byStatus[s.id] }} title={`${s.label}: ${stats.byStatus[s.id]}`} />
          ) : null
        )}
      </div>
    </section>
  );
}
