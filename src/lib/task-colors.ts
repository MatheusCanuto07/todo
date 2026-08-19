export const TASK_COLORS = ['primary', 'secondary', 'accent', 'success', 'warning', 'error'] as const;

export type TaskColor = (typeof TASK_COLORS)[number];

export const TASK_COLOR_LABELS: Record<TaskColor, string> = {
  primary: 'Azul',
  secondary: 'Cinza',
  accent: 'Roxo',
  success: 'Verde',
  warning: 'Amarelo',
  error: 'Vermelho'
};
