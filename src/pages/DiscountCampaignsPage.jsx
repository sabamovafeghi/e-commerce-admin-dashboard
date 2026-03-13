import { useMemo, useState } from "react";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { OrdersGrowthChart } from "../components/Charts";
import { StatusBadge } from "../components/StatusBadge";
import { Subnav } from "../components/Subnav";
import { useResource } from "../hooks/useResource";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 4;

const campaignFields = [
  { key: "name", label: "Campaign", placeholder: "Campaign name" },
  { key: "channel", label: "Channel", placeholder: "Email" },
  { key: "budget", label: "Budget", placeholder: "$0" },
  { key: "conversion", label: "Conversion", placeholder: "0%" },
  { key: "status", label: "Status", type: "select", options: ["Active", "Draft", "Archived"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Campaign notes..." },
];

export function DiscountCampaignsPage() {
  const { formatCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("campaigns", {
    singular: "Campaign",
    plural: "Campaigns",
    primaryField: "name",
  });
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });
  const rows = paginate(items, page, pageSize);
  const chartData = useMemo(
    () =>
      items.map((item, index) => ({
        name: item.channel,
        current: Number(String(item.conversion).replace(/[^0-9.]/g, "")) * 10 || index * 10 + 20,
        previous: Math.max(8, (Number(String(item.conversion).replace(/[^0-9.]/g, "")) * 10 || index * 10 + 20) - 12),
      })),
    [items],
  );

  return (
    <>
      <Subnav items={[{ to: "/discounts", label: "Overview" }, { to: "/discounts/campaigns", label: "Campaigns", end: true }]} />
      <div className="mb-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card title="Active launches">
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-3xl bg-[var(--panel-2)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--text)]">{item.name}</p>
                  <StatusBadge value={item.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {item.channel} • {formatCurrency(item.budget)} • {item.conversion}
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Channel conversion">
          <OrdersGrowthChart data={chartData} />
        </Card>
      </div>
      <DataTable
        title="Discount campaigns"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={Math.max(1, Math.ceil(items.length / pageSize))}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="New campaign"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        columns={[
          { key: "name", label: "Campaign" },
          { key: "channel", label: "Channel" },
          { key: "budget", label: "Budget", render: (value) => formatCurrency(value) },
          { key: "conversion", label: "Conversion" },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />
      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit campaign" : "Add campaign"}
        description="Plan and manage discount marketing campaigns."
        fields={campaignFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save campaign" : "Create campaign"}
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
