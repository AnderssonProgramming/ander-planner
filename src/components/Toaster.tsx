import { useEffect } from 'react';
import { usePlanner } from '../state/planner';

export default function Toaster() {
  const { toast, dismissToast } = usePlanner();
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(dismissToast, toast.action ? 6000 : 3000);
    return () => window.clearTimeout(id);
  }, [toast, dismissToast]);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className="toast">
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                toast.action!.run();
                dismissToast();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
