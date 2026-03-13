import { ShieldAlert } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "../i18n";
import { Card } from "../components/Card";

export function UnauthorizedPage() {
  const location = useLocation();
  const { t } = useI18n();
  const requestedPath = location.state?.from;

  return (
    <Card className="mx-auto max-w-3xl">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-500/12 text-amber-300">
          <ShieldAlert size={28} />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-[var(--text)]">{t("unauthorized.title")}</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{t("unauthorized.subtitle")}</p>
        {requestedPath && (
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            {t("unauthorized.requested", { path: requestedPath })}
          </p>
        )}
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--muted)]">
          {t("unauthorized.description")}
        </p>
        <Link to="/" className="mt-6 inline-flex rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-medium text-white">
          {t("unauthorized.back")}
        </Link>
      </div>
    </Card>
  );
}
