import type { NewTask } from '$lib/server/schema';
import { TASK_COLORS, type TaskColor } from '$lib/task-colors';

type FormResult =
  | { success: true; data: Pick<NewTask, 'name' | 'color' | 'active' | 'dueAt' | 'categoryId'> }
  | { success: false; errors: Record<string, string> };

function isValidDateTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  return !Number.isNaN(new Date(value).getTime());
}

export async function processTaskForm(request: Request): Promise<FormResult> {
  const formData = await request.formData();
  const name = formData.get('name')?.toString().trim() ?? '';
  const color = formData.get('color')?.toString() ?? '';
  const activeValue = formData.get('active')?.toString();
  const dueAt = formData.get('dueAt')?.toString() ?? '';
  const categoryIdValue = formData.get('categoryId')?.toString() ?? '';
  const categoryId = categoryIdValue ? Number(categoryIdValue) : null;
  const errors: Record<string, string> = {};

  if (!name) errors.name = 'Nome é obrigatório.';
  if (name.length > 120) errors.name = 'Nome deve ter no máximo 120 caracteres.';
  if (!TASK_COLORS.includes(color as TaskColor)) errors.color = 'Selecione uma cor válida.';
  if (activeValue !== 'true' && activeValue !== 'false') errors.active = 'Selecione uma situação válida.';
  if (dueAt && !isValidDateTime(dueAt)) errors.dueAt = 'Data e hora inválidas.';
  if (categoryIdValue && (!Number.isInteger(categoryId) || categoryId === null || categoryId <= 0)) errors.categoryId = 'Selecione uma categoria válida.';

  if (Object.keys(errors).length > 0) return { success: false, errors };

  return { success: true, data: { name, color, active: activeValue === 'true', dueAt: dueAt || null, categoryId } };
}
