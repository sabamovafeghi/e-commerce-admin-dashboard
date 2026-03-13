import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { X } from "lucide-react";
import { SelectMenu } from "./SelectMenu";

function buildState(fields, values) {
  return fields.reduce((accumulator, field) => {
    accumulator[field.key] = values?.[field.key] ?? field.defaultValue ?? "";
    return accumulator;
  }, {});
}

export function EntityModal({ open, title, description, fields, values, submitLabel, onClose, onSubmit }) {
  const [formState, setFormState] = useState(() => buildState(fields, values));
  const { t } = useI18n();

  useEffect(() => {
    if (open) {
      setFormState(buildState(fields, values));
    }
  }, [fields, open, values]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[32px] border border-[var(--border)] bg-[var(--panel)] p-4 shadow-2xl shadow-black/30 sm:p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text)]">{title}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] p-2 text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(formState);
          }}
        >
          {fields.map((field) => (
            <label key={field.key} className={`space-y-2 text-sm text-[var(--muted)] ${field.span === 2 ? "sm:col-span-2" : ""}`}>
              <span>{field.label}</span>
              {field.type === "select" ? (
                <SelectMenu
                  value={formState[field.key]}
                  onChange={(nextValue) => setFormState((current) => ({ ...current, [field.key]: nextValue }))}
                  options={field.options}
                  fullWidth
                />
              ) : field.type === "textarea" ? (
                <textarea
                  rows={field.rows ?? 4}
                  value={formState[field.key]}
                  onChange={(event) => setFormState((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                  placeholder={field.placeholder}
                />
              ) : field.type === "image" ? (
                <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <input
                    type="url"
                    value={formState[field.key]}
                    onChange={(event) => setFormState((current) => ({ ...current, [field.key]: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3 text-[var(--text)] outline-none"
                    placeholder={field.placeholder ?? "https://image-url.com/product.jpg"}
                  />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        className="block text-xs text-[var(--muted)] file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[var(--accent)] file:px-3 file:py-2 file:text-xs file:font-medium file:text-white"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) {
                            return;
                          }

                          const reader = new FileReader();
                          reader.onload = () => {
                            setFormState((current) => ({ ...current, [field.key]: String(reader.result ?? "") }));
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      {field.generator && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormState((current) => ({
                              ...current,
                              [field.key]: field.generator(),
                            }));
                          }}
                          className="cursor-pointer rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:bg-[var(--panel)]"
                        >
                          {formState[field.key] ? field.regenerateLabel ?? "Regenerate" : field.generateLabel ?? "Generate"}
                        </button>
                      )}
                    </div>
                    {formState[field.key] && (
                      <div className="h-20 w-20 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                        <img src={formState[field.key]} alt="Preview" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <input
                  type={field.type ?? "text"}
                  value={formState[field.key]}
                  onChange={(event) => setFormState((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                  placeholder={field.placeholder}
                />
              )}
            </label>
          ))}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text)]">
              {t("common.cancel")}
            </button>
            <button type="submit" className="accent-button cursor-pointer rounded-2xl px-4 py-3 text-sm font-medium text-white">
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
