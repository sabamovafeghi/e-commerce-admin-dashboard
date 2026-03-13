import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { CategoryPieChart, RevenueBarChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 4;

const categoryFields = [
  { key: "name", label: "Name", placeholder: "Category name" },
  { key: "products", label: "Products", type: "number", placeholder: "0" },
  { key: "featured", label: "Featured product", placeholder: "Featured product" },
  { key: "status", label: "Status", type: "select", options: ["Active", "Draft", "Archived"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Merchandising notes..." },
];

export function CategoriesPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("categories", {
    singular: "Category",
    plural: "Categories",
    primaryField: "name",
  });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const filtered = useMemo(
    () => items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.notes.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Featured collections">
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                <p className="font-medium text-[var(--text)]">{item.name}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">{item.featured}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Merchandising queue">
          <div className="space-y-3">
            {[
              "Refresh spring landing layout for Beauty.",
              "Promote bundle widget on Home category grid.",
              "Archive underperforming accessories placement.",
            ].map((note) => (
              <div key={note} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {note}
              </div>
            ))}
          </div>
        </Card>
        <Card title="Category health">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            <div className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <span>Active categories</span>
              <span className="text-[var(--text)]">{items.filter((item) => item.status === "Active").length}</span>
            </div>
            <div className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <span>Draft categories</span>
              <span className="text-[var(--text)]">{items.filter((item) => item.status === "Draft").length}</span>
            </div>
          </div>
        </Card>
      </div>
      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Card title="Products by category">
          <RevenueBarChart data={items.map((item) => ({ name: item.name, revenue: Number(item.products) }))} />
        </Card>
        <Card title="Status distribution">
          <CategoryPieChart
            data={["Active", "Draft", "Archived"].map((statusKey) => ({
              name: statusKey,
              value: items.filter((item) => item.status === statusKey).length || 1,
            }))}
          />
        </Card>
      </div>
      <DataTable
        title="Category management"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add category"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search categories"
            className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-2 text-sm text-[var(--text)] outline-none"
          />
        }
        columns={[
          { key: "name", label: "Category" },
          { key: "products", label: "Products" },
          { key: "featured", label: "Featured" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit category" : "Add category"}
        description="Maintain catalog structure, featured products, and merchandising notes."
        fields={categoryFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save category" : "Create category"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = { ...formState, products: Number(formState.products) };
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
