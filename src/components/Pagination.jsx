import { useI18n } from "../i18n";

export function Pagination({ page, totalPages, onPageChange }) {
  const { t } = useI18n();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
      <p className="text-sm text-[var(--muted)]">
        {t("pagination.label", { page, total: totalPages })}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("pagination.previous")}
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("pagination.next")}
        </button>
      </div>
    </div>
  );
}
