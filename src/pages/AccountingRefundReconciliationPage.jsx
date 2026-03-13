import { useMemo, useState } from "react";
import { ActionButtons } from "../components/ActionButtons";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { OrdersGrowthChart, RevenueBarChart } from "../components/Charts";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const detailPageSize = 5;
const accountingDate = "2026-03-11";

export function AccountingRefundReconciliationPage() {
  const { formatCurrency, parseCurrencyValue } = usePreferences();
  const currencyTick = (value) => formatCurrency(value, { notation: "compact", maximumFractionDigits: 1 });
  const currencyTooltip = (value) => formatCurrency(value);
  const accounting = useResource("accounting", {
    singular: "Ledger entry",
    plural: "Accounting",
    primaryField: "reference",
  });
  const refunds = useResource("refunds", {
    singular: "Refund",
    plural: "Refunds",
    primaryField: "id",
  });
  const discounts = useResource("discounts", {
    singular: "Discount",
    plural: "Discounts",
    primaryField: "code",
  });

  const [page, setPage] = useState(1);
  const [refundStatus, setRefundStatus] = useState("All");

  const filteredRefunds = useMemo(
    () => refunds.items.filter((item) => refundStatus === "All" || item.status === refundStatus),
    [refundStatus, refunds.items],
  );
  const rows = paginate(filteredRefunds, page, detailPageSize);

  const summary = useMemo(() => {
    const pendingValue = refunds.items
      .filter((item) => item.status === "Pending" || item.status === "Approved")
      .reduce((sum, item) => sum + parseCurrencyValue(item.amount), 0);
    const reconciledCount = accounting.items.filter((item) => item.entryType === "Refund" && item.status === "Reconciled").length;
    const awaitingPosting = refunds.items.filter((item) => item.status !== "Resolved").length;

    return {
      pendingValue,
      reconciledCount,
      awaitingPosting,
    };
  }, [accounting.items, refunds.items]);

  const refundChart = useMemo(
    () =>
      ["Pending", "Approved", "Investigating", "Resolved"].map((status) => ({
        name: status,
        revenue: refunds.items.filter((item) => item.status === status).reduce((sum, item) => sum + parseCurrencyValue(item.amount), 0),
      })),
    [refunds.items],
  );

  const ledgerTrend = useMemo(
    () =>
      accounting.items
        .filter((item) => item.entryType === "Refund")
        .slice(0, 6)
        .map((item, index) => ({
          name: item.reference,
          current: Number(item.debit || 0),
          previous: index * 40,
        })),
    [accounting.items],
  );

  const discountWatch = useMemo(
    () =>
      discounts.items
        .filter((item) => item.status === "Active")
        .map((item) => ({
          ...item,
          exposure: item.type === "Fixed" ? Number(item.usage || 0) * parseCurrencyValue(item.value) : Number(item.usage || 0) * 12,
        })),
    [discounts.items],
  );

  async function handlePostRefund(refund) {
    const refundAmount = parseCurrencyValue(refund.amount);
    await accounting.createItem({
      date: accountingDate,
      account: "Customer Refunds Payable",
      reference: refund.id,
      entryType: "Refund",
      method: "Card",
      debit: refundAmount,
      credit: 0,
      status: "Pending",
      notes: `Refund entry created for ${refund.customer} on ${refund.orderId}. ${refund.reason}`,
    });
    await refunds.updateItem(refund.id, {
      ...refund,
      status: "Approved",
      notes: `${refund.notes} Ledger entry posted for payout review.`,
    });
  }

  const loading = accounting.loading || refunds.loading || discounts.loading;

  return (
    <>
      <Subnav items={[{ to: "/accounting", label: "Overview" }, { to: "/accounting/refund-reconciliation", label: "Refund reconciliation", end: true }]} />

      <div className="mb-5 grid gap-5 md:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--muted)]">Pending refund value</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{formatCurrency(summary.pendingValue)}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Refunds awaiting posting</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.awaitingPosting}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Reconciled refund entries</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.reconciledCount}</p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Card title="Refund value by status">
          <RevenueBarChart data={refundChart} tickFormatter={currencyTick} tooltipFormatter={currencyTooltip} />
        </Card>
        <Card title="Refund posting cadence">
          <OrdersGrowthChart data={ledgerTrend} tickFormatter={currencyTick} tooltipFormatter={currencyTooltip} />
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <DataTable
          title="Refund reconciliation queue"
          rows={rows}
          loading={loading}
          page={page}
          totalPages={Math.max(1, Math.ceil(filteredRefunds.length / detailPageSize))}
          onPageChange={setPage}
          toolbar={
            <SelectMenu
              value={refundStatus}
              onChange={(nextValue) => {
                setRefundStatus(nextValue);
                setPage(1);
              }}
              options={["All", "Pending", "Approved", "Investigating", "Resolved"]}
            />
          }
          renderActions={(row) => (
            <div className="flex items-center gap-2">
              {row.status !== "Resolved" && (
                <button
                  type="button"
                  onClick={() => handlePostRefund(row)}
                  className="cursor-pointer rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:bg-[var(--panel)]"
                >
                  Post entry
                </button>
              )}
              <ActionButtons onEdit={() => refunds.updateItem(row.id, { ...row, status: "Resolved", notes: `${row.notes} Closed by accounting.` })} />
            </div>
          )}
          columns={[
            {
              key: "customer",
              label: "Customer",
              render: (value, row) => (
                <div>
                  <p>{value}</p>
                  <p className="text-xs text-[var(--muted)]">{row.orderId}</p>
                </div>
              ),
            },
            { key: "amount", label: "Amount", render: (value) => formatCurrency(value) },
            { key: "reason", label: "Reason" },
            { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
            { key: "notes", label: "Accounting notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
          ]}
        />

        <Card title="Discount watchlist">
          <div className="space-y-3">
            {discountWatch.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">{item.code}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{item.notes}</p>
                  </div>
                  <StatusBadge value={item.status} />
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-[var(--muted)]">Value</p>
                    <p className="mt-1 font-medium text-[var(--text)]">{item.type === "Fixed" ? formatCurrency(item.value) : item.value}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">Usage</p>
                    <p className="mt-1 font-medium text-[var(--text)]">{Number(item.usage || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">Est. impact</p>
                    <p className="mt-1 font-medium text-[var(--text)]">{formatCurrency(item.exposure)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
