import { Download, Landmark, MinusCircle, ReceiptText, RefreshCcw, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { ActionButtons } from "../components/ActionButtons";
import { Card } from "../components/Card";
import { OrdersGrowthChart, RevenueBarChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 6;
const detailPageSize = 4;
const accountingDate = "2026-03-11";

const accountingFields = [
  { key: "date", label: "Date", type: "date" },
  { key: "account", label: "Account", placeholder: "Operating Cash" },
  { key: "reference", label: "Reference", placeholder: "Reference or document id" },
  { key: "entryType", label: "Entry type", type: "select", options: ["Deposit", "Withdrawal", "Refund", "Adjustment", "Expense"] },
  { key: "method", label: "Method", type: "select", options: ["Bank", "Cash", "Card", "Wallet", "Journal", "PayPal", "Crypto", "Stripe", "Apple Pay", "Shop Pay"] },
  { key: "debit", label: "Debit", type: "number", placeholder: "0" },
  { key: "credit", label: "Credit", type: "number", placeholder: "0" },
  { key: "status", label: "Status", type: "select", options: ["Posted", "Pending", "Reconciled"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Supporting memo, reconciliation note, or document context..." },
];

const depositFields = [
  { key: "customer", label: "Customer", placeholder: "Sophia Bennett" },
  { key: "purpose", label: "Purpose", placeholder: "Wallet top-up or order reserve" },
  { key: "gateway", label: "Gateway", type: "select", options: ["Bank", "Card", "Wallet", "PayPal", "Crypto", "Stripe", "Apple Pay", "Shop Pay"] },
  { key: "status", label: "Status", type: "select", options: ["Active", "Pending", "Held", "Refunded", "Closed"] },
  { key: "balance", label: "Original balance", type: "number", placeholder: "0" },
  { key: "available", label: "Available balance", type: "number", placeholder: "0" },
  { key: "lastActivity", label: "Last activity", type: "date" },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Explain how this balance is reserved or expected to be used..." },
];

function downloadCsv(items) {
  const headers = ["Date", "Account", "Reference", "Type", "Method", "Debit", "Credit", "Status", "Notes"];
  const rows = items.map((item) => [item.date, item.account, item.reference, item.entryType, item.method, item.debit, item.credit, item.status, item.notes]);
  const csv = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "accounting-ledger.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AccountingPage() {
  const { formatCurrency, currency, parseCurrencyValue } = usePreferences();
  const currencyTick = (value) => formatCurrency(value, { notation: "compact", maximumFractionDigits: 1 });
  const currencyTooltip = (value) => formatCurrency(value);
  const accounting = useResource("accounting", {
    singular: "Ledger entry",
    plural: "Accounting",
    primaryField: "reference",
  });
  const deposits = useResource("customerDeposits", {
    singular: "Customer deposit",
    plural: "Customer deposits",
    primaryField: "customer",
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
  const [status, setStatus] = useState("All");
  const [depositPage, setDepositPage] = useState(1);
  const [depositStatus, setDepositStatus] = useState("All");
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null, preset: {} });
  const [depositModalState, setDepositModalState] = useState({ open: false, mode: "add", item: null, preset: {} });
  const actionButtonClass =
    "flex w-full cursor-pointer items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-4 text-start transition hover:border-[var(--accent)]";

  const filteredLedger = useMemo(
    () => accounting.items.filter((item) => status === "All" || item.status === status),
    [accounting.items, status],
  );
  const filteredDeposits = useMemo(
    () => deposits.items.filter((item) => depositStatus === "All" || item.status === depositStatus),
    [depositStatus, deposits.items],
  );
  const ledgerRows = paginate(filteredLedger, page, pageSize);
  const depositRows = paginate(filteredDeposits, depositPage, detailPageSize);

  const totals = useMemo(() => {
    const debit = accounting.items.reduce((sum, item) => sum + Number(item.debit || 0), 0);
    const credit = accounting.items.reduce((sum, item) => sum + Number(item.credit || 0), 0);
    const balance = debit - credit;
    const depositsHeld = deposits.items.reduce((sum, item) => sum + Number(item.available || 0), 0);
    const pendingRefundValue = refunds.items
      .filter((item) => item.status === "Pending" || item.status === "Approved")
      .reduce((sum, item) => sum + parseCurrencyValue(item.amount), 0);
    const activeDiscountUsage = discounts.items
      .filter((item) => item.status === "Active")
      .reduce((sum, item) => sum + Number(item.usage || 0), 0);

    return {
      debit,
      credit,
      balance,
      depositsHeld,
      pendingRefundValue,
      activeDiscountUsage,
    };
  }, [accounting.items, deposits.items, discounts.items, refunds.items]);

  const chartData = useMemo(
    () =>
      ["Deposit", "Withdrawal", "Refund", "Adjustment", "Expense"].map((type) => ({
        name: type,
        revenue: accounting.items
          .filter((item) => item.entryType === type)
          .reduce((sum, item) => sum + Math.max(Number(item.debit || 0), Number(item.credit || 0)), 0),
      })),
    [accounting.items],
  );

  const gatewayTrend = useMemo(
    () =>
      ["Bank", "Card", "PayPal", "Crypto", "Stripe", "Apple Pay", "Shop Pay"].map((method) => ({
        name: method,
        current: accounting.items
          .filter((item) => item.method === method)
          .reduce((sum, item) => sum + Number(item.debit || 0), 0),
        previous: accounting.items
          .filter((item) => item.method === method)
          .reduce((sum, item) => sum + Number(item.credit || 0), 0),
      })),
    [accounting.items],
  );

  const discountExposure = useMemo(
    () =>
      discounts.items.map((item) => ({
        ...item,
        exposure: item.type === "Fixed" ? Number(item.usage || 0) * parseCurrencyValue(item.value) : Number(item.usage || 0) * 12,
      })),
    [discounts.items],
  );

  async function handleDepositRefund(deposit) {
    const refundAmount = Number(deposit.available || 0);
    if (!refundAmount) {
      return;
    }

    await accounting.createItem({
      date: accountingDate,
      account: "Customer Deposits Liability",
      reference: deposit.id,
      entryType: "Refund",
      method: deposit.gateway,
      debit: refundAmount,
      credit: 0,
      status: "Pending",
      notes: `Deposit refund prepared for ${deposit.customer}. ${deposit.purpose}`,
    });
    await deposits.updateItem(deposit.id, {
      ...deposit,
      status: "Refunded",
      available: 0,
      lastActivity: accountingDate,
      notes: `${deposit.notes} Refund issued from available deposit balance.`,
    });
  }

  const loading = accounting.loading || deposits.loading || refunds.loading || discounts.loading;

  return (
    <>
      <Subnav items={[{ to: "/accounting", label: "Overview", end: true }, { to: "/accounting/refund-reconciliation", label: "Refund reconciliation" }]} />

      <div className="mb-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-[var(--muted)]">Net cash position</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{formatCurrency(totals.balance)}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Customer deposits held</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{formatCurrency(totals.depositsHeld)}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Pending refund exposure</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{formatCurrency(totals.pendingRefundValue)}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Active discount usage</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{totals.activeDiscountUsage.toLocaleString()}</p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card title="Ledger movement by entry type">
          <RevenueBarChart data={chartData} tickFormatter={currencyTick} tooltipFormatter={currencyTooltip} />
        </Card>
        <Card title="Accounting controls">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setModalState({ open: true, mode: "add", item: null, preset: { entryType: "Deposit", debit: 0, credit: 0, method: "Bank", status: "Posted", date: accountingDate } })}
              className={actionButtonClass}
            >
              <Wallet size={18} />
              <span>Record settlement deposit</span>
            </button>
            <button
              type="button"
              onClick={() => setModalState({ open: true, mode: "add", item: null, preset: { entryType: "Withdrawal", debit: 0, credit: 0, method: "Bank", status: "Posted", date: accountingDate } })}
              className={actionButtonClass}
            >
              <MinusCircle size={18} />
              <span>Record withdrawal</span>
            </button>
            <button
              type="button"
              onClick={() => setModalState({ open: true, mode: "add", item: null, preset: { entryType: "Refund", account: "Customer Refunds Payable", debit: 0, credit: 0, method: "Card", status: "Pending", date: accountingDate } })}
              className={actionButtonClass}
            >
              <ReceiptText size={18} />
              <span>Record refund</span>
            </button>
            <button
              type="button"
              onClick={() => setDepositModalState({ open: true, mode: "add", item: null, preset: { gateway: "Bank", status: "Active", balance: 0, available: 0, lastActivity: accountingDate } })}
              className={actionButtonClass}
            >
              <RefreshCcw size={18} />
              <span>Add customer deposit or wallet balance</span>
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(accounting.items)}
              className={actionButtonClass}
            >
              <Download size={18} />
              <span>Export ledger CSV</span>
            </button>
          </div>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Card title="Gateway settlement and payout mix">
          <OrdersGrowthChart data={gatewayTrend} tickFormatter={currencyTick} tooltipFormatter={currencyTooltip} />
        </Card>
        <Card title="Accounting standards checklist">
          <div className="space-y-3">
            {[
              "Post all cash, gateway, and deposit movements with date, reference, method, and supporting note.",
              "Track customer prepayments and wallet balances as liabilities until applied to an order or refunded.",
              "Link every refund to the originating order, approval status, and payout method before reconciliation.",
              "Review discount usage volume to estimate promotional impact before month-end close and margin reporting.",
            ].map((line) => (
              <div key={line} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {line}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <DataTable
          title={`Customer deposits and prepaid balances (${currency})`}
          rows={depositRows}
          loading={loading}
          page={depositPage}
          totalPages={Math.max(1, Math.ceil(filteredDeposits.length / detailPageSize))}
          onPageChange={setDepositPage}
          onAdd={() => setDepositModalState({ open: true, mode: "add", item: null, preset: { gateway: "Bank", status: "Active", balance: 0, available: 0, lastActivity: accountingDate } })}
          addLabel="Add deposit"
          onEditRow={(row) => setDepositModalState({ open: true, mode: "edit", item: row, preset: {} })}
          onDeleteRow={deposits.deleteItem}
          toolbar={
            <SelectMenu
              value={depositStatus}
              onChange={(nextValue) => {
                setDepositStatus(nextValue);
                setDepositPage(1);
              }}
              options={["All", "Active", "Pending", "Held", "Refunded", "Closed"]}
            />
          }
          renderActions={(row) => (
            <div className="flex items-center gap-2">
              {Number(row.available || 0) > 0 && row.status !== "Refunded" && (
                <button
                  type="button"
                  onClick={() => handleDepositRefund(row)}
                  className="cursor-pointer rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:bg-[var(--panel)]"
                >
                  Refund
                </button>
              )}
              <ActionButtons onEdit={() => setDepositModalState({ open: true, mode: "edit", item: row, preset: {} })} onDelete={() => deposits.deleteItem(row)} />
            </div>
          )}
          columns={[
            {
              key: "customer",
              label: "Customer",
              render: (value, row) => (
                <div>
                  <p>{value}</p>
                  <p className="text-xs text-[var(--muted)]">{row.purpose}</p>
                </div>
              ),
            },
            { key: "gateway", label: "Gateway", render: (value) => <span className="inline-flex items-center gap-2"><Landmark size={14} />{value}</span> },
            { key: "balance", label: "Original", render: (value) => formatCurrency(value) },
            { key: "available", label: "Available", render: (value) => formatCurrency(value) },
            { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
            { key: "lastActivity", label: "Last activity" },
            { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
          ]}
        />

        <Card title="Discount exposure and promo liability">
          <div className="space-y-3">
            {discountExposure.slice(0, 4).map((item) => (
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
            <div className="rounded-3xl border border-dashed border-[var(--border)] p-4 text-sm text-[var(--muted)]">
              Active discount programs should be reviewed alongside gateway settlements so promo cost and payout lag stay aligned in month-end reporting.
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5">
        <DataTable
          title="General ledger"
          rows={ledgerRows}
          loading={loading}
          page={page}
          totalPages={Math.max(1, Math.ceil(filteredLedger.length / pageSize))}
          onPageChange={setPage}
          onAdd={() => setModalState({ open: true, mode: "add", item: null, preset: { entryType: "Adjustment", method: "Journal", status: "Posted", date: accountingDate } })}
          addLabel="Add ledger entry"
          onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row, preset: {} })}
          onDeleteRow={accounting.deleteItem}
          toolbar={
            <SelectMenu
              value={status}
              onChange={(nextValue) => {
                setStatus(nextValue);
                setPage(1);
              }}
              options={["All", "Posted", "Pending", "Reconciled"]}
            />
          }
          columns={[
            { key: "date", label: "Date" },
            {
              key: "account",
              label: "Account",
              render: (value, row) => (
                <div>
                  <p>{value}</p>
                  <p className="text-xs text-[var(--muted)]">{row.reference}</p>
                </div>
              ),
            },
            { key: "entryType", label: "Type" },
            { key: "method", label: "Method", render: (value) => <span className="inline-flex items-center gap-2"><Landmark size={14} />{value}</span> },
            { key: "debit", label: "Debit", render: (value) => formatCurrency(value) },
            { key: "credit", label: "Credit", render: (value) => formatCurrency(value) },
            { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
            { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
          ]}
        />
      </div>

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit ledger entry" : "Add ledger entry"}
        description="Record double-entry aligned movements for deposits, withdrawals, refunds, expenses, and adjustments."
        fields={accountingFields}
        values={{ ...modalState.preset, ...modalState.item }}
        submitLabel={modalState.mode === "edit" ? "Save entry" : "Create entry"}
        onClose={() => setModalState({ open: false, mode: "add", item: null, preset: {} })}
        onSubmit={async (formState) => {
          const normalized = {
            ...formState,
            debit: Number(formState.debit),
            credit: Number(formState.credit),
          };
          if (modalState.mode === "edit" && modalState.item) {
            await accounting.updateItem(modalState.item.id, normalized);
          } else {
            await accounting.createItem(normalized);
          }
          setModalState({ open: false, mode: "add", item: null, preset: {} });
        }}
      />

      <EntityModal
        open={depositModalState.open}
        title={depositModalState.mode === "edit" ? "Edit customer deposit" : "Add customer deposit"}
        description="Track customer wallet balances, prepayments, order reserves, and other refundable deposit liabilities."
        fields={depositFields}
        values={{ ...depositModalState.preset, ...depositModalState.item }}
        submitLabel={depositModalState.mode === "edit" ? "Save deposit" : "Create deposit"}
        onClose={() => setDepositModalState({ open: false, mode: "add", item: null, preset: {} })}
        onSubmit={async (formState) => {
          const normalized = {
            ...formState,
            balance: Number(formState.balance),
            available: Number(formState.available),
          };
          if (depositModalState.mode === "edit" && depositModalState.item) {
            await deposits.updateItem(depositModalState.item.id, normalized);
          } else {
            await deposits.createItem(normalized);
          }
          setDepositModalState({ open: false, mode: "add", item: null, preset: {} });
        }}
      />
    </>
  );
}
