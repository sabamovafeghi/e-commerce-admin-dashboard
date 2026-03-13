import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { CategoryPieChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 4;

const claimFields = [
  { key: "refundId", label: "Refund ID", placeholder: "RFD-000" },
  { key: "customer", label: "Customer", placeholder: "Customer name" },
  { key: "evidence", label: "Evidence", placeholder: "Evidence summary" },
  { key: "priority", label: "Priority", type: "select", options: ["High", "Medium", "Low"] },
  { key: "status", label: "Status", type: "select", options: ["Open", "Review", "Closed"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Claim notes..." },
];

export function RefundClaimsPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("claims", {
    singular: "Claim",
    plural: "Claims",
    primaryField: "refundId",
  });
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });
  const rows = paginate(items, page, pageSize);
  const pieData = useMemo(
    () =>
      ["Open", "Review", "Closed"].map((statusKey) => ({
        name: statusKey,
        value: items.filter((item) => item.status === statusKey).length || 1,
      })),
    [items],
  );

  return (
    <>
      <Subnav items={[{ to: "/refunds", label: "Overview" }, { to: "/refunds/claims", label: "Claims", end: true }]} />
      <div className="mb-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card title="Priority queue">
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--text)]">{item.customer}</p>
                  <StatusBadge value={item.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {item.refundId} • {item.priority} priority
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Claim status mix">
          <CategoryPieChart data={pieData} />
        </Card>
      </div>
      <DataTable
        title="Escalated claims"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={Math.max(1, Math.ceil(items.length / pageSize))}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="New claim"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        columns={[
          { key: "refundId", label: "Refund" },
          { key: "customer", label: "Customer" },
          { key: "evidence", label: "Evidence" },
          { key: "priority", label: "Priority" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />
      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit claim" : "Add claim"}
        description="Track escalated refund claims and evidence review."
        fields={claimFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save claim" : "Create claim"}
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
