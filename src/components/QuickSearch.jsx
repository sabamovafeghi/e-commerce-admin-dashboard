import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { mockApi } from "../mockApi";

const searchablePages = [
  { labelKey: "sidebar.dashboard", subtitleKey: "routes.dashboard.subtitle", path: "/" },
  { labelKey: "sidebar.products", subtitleKey: "routes.products.subtitle", path: "/products" },
  { labelKey: "sidebar.orders", subtitleKey: "routes.orders.subtitle", path: "/orders" },
  { labelKey: "sidebar.customers", subtitleKey: "routes.customers.subtitle", path: "/customers" },
  { labelKey: "sidebar.analytics", subtitleKey: "routes.analytics.subtitle", path: "/analytics" },
  { labelKey: "sidebar.inventory", subtitleKey: "routes.inventory.subtitle", path: "/inventory" },
  { labelKey: "sidebar.transfers", subtitleKey: "routes.inventoryTransfers.subtitle", path: "/inventory/transfers" },
  { labelKey: "sidebar.discounts", subtitleKey: "routes.discounts.subtitle", path: "/discounts" },
  { labelKey: "sidebar.campaigns", subtitleKey: "routes.discountCampaigns.subtitle", path: "/discounts/campaigns" },
  { labelKey: "sidebar.reviews", subtitleKey: "routes.reviews.subtitle", path: "/reviews" },
  { labelKey: "sidebar.categories", subtitleKey: "routes.categories.subtitle", path: "/categories" },
  { labelKey: "sidebar.refunds", subtitleKey: "routes.refunds.subtitle", path: "/refunds" },
  { labelKey: "sidebar.claims", subtitleKey: "routes.refundClaims.subtitle", path: "/refunds/claims" },
  { labelKey: "sidebar.accounting", subtitleKey: "routes.accounting.subtitle", path: "/accounting" },
  { labelKey: "sidebar.refundReconciliation", subtitleKey: "routes.accountingRefunds.subtitle", path: "/accounting/refund-reconciliation" },
  { labelKey: "sidebar.content", subtitleKey: "routes.content.subtitle", path: "/content" },
  { labelKey: "sidebar.teamAccess", subtitleKey: "routes.team.subtitle", path: "/team-access" },
  { labelKey: "sidebar.settings", subtitleKey: "routes.settings.subtitle", path: "/settings" },
];

const resourceSearchConfig = [
  { resource: "products", path: "/products", roles: ["admin", "manager", "seller"], getLabel: (item) => item.name, getSubtitle: (item) => `${item.category} product` },
  { resource: "orders", path: "/orders", roles: ["admin", "manager", "support", "seller"], getLabel: (item) => item.id, getSubtitle: (item) => item.customer },
  { resource: "customers", path: "/customers", roles: ["admin", "manager", "support", "seller"], getLabel: (item) => item.name, getSubtitle: (item) => item.email },
  { resource: "inventory", path: "/inventory", roles: ["admin", "manager", "seller"], getLabel: (item) => item.sku, getSubtitle: (item) => item.warehouse },
  { resource: "discounts", path: "/discounts", roles: ["admin", "manager", "seller"], getLabel: (item) => item.code, getSubtitle: (item) => item.notes },
  { resource: "categories", path: "/categories", roles: ["admin", "manager", "seller"], getLabel: (item) => item.name, getSubtitle: (item) => item.notes },
  { resource: "refunds", path: "/refunds", roles: ["admin", "manager", "support"], getLabel: (item) => item.orderId, getSubtitle: (item) => item.customer },
  { resource: "accounting", path: "/accounting", roles: ["admin", "accountant"], getLabel: (item) => item.reference, getSubtitle: (item) => `${item.account} ${item.entryType}` },
  { resource: "contentEntries", path: "/content", roles: ["admin", "content"], getLabel: (item) => item.title, getSubtitle: (item) => `${item.category} ${item.status}` },
  { resource: "users", path: "/team-access", roles: ["admin"], getLabel: (item) => item.name, getSubtitle: (item) => `${item.role} ${item.status ?? "Active"}` },
];

export function QuickSearch({ className = "", onNavigate }) {
  const { role, user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [query, setQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadSearchData() {
      const resources = await Promise.all(
        resourceSearchConfig
          .filter((config) => {
            if (!config.roles || !config.roles.includes(role)) {
              return false;
            }

            if (config.resource === "users") {
              return user?.role === "admin" && user?.accessLevel === "main";
            }

            return true;
          })
          .map(async (config) => {
          const items = await mockApi.list(config.resource);
          return items.map((item) => ({
            type: "record",
            path: config.path,
            label: config.getLabel(item),
            subtitle: config.getSubtitle(item),
          }));
          }),
      );

      if (!mounted) {
        return;
      }

      const allowedPages = searchablePages.filter((page) => {
        if (page.path === "/settings") {
          return role === "admin";
        }
        if (page.path === "/accounting") {
          return role === "admin" || role === "accountant";
        }
        if (page.path === "/accounting/refund-reconciliation") {
          return role === "admin" || role === "accountant";
        }
        if (page.path === "/content") {
          return role === "admin" || role === "content";
        }
        if (page.path === "/team-access") {
          return role === "admin" && user?.accessLevel === "main";
        }
        if (["/", "/orders", "/customers", "/reviews", "/refunds"].includes(page.path) && role === "accountant") {
          return false;
        }
        if (role === "content") {
          return page.path === "/content";
        }
        if (role === "seller") {
          return ["/", "/products", "/orders", "/customers", "/inventory", "/inventory/transfers", "/discounts", "/discounts/campaigns", "/reviews", "/categories"].includes(page.path);
        }
        if (["/products", "/analytics", "/inventory", "/inventory/transfers", "/discounts", "/discounts/campaigns", "/categories"].includes(page.path)) {
          return role === "admin" || role === "manager";
        }
        if (page.path === "/refunds/claims") {
          return role === "admin" || role === "support";
        }
        return true;
      });

      setSearchIndex([
        ...allowedPages.map((page) => ({ type: "page", label: t(page.labelKey), subtitle: t(page.subtitleKey), path: page.path })),
        ...resources.flat(),
      ]);
    }

    loadSearchData();

    return () => {
      mounted = false;
    };
  }, [role, t, user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return [];
    }

    return searchIndex
      .filter((entry) => entry.label.toLowerCase().includes(normalized) || entry.subtitle.toLowerCase().includes(normalized))
      .slice(0, 8);
  }, [query, searchIndex]);

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <label className="flex h-11 w-full items-center gap-2 rounded-[18px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel-2)_92%,white_8%),var(--panel-2))] px-4 text-sm text-[var(--muted)] shadow-[0_12px_24px_rgba(0,0,0,0.08)]">
        <Search size={16} />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder={t("quickSearch.placeholder")}
          className="quick-search__input w-full p-0 text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
        />
      </label>
      {open && query.trim() && (
        <div className="absolute left-0 top-14 z-30 w-full rounded-[24px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel)_92%,white_8%),var(--panel-solid))] p-2 shadow-2xl shadow-black/25">
          {results.length > 0 ? (
            <div className="space-y-1">
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.path}-${result.label}-${index}`}
                  type="button"
                  onClick={() => {
                    navigate(result.path);
                    setQuery("");
                    setOpen(false);
                    onNavigate?.(result);
                  }}
                  className="flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left hover:bg-[var(--panel-2)]"
                >
                  <span className={`mt-0.5 rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.14em] ${result.type === "page" ? "accent-chip" : "bg-sky-500/12 text-sky-300"}`}>
                    {result.type === "page" ? t("quickSearch.page") : t("quickSearch.record")}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-[var(--text)]">{result.label}</span>
                    <span className="block text-xs text-[var(--muted)]">{result.subtitle}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl px-3 py-4 text-sm text-[var(--muted)]">{t("quickSearch.noResults")}</div>
          )}
        </div>
      )}
    </div>
  );
}
