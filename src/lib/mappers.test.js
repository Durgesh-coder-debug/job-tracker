import { describe, it, expect } from 'vitest';
import { toRow, toPatch, fromRow } from './mappers.js';
import { moveChanges, createJob } from './store.js';

describe('mappers', () => {
  it('maps an app job to a database row', () => {
    const job = createJob({ id: 'abc', company: 'Acme', role: 'Dev', dateApplied: '2026-01-05', createdAt: 0 });
    const row = toRow(job);
    expect(row.id).toBe('abc');
    expect(row.company).toBe('Acme');
    expect(row.date_applied).toBe('2026-01-05');
    expect(row.created_at).toBe('1970-01-01T00:00:00.000Z');
    expect(row).not.toHaveProperty('dateApplied');
    expect(row).not.toHaveProperty('user_id');
  });

  it('sends null for an empty date', () => {
    expect(toRow(createJob({ company: 'A' })).date_applied).toBeNull();
  });

  it('builds a patch from only the changed keys', () => {
    expect(toPatch({ status: 'applied', dateApplied: '2026-02-01' })).toEqual({
      status: 'applied',
      date_applied: '2026-02-01',
    });
    expect(toPatch({ dateApplied: '' })).toEqual({ date_applied: null });
    expect(toPatch({ unknown: 'x' })).toEqual({});
  });

  it('round-trips a job through row form', () => {
    const job = createJob({ id: 'x', company: 'Co', role: 'R', notes: 'n', dateApplied: '2026-03-03', createdAt: 1700000000000 });
    expect(fromRow(toRow(job))).toEqual(job);
  });

  it('fills defaults for null columns coming from the database', () => {
    const job = fromRow({ id: '1', company: 'A', role: null, status: 'offer', date_applied: null, created_at: '2026-01-01T00:00:00Z' });
    expect(job.role).toBe('');
    expect(job.dateApplied).toBe('');
  });
});

describe('moveChanges', () => {
  it('returns null for unknown statuses and no-op moves', () => {
    const job = createJob({ status: 'applied' });
    expect(moveChanges(job, 'nope')).toBeNull();
    expect(moveChanges(job, 'applied')).toBeNull();
  });

  it('stamps dateApplied when leaving the wishlist for the first time', () => {
    const changes = moveChanges(createJob({ status: 'wishlist' }), 'applied');
    expect(changes.status).toBe('applied');
    expect(changes.dateApplied).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('keeps an existing dateApplied', () => {
    const changes = moveChanges(createJob({ status: 'applied', dateApplied: '2026-01-01' }), 'interview');
    expect(changes.dateApplied).toBe('2026-01-01');
  });
});
