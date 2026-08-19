import { writable } from 'svelte/store';

export type ToastType = 'info' | 'success' | 'error';

type Toast = { id: number; message: string; type: ToastType };

export const toasts = writable<Toast[]>([]);

let nextId = 0;

export function showToast(message: string, type: ToastType = 'info') {
  const id = nextId++;
  toasts.update((all) => [...all, { id, message, type }]);
  setTimeout(() => toasts.update((all) => all.filter((toast) => toast.id !== id)), 3000);
}
