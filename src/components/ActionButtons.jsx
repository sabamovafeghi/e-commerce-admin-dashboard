import { Pencil, Trash2 } from "lucide-react";

export function ActionButtons({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2">
      {onEdit && (
        <button type="button" onClick={onEdit} className="cursor-pointer rounded-xl border border-[var(--border)] p-2 text-[var(--text)] transition hover:bg-[var(--panel)]">
          <Pencil size={16} />
        </button>
      )}
      {onDelete && (
        <button type="button" onClick={onDelete} className="cursor-pointer rounded-xl border border-[var(--border)] p-2 text-rose-300 transition hover:bg-rose-500/10">
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}
