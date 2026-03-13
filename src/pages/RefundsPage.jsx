import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { CategoryPieChart, OrdersGrowthChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 4;

const refundFields = [
  { key: "orderId", label: "Order ID", placeholder: "ORD-0000" },
  { key: "customer", label: "Customer", placeholder: "Customer name" },
  { key: "amount", label: "Amount", placeholder: "$0.00" },
  { key: "reason", label: "Reason", placeholder: "Refund reason" },
  { key: "status", label: "Status", type: "select", options: ["Pending", "Approved", "Investigating", "Resolved"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Refund handling notes..." },
];

export function RefundsPage() {
  const { formatCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("refunds", {
    singular: "Refund",
    plural: "Refunds",
    primaryField: "orderId",
  });
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const filtered = useMemo(() => items.filter((item) => status === "All" || item.status === status), [items, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <Subnav
        items={[
          { to: "/refunds", label: "Overview", end: true },
          { to: "/refunds/claims", label: "Claims" },
        ]}
      />
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Refund queue">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {["Pending", "Approved", "Investigating"].map((key) => (
              <div key={key} className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
                <span>{key}</span>
                <span className="text-[var(--text)]">{items.filter((item) => item.status === key).length}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Common reasons">
          <div className="space-y-3">
            {["Sizing issue", "Damaged packaging", "Battery issue"].map((reason) => (
              <div key={reason} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {reason}
              </div>
            ))}
          </div>
        </Card>
        <Card title="Operations note">
          <div className="rounded-3xl bg-[var(--panel-2)] p-4 text-sm leading-6 text-[var(--muted)]">
            Keep approvals under 24 hours and route supplier-linked defects to investigation before payout.
          </div>
        </Card>
      </div>
      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Card title="Refund status mix">
          <CategoryPieChart
            data={["Pending", "Approved", "Investigating", "Resolved"].map((statusKey) => ({
              name: statusKey,
              value: items.filter((item) => item.status === statusKey).length || 1,
            }))}
          />
        </Card>
        <Card title="Refund trend">
          <OrdersGrowthChart
            data={items.slice(0, 4).map((item, index) => ({
              name: item.orderId.slice(-2),
              current: Number(String(item.amount).replace(/[^0-9]/g, "")) || (index + 1) * 25,
              previous: Math.max(8, (Number(String(item.amount).replace(/[^0-9]/g, "")) || (index + 1) * 25) - 16),
            }))}
          />
        </Card>
      </div>
      <DataTable
        title="Refund management"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add refund"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <SelectMenu
            value={status}
            onChange={(nextValue) => {
              setStatus(nextValue);
              setPage(1);
            }}
            options={["All", "Pending", "Approved", "Investigating", "Resolved"]}
          />
        }
        columns={[
          { key: "orderId", label: "Order" },
          { key: "customer", label: "Customer" },
          { key: "amount", label: "Amount", render: (value) => formatCurrency(value) },
          { key: "reason", label: "Reason" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit refund" : "Add refund"}
        description="Track refund amount, resolution state, and operational notes."
        fields={refundFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save refund" : "Create refund"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          if (modalState.mode === "edit" && modalState.item) {
            await updateItem(modalState.item.id, formState);
          } else {
            await createItem(formState);
          }
          setModalState({ open: false, mode: "add", item: null });
        }}
      />
    </>
  );
}
