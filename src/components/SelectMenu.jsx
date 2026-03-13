import { Check, ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";

function normalizeOptions(options) {
  return options.map((option) => {
    if (typeof option === "string") {
      return { value: option, label: option };
    }

    return option;
  });
}

export function SelectMenu({ value, onChange, options, className = "", placeholder = "Select", fullWidth = false }) {
  const { dir } = useI18n();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selected = normalizedOptions.find((option) => option.value === value);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef} className={`select-menu ${fullWidth ? "select-menu--full" : ""} ${open ? "select-menu--open" : ""} ${className}`}>
      <button
        type="button"
        className="select-menu__trigger"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="select-menu__value">{selected?.label ?? placeholder}</span>
        <span className="select-menu__icon" aria-hidden="true">
          <ChevronDown size={16} />
        </span>
      </button>

      <div className={`select-menu__popover ${dir === "rtl" ? "select-menu__popover--rtl" : ""}`} role="listbox" tabIndex={-1}>
        {normalizedOptions.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={active}
              className={`select-menu__option ${active ? "select-menu__option--active" : ""}`}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <span>{option.label}</span>
              <span className="select-menu__check" aria-hidden="true">
                {active ? <Check size={14} /> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
