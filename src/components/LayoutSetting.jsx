import { Globe2, Laptop, MoonStar, Palette, SunMedium, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n";
import { useTheme } from "../theme";

export default function LayoutSetting() {
  const [isOpen, setIsOpen] = useState(false);
  const { dir, locale, locales, setLocale } = useI18n();
  const { themeSetting, setTheme, colorPalette, setColorPalette, paletteOptions } = useTheme();

  return (
    <>
      <aside className={`ls-wrap ${dir === "rtl" ? "ls-wrap--rtl" : ""}`} aria-label="Layout settings">
        <div className="ls-rail" />
        <div className={`ls-drawer ${isOpen ? "ls-drawer--open" : "ls-drawer--closed"}`}>
          <div className="ls-drawer__curve ls-drawer__curve--top" />
          <div className="ls-drawer__curve ls-drawer__curve--bottom" />

          <div className="ls-drawer__inner">
            <div className="ls-panels">
              <section className="ls-section">
                <div className="ls-section__row">
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`ls-chip ${themeSetting === "light" ? "ls-chip--active" : ""}`}
                    aria-label="Light theme"
                  >
                    <SunMedium size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`ls-chip ${themeSetting === "dark" ? "ls-chip--active" : ""}`}
                    aria-label="Dark theme"
                  >
                    <MoonStar size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("system")}
                    className={`ls-chip ${themeSetting === "system" ? "ls-chip--active" : ""}`}
                    aria-label="System theme"
                  >
                    <Laptop size={15} />
                  </button>
                </div>
              </section>

              <section className="ls-section">
                <div className="ls-section__row ls-section__row--palette">
                  {Object.entries(paletteOptions).map(([key, option]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColorPalette(key)}
                      className={`ls-swatch ${colorPalette === key ? "ls-swatch--active" : ""}`}
                      aria-label={option.label}
                      title={option.label}
                    >
                      <span className="ls-swatch__dot" style={{ backgroundColor: option.accent }} />
                    </button>
                  ))}
                </div>
              </section>

              <section className="ls-section">
                <div className="ls-section__row ls-section__row--langs">
                  {Object.entries(locales).map(([code, meta]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLocale(code)}
                      className={`ls-lang ${locale === code ? "ls-lang--active" : ""}`}
                      aria-label={meta.label}
                      title={meta.label}
                    >
                      <Globe2 size={12} />
                      <span>{code.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <button
              type="button"
              className="ls-trigger"
              onClick={() => setIsOpen((current) => !current)}
              aria-label={isOpen ? "Collapse layout settings" : "Expand layout settings"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={20} /> : <Palette size={20} />}
            </button>
          </div>
        </div>
      </aside>

      <style>{`
        .ls-wrap {
          --ls-primary: var(--accent);
          --ls-primary-strong: color-mix(in srgb, var(--accent) 78%, #08111f 22%);
          --ls-primary-soft: color-mix(in srgb, var(--accent) 22%, rgba(255, 255, 255, 0.08));
          --ls-surface: #ffffff;
          position: fixed;
          top: 50%;
          right: 0;
          width: 72px;
          height: 100vh;
          transform: translateY(-50%);
          z-index: 45;
          pointer-events: none;
        }

        .ls-wrap--rtl {
          left: 0;
          right: auto;
        }

        .ls-rail {
          position: absolute;
          top: 0;
          right: 0;
          width: 6px;
          height: 100%;
          background: var(--ls-primary);
          border-radius: 14px 0 0 14px;
        }

        .ls-wrap--rtl .ls-rail {
          left: 0;
          right: auto;
          border-radius: 0 14px 14px 0;
        }

        .ls-drawer {
          position: absolute;
          top: 50%;
          right: 6px;
          min-height: 62px;
          transform: translateY(-50%);
          background: var(--ls-primary);
          border-radius: 21px 0 0 21px;
          box-shadow: -14px 18px 28px color-mix(in srgb, var(--accent) 26%, rgba(15, 23, 42, 0.22));
          pointer-events: auto;
          overflow: visible;
          transition:
            width 240ms ease,
            min-height 280ms cubic-bezier(0.22, 0.8, 0.24, 1),
            border-radius 240ms ease,
            box-shadow 240ms ease;
        }

        .ls-wrap--rtl .ls-drawer {
          left: 6px;
          right: auto;
          border-radius: 0 21px 21px 0;
        }

        .ls-drawer--closed {
          width: 62px;
          min-height: 62px;
        }

        .ls-drawer--open {
          width: 286px;
          min-height: 228px;
          border-radius: 21px 0 0 21px;
          box-shadow: -18px 22px 36px color-mix(in srgb, var(--accent) 28%, rgba(15, 23, 42, 0.24));
        }

        .ls-wrap--rtl .ls-drawer--open {
          border-radius: 0 21px 21px 0;
          box-shadow: 18px 22px 36px color-mix(in srgb, var(--accent) 28%, rgba(15, 23, 42, 0.24));
        }

        .ls-drawer__curve {
          --curve: 76px;
          position: absolute;
          right: 0;
          width: var(--curve);
          height: var(--curve);
          border-radius: 50%;
          pointer-events: none;
        }

        .ls-drawer__curve--top {
          top: calc(-1 * var(--curve));
          box-shadow: calc(var(--curve) * 0.5) calc(var(--curve) * 0.5) 0 var(--ls-primary);
        }

        .ls-drawer__curve--bottom {
          bottom: calc(-1 * var(--curve));
          box-shadow: calc(var(--curve) * 0.5) calc(-1 * var(--curve) * 0.5) 0 var(--ls-primary);
        }

        .ls-wrap--rtl .ls-drawer__curve {
          left: 0;
          right: auto;
        }

        .ls-wrap--rtl .ls-drawer__curve--top {
          box-shadow: calc(-1 * var(--curve) * 0.5) calc(var(--curve) * 0.5) 0 var(--ls-primary);
        }

        .ls-wrap--rtl .ls-drawer__curve--bottom {
          box-shadow: calc(-1 * var(--curve) * 0.5) calc(-1 * var(--curve) * 0.5) 0 var(--ls-primary);
        }

        .ls-drawer__inner {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          // gap: 12px;
          min-height: 62px;
          height: 100%;
          padding: 10px 10px 10px 10px;
        }

        .ls-wrap--rtl .ls-drawer__inner {
          flex-direction: row-reverse;
        }

        .ls-drawer--closed .ls-drawer__inner {
          justify-content: center;
          padding: 5px 8px;
        }

        .ls-drawer--open .ls-drawer__inner {
          align-items: stretch;
          gap: 14px;
          padding: 12px 12px 12px 14px;
        }

        .ls-wrap--rtl .ls-drawer--open .ls-drawer__inner {
          padding: 12px 14px 12px 12px;
        }

        .ls-wrap--rtl .ls-drawer--open .ls-trigger {
          order: -1;
        }

        .ls-trigger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          position: relative;
          z-index: 4;
          color: #ffffff;
          background: var(--ls-primary-strong);
          border: 0;
          border-radius: 16px;
          flex: 0 0 auto;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.14),
            0 10px 24px rgba(15, 23, 42, 0.18);
          align-self: center;
        }

        .ls-drawer--closed .ls-trigger {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.14),
            0 10px 24px rgba(15, 23, 42, 0.18);
        }

        .ls-drawer--open .ls-trigger {
          align-self: center;
        }

        .ls-drawer--open .ls-trigger svg {
          transform: rotate(180deg);
        }

        .ls-panels {
          display: grid;
          gap: 12px;
          width: 0;
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          align-content: start;
          align-self: stretch;
          padding: 0;
          transition:
            width 240ms ease,
            max-height 280ms cubic-bezier(0.22, 0.8, 0.24, 1),
            opacity 160ms ease,
            padding 240ms ease;
        }

        .ls-drawer--open .ls-panels {
          width: 214px;
          max-height: 220px;
          opacity: 1;
          padding: 2px 0;
        }

        .ls-section {
          padding: 0;
        }

        .ls-section__row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .ls-section__row--palette {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }

        .ls-chip,
        .ls-swatch {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 38px;
          color: #e2e8f0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06));
          border: 1px solid rgba(255, 255, 255, 0.28);
          border-radius: 14px;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.18),
            0 10px 22px rgba(15, 23, 42, 0.14);
        }

        .ls-chip--active,
        .ls-swatch--active {
          background: color-mix(in srgb, var(--accent) 18%, transparent);
          border-color: rgba(255, 255, 255, 0.46);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.22),
            0 0 0 1px color-mix(in srgb, var(--accent) 42%, rgba(255,255,255,0.12));
        }

        .ls-swatch__dot {
          width: 16px;
          height: 16px;
          border-radius: 999px;
          box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.12);
        }

        .ls-section__row--langs {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .ls-lang {
          display: flex;
          align-items: center;
          gap: 8px;
          min-height: 40px;
          padding: 0 10px;
          color: #e2e8f0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06));
          border: 1px solid rgba(255, 255, 255, 0.28);
          border-radius: 14px;
          justify-content: center;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.18),
            0 10px 22px rgba(15, 23, 42, 0.14);
        }

        .ls-lang--active {
          background: color-mix(in srgb, var(--accent) 18%, transparent);
          border-color: rgba(255, 255, 255, 0.46);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.22),
            0 0 0 1px color-mix(in srgb, var(--accent) 42%, rgba(255,255,255,0.12));
        }

        .ls-lang span {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }

        @media (max-width: 767px) {
          .ls-wrap {
            top: 0;
            bottom: 0;
            height: 100vh;
            transform: none;
          }

          .ls-drawer--open {
            width: 248px;
            min-height: 212px;
          }

          .ls-drawer--closed {
            width: 62px;
            min-height: 62px;
          }

          .ls-drawer--open .ls-panels {
            width: 176px;
            max-height: 220px;
          }

          .ls-drawer--open .ls-drawer__inner {
            gap: 12px;
            padding: 10px 10px 10px 12px;
          }

          .ls-drawer {
            top: 50%;
          }
        }
      `}</style>
    </>
  );
}
