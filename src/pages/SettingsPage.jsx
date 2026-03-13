import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Card } from "../components/Card";
import { CategoryPieChart, RevenueBarChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { useResource } from "../hooks/useResource";
import { useI18n } from "../i18n";
import { mockApi } from "../mockApi";
import { useNotifications } from "../notifications";
import { usePreferences } from "../preferences";

const settingFields = [
  { key: "key", label: "Key", placeholder: "Setting key" },
  { key: "value", label: "Value", placeholder: "Setting value" },
  { key: "group", label: "Group", placeholder: "General" },
  { key: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Setting notes..." },
];

export function SettingsPage() {
  const { t } = useI18n();
  const { currency, supportedCurrencies, setCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem, reload } = useResource("settings", {
    singular: "Setting",
    plural: "Settings",
    primaryField: "key",
  });
  const { pushNotification } = useNotifications();
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  return (
    <>
      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <Card title="Store controls" allowOverflow>
          <div className="space-y-3">
            <div className="relative z-10 rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
              <p className="text-sm text-[var(--muted)]">{t("settings.currency")}</p>
              <SelectMenu
                value={currency}
                onChange={setCurrency}
                options={supportedCurrencies}
                className="mt-3"
                fullWidth
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                await mockApi.reset();
                await reload();
                pushNotification({
                  title: "Mock API reset",
                  message: "All admin resources were restored to their seeded state.",
                  tone: "warning",
                });
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-sm text-[var(--text)]"
            >
              <RotateCcw size={16} />
              {t("settings.reset")}
            </button>
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm text-[var(--muted)]">
              {t("settings.persisted")}
            </div>
          </div>
        </Card>
        <Card title="Operational defaults">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-3xl bg-[var(--panel-2)] px-4 py-4">
                <span>{item.key}</span>
                <span className="text-[var(--text)]">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="System notes">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm leading-6 text-[var(--muted)]">
            {t("settings.notes")}
          </div>
        </Card>
      </div>
      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Card title="Settings by group">
          <CategoryPieChart
            data={[...new Set(items.map((item) => item.group))].map((group) => ({
              name: group,
              value: items.filter((item) => item.group === group).length || 1,
            }))}
          />
        </Card>
        <Card title="Operational controls">
          <RevenueBarChart
            data={[...new Set(items.map((item) => item.group))].map((group) => ({
              name: group,
              revenue: items.filter((item) => item.group === group).length,
            }))}
          />
        </Card>
      </div>
      <DataTable
        title={t("settings.registry")}
        rows={items}
        loading={loading}
        page={1}
        totalPages={1}
        onPageChange={() => {}}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel={t("settings.add")}
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        columns={[
          { key: "key", label: t("common.name") },
          { key: "value", label: t("common.value") },
          { key: "group", label: t("common.group") },
          { key: "notes", label: t("common.notes"), render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? t("settings.edit") : t("settings.add")}
        description={t("settings.description")}
        fields={settingFields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? t("settings.save") : t("settings.create")}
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
