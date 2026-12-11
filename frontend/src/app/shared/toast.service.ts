import { Injectable, signal } from '@angular/core';

export type ToastSeverity = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  severity: ToastSeverity;
  title: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastItem[]>([]);

  show(severity: ToastSeverity, message: string, title?: string, durationMs?: number): void {
    const id = this.nextId++;
    const defaultTitles: Record<ToastSeverity, string> = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Info',
    };
    const item: ToastItem = {
      id,
      severity,
      title: title || defaultTitles[severity],
      message,
    };
    this.toasts.update(list => [...list.slice(-4), item]);
    const timeout = durationMs ?? (severity === 'error' ? 4500 : 3200);
    setTimeout(() => this.dismiss(id), timeout);
  }

  success(message: string, title?: string): void {
    this.show('success', message, title);
  }

  error(message: string, title?: string): void {
    this.show('error', message, title);
  }

  warning(message: string, title?: string): void {
    this.show('warning', message, title);
  }

  info(message: string, title?: string): void {
    this.show('info', message, title);
  }

  dismiss(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
