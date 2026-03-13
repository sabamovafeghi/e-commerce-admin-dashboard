import { ArrowUpRight } from "lucide-react";
import { Card } from "../components/Card";
import { CategoryPieChart, RevenueAreaChart } from "../components/Charts";
import { StatCard } from "../components/StatCard";
import { categorySeries, revenueSeries, summaryCards, topProducts } from "../data";
import { useI18n } from "../i18n";
import { usePreferences } from "../preferences";

export function DashboardPage() {
  const { t } = useI18n();
  const { formatCurrency } = usePreferences();
  const currencyTick = (value) => formatCurrency(value, { notation: "compact", maximumFractionDigits: 1 });
  const currencyTooltip = (value) => formatCurrency(value);
  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <StatCard
            key={card.label}
            {...card}
            value={card.format === "currencyCompact" ? formatCurrency(card.value, { notation: "compact", maximumFractionDigits: 1 }) : card.value}
          />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title={t("dashboard.revenueFlow")} action={<button className="text-sm text-[var(--muted)]">{t("dashboard.thisYear")}</button>}>
          <RevenueAreaChart
            data={revenueSeries}
            tickFormatter={currencyTick}
            tooltipFormatter={currencyTooltip}
          />
        </Card>
        <Card title={t("dashboard.salesByCategory")}>
          <CategoryPieChart data={categorySeries} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card title={t("dashboard.topProducts")}>
          <div className="space-y-4">
            {topProducts.map((product) => (
              <div key={product.id} className="flex items-center justify-between gap-4 rounded-3xl bg-[var(--panel-2)] px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                    <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <p className="font-medium text-[var(--text)]">{product.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {product.category} • Stock {product.stock} • {product.notes}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[var(--text)]">{product.sales} sales</p>
                  <button className="accent-text mt-2 inline-flex items-center gap-1 text-sm">
                    {t("dashboard.details")}
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={t("dashboard.operationsNotes")}>
          <div className="space-y-4">
            {[
              t("dashboard.note1"),
              t("dashboard.note2"),
              t("dashboard.note3"),
            ].map((note) => (
              <div key={note} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm leading-6 text-[var(--muted)]">
                {note}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
