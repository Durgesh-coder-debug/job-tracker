const TEXT_FIELDS = ['company', 'role', 'status', 'location', 'link', 'salary', 'notes'];

/** App job object -> database row. */
export function toRow(job) {
  const row = { id: job.id };
  TEXT_FIELDS.forEach((k) => {
    row[k] = job[k] ?? '';
  });
  row.date_applied = job.dateApplied || null;
  if (job.createdAt != null) row.created_at = new Date(job.createdAt).toISOString();
  return row;
}

/** Partial app changes -> partial database patch (only keys that are present). */
export function toPatch(changes) {
  const patch = {};
  TEXT_FIELDS.forEach((k) => {
    if (k in changes) patch[k] = changes[k] ?? '';
  });
  if ('dateApplied' in changes) patch.date_applied = changes.dateApplied || null;
  return patch;
}

/** Database row -> app job object. */
export function fromRow(row) {
  return {
    id: row.id,
    company: row.company ?? '',
    role: row.role ?? '',
    status: row.status,
    location: row.location ?? '',
    link: row.link ?? '',
    salary: row.salary ?? '',
    notes: row.notes ?? '',
    dateApplied: row.date_applied || '',
    createdAt: row.created_at ? Date.parse(row.created_at) : Date.now(),
  };
}
