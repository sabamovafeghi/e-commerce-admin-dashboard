import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { RevenueBarChart } from "../components/Charts";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 4;

const transferFields = [
  { key: "sku", label: "SKU", placeholder: "PRD-SKU" },
  { key: "from", label: "From warehouse", placeholder: "Warehouse A" },
  { key: "to", label: "To warehouse", placeholder: "Warehouse B" },
  { key: "quantity", label: "Quantity", type: "number", placeholder: "0" },
  { key: "eta", label: "ETA", type: "date" },
  { key: "status", label: "Status", type: "select", options: ["Requested", "In transit", "Completed"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Transfer notes..." },
];

export function InventoryTransfersPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("transfers", {
    singular: "Transfer",
    plural: "Transfers",
    primaryField: "sku",
  });
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });
  const rows = paginate(items, page, pageSize);
  const chartData = useMemo(
    () =>
      ["Requested", "In transit", "Completed"].map((statusKey) => ({
        name: statusKey.replace("In transit", "Transit"),
        revenue: items.filter((item) => item.status === statusKey).reduce((sum, item) => sum + Number(item.quantity), 0),
      })),
    [items],
  );

  return (
    <>
      <Subnav items={[{ to: "/inventory", label: "Overview" }, { to: "/inventory/transfers", label: "Transfers", end: true }]} />
      <div className="mb-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card title="Transfer pipeline">
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--text)]">{item.sku}</p>
                  <StatusBadge value={item.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {item.from} to {item.to} • {item.quantity} units
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Units moved by stage">
          <RevenueBarChart data={chartData} />
        </Card>
      </div>
      <DataTable
        title="Warehouse transfers"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={Math.max(1, Math.ceil(items.length / pageSize))}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="New transfer"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        columns={[
          { key: "sku", label: "SKU" },
          { key: "from", label: "From" },
          { key: "to", label: "To" },
          { key: "quantity", label: "Qty" },
          { key: "eta", label: "ETA" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />
      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit transfer" : "Add transfer"}
        description="Track stock movement between locations."
        fields={transferFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save transfer" : "Create transfer"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = { ...formState, quantity: Number(formState.quantity) };
          if (modalState.mode === "edit" && modalState.item) {
            await updateItem(modalState.item.id, normalized);
          } else {
            await createItem(normalized);
          }
          setModalState({ open: false, mode: "add", item: null });
        }}
      />
    </>
  );
}
