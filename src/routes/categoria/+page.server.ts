import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/schema';

function parseCategoryId(value: FormDataEntryValue | null) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const load = (async () => ({ categories: await db.select().from(categories).orderBy(asc(categories.name)) })) satisfies PageServerLoad;

export const actions: Actions = {
  delete: async ({ request }) => {
    const id = parseCategoryId((await request.formData()).get('id'));
    if (!id) return fail(400, { message: 'Categoria inválida.' });

    await db.delete(categories).where(eq(categories.id, id));
    return { success: true };
  }
};
