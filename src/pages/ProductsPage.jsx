import { useMemo, useState } from "react";
import { DataTable } from "../components/DataTable";
import { ProductModal } from "../components/ProductModal";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { useI18n } from "../i18n";
import { usePreferences } from "../preferences";
import { paginate } from "../utils";

const pageSize = 5;

function stripHtml(value) {
  return String(value ?? "").replace(/<[^>]+>/g, "");
}

function summarizeVariants(variants) {
  if (!variants?.length) {
    return "No variants";
  }

  return variants
    .slice(0, 2)
    .map((variant) => [variant.color, variant.size, variant.weight].filter(Boolean).join(" / ") || variant.sku || "Variant")
    .join(", ");
}

export function ProductsPage() {
  const { t } = useI18n();
  const { formatCurrency } = usePreferences();
  const { items, loading, createItem, updateItem, deleteItem } = useResource("products", {
    singular: "Product",
    plural: "Products",
    primaryField: "name",
  });
  const { items: categoryItems } = useResource("categories", {
    singular: "Category",
    plural: "Categories",
    primaryField: "name",
  });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [modalState, setModalState] = useState({ open: false, mode: "add", item: null });

  const categoryOptions = useMemo(
    () => (categoryItems.length > 0 ? categoryItems.map((item) => item.name) : ["Electronics", "Fashion", "Home"]),
    [categoryItems],
  );

  const filtered = useMemo(() => {
    return items.filter((product) => {
      const matchesQuery =
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase()) ||
        product.notes.toLowerCase().includes(query.toLowerCase()) ||
        stripHtml(product.description).toLowerCase().includes(query.toLowerCase());
      const matchesStatus = status === "All" || product.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, page, pageSize);

  return (
    <>
      <DataTable
        title={t("products.catalog")}
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setModalState({ open: true, mode: "add", item: null })}
        addLabel={t("products.add")}
        onEditRow={(row) => setModalState({ open: true, mode: "edit", item: row })}
        onDeleteRow={deleteItem}
        toolbar={
          <>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={t("products.search")}
              className="h-11 min-w-[230px] rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm text-[var(--text)] outline-none"
            />
            <SelectMenu
              value={status}
              onChange={(nextValue) => {
                setStatus(nextValue);
                setPage(1);
              }}
              options={["All", "Active", "Draft", "Archived"]}
            />
          </>
        }
        columns={[
          {
            key: "name",
            label: "Product",
            render: (value, row) => (
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                  {row.mainImage || row.image ? (
                    <img src={row.mainImage || row.image} alt={value} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-[var(--muted)]">IMG</div>
                  )}
                </div>
                <div>
                  <p>{value}</p>
                  <p className="text-xs text-[var(--muted)]">{row.id}</p>
                </div>
              </div>
            ),
          },
          { key: "category", label: t("products.category") },
          { key: "price", label: t("products.price"), render: (value) => formatCurrency(value) },
          { key: "stock", label: t("products.stock") },
          {
            key: "variants",
            label: "Variants",
            render: (value, row) => (
              <div>
                <p>{value?.length ? `${value.length} variants` : "No variants"}</p>
                <p className="text-xs text-[var(--muted)]">{summarizeVariants(value)}</p>
                {value?.some((variant) => Number(variant.price || 0) > 0) && (
                  <p className="text-xs text-[var(--muted)]">
                    {t("products.priceRange")} {formatCurrency(Math.min(...value.map((variant) => Number(variant.price || row.price))))} - {formatCurrency(Math.max(...value.map((variant) => Number(variant.price || row.price))))}
                  </p>
                )}
              </div>
            ),
          },
          { key: "status", label: t("common.status"), render: (value) => <StatusBadge value={value} /> },
          { key: "notes", label: t("common.notes"), render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

      <ProductModal
        open={modalState.open}
        title={modalState.mode === "edit" ? "Edit product" : "Add product"}
        description="Update product details, stock values, and a gallery with one main image plus supporting photos."
        categories={categoryOptions}
        values={modalState.item}
        submitLabel={modalState.mode === "edit" ? "Save changes" : "Create product"}
        onClose={() => setModalState({ open: false, mode: "add", item: null })}
        onSubmit={async (formState) => {
          const variantStock = formState.variants.reduce((sum, variant) => sum + Number(variant.quantity || 0), 0);
          const normalized = {
            ...formState,
            image: formState.mainImage,
            stock: variantStock > 0 ? variantStock : Number(formState.stock),
          };
          if (modalState.mode === "edit" && modalState.item) {
            await updateItem(modalState.item.id, normalized);
          } else {
            await createItem(normalized);
          }
          setModalState({ open: false, mode: "add", item: null });
        }}
      />
    </>
  );
}
