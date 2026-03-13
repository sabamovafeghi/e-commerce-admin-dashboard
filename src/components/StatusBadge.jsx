import { useI18n } from "../i18n";

const statusMap = {
  Active: "bg-emerald-500/12 text-emerald-300",
  Draft: "bg-amber-500/12 text-amber-300",
  Archived: "bg-slate-500/16 text-slate-300",
  Pending: "bg-amber-500/12 text-amber-300",
  Shipped: "bg-sky-500/12 text-sky-300",
  Delivered: "bg-emerald-500/12 text-emerald-300",
  VIP: "accent-chip",
  Returning: "bg-cyan-500/12 text-cyan-300",
  New: "bg-emerald-500/12 text-emerald-300",
  Healthy: "bg-emerald-500/12 text-emerald-300",
  Low: "bg-amber-500/12 text-amber-300",
  Critical: "bg-rose-500/12 text-rose-300",
  Scheduled: "accent-chip",
  Published: "bg-emerald-500/12 text-emerald-300",
  Flagged: "bg-rose-500/12 text-rose-300",
  Approved: "bg-emerald-500/12 text-emerald-300",
  Investigating: "accent-chip",
  Resolved: "bg-sky-500/12 text-sky-300",
  Held: "accent-chip",
  Refunded: "bg-slate-500/16 text-slate-300",
  "In transit": "bg-sky-500/12 text-sky-300",
  Requested: "bg-amber-500/12 text-amber-300",
  Completed: "bg-emerald-500/12 text-emerald-300",
  Open: "bg-rose-500/12 text-rose-300",
  Review: "accent-chip",
  Closed: "bg-emerald-500/12 text-emerald-300",
  Posted: "bg-emerald-500/12 text-emerald-300",
  Reconciled: "bg-sky-500/12 text-sky-300",
  Invited: "bg-cyan-500/12 text-cyan-300",
  Suspended: "bg-rose-500/12 text-rose-300",
};

export function StatusBadge({ value }) {
  const { t } = useI18n();
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusMap[value] || "bg-white/10 text-white"}`}>{t(`status.${value}`)}</span>;
}
