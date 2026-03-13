import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { OrdersGrowthChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 4;

const discountFields = [
  { key: "code", label: "Code", placeholder: "SPRING15" },
  { key: "type", label: "Type", type: "select", options: ["Percentage", "Fixed", "Shipping"] },
  { key: "value", label: "Value", placeholder: "15%" },
  { key: "usage", label: "Usage", type: "number", placeholder: "0" },
  { key: "expires", label: "Expires", type: "date" },
  { key: "status", label: "Status", type: "select", options: ["Active", "Scheduled", "Archived"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Campaign notes..." },
];

export function DiscountsPage() {
  const { formatCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("discounts", {
    singular: "Discount",
    plural: "Discounts",
    primaryField: "code",
  });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const filtered = useMemo(
    () => items.filter((item) => item.code.toLowerCase().includes(query.toLowerCase()) || item.notes.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <Subnav
        items={[
          { to: "/discounts", label: "Overview", end: true },
          { to: "/discounts/campaigns", label: "Campaigns" },
        ]}
      />
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Campaign performance">
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--text)]">{item.code}</p>
                  <StatusBadge value={item.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {item.type} • {item.type === "Fixed" ? formatCurrency(item.value) : item.value} • {item.usage} uses
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Automations">
          <div className="space-y-3">
            {[
              "Abandoned cart discount fires after 2 hours.",
              "VIP thank-you coupon is bundled after third purchase.",
              "Free shipping campaign pauses when margin dips below target.",
            ].map((note) => (
              <div key={note} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
                {note}
              </div>
            ))}
          </div>
        </Card>
        <Card title="Expiry watchlist">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
                <span>{item.code}</span>
                <span className="text-[var(--text)]">{item.expires}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="mb-5">
        <Card title="Campaign lift by channel">
          <OrdersGrowthChart
            data={items.slice(0, 4).map((item, index) => ({
              name: item.type,
              current: Number(String(item.usage).replace(/[^0-9]/g, "")) || (index + 1) * 20,
              previous: Math.max(10, (Number(String(item.usage).replace(/[^0-9]/g, "")) || (index + 1) * 20) - 18),
            }))}
          />
        </Card>
      </div>
      <DataTable
        title="Campaign codes"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add code"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search discount codes"
            className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-2 text-sm text-[var(--text)] outline-none"
          />
        }
        columns={[
          { key: "code", label: "Code" },
          { key: "type", label: "Type" },
          { key: "value", label: "Value", render: (value, row) => (row.type === "Fixed" ? formatCurrency(value) : value) },
          { key: "usage", label: "Usage" },
          { key: "expires", label: "Expires" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit discount" : "Add discount"}
        description="Create or update campaign codes, expiry dates, and promo notes."
        fields={discountFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save discount" : "Create discount"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = { ...formState, usage: Number(formState.usage) };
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
