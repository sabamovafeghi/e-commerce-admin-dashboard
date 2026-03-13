import { NavLink } from "react-router-dom";
import { classNames } from "../utils";

export function Subnav({ items }) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            classNames(
              "rounded-2xl border px-4 py-2 text-sm font-medium transition",
              isActive
                ? "accent-border bg-[var(--accent-soft)] text-[var(--text)]"
                : "border-[var(--border)] bg-[var(--panel-2)] text-[var(--muted)] hover:text-[var(--text)]",
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
