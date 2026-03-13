import { Globe2, Laptop, MoonStar, Palette, Settings2, SunMedium, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { useTheme } from "../theme";
import { classNames } from "../utils";

export function AppearanceDock() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const { dir, locale, locales, setLocale, t } = useI18n();
  const { themeSetting, setTheme, colorPalette, setColorPalette, paletteOptions } = useTheme();
  const sideClass = dir === "rtl" ? "left-3 sm:left-5 lg:left-7" : "right-3 sm:right-5 lg:right-7";
  const panelSideClass = dir === "rtl" ? "origin-left left-0 -translate-x-[calc(100%+0.9rem)]" : "origin-right right-0 translate-x-[calc(100%+0.9rem)]";

  useEffect(() => {
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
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
    <div ref={containerRef} className={classNames("fixed top-1/2 z-30 -translate-y-1/2", sideClass)}>
      <div
        className={classNames(
          "pointer-events-none absolute top-1/2 w-[min(20rem,calc(100vw-5.5rem))] -translate-y-1/2 transition-all duration-300",
          panelSideClass,
          open ? "translate-x-0 opacity-100" : "scale-95 opacity-0",
        )}
      >
        <div className="pointer-events-auto overflow-hidden rounded-[30px] border border-[var(--border)] bg-[color:var(--panel-solid)]/96 p-4 shadow-2xl shadow-black/25 backdrop-blur">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">{t("sidebar.colorTheme")}</p>
              <h3 className="mt-1 text-base font-semibold text-[var(--text)]">{t("header.language")}</h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] text-[var(--text)]"
              aria-label={t("common.cancel")}
            >
              <X size={17} />
            </button>
          </div>

          <div className="space-y-4">
            <section className="rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-3">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                <Settings2 size={15} />
                <span>{t("sidebar.colorTheme")}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: "light", label: t("header.light"), icon: SunMedium },
                  { key: "dark", label: t("header.dark"), icon: MoonStar },
                  { key: "system", label: t("header.auto"), icon: Laptop },
                ].map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setTheme(option.key)}
                      className={classNames(
                        "flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-center text-sm",
                        themeSetting === option.key
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text)]"
                          : "border-[var(--border)] bg-[var(--panel)] text-[var(--muted)]",
                      )}
                    >
                      <Icon size={18} />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-3">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                <Palette size={15} />
                <span>{t("header.color")}</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(paletteOptions).map(([key, option]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColorPalette(key)}
                    className={classNames(
                      "flex h-12 items-center justify-center rounded-2xl border transition",
                      colorPalette === key ? "border-[var(--accent-border)] bg-[var(--accent-soft)]" : "border-[var(--border)] bg-[var(--panel)]",
                    )}
                    aria-label={t(`palette.${key}`)}
                    title={t(`palette.${key}`)}
                  >
                    <span className="h-5 w-5 rounded-full" style={{ backgroundColor: option.accent, boxShadow: `0 0 0 4px ${colorPalette === key ? option.accentSoftDark : "transparent"}` }} />
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-3">
              <label className="block">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                  <Globe2 size={15} />
                  <span>{t("header.language")}</span>
                </div>
                <select
                  value={locale}
                  onChange={(event) => setLocale(event.target.value)}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-sm text-[var(--text)] outline-none"
                >
                  {Object.entries(locales).map(([code, meta]) => (
                    <option key={code} value={code}>
                      {meta.nativeLabel}
                    </option>
                  ))}
                </select>
              </label>
            </section>
          </div>
        </div>
      </div>

      <div className={classNames("relative", open && "z-10")}>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className={classNames(
            "group relative flex h-[72px] w-[62px] items-center justify-center overflow-hidden rounded-[26px] border border-[var(--border)] bg-[color:var(--panel-solid)]/92 text-[var(--text)] shadow-2xl shadow-black/20 backdrop-blur transition-all duration-300 hover:scale-[1.02]",
            open && "bg-[var(--accent-soft)]",
          )}
          aria-label={open ? t("common.cancel") : t("sidebar.colorTheme")}
        >
          <span className="absolute inset-0 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-70" />
          <span className="relative flex flex-col items-center gap-1.5">
            {open ? <X size={18} /> : <Settings2 size={18} />}
            <span className="-rotate-90 text-[10px] font-semibold uppercase tracking-[0.22em]">{t("header.color")}</span>
          </span>
        </button>
      </div>
    </div>
  );
}
