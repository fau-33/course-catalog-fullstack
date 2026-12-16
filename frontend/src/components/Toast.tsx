export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) {
    return null;
  }

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 border px-4 py-3 text-sm ${
        isError
          ? 'border-accent bg-paper text-accent'
          : 'border-ink bg-ink text-paper'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${
          isError ? 'bg-accent' : 'bg-paper'
        }`}
      />
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className={`font-mono text-xs ${
          isError ? 'text-accent/70 hover:text-accent' : 'text-paper/70 hover:text-paper'
        }`}
      >
        ×
      </button>
    </div>
  );
}
