import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useI18n } from "../i18n";
import { routeMeta } from "../routes";
import { Header } from "./Header";
import LayoutSetting from "./LayoutSetting";
import { Sidebar } from "./Sidebar";
import { ToastStack } from "./ToastStack";

export function Shell({ title, subtitle, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { dir, t } = useI18n();
  const meta = routeMeta[location.pathname] ?? routeMeta["/"];
  const resolvedTitle = title ?? t(meta.titleKey);
  const resolvedSubtitle = subtitle ?? t(meta.subtitleKey);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className={`min-h-screen ${dir === "rtl" ? "lg:pr-72" : "lg:pl-72"}`}>
        <div className="mx-auto max-w-[1640px] px-4 py-4 sm:px-6 lg:px-8">
          <Header onMenuClick={() => setMobileOpen(true)} />
          <div className="mb-5 rounded-[30px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel)_88%,white_12%),var(--panel))] px-5 py-5 shadow-[0_24px_48px_rgba(0,0,0,0.12)] sm:mb-7 sm:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">CommerceIQ Admin</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">{resolvedTitle}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{resolvedSubtitle}</p>
              </div>
              <div className="hidden lg:flex items-center gap-3 text-xs text-[var(--muted)]">
                <span className="rounded-full border border-[var(--border)] bg-[var(--panel-2)] px-3 py-1.5">Responsive admin system</span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--panel-2)] px-3 py-1.5">Theme-aware UI</span>
              </div>
            </div>
          </div>
          <div key={location.pathname} className="animate-[pageIn_240ms_ease]">
            {children ?? <Outlet />}
          </div>
        </div>
      </main>
      <LayoutSetting />
      <ToastStack />
    </div>
  );
}
