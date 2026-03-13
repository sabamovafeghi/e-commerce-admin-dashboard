import { Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { ActionButtons } from "../components/ActionButtons";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { useI18n } from "../i18n";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 4;

const orderFields = [
  { key: "customer", label: "Customer", placeholder: "Customer name" },
  { key: "date", label: "Order date", type: "date" },
  { key: "items", label: "Items", type: "number", placeholder: "0" },
  { key: "total", label: "Total", placeholder: "$0.00" },
  { key: "status", label: "Status", type: "select", options: ["Pending", "Shipped", "Delivered"] },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Order handling notes..." },
];

export function OrdersPage() {
  const { t } = useI18n();
  const { formatCurrency } = usePreferences();
  const { items, loading, updateItem, deleteItem } = useResource("orders", {
    singular: "Order",
    plural: "Orders",
    primaryField: "id",
  });
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalState, setModalState] = useState({ open: false, item: null });

  const filtered = useMemo(() => items.filter((order) => status === "All" || order.status === status), [items, status]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);
  const detailOrder = selectedOrder ?? rows[0] ?? items[0];

  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.75fr]">
        <DataTable
          title={t("orders.queue")}
          rows={rows}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          renderActions={(row) => (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(row)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]"
              >
                <Eye size={15} />
                {t("orders.view")}
              </button>
              <ActionButtons
                onEdit={() => setModalState({ open: true, item: row })}
                onDelete={async () => {
                  await deleteItem(row);
                  if (detailOrder?.id === row.id) {
                    setSelectedOrder(null);
                  }
                }}
              />
            </div>
          )}
          toolbar={
            <SelectMenu
              value={status}
              onChange={(nextValue) => {
                setStatus(nextValue);
                setPage(1);
              }}
              options={[t("all"), "Pending", "Shipped", "Delivered"]}
            />
          }
          columns={[
            { key: "id", label: t("orders.orderId") },
            { key: "customer", label: t("orders.customer") },
            { key: "date", label: t("orders.date") },
            { key: "items", label: t("orders.items") },
            { key: "total", label: t("orders.total"), render: (value) => formatCurrency(value) },
            { key: "status", label: t("common.status"), render: (value) => <StatusBadge value={value} /> },
          ]}
        />

        {detailOrder && (
          <Card title={t("orders.details")}>
            <div className="space-y-4">
              <div className="rounded-3xl bg-[var(--panel-2)] p-4">
                <p className="text-sm text-[var(--muted)]">{t("orders.order")}</p>
                <p className="mt-1 text-xl font-semibold text-[var(--text)]">{detailOrder.id}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-3xl bg-[var(--panel-2)] p-4">
                  <p className="text-sm text-[var(--muted)]">{t("orders.customer")}</p>
                  <p className="mt-1 font-medium text-[var(--text)]">{detailOrder.customer}</p>
                </div>
                <div className="rounded-3xl bg-[var(--panel-2)] p-4">
                  <p className="text-sm text-[var(--muted)]">{t("common.status")}</p>
                  <div className="mt-2">
                    <StatusBadge value={detailOrder.status} />
                  </div>
                </div>
              </div>
              <div className="rounded-3xl bg-[var(--panel-2)] p-4">
                <p className="text-sm text-[var(--muted)]">{t("common.notes")}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--text)]">{detailOrder.notes}</p>
              </div>
              <div className="rounded-3xl bg-[var(--panel-2)] p-4">
                <p className="text-sm text-[var(--muted)]">{t("orders.summary")}</p>
                <div className="mt-3 flex items-center justify-between text-sm text-[var(--text)]">
                  <span>{detailOrder.items} items</span>
                  <span>{formatCurrency(detailOrder.total)}</span>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      <EntityModal
        open={modalState.open}
        title={t("orders.edit")}
        description={t("orders.editDescription")}
        fields={orderFields}
        values={modalState.item}
        submitLabel={t("orders.save")}
        onClose={() => setModalState({ open: false, item: null })}
        onSubmit={async (formState) => {
          const updated = await updateItem(modalState.item.id, { ...formState, items: Number(formState.items) });
          setSelectedOrder(updated);
          setModalState({ open: false, item: null });
        }}
      />
    </>
  );
}
