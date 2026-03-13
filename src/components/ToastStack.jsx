import { useEffect } from "react";
import { useNotifications } from "../notifications";
import { classNames } from "../utils";

export function ToastStack() {
  const { activeToasts, dismissToast } = useNotifications();

  useEffect(() => {
    const timers = activeToasts.map((notification) =>
      window.setTimeout(() => {
        dismissToast(notification.id);
      }, 3600),
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [activeToasts, dismissToast]);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-3">
      {activeToasts.map((notification, index) => (
        <div
          key={notification.id}
          className={classNames(
            "rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-2xl shadow-black/20 backdrop-blur-sm animate-[toastIn_320ms_ease]",
            index === 0 ? "opacity-100" : "opacity-92",
          )}
        >
          <p className="text-sm font-semibold text-[var(--text)]">{notification.title}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{notification.message}</p>
        </div>
      ))}
    </div>
  );
}
