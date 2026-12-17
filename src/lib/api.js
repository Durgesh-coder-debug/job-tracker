import { supabase } from './supabase.js';
import { fromRow, toRow, toPatch } from './mappers.js';

const NIL_UUID = '00000000-0000-0000-0000-000000000000';

function check({ error }) {
  if (error) throw new Error(error.message);
}

export async function fetchJobs() {
  const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data.map(fromRow);
}

export async function insertJobs(jobs) {
  if (!jobs.length) return;
  check(await supabase.from('jobs').insert(jobs.map(toRow)));
}

export async function updateJob(id, changes) {
  const patch = toPatch(changes);
  if (!Object.keys(patch).length) return;
  check(await supabase.from('jobs').update(patch).eq('id', id));
}

export async function deleteJob(id) {
  check(await supabase.from('jobs').delete().eq('id', id));
}

/** Replace all of the signed-in user's jobs (row-level security scopes the delete to them). */
export async function replaceAll(jobs) {
  check(await supabase.from('jobs').delete().neq('id', NIL_UUID));
  await insertJobs(jobs);
}
