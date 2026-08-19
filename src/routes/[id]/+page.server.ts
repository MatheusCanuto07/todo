import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { tasks } from '$lib/server/schema';
import { processTaskForm } from '../validityTaskForm';

function parseTaskId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const load = (async ({ params }) => {
  const id = parseTaskId(params.id);
  if (!id) error(404, 'Tarefa não encontrada.');

  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!task) error(404, 'Tarefa não encontrada.');
  return { task };
}) satisfies PageServerLoad;

export const actions: Actions = {
  update: async ({ request, params }) => {
    const id = parseTaskId(params.id);
    if (!id) return fail(404, { message: 'Tarefa não encontrada.' });

    const result = await processTaskForm(request);
    if (!result.success) return fail(400, { errors: result.errors });
    await db.update(tasks).set(result.data).where(eq(tasks.id, id));
    return { success: true };
  }
};
