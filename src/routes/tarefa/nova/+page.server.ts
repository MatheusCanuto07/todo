import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { db } from '$lib/server/db';
import { categories, tasks } from '$lib/server/schema';
import { asc, eq } from 'drizzle-orm';
import { processTaskForm } from '../../validityTaskForm';

export const load = async () => ({ categories: await db.select().from(categories).orderBy(asc(categories.name)) });

export const actions: Actions = {
  create: async ({ request }) => {
    const result = await processTaskForm(request);
    if (!result.success) return fail(400, { errors: result.errors });
    if (result.data.categoryId) {
      const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, result.data.categoryId));
      if (!category) return fail(400, { errors: { categoryId: 'Categoria não encontrada.' } });
    }
    await db.insert(tasks).values(result.data);
    return { success: true };
  }
};
