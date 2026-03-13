import { Plus } from "lucide-react";
import { useI18n } from "../i18n";
import { ActionButtons } from "./ActionButtons";
import { Card } from "./Card";
import { Pagination } from "./Pagination";
import { TableSkeleton } from "./Skeleton";

export function DataTable({
  title,
  columns,
  rows,
  page,
  totalPages,
  onPageChange,
  loading = false,
  emptyLabel = "No records found.",
  toolbar,
  onAdd,
  addLabel = "Add item",
  onEditRow,
  onDeleteRow,
  renderActions,
}) {
  const { dir, t } = useI18n();
  const startRoundedClass = dir === "rtl" ? "rounded-r-2xl" : "rounded-l-2xl";
  const endRoundedClass = dir === "rtl" ? "rounded-l-2xl" : "rounded-r-2xl";
  const alignClass = dir === "rtl" ? "text-right" : "text-left";

  return (
    <Card
      title={title}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="accent-button inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-sm font-medium text-white"
            >
              <Plus size={16} />
              {addLabel}
            </button>
          )}
        </div>
      }
    >
      {loading ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border)] px-4 py-12 text-center text-sm text-[var(--muted)]">
          {emptyLabel || t("common.noRecords")}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto pb-1">
            <table className="min-w-[760px] border-separate border-spacing-y-3 sm:min-w-full">
              <thead>
                <tr className="rounded-2xl">
                  {columns.map((column) => (
                    <th key={column.key} className={`px-4 pb-2 pt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)] ${alignClass}`}>
                      {column.label}
                    </th>
                  ))}
                  <th className={`px-4 pb-2 pt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)] ${alignClass}`}>{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="rounded-2xl bg-[var(--panel-2)]">
                    {columns.map((column, index) => (
                      <td
                        key={column.key}
                        className={`h-[76px] px-4 py-4 align-middle text-sm text-[var(--text)] ${alignClass} ${index === 0 ? startRoundedClass : ""}`}
                      >
                        <div className="flex min-h-[44px] items-center">
                          {column.render ? column.render(row[column.key], row) : row[column.key]}
                        </div>
                      </td>
                    ))}
                    <td className={`h-[76px] px-4 py-4 align-middle ${endRoundedClass} ${alignClass}`}>
                      <div className="flex min-h-[44px] items-center">
                        {renderActions ? renderActions(row) : <ActionButtons onEdit={onEditRow ? () => onEditRow(row) : undefined} onDelete={onDeleteRow ? () => onDeleteRow(row) : undefined} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
        </>
      )}
    </Card>
  );
}
