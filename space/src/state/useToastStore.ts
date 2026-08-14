import { create } from 'zustand';

export type ToastTone = 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
}

let seq = 0;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (toast) => {
    const id = `toast_${Date.now()}_${seq++}`;
    set({ toasts: [...get().toasts, { ...toast, id }] });
    const timeout = toast.tone === 'error' ? 7000 : 4200;
    setTimeout(() => get().dismiss(id), timeout);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
