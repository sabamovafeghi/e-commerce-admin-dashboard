export function Card({ title, action, children, className = "", padded = true, allowOverflow = false }) {
  return (
    <section
      className={`relative ${allowOverflow ? "overflow-visible" : "overflow-hidden"} rounded-[28px] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--panel)_92%,white_8%),var(--panel))] shadow-xl shadow-black/10 ${padded ? "p-5" : ""} ${className}`}
      style={{ boxShadow: "0 22px 44px rgba(0,0,0,0.12), 0 0 0 1px color-mix(in srgb, var(--accent) 4%, transparent)" }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent)]" />
      {(title || action) && (
        <div className="relative mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="text-base font-semibold tracking-tight text-[var(--text)]">{title}</h3>
          {action}
        </div>
      )}
      <div className="relative">{children}</div>
    </section>
  );
}
