import { useMemo, useState } from "react";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { useI18n } from "../i18n";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 4;

const customerFields = [
  { key: "name", label: "Name", placeholder: "Customer name" },
  { key: "email", label: "Email", type: "email", placeholder: "name@email.com" },
  { key: "totalOrders", label: "Total orders", type: "number", placeholder: "0" },
  { key: "totalSpent", label: "Total spent", placeholder: "$0" },
  { key: "segment", label: "Segment", type: "select", options: ["VIP", "Returning", "New"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "CRM notes..." },
];

export function CustomersPage() {
  const { t } = useI18n();
  const { formatCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("customers", {
    singular: "Customer",
    plural: "Customers",
    primaryField: "name",
  });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const filtered = useMemo(() => {
    return items.filter((customer) => {
      return (
        customer.name.toLowerCase().includes(query.toLowerCase()) ||
        customer.email.toLowerCase().includes(query.toLowerCase()) ||
        customer.notes.toLowerCase().includes(query.toLowerCase())
      );
    });
  }, [items, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <DataTable
        title={t("customers.directory")}
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel={t("customers.add")}
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder={t("customers.search")}
            className="h-11 min-w-[230px] rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm text-[var(--text)] outline-none"
          />
        }
        columns={[
          { key: "name", label: t("customers.customer") },
          { key: "email", label: t("common.email"), render: (value) => <span className="text-[var(--muted)]">{value}</span> },
          { key: "totalOrders", label: t("customers.totalOrders") },
          { key: "totalSpent", label: t("customers.totalSpent"), render: (value) => formatCurrency(value) },
          { key: "segment", label: t("customers.segment"), render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: t("common.notes"), render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? t("customers.edit") : t("customers.add")}
        description={t("customers.description")}
        fields={customerFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? t("customers.save") : t("customers.create")}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = { ...formState, totalOrders: Number(formState.totalOrders) };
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
