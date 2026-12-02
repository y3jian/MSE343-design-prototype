import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export interface ToastAction {
  label: string;
  onClick: () => void;
}
type Show = (message: string, action?: ToastAction) => void;

/** Confirmation messages ("Reminder sent", "Link copied") with an optional Undo — M2 problems #8 and #11, F30. */
const ToastContext = createContext<Show>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; action?: ToastAction } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback<Show>((message, action) => {
    setToast({ message, action });
    window.clearTimeout(timer.current);
    // Give people time to reach an Undo button; plain confirmations clear sooner.
    timer.current = window.setTimeout(() => setToast(null), action ? 7000 : 3200);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <Icon name="check" size={16} /> {toast.message}
            {toast.action && (
              <button
                type="button"
                className="toast-action"
                onClick={() => {
                  toast.action!.onClick();
                  setToast(null);
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
