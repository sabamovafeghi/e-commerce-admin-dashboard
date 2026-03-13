import { useEffect, useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Package, Palette, Quote, Ruler, Star, Trash2, Upload, Underline, X } from "lucide-react";
import { SelectMenu } from "./SelectMenu";

function normalizeProduct(values) {
  return {
    name: values?.name ?? "",
    category: values?.category ?? "",
    price: values?.price ?? "",
    stock: values?.stock ?? "",
    status: values?.status ?? "Active",
    description: values?.description ?? "",
    notes: values?.notes ?? "",
    variants: values?.variants ?? [],
    mainImage: values?.mainImage ?? values?.image ?? values?.images?.[0] ?? "",
    images: values?.images ?? (values?.image ? [values.image] : []),
  };
}

const toolbarActions = [
  { icon: Bold, label: "Bold", command: "bold" },
  { icon: Italic, label: "Italic", command: "italic" },
  { icon: Underline, label: "Underline", command: "underline" },
  { icon: Heading2, label: "H2", block: "H2" },
  { icon: Heading3, label: "H3", block: "H3" },
  { icon: List, label: "List", command: "insertUnorderedList" },
  { icon: ListOrdered, label: "Numbered", command: "insertOrderedList" },
  { icon: Quote, label: "Quote", block: "BLOCKQUOTE" },
  { icon: Link2, label: "Link", command: "createLink" },
];

export function ProductModal({ open, title, description, categories, values, submitLabel, onClose, onSubmit }) {
  const editorRef = useRef(null);
  const [formState, setFormState] = useState(() => normalizeProduct(values));
  const [pendingImageUrl, setPendingImageUrl] = useState("");

  useEffect(() => {
    if (open) {
      setFormState(normalizeProduct(values));
      setPendingImageUrl("");
    }
  }, [open, values]);

  useEffect(() => {
    if (open && editorRef.current) {
      editorRef.current.innerHTML = formState.description || "";
    }
  }, [formState.description, open]);

  if (!open) {
    return null;
  }

  function addImage(image) {
    if (!image) {
      return;
    }

    setFormState((current) => {
      const images = current.images.includes(image) ? current.images : [...current.images, image];
      return {
        ...current,
        images,
        mainImage: current.mainImage || image,
      };
    });
    setPendingImageUrl("");
  }

  function updateVariant(variantId, key, value) {
    setFormState((current) => ({
      ...current,
      variants: current.variants.map((variant) => (variant.id === variantId ? { ...variant, [key]: value } : variant)),
    }));
  }

  function addVariant() {
    setFormState((current) => ({
      ...current,
      variants: [
        ...current.variants,
        {
          id: crypto.randomUUID(),
          color: "",
          size: "",
          weight: "",
          sku: "",
          price: "",
          quantity: "",
        },
      ],
    }));
  }

  function removeVariant(variantId) {
    setFormState((current) => {
      const variants = current.variants.filter((variant) => variant.id !== variantId);
      return { ...current, variants };
    });
  }

  function syncDescription() {
    setFormState((current) => ({
      ...current,
      description: editorRef.current?.innerHTML ?? "",
    }));
  }

  function applyFormatting(action) {
    editorRef.current?.focus();

    if (action.command === "createLink") {
      const url = window.prompt("Enter URL");
      if (!url) {
        return;
      }
      document.execCommand("createLink", false, url);
      syncDescription();
      return;
    }

    if (action.block) {
      document.execCommand("formatBlock", false, action.block);
      syncDescription();
      return;
    }

    document.execCommand(action.command, false);
    syncDescription();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--panel)] shadow-2xl shadow-black/30">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text)]">{title}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] p-2 text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        <form
          className="grid flex-1 gap-6 overflow-y-auto px-6 py-6 xl:grid-cols-[1.1fr_0.9fr]"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit({
              ...formState,
              price: Number(formState.price),
              stock: Number(formState.stock),
              variants: formState.variants
                .filter((variant) => variant.color || variant.size || variant.weight || variant.sku || variant.price || variant.quantity)
                .map((variant) => ({
                  ...variant,
                  price: Number(variant.price || 0),
                  quantity: Number(variant.quantity || 0),
                })),
            });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-[var(--muted)]">
              <span>Name</span>
              <input
                value={formState.name}
                onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                placeholder="Product name"
              />
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)]">
              <span>Category</span>
              <SelectMenu
                value={formState.category}
                onChange={(nextValue) => setFormState((current) => ({ ...current, category: nextValue }))}
                options={categories}
                fullWidth
              />
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)]">
              <span>Base price</span>
              <input
                type="number"
                value={formState.price}
                onChange={(event) => setFormState((current) => ({ ...current, price: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                placeholder="0"
              />
              <span className="block text-xs text-[var(--muted)]">Used as the default price when a variant does not have its own price.</span>
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)]">
              <span>Stock</span>
              <input
                type="number"
                value={formState.stock}
                onChange={(event) => setFormState((current) => ({ ...current, stock: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                placeholder="0"
              />
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)]">
              <span>Status</span>
              <SelectMenu
                value={formState.status}
                onChange={(nextValue) => setFormState((current) => ({ ...current, status: nextValue }))}
                options={["Active", "Draft", "Archived"]}
                fullWidth
              />
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)] sm:col-span-2">
              <span>Description</span>
              <div className="space-y-3 rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {toolbarActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => applyFormatting(action)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                      >
                        <Icon size={14} />
                        {action.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      editorRef.current?.focus();
                      document.execCommand("removeFormat", false);
                      syncDescription();
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                  >
                    Clear
                  </button>
                </div>
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncDescription}
                  className="min-h-[180px] rounded-[24px] border border-[var(--border)] bg-[var(--panel)] px-4 py-4 text-[15px] leading-7 text-[var(--text)] outline-none"
                />
              </div>
            </label>
            <label className="space-y-2 text-sm text-[var(--muted)] sm:col-span-2">
              <span>Notes</span>
              <textarea
                rows="4"
                value={formState.notes}
                onChange={(event) => setFormState((current) => ({ ...current, notes: event.target.value }))}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none"
                placeholder="Launch notes, merchandising info, supplier updates..."
              />
            </label>

            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">Variants</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">Track product stock, pricing, and details by color, size, weight, and SKU.</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">Set a `Variant price` to override the base price for that specific option.</p>
                </div>
                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel-2)]"
                >
                  Add variant
                </button>
              </div>

              <div className="space-y-3">
                {formState.variants.map((variant, index) => (
                  <div key={variant.id} className="rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-[var(--text)]">Variant {index + 1}</p>
                      <button
                        type="button"
                        onClick={() => removeVariant(variant.id)}
                        className="cursor-pointer rounded-xl p-2 text-rose-300 transition hover:bg-rose-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span className="inline-flex items-center gap-2">
                          <Palette size={14} />
                          Color
                        </span>
                        <input
                          value={variant.color}
                          onChange={(event) => updateVariant(variant.id, "color", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="Black, Sage, Crimson..."
                        />
                      </label>
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span className="inline-flex items-center gap-2">
                          <Ruler size={14} />
                          Size
                        </span>
                        <input
                          value={variant.size}
                          onChange={(event) => updateVariant(variant.id, "size", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="S, M, L, 42..."
                        />
                      </label>
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span className="inline-flex items-center gap-2">
                          <Package size={14} />
                          Weight
                        </span>
                        <input
                          value={variant.weight}
                          onChange={(event) => updateVariant(variant.id, "weight", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="250g, 1kg, 0.5lb..."
                        />
                      </label>
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span>SKU</span>
                        <input
                          value={variant.sku}
                          onChange={(event) => updateVariant(variant.id, "sku", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="ATH-BLK-M"
                        />
                      </label>
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span>Variant price</span>
                        <input
                          type="number"
                          value={variant.price}
                          onChange={(event) => updateVariant(variant.id, "price", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="0"
                        />
                        <span className="block text-xs text-[var(--muted)]">Override price for this exact variant.</span>
                      </label>
                      <label className="space-y-2 text-sm text-[var(--muted)]">
                        <span>Quantity</span>
                        <input
                          type="number"
                          value={variant.quantity}
                          onChange={(event) => updateVariant(variant.id, "quantity", event.target.value)}
                          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                          placeholder="0"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-4">
              <div className="mb-3 flex items-center gap-2">
                <ImagePlus size={16} className="text-[var(--muted)]" />
                <p className="text-sm font-medium text-[var(--text)]">Product gallery</p>
              </div>

              <div className="space-y-3">
                <input
                  type="url"
                  value={pendingImageUrl}
                  onChange={(event) => setPendingImageUrl(event.target.value)}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none"
                  placeholder="Paste image URL and add it to the gallery"
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => addImage(pendingImageUrl)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-medium text-white"
                  >
                    <ImagePlus size={16} />
                    Add URL
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)]">
                    <Upload size={16} />
                    Upload image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) {
                          return;
                        }

                        const reader = new FileReader();
                        reader.onload = () => addImage(String(reader.result ?? ""));
                        reader.readAsDataURL(file);
                        event.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {formState.images.map((image, index) => {
                const isMain = formState.mainImage === image;
                return (
                  <div key={`${image}-${index}`} className="rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-2">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[var(--panel)]">
                      <img src={image} alt={`Product ${index + 1}`} className="h-full w-full object-cover" />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setFormState((current) => ({ ...current, mainImage: image }))}
                        className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs ${isMain ? "bg-amber-500/15 text-amber-300" : "bg-[var(--panel)] text-[var(--muted)]"}`}
                      >
                        <Star size={12} fill={isMain ? "currentColor" : "none"} />
                        {isMain ? "Main" : "Set main"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((current) => {
                            const images = current.images.filter((entry) => entry !== image);
                            return {
                              ...current,
                              images,
                              mainImage: current.mainImage === image ? images[0] ?? "" : current.mainImage,
                            };
                          })
                        }
                        className="rounded-xl p-1.5 text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
              {formState.images.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                  Add one main image and any number of supporting photos.
                </div>
              )}
            </div>
          </div>

          <div className="sticky bottom-0 -mx-6 flex justify-end gap-3 border-t border-[var(--border)] bg-[var(--panel-2)]/95 px-6 pb-1 pt-4 backdrop-blur-xl xl:col-span-2">
            <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text)]">
              Cancel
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
