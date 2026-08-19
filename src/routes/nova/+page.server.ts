import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { db } from '$lib/server/db';
import { tasks } from '$lib/server/schema';
import { processTaskForm } from '../validityTaskForm';

export const actions: Actions = {
  create: async ({ request }) => {
    const result = await processTaskForm(request);
    if (!result.success) return fail(400, { errors: result.errors });
    await db.insert(tasks).values(result.data);
    return { success: true };
  }
};
