import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "./Card";

const toneMap = {
  violet:
    "from-[color:color-mix(in_srgb,var(--accent)_22%,var(--panel-solid)_78%)] via-[color:color-mix(in_srgb,var(--accent)_14%,var(--panel)_86%)] to-[color:color-mix(in_srgb,var(--accent)_8%,var(--panel)_92%)]",
  cyan:
    "from-[color:color-mix(in_srgb,#22d3ee_20%,var(--panel-solid)_80%)] via-[color:color-mix(in_srgb,#38bdf8_12%,var(--panel)_88%)] to-[color:color-mix(in_srgb,#38bdf8_6%,var(--panel)_94%)]",
  emerald:
    "from-[color:color-mix(in_srgb,#34d399_20%,var(--panel-solid)_80%)] via-[color:color-mix(in_srgb,#2dd4bf_12%,var(--panel)_88%)] to-[color:color-mix(in_srgb,#2dd4bf_6%,var(--panel)_94%)]",
  amber:
    "from-[color:color-mix(in_srgb,#f59e0b_18%,var(--panel-solid)_82%)] via-[color:color-mix(in_srgb,#fb923c_12%,var(--panel)_88%)] to-[color:color-mix(in_srgb,#fb923c_6%,var(--panel)_94%)]",
};

export function StatCard({ label, value, delta, tone }) {
  const positive = delta.startsWith("+");

  return (
    <Card className="overflow-hidden border-transparent" padded={false}>
      <div className={`absolute inset-0 bg-gradient-to-br ${toneMap[tone]}`} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]" />
      <div className="relative p-5">
        <p className="text-sm text-[var(--muted)]">{label}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="text-3xl font-semibold tracking-tight text-[var(--text)]">{value}</p>
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${positive ? "bg-emerald-500/12 text-emerald-300" : "bg-rose-500/12 text-rose-300"}`}>
            {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {delta}
          </span>
        </div>
      </div>
    </Card>
  );
}
