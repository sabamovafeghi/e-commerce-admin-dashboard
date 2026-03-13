import { Bell, CheckCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { useNotifications } from "../notifications";
import { classNames } from "../utils";

const toneMap = {
  success: "bg-emerald-500/12 text-emerald-300",
  warning: "bg-amber-500/12 text-amber-300",
  info: "bg-sky-500/12 text-sky-300",
};

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const { dir, t } = useI18n();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  useEffect(() => {
    function handlePointerDown(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel-2)_92%,white_8%),var(--panel-2))] text-[var(--text)]"
        aria-label={t("header.notifications")}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-w-5 justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      <div
        className={classNames(
          `absolute top-14 z-[70] w-[360px] max-w-[calc(100vw-2rem)] rounded-[28px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel)_92%,white_8%),var(--panel-solid))] p-4 shadow-2xl shadow-black/25 transition-all duration-200 ${dir === "rtl" ? "left-0" : "right-0"}`,
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[var(--text)]">{t("notification.panelTitle")}</p>
            <p className="text-xs text-[var(--muted)]">{t("notification.panelSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--text)]"
          >
            <CheckCheck size={14} />
            {t("notification.markAllRead")}
          </button>
        </div>

        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => markAsRead(notification.id)}
              className={classNames(
                "w-full cursor-pointer rounded-3xl border p-4 text-left transition",
                notification.read ? "border-[var(--border)] bg-[var(--panel-2)]" : "accent-border bg-[var(--accent-soft)]",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[var(--text)]">{notification.title}</p>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${toneMap[notification.tone] || toneMap.info}`}>
                  {notification.tone}
                </span>
              </div>
              <p className="mt-2 text-sm text-[var(--muted)]">{notification.message}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
