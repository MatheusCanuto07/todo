import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { and, asc, desc, eq, gte, isNotNull, isNull, lte } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { categories, tasks } from '$lib/server/schema';

function getTaskId(formData: FormData) {
  const id = Number(formData.get('id'));
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getDateTimeParameter(value: string | null) {
  return value && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime()) ? value : null;
}

function getCategoryId(value: string | null) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const load = (async ({ url }) => {
  const from = getDateTimeParameter(url.searchParams.get('from'));
  const to = getDateTimeParameter(url.searchParams.get('to'));
  const categoryId = getCategoryId(url.searchParams.get('categoryId'));
  const schedule = url.searchParams.get('schedule') === 'scheduled' ? 'scheduled' : url.searchParams.get('schedule') === 'unscheduled' ? 'unscheduled' : 'all';
  const conditions = [
    from ? gte(tasks.dueAt, from) : undefined,
    to ? lte(tasks.dueAt, to) : undefined,
    categoryId ? eq(tasks.categoryId, categoryId) : undefined,
    schedule === 'scheduled' ? isNotNull(tasks.dueAt) : undefined,
    schedule === 'unscheduled' ? isNull(tasks.dueAt) : undefined
  ].filter(Boolean);
  const taskList = await db
    .select({ task: tasks, category: categories })
    .from(tasks)
    .leftJoin(categories, eq(tasks.categoryId, categories.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(tasks.dueAt), asc(categories.name), desc(tasks.active), desc(tasks.createdAt));

  const taskGroups = Object.values(
    taskList.reduce<Record<string, { date: string | null; categories: Record<string, { name: string; tasks: typeof taskList[number]['task'][] }> }>>((groups, item) => {
      const date = item.task.dueAt?.slice(0, 10) ?? null;
      const dateKey = date ?? 'without-date';
      const categoryName = item.category?.name ?? 'Sem categoria';
      const group = (groups[dateKey] ??= { date, categories: {} });
      const category = (group.categories[categoryName] ??= { name: categoryName, tasks: [] });
      category.tasks.push(item.task);
      return groups;
    }, {})
  ).map((group) => ({ ...group, categories: Object.values(group.categories) }));

  return {
    taskGroups,
    categories: await db.select().from(categories).orderBy(asc(categories.name)),
    filters: { from: from ?? '', to: to ?? '', categoryId: categoryId?.toString() ?? '', schedule }
  };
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
