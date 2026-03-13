import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { RevenueBarChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 5;

const inventoryFields = [
  { key: "sku", label: "SKU", placeholder: "ATH-HEAD-01" },
  { key: "warehouse", label: "Warehouse", placeholder: "Warehouse A" },
  { key: "available", label: "Available", type: "number", placeholder: "0" },
  { key: "reserved", label: "Reserved", type: "number", placeholder: "0" },
  { key: "status", label: "Status", type: "select", options: ["Healthy", "Low", "Critical"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Inventory notes..." },
];

export function InventoryPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("inventory", {
    singular: "Inventory item",
    plural: "Inventory",
    primaryField: "sku",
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
          { to: "/inventory", label: "Overview", end: true },
          { to: "/inventory/transfers", label: "Transfers" },
        ]}
      />
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Stock alerts">
          <div className="space-y-3">
            {items
              .filter((item) => item.status !== "Healthy")
              .slice(0, 3)
              .map((item) => (
                <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[var(--text)]">{item.sku}</p>
                    <StatusBadge value={item.status} />
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {item.warehouse} • Available {item.available} • Reserved {item.reserved}
                  </p>
                </div>
              ))}
          </div>
        </Card>
        <Card title="Warehouse split">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {["Warehouse A", "Warehouse B", "Warehouse C"].map((warehouse) => {
              const total = items
                .filter((item) => item.warehouse === warehouse)
                .reduce((sum, item) => sum + Number(item.available), 0);
              return (
                <div key={warehouse} className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
                  <span>{warehouse}</span>
                  <span className="text-[var(--text)]">{total} units</span>
                </div>
              );
            })}
          </div>
        </Card>
        <Card title="Transfers queue">
          <div className="space-y-3">
            {[
              "Move 20 hoodie units from Warehouse A to C.",
              "Reserve 12 band units for upcoming influencer drop.",
              "Allocate lamp bundle stock to premium collection.",
            ].map((note) => (
              <div key={note} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {note}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="mb-5">
        <Card title="Warehouse availability">
          <RevenueBarChart
            data={["Warehouse A", "Warehouse B", "Warehouse C"].map((warehouse) => ({
              name: warehouse.replace("Warehouse ", "WH "),
              revenue: items.filter((item) => item.warehouse === warehouse).reduce((sum, item) => sum + Number(item.available), 0),
            }))}
          />
        </Card>
      </div>
      <DataTable
        title="Inventory control"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add SKU"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <SelectMenu
            value={status}
            onChange={(nextValue) => {
              setStatus(nextValue);
              setPage(1);
            }}
            options={["All", "Healthy", "Low", "Critical"]}
          />
        }
        columns={[
          { key: "sku", label: "SKU" },
          { key: "warehouse", label: "Warehouse" },
          { key: "available", label: "Available" },
          { key: "reserved", label: "Reserved" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit inventory item" : "Add inventory item"}
        description="Keep stock allocation, warehouse assignment, and replenishment notes current."
        fields={inventoryFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save inventory" : "Create inventory"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = {
            ...formState,
            available: Number(formState.available),
            reserved: Number(formState.reserved),
          };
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
