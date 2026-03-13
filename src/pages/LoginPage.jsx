import { LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";

const defaultDestinations = {
  admin: "/",
  manager: "/",
  support: "/refunds",
  accountant: "/accounting",
  content: "/content",
  seller: "/products",
};

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "admin@commerceiq.dev", password: "admin123" });
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[40px] border border-[var(--border)] bg-[var(--panel)] shadow-2xl shadow-black/20 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative overflow-hidden bg-[linear-gradient(180deg,rgba(139,92,246,0.24),rgba(34,211,238,0.12))] p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--muted)]">{t("login.eyebrow")}</p>
          <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight text-[var(--text)]">{t("login.title")}</h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-[var(--muted)]">
            {t("login.subtitle")}
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {[
              { roleKey: "login.roles.admin", email: "admin@commerceiq.dev", password: "admin123" },
              { roleKey: "login.roles.manager", email: "ops@commerceiq.dev", password: "ops123" },
              { roleKey: "login.roles.seller", email: "seller@commerceiq.dev", password: "seller123" },
              { roleKey: "login.roles.support", email: "support@commerceiq.dev", password: "support123" },
              { roleKey: "login.roles.accountant", email: "accounting@commerceiq.dev", password: "account123" },
              { roleKey: "login.roles.content", email: "content@commerceiq.dev", password: "content123" },
            ].map((account) => (
              <button
                key={account.roleKey}
                type="button"
                onClick={() => setForm({ email: account.email, password: account.password })}
                className="min-w-0 rounded-3xl border border-white/10 bg-white/6 p-4 text-left backdrop-blur-sm transition hover:bg-white/10"
              >
                <p className="text-sm font-semibold leading-5 text-[var(--text)]">{t(account.roleKey)}</p>
                <p className="mt-2 break-all text-xs text-[var(--muted)]">{account.email}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{account.password}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h2 className="text-2xl font-semibold text-[var(--text)]">{t("login.welcome")}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("login.prompt")}</p>

          <form
            className="mt-8 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                setError("");
                const sessionUser = await login(form);
                const destination = location.state?.from || defaultDestinations[sessionUser.role] || "/";
                navigate(destination, { replace: true });
              } catch (loginError) {
                setError(t("login.error"));
              }
            }}
          >
            <label className="block space-y-2">
              <span className="text-sm text-[var(--muted)]">{t("login.email")}</span>
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3">
                <Mail size={18} className="text-[var(--muted)]" />
                <input
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="w-full bg-transparent text-[var(--text)] outline-none"
                />
              </div>
            </label>

            <label className="block space-y-2">
              <span className="text-sm text-[var(--muted)]">{t("login.password")}</span>
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3">
                <LockKeyhole size={18} className="text-[var(--muted)]" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  className="w-full bg-transparent text-[var(--text)] outline-none"
                />
              </div>
            </label>

            {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>}

            <button type="submit" className="accent-button w-full rounded-2xl px-4 py-3 text-sm font-semibold text-white">
              {t("login.submit")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
