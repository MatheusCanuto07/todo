import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { and, asc, desc, eq, gte, lte } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { tasks } from '$lib/server/schema';

function getTaskId(formData: FormData) {
  const id = Number(formData.get('id'));
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getDateTimeParameter(value: string | null) {
  return value && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime()) ? value : null;
}

export const load = (async ({ url }) => {
  const from = getDateTimeParameter(url.searchParams.get('from'));
  const to = getDateTimeParameter(url.searchParams.get('to'));
  const conditions = [from ? gte(tasks.dueAt, from) : undefined, to ? lte(tasks.dueAt, to) : undefined].filter(Boolean);
  const taskList = await db
    .select()
    .from(tasks)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tasks.active), asc(tasks.dueAt), desc(tasks.createdAt));

  return { tasks: taskList, filters: { from: from ?? '', to: to ?? '' } };
}) satisfies PageServerLoad;

export const actions: Actions = {
  toggleActive: async ({ request }) => {
    const id = getTaskId(await request.formData());
    if (!id) return fail(400, { message: 'Tarefa inválida.' });

    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    if (!task) return fail(404, { message: 'Tarefa não encontrada.' });

    await db.update(tasks).set({ active: !task.active }).where(eq(tasks.id, id));
    return { success: true };
  },

  delete: async ({ request }) => {
    const id = getTaskId(await request.formData());
    if (!id) return fail(400, { message: 'Tarefa inválida.' });

    await db.delete(tasks).where(eq(tasks.id, id));
    return { success: true };
  }
};
