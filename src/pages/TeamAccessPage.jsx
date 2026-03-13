import { useMemo, useState } from "react";
import { ActionButtons } from "../components/ActionButtons";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EntityModal } from "../components/EntityModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../auth";
import { generatePixelAvatar } from "../avatarGenerator";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 5;

const roleOptions = ["admin", "manager", "seller", "support", "accountant", "content"];
const accessOptions = ["main", "elevated", "standard", "limited"];
const statusOptions = ["Active", "Invited", "Suspended"];

function RolePill({ value }) {
  const toneMap = {
    admin: "accent-chip",
    manager: "bg-cyan-500/12 text-cyan-300",
    seller: "bg-emerald-500/12 text-emerald-300",
    support: "bg-sky-500/12 text-sky-300",
    accountant: "bg-amber-500/12 text-amber-300",
    content: "bg-pink-500/12 text-pink-300",
  };

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${toneMap[value] || "bg-white/10 text-white"}`}>{value}</span>;
}

export function TeamAccessPage() {
  const { user, updateSessionUser } = useAuth();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("users", {
    singular: "User",
    plural: "Users",
    primaryField: "name",
  });
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const fields = useMemo(
    () => [
      { key: "name", label: "Full name", placeholder: "Team member name" },
      { key: "title", label: "Title", placeholder: "Job title" },
      {
        key: "image",
        label: "Profile image",
        type: "image",
        span: 2,
        placeholder: "https://image-url.com/avatar.jpg",
        generator: () => generatePixelAvatar(),
        generateLabel: "Generate pixel avatar",
        regenerateLabel: "Generate again",
      },
      { key: "email", label: "Email", type: "email", placeholder: "name@commerceiq.dev" },
      { key: "password", label: "Password", placeholder: "Temporary password" },
      { key: "role", label: "Role", type: "select", options: roleOptions },
      { key: "accessLevel", label: "Access level", type: "select", options: accessOptions },
      { key: "status", label: "Status", type: "select", options: statusOptions },
      { key: "notes", label: "Access notes", type: "textarea", span: 2, placeholder: "Responsibilities, restrictions, escalation notes..." },
    ],
    [],
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesQuery =
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.email.toLowerCase().includes(query.toLowerCase()) ||
        (item.title ?? "").toLowerCase().includes(query.toLowerCase());
      const matchesRole = roleFilter === "All" || item.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [items, query, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);
  const activeCount = items.filter((item) => (item.status ?? "Active") === "Active").length;
  const adminCount = items.filter((item) => item.role === "admin").length;
  const mainAdminCount = items.filter((item) => item.role === "admin" && (item.accessLevel ?? "standard") === "main").length;

  return (
    <>
      <div className="mb-5 grid gap-5 xl:grid-cols-4">
        <Card title="Governance">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            <div className="rounded-3xl bg-[var(--panel-2)] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Main admin</p>
              <p className="mt-2 text-lg font-semibold text-[var(--text)]">{user?.name}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Only main admins can add or manage admin accounts.</p>
            </div>
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-4">
              <p>Main-admin seats</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--text)]">{mainAdminCount}</p>
            </div>
          </div>
        </Card>
        <Card title="Active staff">
          <div className="rounded-3xl bg-[var(--panel-2)] px-4 py-5">
            <p className="text-3xl font-semibold text-[var(--text)]">{activeCount}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Active users across admin, seller, finance, support, and editorial roles.</p>
          </div>
        </Card>
        <Card title="Admin coverage">
          <div className="rounded-3xl bg-[var(--panel-2)] px-4 py-5">
            <p className="text-3xl font-semibold text-[var(--text)]">{adminCount}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Admin seats covering settings, high-risk actions, and operational overrides.</p>
          </div>
        </Card>
        <Card title="Recommended roles">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {[
              "Seller: products, orders, inventory, discounts.",
              "Accountant: ledger, deposits, refunds, exports.",
              "Content: SEO studio, journals, media prep.",
            ].map((line) => (
              <div key={line} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3">
                {line}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <Card title="Access model">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { role: "Admin", detail: "Store-wide control, approvals, and global settings.", level: "main / elevated" },
              { role: "Seller", detail: "Catalog, orders, stock, discounts, and merchandising operations.", level: "standard" },
              { role: "Accountant", detail: "Ledger, deposits, refund reconciliation, and export workflows.", level: "standard" },
              { role: "Content", detail: "SEO pages, journals, media layouts, and publishing review.", level: "standard" },
              { role: "Support", detail: "Refunds, claims, reviews, and customer-case actions.", level: "standard / limited" },
              { role: "Manager", detail: "Operations oversight across commerce workflows without finance control.", level: "elevated" },
            ].map((item) => (
              <div key={item.role} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                <p className="text-sm font-semibold text-[var(--text)]">{item.role}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{item.level}</p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Risk controls">
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {[
              "Only main admins can create or elevate admin accounts.",
              "Suspended accounts cannot sign in.",
              "Finance modules stay isolated from seller and content roles.",
              "Editorial access stays separate from store settings and accounting.",
            ].map((rule) => (
              <div key={rule} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3">
                {rule}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <DataTable
        title="Staff directory"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel="Add team member"
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={async (row) => {
          if (row.role === "admin" && row.accessLevel === "main") {
            return;
          }

          await deleteItem(row);
        }}
        renderActions={(row) => (
          <ActionButtons
            onEdit={() => setModalState({ open: true, mode: "edit", item: row })}
            onDelete={
              row.role === "admin" && row.accessLevel === "main"
                ? undefined
                : () => {
                    deleteItem(row);
                  }
            }
          />
        )}
        toolbar={
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search staff"
              className="h-11 min-w-[230px] rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm text-[var(--text)] outline-none"
            />
            <SelectMenu
              value={roleFilter}
              onChange={(nextValue) => {
                setRoleFilter(nextValue);
                setPage(1);
              }}
              options={["All", ...roleOptions]}
            />
          </div>
        }
        columns={[
          {
            key: "name",
            label: "Name",
            render: (value, row) => (
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                  {row.image ? (
                    <img src={row.image} alt={value} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[var(--muted)]">
                      {String(value ?? "")
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? "")
                        .join("")}
                    </div>
                  )}
                </div>
                <span>{value}</span>
              </div>
            ),
          },
          { key: "email", label: "Email" },
          { key: "title", label: "Title" },
          { key: "role", label: "Role", render: (value) => <RolePill value={value} /> },
          { key: "accessLevel", label: "Level", render: (value) => <span className="capitalize text-[var(--muted)]">{value ?? "standard"}</span> },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value ?? "Active"} /> },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value || "No restrictions noted."}</span> },
        ]}
      />

      <EntityModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit team member" : "Add team member"}
        description="Create staff accounts with the right role, level, and operational boundary."
        fields={fields}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save member" : "Create member"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const normalized = {
            ...formState,
            role: formState.role || "seller",
            accessLevel: formState.accessLevel || "standard",
            status: formState.status || "Active",
          };

          if (normalized.role === "admin" && user?.accessLevel !== "main") {
            return;
          }

          if (modalState.mode === "edit" && modalState.item) {
            if (modalState.item.id === user?.id && normalized.status !== "Active") {
              normalized.status = "Active";
            }
            if (modalState.item.id === user?.id) {
              normalized.role = "admin";
              normalized.accessLevel = "main";
            }
            const updated = await updateItem(modalState.item.id, normalized);
            if (updated.id === user?.id) {
              updateSessionUser(updated);
            }
          } else {
            await createItem(normalized);
          }

          setModalState({ open: false, mode: "add", item: null });
        }}
      />
    </>
  );
}
