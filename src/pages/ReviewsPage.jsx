import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 4;

const reviewFields = [
  { key: "customer", label: "Customer", placeholder: "Customer name" },
  { key: "product", label: "Product", placeholder: "Product name" },
  { key: "rating", label: "Rating", type: "number", placeholder: "1-5" },
  { key: "status", label: "Status", type: "select", options: ["Published", "Pending", "Flagged"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Moderation or support note..." },
];

export function ReviewsPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("reviews", {
    singular: "Review",
    plural: "Reviews",
    primaryField: "product",
  });
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const filtered = useMemo(() => items.filter((item) => status === "All" || item.status === status), [items, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Rating snapshot">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            <div className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <span>Average rating</span>
              <span className="text-[var(--text)]">
                {(items.reduce((sum, item) => sum + Number(item.rating), 0) / (items.length || 1)).toFixed(1)} / 5
              </span>
            </div>
            <div className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <span>Published</span>
              <span className="text-[var(--text)]">{items.filter((item) => item.status === "Published").length}</span>
            </div>
            <div className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <span>Flagged</span>
              <span className="text-[var(--text)]">{items.filter((item) => item.status === "Flagged").length}</span>
            </div>
          </div>
        </Card>
        <Card title="Response queue">
          <div className="space-y-3">
            {items
              .filter((item) => item.status !== "Published")
              .slice(0, 3)
              .map((item) => (
                <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[var(--text)]">{item.product}</p>
                    <StatusBadge value={item.status} />
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">{item.notes}</p>
                </div>
              ))}
          </div>
        </Card>
        <Card title="Quality notes">
          <div className="space-y-3">
            {[
              "Sizing and fit complaints increased for apparel.",
              "Battery-related concerns cluster around the fitness band.",
              "Positive audio quality reviews keep lifting conversion on headphones.",
            ].map((note) => (
              <div key={note} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {note}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <DataTable
        title="Review moderation"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add review"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <SelectMenu
            value={status}
            onChange={(nextValue) => {
              setStatus(nextValue);
              setPage(1);
            }}
            options={["All", "Published", "Pending", "Flagged"]}
          />
        }
        columns={[
          { key: "customer", label: "Customer" },
          { key: "product", label: "Product" },
          { key: "rating", label: "Rating", render: (value) => `${value}/5` },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit review" : "Add review"}
        description="Update moderation status, feedback rating, and internal support notes."
        fields={reviewFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save review" : "Create review"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = { ...formState, rating: Number(formState.rating) };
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
