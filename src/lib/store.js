export const STATUSES = [
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'applied', label: 'Applied' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' },
];

export const newId = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

export function createJob(fields = {}) {
  return {
    id: newId(),
    company: '',
    role: '',
    status: 'wishlist',
    location: '',
    link: '',
    salary: '',
    notes: '',
    dateApplied: '',
    createdAt: Date.now(),
    ...fields,
  };
}

/**
 * The changes needed to move a job to a new status, or null if the move is
 * invalid or a no-op. Stamps dateApplied the first time a job leaves the wishlist.
 */
export function moveChanges(job, status) {
  if (!STATUSES.some((s) => s.id === status) || job.status === status) return null;
  const today = new Date().toISOString().slice(0, 10);
  return {
    status,
    dateApplied: !job.dateApplied && status !== 'wishlist' ? today : job.dateApplied,
  };
}

export function reducer(jobs, action) {
  switch (action.type) {
    case 'add':
      return [createJob(action.job), ...jobs];
    case 'update':
      return jobs.map((j) => (j.id === action.id ? { ...j, ...action.changes } : j));
    case 'delete':
      return jobs.filter((j) => j.id !== action.id);
    case 'move': {
      if (!STATUSES.some((s) => s.id === action.status)) return jobs;
      return jobs.map((j) => {
        if (j.id !== action.id) return j;
        const changes = moveChanges(j, action.status);
        return changes ? { ...j, ...changes } : j;
      });
    }
    case 'import':
      return sanitize(action.jobs);
    default:
      return jobs;
  }
}

export function sanitize(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((j) => j && typeof j === 'object' && typeof j.company === 'string')
    .map((j) => createJob({ ...j, status: STATUSES.some((s) => s.id === j.status) ? j.status : 'wishlist' }));
}

export function filterJobs(jobs, query) {
  const q = query.trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter((j) =>
    [j.company, j.role, j.location, j.notes].some((f) => (f || '').toLowerCase().includes(q))
  );
}

export function computeStats(jobs) {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s.id, 0]));
  jobs.forEach((j) => {
    if (j.status in byStatus) byStatus[j.status] += 1;
  });
  const applied = jobs.length - byStatus.wishlist;
  const responded = byStatus.interview + byStatus.offer;
  return {
    total: jobs.length,
    byStatus,
    applied,
    responseRate: applied ? Math.round((responded / applied) * 100) : 0,
    offerRate: applied ? Math.round((byStatus.offer / applied) * 100) : 0,
  };
}
