import { BadgePercent, BarChart3, Box, CircleDollarSign, FilePenLine, FolderKanban, LayoutDashboard, Lock, PackageCheck, Repeat, Settings, Shapes, ShieldCheck, ShoppingCart, Star, Undo2, Users } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import { QuickSearch } from "./QuickSearch";
import { classNames } from "../utils";

const items = [
  { to: "/", labelKey: "sidebar.dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "support", "seller"] },
  { to: "/products", labelKey: "sidebar.products", icon: Box, roles: ["admin", "manager", "seller"] },
  { to: "/orders", labelKey: "sidebar.orders", icon: ShoppingCart, roles: ["admin", "manager", "support", "seller"] },
  { to: "/customers", labelKey: "sidebar.customers", icon: Users, roles: ["admin", "manager", "support", "seller"] },
  { to: "/analytics", labelKey: "sidebar.analytics", icon: BarChart3, roles: ["admin", "manager"] },
  {
    to: "/inventory",
    labelKey: "sidebar.inventory",
    icon: PackageCheck,
    roles: ["admin", "manager", "seller"],
    children: [{ to: "/inventory/transfers", labelKey: "sidebar.transfers", icon: Repeat, roles: ["admin", "manager", "seller"] }],
  },
  {
    to: "/discounts",
    labelKey: "sidebar.discounts",
    icon: BadgePercent,
    roles: ["admin", "manager", "seller"],
    children: [{ to: "/discounts/campaigns", labelKey: "sidebar.campaigns", icon: FolderKanban, roles: ["admin", "manager", "seller"] }],
  },
  { to: "/reviews", labelKey: "sidebar.reviews", icon: Star, roles: ["admin", "manager", "support", "seller"] },
  { to: "/categories", labelKey: "sidebar.categories", icon: Shapes, roles: ["admin", "manager", "seller"] },
  {
    to: "/refunds",
    labelKey: "sidebar.refunds",
    icon: Undo2,
    roles: ["admin", "manager", "support"],
    children: [{ to: "/refunds/claims", labelKey: "sidebar.claims", icon: FolderKanban, roles: ["admin", "support"] }],
  },
  {
    to: "/accounting",
    labelKey: "sidebar.accounting",
    icon: CircleDollarSign,
    roles: ["admin", "accountant"],
    children: [{ to: "/accounting/refund-reconciliation", labelKey: "sidebar.refundReconciliation", icon: FolderKanban, roles: ["admin", "accountant"] }],
  },
  { to: "/content", labelKey: "sidebar.content", icon: FilePenLine, roles: ["admin", "content"] },
  { to: "/team-access", labelKey: "sidebar.teamAccess", icon: ShieldCheck, roles: ["admin"] },
  { to: "/settings", labelKey: "sidebar.settings", icon: Settings, roles: ["admin"] },
];

export function Sidebar({ mobileOpen, setMobileOpen }) {
  const { role, user } = useAuth();
  const { dir, t } = useI18n();
  const visibleItems = items;

  return (
    <>
      <div
        className={classNames(
          "fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
      />
      <aside
        className={classNames(
          "fixed top-0 z-40 flex h-full w-72 flex-col overflow-hidden bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel-solid)_92%,white_8%),color-mix(in_srgb,var(--panel)_98%,transparent))] px-5 py-6 shadow-[0_30px_60px_rgba(0,0,0,0.24)] backdrop-blur-xl transition-transform duration-300 lg:translate-x-0",
          dir === "rtl" ? "right-0 border-l border-[var(--border)]" : "left-0 border-r border-[var(--border)]",
          mobileOpen ? "translate-x-0" : dir === "rtl" ? "translate-x-full" : "-translate-x-full",
        )}
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#f43f5e,#fb7185_42%,#22d3ee)] text-sm font-semibold text-white shadow-[0_16px_34px_rgba(244,63,94,0.24)]">
            EC
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--muted)]">{t("sidebar.controlCenter")}</p>
            <h1 className="text-lg font-semibold text-[var(--text)]">CommerceIQ</h1>
          </div>
        </div>

        <QuickSearch className="mb-5 lg:hidden" onNavigate={() => setMobileOpen(false)} />

        <nav className="no-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isAllowed = item.to === "/team-access" ? user?.role === "admin" && user?.accessLevel === "main" : !item.roles || item.roles.includes(role);
            return (
              <div key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      classNames(
                      "flex items-center gap-3 rounded-[20px] px-4 py-3 text-sm font-medium transition-all",
                      isActive
                        ? "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_24%,transparent),color-mix(in_srgb,var(--accent)_10%,transparent))] text-[var(--text)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_18%,transparent)]"
                        : isAllowed
                          ? "text-[var(--muted)] hover:bg-[var(--panel-2)]/90 hover:text-[var(--text)]"
                          : "text-[var(--muted)]/65 hover:bg-[var(--panel-2)]/60 hover:text-[var(--text)]",
                    )
                  }
                >
                  <Icon size={18} />
                  <span className="flex-1">{t(item.labelKey)}</span>
                  {!isAllowed && <Lock size={14} className="opacity-75" />}
                </NavLink>
                {item.children && (
                  <div className="mt-2 space-y-2 pl-6">
                    {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const childAllowed = !child.roles || child.roles.includes(role);
                        return (
                          <NavLink
                            key={child.to}
                            to={child.to}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                              classNames(
                                "flex items-center gap-3 rounded-[18px] px-4 py-2.5 text-sm transition-all",
                                isActive
                                  ? "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_22%,transparent),color-mix(in_srgb,var(--accent)_8%,transparent))] text-[var(--text)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_16%,transparent)]"
                                  : childAllowed
                                    ? "text-[var(--muted)] hover:bg-[var(--panel-2)] hover:text-[var(--text)]"
                                    : "text-[var(--muted)]/65 hover:bg-[var(--panel-2)]/60 hover:text-[var(--text)]",
                              )
                            }
                          >
                            <ChildIcon size={15} />
                            <span className="flex-1">{t(child.labelKey)}</span>
                            {!childAllowed && <Lock size={13} className="opacity-75" />}
                          </NavLink>
                        );
                      })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-4 rounded-[26px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel-2)_92%,white_8%),var(--panel-2))] p-4 shadow-[0_18px_32px_rgba(0,0,0,0.1)]">
          <p className="text-sm font-medium text-[var(--text)]">{t("sidebar.campaignTitle")}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("sidebar.campaignText")}</p>
        </div>
      </aside>
    </>
  );
}
