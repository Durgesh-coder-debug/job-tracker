import { describe, it, expect } from 'vitest';
import { reducer, createJob, computeStats, filterJobs, sanitize } from './store.js';

const job = (o) => createJob({ company: 'Acme', role: 'Dev', ...o });

describe('reducer', () => {
  it('adds a job to the top of the list', () => {
    const state = reducer([job({ id: 'a' })], { type: 'add', job: { company: 'Globex', role: 'SDE' } });
    expect(state).toHaveLength(2);
    expect(state[0].company).toBe('Globex');
  });

  it('updates and deletes by id', () => {
    let state = [job({ id: 'a' }), job({ id: 'b' })];
    state = reducer(state, { type: 'update', id: 'a', changes: { role: 'Lead' } });
    expect(state.find((j) => j.id === 'a').role).toBe('Lead');
    state = reducer(state, { type: 'delete', id: 'b' });
    expect(state.map((j) => j.id)).toEqual(['a']);
  });

  it('moves a job and stamps dateApplied once it leaves the wishlist', () => {
    const state = reducer([job({ id: 'a' })], { type: 'move', id: 'a', status: 'applied' });
    expect(state[0].status).toBe('applied');
    expect(state[0].dateApplied).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('ignores moves to unknown statuses', () => {
    const before = [job({ id: 'a' })];
    expect(reducer(before, { type: 'move', id: 'a', status: 'nope' })).toBe(before);
  });
});

describe('computeStats', () => {
  it('returns zeros for an empty list', () => {
    const s = computeStats([]);
    expect(s.total).toBe(0);
    expect(s.responseRate).toBe(0);
  });

  it('computes response and offer rates from non-wishlist jobs', () => {
    const jobs = [
      job({ status: 'wishlist' }),
      job({ status: 'applied' }),
      job({ status: 'applied' }),
      job({ status: 'interview' }),
      job({ status: 'offer' }),
    ];
    const s = computeStats(jobs);
    expect(s.applied).toBe(4);
    expect(s.responseRate).toBe(50);
    expect(s.offerRate).toBe(25);
  });
});

describe('filterJobs', () => {
  const jobs = [job({ company: 'Stripe', role: 'Backend' }), job({ company: 'Figma', role: 'Frontend' })];
  it('matches case-insensitively across fields', () => {
    expect(filterJobs(jobs, 'STRIPE')).toHaveLength(1);
    expect(filterJobs(jobs, 'front')).toHaveLength(1);
  });
  it('returns everything for a blank query', () => {
    expect(filterJobs(jobs, '  ')).toHaveLength(2);
  });
});

describe('sanitize', () => {
  it('drops junk and fixes invalid statuses on import', () => {
    const out = sanitize([{ company: 'A', status: 'weird' }, null, 42, { role: 'no company' }]);
    expect(out).toHaveLength(1);
    expect(out[0].status).toBe('wishlist');
  });
  it('returns an empty list for non-arrays', () => {
    expect(sanitize({})).toEqual([]);
  });
});
