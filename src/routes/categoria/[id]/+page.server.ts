import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/schema';

function parseCategoryId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getCategoryName(formData: FormData) {
  const name = formData.get('name')?.toString().trim() ?? '';
  if (!name) return { error: 'Nome é obrigatório.' };
  if (name.length > 80) return { error: 'Nome deve ter no máximo 80 caracteres.' };
  return { name };
}

export const load = (async ({ params }) => {
  const id = parseCategoryId(params.id);
  if (!id) error(404, 'Categoria não encontrada.');

  const [category] = await db.select().from(categories).where(eq(categories.id, id));
  if (!category) error(404, 'Categoria não encontrada.');
  return { category };
}) satisfies PageServerLoad;

export const actions: Actions = {
  update: async ({ request, params }) => {
    const id = parseCategoryId(params.id);
    if (!id) return fail(404, { message: 'Categoria não encontrada.' });

    const result = getCategoryName(await request.formData());
    if ('error' in result) return fail(400, { errors: { name: result.error } });

    try {
      await db.update(categories).set({ name: result.name }).where(eq(categories.id, id));
    } catch {
      return fail(400, { errors: { name: 'Já existe uma categoria com este nome.' } });
    }

    return { success: true };
  }
};
