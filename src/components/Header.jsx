import { LogOut, Menu } from "lucide-react";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import { NotificationCenter } from "./NotificationCenter";
import { QuickSearch } from "./QuickSearch";

function getInitials(name) {
  return String(name ?? "Guest")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Header({ onMenuClick }) {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 mb-4 flex items-center justify-between rounded-[26px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel-solid)_90%,white_10%),color-mix(in_srgb,var(--panel)_92%,transparent))] px-3 py-2.5 shadow-[0_16px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:mb-6 sm:rounded-[30px] sm:px-5 sm:py-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] text-[var(--text)] lg:hidden"
        >
          <Menu size={18} />
        </button>
        <QuickSearch className="hidden w-[min(32rem,42vw)] xl:block" />
      </div>

      <div className="relative z-30 flex items-center gap-2 sm:gap-3">
        <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--panel-2)]/90 p-1.5">
          <NotificationCenter />
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-[22px] border border-[var(--border)] bg-[var(--panel-2)]/92 px-2.5 py-2 sm:gap-3 sm:px-3.5">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[linear-gradient(135deg,#f43f5e,#fb7185_42%,#22d3ee)] text-xs font-semibold text-white shadow-[0_10px_20px_rgba(244,63,94,0.22)] sm:h-9 sm:w-9">
            {user?.image ? <img src={user.image} alt={user?.name ?? "Guest"} className="h-full w-full object-cover" /> : getInitials(user?.name)}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-[var(--text)]">{user?.name ?? "Guest"}</p>
            <p className="text-xs capitalize text-[var(--muted)]">{user?.title ?? "Viewer"}</p>
          </div>
          <button type="button" onClick={logout} title={t("header.logout")} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)] text-[var(--text)]">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
