import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/schema';

export const actions: Actions = {
  create: async ({ request }) => {
    const name = (await request.formData()).get('name')?.toString().trim() ?? '';
    if (!name) return fail(400, { errors: { name: 'Nome é obrigatório.' } });
    if (name.length > 80) return fail(400, { errors: { name: 'Nome deve ter no máximo 80 caracteres.' } });

    try {
      await db.insert(categories).values({ name });
    } catch {
      return fail(400, { errors: { name: 'Já existe uma categoria com este nome.' } });
    }

    return { success: true };
  }
};
