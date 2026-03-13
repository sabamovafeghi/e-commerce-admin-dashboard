import { useEffect, useMemo, useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, RotateCw, Type, X } from "lucide-react";
import { SelectMenu } from "./SelectMenu";

const defaultState = {
  title: "",
  slug: "",
  author: "",
  category: "Journal",
  classification: "Evergreen",
  channel: "Blog",
  status: "Draft",
  publishDate: "",
  seoScore: 80,
  readTime: "5 min",
  keywords: "",
  metaTitle: "",
  metaDescription: "",
  excerpt: "",
  body: "<p>Start writing here...</p>",
  heroImage: "",
  altText: "",
  notes: "",
  imageAdjustments: {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    scale: 100,
    rotation: 0,
  },
};

const formatActions = [
  { icon: Bold, label: "Bold", command: "bold" },
  { icon: Italic, label: "Italic", command: "italic" },
  { icon: Heading2, label: "H2", block: "H2" },
  { icon: Heading3, label: "H3", block: "H3" },
  { icon: List, label: "List", command: "insertUnorderedList" },
  { icon: Link2, label: "Link", command: "createLink" },
];

function mergeState(values) {
  return {
    ...defaultState,
    ...values,
    imageAdjustments: {
      ...defaultState.imageAdjustments,
      ...(values?.imageAdjustments ?? {}),
    },
  };
}

export function ContentEditorModal({ open, values, onClose, onSubmit }) {
  const editorRef = useRef(null);
  const [formState, setFormState] = useState(() => mergeState(values));

  useEffect(() => {
    if (!open) {
      return;
    }

    const nextState = mergeState(values);
    setFormState(nextState);
  }, [open, values]);

  useEffect(() => {
    if (open && editorRef.current) {
      editorRef.current.innerHTML = formState.body || "";
    }
  }, [formState.body, open]);

  const imageStyle = useMemo(
    () => ({
      filter: `brightness(${formState.imageAdjustments.brightness}%) contrast(${formState.imageAdjustments.contrast}%) saturate(${formState.imageAdjustments.saturation}%)`,
      transform: `scale(${formState.imageAdjustments.scale / 100}) rotate(${formState.imageAdjustments.rotation}deg)`,
    }),
    [formState.imageAdjustments],
  );

  if (!open) {
    return null;
  }

  function updateField(key, value) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  function updateAdjustment(key, value) {
    setFormState((current) => ({
      ...current,
      imageAdjustments: {
        ...current.imageAdjustments,
        [key]: Number(value),
      },
    }));
  }

  function syncBody() {
    updateField("body", editorRef.current?.innerHTML ?? "");
  }

  function applyFormatting(action) {
    editorRef.current?.focus();

    if (action.command === "createLink") {
      const url = window.prompt("Enter URL");
      if (!url) {
        return;
      }
      document.execCommand("createLink", false, url);
      syncBody();
      return;
    }

    if (action.block) {
      document.execCommand("formatBlock", false, action.block);
      syncBody();
      return;
    }

    document.execCommand(action.command, false);
    syncBody();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-7xl overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--panel)] shadow-2xl shadow-black/30">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text)]">SEO and content editor</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">Create journals, landing pages, and search-ready content with metadata, categorization, and media controls.</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] p-2 text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        <form
          className="grid max-h-[calc(92vh-82px)] gap-0 overflow-y-auto lg:grid-cols-[1.1fr_0.9fr]"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(formState);
          }}
        >
          <div className="space-y-5 border-b border-[var(--border)] p-6 lg:border-b-0 lg:border-r">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                <span>Title</span>
                <input value={formState.title} onChange={(event) => updateField("title", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Slug</span>
                <input value={formState.slug} onChange={(event) => updateField("slug", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Author</span>
                <input value={formState.author} onChange={(event) => updateField("author", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Category</span>
                <SelectMenu
                  value={formState.category}
                  onChange={(nextValue) => updateField("category", nextValue)}
                  options={["Journal", "Campaign Journal", "Buying Guide", "Collection Landing", "SEO Article", "Newsroom"]}
                  fullWidth
                />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Classification</span>
                <SelectMenu
                  value={formState.classification}
                  onChange={(nextValue) => updateField("classification", nextValue)}
                  options={["Evergreen", "Seasonal", "Commercial", "Lifestyle", "Educational"]}
                  fullWidth
                />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Channel</span>
                <SelectMenu
                  value={formState.channel}
                  onChange={(nextValue) => updateField("channel", nextValue)}
                  options={["Blog", "Landing page", "Journal", "Campaign page", "Guide"]}
                  fullWidth
                />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Status</span>
                <SelectMenu
                  value={formState.status}
                  onChange={(nextValue) => updateField("status", nextValue)}
                  options={["Draft", "Scheduled", "Published", "Archived"]}
                  fullWidth
                />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Publish date</span>
                <input type="date" value={formState.publishDate} onChange={(event) => updateField("publishDate", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>SEO score</span>
                <input type="number" min="0" max="100" value={formState.seoScore} onChange={(event) => updateField("seoScore", Number(event.target.value))} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Read time</span>
                <input value={formState.readTime} onChange={(event) => updateField("readTime", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
            </div>

            <div className="grid gap-4">
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Meta title</span>
                <input value={formState.metaTitle} onChange={(event) => updateField("metaTitle", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Meta description</span>
                <textarea rows={3} value={formState.metaDescription} onChange={(event) => updateField("metaDescription", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Keywords</span>
                <input value={formState.keywords} onChange={(event) => updateField("keywords", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Excerpt</span>
                <textarea rows={3} value={formState.excerpt} onChange={(event) => updateField("excerpt", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-3">
                {formatActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => applyFormatting(action)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                    >
                      <Icon size={15} />
                      {action.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    editorRef.current?.focus();
                    document.execCommand("insertParagraph", false);
                    syncBody();
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                >
                  <Type size={15} />
                  Paragraph
                </button>
              </div>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncBody}
                className="min-h-[240px] rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] px-5 py-4 text-[15px] leading-7 text-[var(--text)] outline-none"
              />
            </div>
          </div>

          <div className="space-y-5 p-6">
            <div className="space-y-4 rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                <ImagePlus size={16} />
                Hero media and image adjustments
              </div>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Hero image URL</span>
                <input value={formState.heroImage} onChange={(event) => updateField("heroImage", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
              <input
                type="file"
                accept="image/*"
                className="block text-xs text-[var(--muted)] file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[var(--accent)] file:px-3 file:py-2 file:text-xs file:font-medium file:text-white"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) {
                    return;
                  }

                  const reader = new FileReader();
                  reader.onload = () => {
                    updateField("heroImage", String(reader.result ?? ""));
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Alt text</span>
                <input value={formState.altText} onChange={(event) => updateField("altText", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { key: "brightness", label: "Brightness", min: 60, max: 140 },
                  { key: "contrast", label: "Contrast", min: 60, max: 140 },
                  { key: "saturation", label: "Saturation", min: 60, max: 140 },
                  { key: "scale", label: "Zoom", min: 90, max: 125 },
                ].map((control) => (
                  <label key={control.key} className="space-y-2 text-sm text-[var(--muted)]">
                    <div className="flex items-center justify-between">
                      <span>{control.label}</span>
                      <span>{formState.imageAdjustments[control.key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={control.min}
                      max={control.max}
                      value={formState.imageAdjustments[control.key]}
                      onChange={(event) => updateAdjustment(control.key, event.target.value)}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>
                ))}
              </div>

              <label className="space-y-2 text-sm text-[var(--muted)]">
                <div className="flex items-center justify-between">
                  <span>Rotation</span>
                  <span>{formState.imageAdjustments.rotation}deg</span>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCw size={14} />
                  <input
                    type="range"
                    min="-15"
                    max="15"
                    value={formState.imageAdjustments.rotation}
                    onChange={(event) => updateAdjustment("rotation", event.target.value)}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              </label>

              <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--panel)]">
                {formState.heroImage ? (
                  <img src={formState.heroImage} alt={formState.altText || formState.title} className="h-56 w-full object-cover transition duration-300" style={imageStyle} />
                ) : (
                  <div className="flex h-56 items-center justify-center text-sm text-[var(--muted)]">Add a hero image to preview adjustments.</div>
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-5">
              <p className="text-sm font-medium text-[var(--text)]">Search snippet preview</p>
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4">
                <p className="text-xs text-emerald-300">{formState.slug ? `commerceiq.dev/${formState.slug}` : "commerceiq.dev/your-slug"}</p>
                <p className="mt-2 text-lg font-medium text-sky-300">{formState.metaTitle || formState.title || "Meta title preview"}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{formState.metaDescription || "Add a meta description to preview how this page may appear in search."}</p>
              </div>
              <label className="space-y-2 text-sm text-[var(--muted)]">
                <span>Internal notes</span>
                <textarea rows={4} value={formState.notes} onChange={(event) => updateField("notes", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none" />
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={onClose} className="cursor-pointer rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text)]">
                Cancel
              </button>
              <button type="submit" className="accent-button cursor-pointer rounded-2xl px-4 py-3 text-sm font-medium text-white">
                Save content
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
