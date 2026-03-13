import { Bold, ChevronDown, Globe, Heading2, Heading3, ImagePlus, Italic, Layers3, Link2, List, ListOrdered, Quote, RotateCw, Save, SearchCheck, Sparkles, Type, Underline } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "../components/Card";
import { CategoryPieChart, RevenueBarChart } from "../components/Charts";
import { DataTable } from "../components/DataTable";
import { SelectMenu } from "../components/SelectMenu";
import { StatusBadge } from "../components/StatusBadge";
import { useResource } from "../hooks/useResource";
import { paginate } from "../utils";

const pageSize = 6;

const blankDraft = {
  title: "",
  slug: "",
  author: "Aria Content",
  category: "Journal",
  classification: "Evergreen",
  channel: "Blog",
  status: "Draft",
  publishDate: "2026-03-11",
  seoScore: 80,
  readTime: "5 min",
  keywords: "",
  metaTitle: "",
  metaDescription: "",
  excerpt: "",
  body: "<p>Start your journal or landing page here...</p>",
  heroImage: "",
  altText: "",
  notes: "",
  imageAssets: [],
  imageAdjustments: {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    scale: 100,
    rotation: 0,
  },
};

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
  { icon: Type, label: "Paragraph", block: "P" },
];

function createDraft(item) {
  return {
    ...blankDraft,
    ...item,
    imageAssets: item?.imageAssets ?? [],
    imageAdjustments: {
      ...blankDraft.imageAdjustments,
      ...(item?.imageAdjustments ?? {}),
    },
  };
}

function stripHtml(value) {
  return String(value ?? "").replace(/<[^>]+>/g, "");
}

function articleImageStyle(adjustments) {
  return {
    filter: `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`,
    transform: `scale(${adjustments.scale / 100}) rotate(${adjustments.rotation}deg)`,
  };
}

function scoreChecks(draft) {
  return [
    { label: "Meta title", ok: draft.metaTitle.trim().length >= 20 },
    { label: "Meta description", ok: draft.metaDescription.trim().length >= 80 },
    { label: "Keywords", ok: draft.keywords.trim().length >= 8 },
    { label: "Excerpt", ok: draft.excerpt.trim().length >= 30 },
    { label: "Hero image", ok: Boolean(draft.heroImage) },
    { label: "Supporting images", ok: draft.imageAssets.length > 0 },
    { label: "Alt text", ok: draft.altText.trim().length >= 8 },
    { label: "Body content", ok: stripHtml(draft.body).trim().length >= 120 },
  ];
}

export function ContentPage() {
  const { items, loading, createItem, updateItem, deleteItem } = useResource("contentEntries", {
    singular: "Content entry",
    plural: "Content",
    primaryField: "title",
  });

  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(blankDraft);
  const [reviewOpen, setReviewOpen] = useState(true);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus = status === "All" || item.status === status;
      const matchesQuery =
        !normalized ||
        [item.title, item.slug, item.author, item.category, item.classification, item.keywords]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      return matchesStatus && matchesQuery;
    });
  }, [items, query, status]);

  const rows = paginate(filtered, page, pageSize);

  useEffect(() => {
    if (!items.length) {
      setSelectedId(null);
      setDraft(blankDraft);
      return;
    }

    const selected = items.find((item) => item.id === selectedId);
    if (selected) {
      setDraft(createDraft(selected));
      return;
    }

    setSelectedId(items[0].id);
    setDraft(createDraft(items[0]));
  }, [items, selectedId]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = draft.body || "";
    }
  }, [draft.body]);

  const summary = useMemo(() => {
    const published = items.filter((item) => item.status === "Published").length;
    const journals = items.filter((item) => item.category.includes("Journal")).length;
    const averageSeo = items.length ? Math.round(items.reduce((sum, item) => sum + Number(item.seoScore || 0), 0) / items.length) : 0;
    const mediaReady = items.filter((item) => item.heroImage).length;

    return { published, journals, averageSeo, mediaReady };
  }, [items]);

  const statusChartData = useMemo(
    () =>
      ["Draft", "Scheduled", "Published", "Archived"].map((entryStatus) => ({
        name: entryStatus,
        revenue: items.filter((item) => item.status === entryStatus).length,
      })),
    [items],
  );

  const categoryChartData = useMemo(() => {
    const counts = items.reduce((accumulator, item) => {
      accumulator[item.category] = (accumulator[item.category] || 0) + 1;
      return accumulator;
    }, {});

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [items]);

  const checks = useMemo(() => scoreChecks(draft), [draft]);
  const completedChecks = checks.filter((item) => item.ok).length;
  const assetPlacements = useMemo(
    () => [
      { value: "after-hero", label: "After hero" },
      { value: "after-intro", label: "After intro paragraph" },
      { value: "mid-article", label: "Mid article" },
      { value: "quote-break", label: "Near quote / break" },
      { value: "before-cta", label: "Before CTA" },
      { value: "sidebar", label: "Sidebar support" },
    ],
    [],
  );
  const groupedAssets = useMemo(
    () =>
      assetPlacements
        .map((placement) => ({
          ...placement,
          items: draft.imageAssets.filter((asset) => asset.placement === placement.value),
        }))
        .filter((group) => group.items.length > 0),
    [assetPlacements, draft.imageAssets],
  );

  function updateField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateAdjustment(key, value) {
    setDraft((current) => ({
      ...current,
      imageAdjustments: {
        ...current.imageAdjustments,
        [key]: Number(value),
      },
    }));
  }

  function syncBody() {
    setDraft((current) => ({
      ...current,
      body: editorRef.current?.innerHTML ?? "",
    }));
  }

  function updateAsset(assetId, key, value) {
    setDraft((current) => ({
      ...current,
      imageAssets: current.imageAssets.map((asset) => (asset.id === assetId ? { ...asset, [key]: value } : asset)),
    }));
  }

  function addImageAsset(payload) {
    const nextId = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setDraft((current) => ({
      ...current,
      imageAssets: [
        ...current.imageAssets,
        {
          id: nextId,
          title: "Supporting image",
          src: "",
          alt: "",
          caption: "",
          placement: "mid-article",
          layout: "full",
          width: "100",
          notes: "",
          ...payload,
        },
      ],
    }));
  }

  function removeAsset(assetId) {
    setDraft((current) => ({
      ...current,
      imageAssets: current.imageAssets.filter((asset) => asset.id !== assetId),
    }));
  }

  function insertAssetMarker(asset) {
    const marker = `<p>[Image: ${asset.title || asset.id} | ${asset.placement}]</p>`;
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, marker);
    syncBody();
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

  async function handleSave() {
    const payload = {
      ...draft,
      seoScore: Number(draft.seoScore || 0),
    };

    if (selectedId) {
      await updateItem(selectedId, payload);
      return;
    }

    const created = await createItem(payload);
    setSelectedId(created.id);
  }

  function handleNew() {
    setSelectedId(null);
    setDraft(createDraft(blankDraft));
  }

  function handleSelect(row) {
    setSelectedId(row.id);
    setDraft(createDraft(row));
  }

  function toggleReviewSection() {
    setReviewOpen((current) => !current);
  }

  function scrollToPreview() {
    previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div className="mb-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-[var(--muted)]">Published pieces</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.published}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Journal entries</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.journals}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Average SEO score</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.averageSeo}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Hero media ready</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text)]">{summary.mediaReady}</p>
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Card title="Publishing pipeline">
          <RevenueBarChart data={statusChartData} />
        </Card>
        <Card title="Category distribution">
          <CategoryPieChart data={categoryChartData.length ? categoryChartData : [{ name: "No content", value: 1 }]} />
        </Card>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.18fr_0.82fr]">
        <Card
          title="Content studio"
          action={
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={handleNew} className="cursor-pointer rounded-2xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--text)]">
                New draft
              </button>
              <button type="button" onClick={handleSave} className="accent-button inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-white">
                <Save size={16} />
                Save content
              </button>
            </div>
          }
        >
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                  <span>Title</span>
                  <input value={draft.title} onChange={(event) => updateField("title", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Slug</span>
                  <input value={draft.slug} onChange={(event) => updateField("slug", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Author</span>
                  <input value={draft.author} onChange={(event) => updateField("author", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Category</span>
                  <SelectMenu
                    value={draft.category}
                    onChange={(nextValue) => updateField("category", nextValue)}
                    options={["Journal", "Campaign Journal", "Buying Guide", "Collection Landing", "SEO Article", "Newsroom"]}
                  />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Classification</span>
                  <SelectMenu
                    value={draft.classification}
                    onChange={(nextValue) => updateField("classification", nextValue)}
                    options={["Evergreen", "Seasonal", "Commercial", "Lifestyle", "Educational"]}
                  />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Channel</span>
                  <SelectMenu
                    value={draft.channel}
                    onChange={(nextValue) => updateField("channel", nextValue)}
                    options={["Blog", "Landing page", "Journal", "Campaign page", "Guide"]}
                  />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Status</span>
                  <SelectMenu
                    value={draft.status}
                    onChange={(nextValue) => updateField("status", nextValue)}
                    options={["Draft", "Scheduled", "Published", "Archived"]}
                  />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Publish date</span>
                  <input type="date" value={draft.publishDate} onChange={(event) => updateField("publishDate", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>SEO score</span>
                  <input type="number" min="0" max="100" value={draft.seoScore} onChange={(event) => updateField("seoScore", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Read time</span>
                  <input value={draft.readTime} onChange={(event) => updateField("readTime", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
              </div>

              <div className="grid gap-4">
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Meta title</span>
                  <input value={draft.metaTitle} onChange={(event) => updateField("metaTitle", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Meta description</span>
                  <textarea rows={3} value={draft.metaDescription} onChange={(event) => updateField("metaDescription", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Keywords</span>
                  <input value={draft.keywords} onChange={(event) => updateField("keywords", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Excerpt</span>
                  <textarea rows={3} value={draft.excerpt} onChange={(event) => updateField("excerpt", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
                <label className="space-y-2 text-sm text-[var(--muted)]">
                  <span>Internal notes</span>
                  <textarea rows={3} value={draft.notes} onChange={(event) => updateField("notes", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                </label>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-3">
                  {toolbarActions.map((action) => {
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
                      document.execCommand("removeFormat", false);
                      syncBody();
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                  >
                    Clear
                  </button>
                </div>
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncBody}
                  className="min-h-[300px] rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] px-5 py-4 text-[15px] leading-7 text-[var(--text)] outline-none"
                />
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                  <ImagePlus size={16} />
                  Image tools
                </div>
                <div className="space-y-4">
                  <label className="space-y-2 text-sm text-[var(--muted)]">
                    <span>Hero image URL</span>
                    <input value={draft.heroImage} onChange={(event) => updateField("heroImage", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none" />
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
                    <input value={draft.altText} onChange={(event) => updateField("altText", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3 text-[var(--text)] outline-none" />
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
                          <span>{draft.imageAdjustments[control.key]}%</span>
                        </div>
                        <input
                          type="range"
                          min={control.min}
                          max={control.max}
                          value={draft.imageAdjustments[control.key]}
                          onChange={(event) => updateAdjustment(control.key, event.target.value)}
                          className="w-full accent-[var(--accent)]"
                        />
                      </label>
                    ))}
                  </div>

                  <label className="space-y-2 text-sm text-[var(--muted)]">
                    <div className="flex items-center justify-between">
                      <span>Rotation</span>
                      <span>{draft.imageAdjustments.rotation}deg</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <RotateCw size={14} />
                      <input
                        type="range"
                        min="-15"
                        max="15"
                        value={draft.imageAdjustments.rotation}
                        onChange={(event) => updateAdjustment("rotation", event.target.value)}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  </label>

                  <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--panel)]">
                    {draft.heroImage ? (
                      <img
                        src={draft.heroImage}
                        alt={draft.altText || draft.title}
                        className="h-64 w-full object-cover transition duration-300"
                        style={articleImageStyle(draft.imageAdjustments)}
                      />
                    ) : (
                      <div className="flex h-64 items-center justify-center text-sm text-[var(--muted)]">Add a hero image to use the image adjustment tools.</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">Supporting images and placement</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">Add multiple images, decide where they appear in the article, and control their layout.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addImageAsset({})}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--text)] transition hover:bg-[var(--panel)]"
                  >
                    <ImagePlus size={15} />
                    Add image
                  </button>
                </div>
                <div className="space-y-4">
                  {draft.imageAssets.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
                      Add supporting images for paragraph breaks, side visuals, galleries, or CTA sections.
                    </div>
                  ) : (
                    draft.imageAssets.map((asset, index) => (
                      <div key={asset.id} className="rounded-[26px] border border-[var(--border)] bg-[var(--panel)] p-4">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-[var(--text)]}">Image block {index + 1}</p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => insertAssetMarker(asset)}
                              className="cursor-pointer rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--text)] transition hover:bg-[var(--panel-2)]"
                            >
                              Insert marker
                            </button>
                            <button
                              type="button"
                              onClick={() => removeAsset(asset.id)}
                              className="cursor-pointer rounded-xl border border-rose-400/20 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/10"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          <label className="space-y-2 text-sm text-[var(--muted)]">
                            <span>Title</span>
                            <input value={asset.title} onChange={(event) => updateAsset(asset.id, "title", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)]">
                            <span>Placement</span>
                            <SelectMenu
                              value={asset.placement}
                              onChange={(nextValue) => updateAsset(asset.id, "placement", nextValue)}
                              options={assetPlacements}
                            />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                            <span>Image URL</span>
                            <input value={asset.src} onChange={(event) => updateAsset(asset.id, "src", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                            <span>Upload image</span>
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
                                  updateAsset(asset.id, "src", String(reader.result ?? ""));
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)]">
                            <span>Layout</span>
                            <SelectMenu
                              value={asset.layout}
                              onChange={(nextValue) => updateAsset(asset.id, "layout", nextValue)}
                              options={[
                                { value: "full", label: "Full width" },
                                { value: "left", label: "Float left" },
                                { value: "right", label: "Float right" },
                                { value: "split", label: "Split with text" },
                                { value: "gallery", label: "Gallery tile" },
                              ]}
                            />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)]">
                            <span>Width %</span>
                            <input value={asset.width} onChange={(event) => updateAsset(asset.id, "width", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                            <span>Alt text</span>
                            <input value={asset.alt} onChange={(event) => updateAsset(asset.id, "alt", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                            <span>Caption</span>
                            <input value={asset.caption} onChange={(event) => updateAsset(asset.id, "caption", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                          <label className="space-y-2 text-sm text-[var(--muted)] md:col-span-2">
                            <span>Placement notes</span>
                            <textarea rows={2} value={asset.notes} onChange={(event) => updateAsset(asset.id, "notes", event.target.value)} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3 text-[var(--text)] outline-none" />
                          </label>
                        </div>
                        <div className="mt-4 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--panel-2)]">
                          {asset.src ? <img src={asset.src} alt={asset.alt || asset.title} className="h-40 w-full object-cover" /> : <div className="flex h-40 items-center justify-center text-sm text-[var(--muted)]">Image preview</div>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)] p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                  <Sparkles size={16} />
                  SEO and publishing checks
                </div>
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4">
                  <p className="text-xs text-emerald-300">{draft.slug ? `commerceiq.dev/${draft.slug}` : "commerceiq.dev/your-slug"}</p>
                  <p className="mt-2 text-lg font-medium text-sky-300">{draft.metaTitle || draft.title || "Meta title preview"}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{draft.metaDescription || "Add a meta description to preview search appearance."}</p>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {checks.map((check) => (
                    <div key={check.label} className="rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4">
                      <p className="text-sm font-medium text-[var(--text)]">{check.label}</p>
                      <p className={`mt-2 text-sm ${check.ok ? "text-emerald-300" : "text-amber-300"}`}>{check.ok ? "Ready" : "Needs work"}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4">
                  <p className="text-sm font-medium text-[var(--text)]">Completion</p>
                  <p className="mt-2 text-2xl font-semibold text-[var(--text)]">{completedChecks}/{checks.length}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">This studio now keeps SEO fields, categorization, journaling, and image controls visible on the page.</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <div ref={previewRef}>
          <Card title="Live page preview">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--panel-2)]">
                {draft.heroImage ? (
                  <img
                    src={draft.heroImage}
                    alt={draft.altText || draft.title}
                    className="h-56 w-full object-cover"
                    style={articleImageStyle(draft.imageAdjustments)}
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center text-sm text-[var(--muted)]">Hero preview</div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge value={draft.status} />
                <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{draft.channel}</span>
              </div>
              <h3 className="text-2xl font-semibold text-[var(--text)]">{draft.title || "Untitled content piece"}</h3>
              <p className="text-sm leading-7 text-[var(--muted)]">{draft.excerpt || "Write an excerpt to describe the piece and support social/search previews."}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Classification</p>
                  <p className="mt-3 text-sm text-[var(--text)]">{draft.category}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{draft.classification}</p>
                </div>
                <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Metadata</p>
                  <p className="mt-3 text-sm text-[var(--text)]">{draft.readTime} read</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">SEO score {draft.seoScore}</p>
                </div>
              </div>
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4 text-sm leading-7 text-[var(--muted)]">
                {stripHtml(draft.body).slice(0, 420) || "Start writing in the editor to preview the content here."}
              </div>
              {draft.imageAssets.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Supporting media layout</p>
                  {draft.imageAssets.map((asset) => (
                    <div key={asset.id} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--text)]">{assetPlacements.find((entry) => entry.value === asset.placement)?.label || asset.placement}</span>
                        <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{asset.layout}</span>
                        <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{asset.width}%</span>
                      </div>
                      <div className="mt-3 grid gap-3 md:grid-cols-[0.42fr_0.58fr]">
                        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                          {asset.src ? <img src={asset.src} alt={asset.alt || asset.title} className="h-32 w-full object-cover" /> : <div className="flex h-32 items-center justify-center text-sm text-[var(--muted)]">No image</div>}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--text)]">{asset.title}</p>
                          <p className="mt-1 text-sm text-[var(--muted)]">{asset.caption || "No caption yet."}</p>
                          <p className="mt-2 text-xs text-[var(--muted)]">{asset.notes || "No placement notes yet."}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          </div>

          <Card title="Editorial workflow">
            <div className="space-y-3">
              {[
                { icon: SearchCheck, title: "Search intent", text: "Build each piece around one clear search target and a supporting keyword cluster." },
                { icon: Layers3, title: "Categorization", text: "Classify journals, guides, landing pages, and commercial content so the library stays usable." },
                { icon: Globe, title: "SEO hygiene", text: "Keep meta title, description, slug, alt text, and excerpt complete before publishing." },
                { icon: ImagePlus, title: "Media editing", text: "Adjust brightness, contrast, saturation, zoom, and rotation before final review." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-3xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-2xl bg-[var(--accent-soft)] p-2 text-[var(--text)]">
                        <Icon size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text)]">{item.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.text}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Card
        className="mb-5"
        title="Pre-publish review"
        action={
          <button
            type="button"
            onClick={toggleReviewSection}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]"
          >
            <span>{reviewOpen ? "Collapse" : "Expand"}</span>
            <ChevronDown size={18} className={`transition-transform duration-300 ${reviewOpen ? "rotate-180" : ""}`} />
          </button>
        }
      >
        <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${reviewOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <section className="space-y-5">
                    <div className="overflow-hidden rounded-[30px] border border-[var(--border)] bg-[var(--panel-2)]">
                      {draft.heroImage ? (
                        <img src={draft.heroImage} alt={draft.altText || draft.title} className="h-80 w-full object-cover" style={articleImageStyle(draft.imageAdjustments)} />
                      ) : (
                        <div className="flex h-80 items-center justify-center text-sm text-[var(--muted)]">Hero image review area</div>
                      )}
                    </div>

                    <article className="rounded-[30px] border border-[var(--border)] bg-[var(--panel)] p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={draft.status} />
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--text)]">{draft.category}</span>
                        <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{draft.classification}</span>
                        <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{draft.channel}</span>
                      </div>
                      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[var(--text)]">{draft.title || "Untitled journal"}</h1>
                      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
                        <span>{draft.author || "No author"}</span>
                        <span>{draft.publishDate || "No publish date"}</span>
                        <span>{draft.readTime || "No read time"}</span>
                        <span>SEO {draft.seoScore}</span>
                      </div>
                      <p className="mt-5 text-lg leading-8 text-[var(--muted)]">{draft.excerpt || "Add an excerpt to review the article introduction."}</p>
                      <div className="prose prose-invert mt-8 max-w-none text-[var(--text)]" dangerouslySetInnerHTML={{ __html: draft.body || "<p>Start writing to review the full journal body here.</p>" }} />
                    </article>
            </section>

            {groupedAssets.length > 0 && (
              <section className="space-y-4">
                      {groupedAssets.map((group) => (
                        <section key={group.value} className="rounded-[30px] border border-[var(--border)] bg-[var(--panel)] p-5">
                          <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-[var(--text)]">{group.label}</p>
                              <p className="mt-1 text-sm text-[var(--muted)]">Review how these supporting images are intended to appear in the final journal.</p>
                            </div>
                            <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{group.items.length} assets</span>
                          </div>
                          <div className="grid gap-4 lg:grid-cols-2">
                            {group.items.map((asset) => (
                              <div key={asset.id} className="overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--panel-2)]">
                                {asset.src ? <img src={asset.src} alt={asset.alt || asset.title} className="h-48 w-full object-cover" /> : <div className="flex h-48 items-center justify-center text-sm text-[var(--muted)]">No image selected</div>}
                                <div className="p-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--text)]">{asset.layout}</span>
                                    <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-[var(--muted)]">{asset.width}% width</span>
                                  </div>
                                  <p className="mt-3 text-sm font-medium text-[var(--text)]">{asset.title}</p>
                                  <p className="mt-2 text-sm text-[var(--muted)]">{asset.caption || "No caption yet."}</p>
                                  <p className="mt-2 text-xs text-[var(--muted)]">{asset.notes || "No placement notes yet."}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      ))}
              </section>
            )}
          </div>

          <div className="space-y-5">
            <section className="rounded-[30px] border border-[var(--border)] bg-[var(--panel)] p-5">
              <p className="text-sm font-medium text-[var(--text)]">Search result preview</p>
              <div className="mt-4 rounded-[24px] border border-[var(--border)] bg-[var(--panel-2)] p-4">
                <p className="text-xs text-emerald-300">{draft.slug ? `commerceiq.dev/${draft.slug}` : "commerceiq.dev/your-slug"}</p>
                <p className="mt-2 text-lg font-medium text-sky-300">{draft.metaTitle || draft.title || "Meta title preview"}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{draft.metaDescription || "Meta description preview appears here before publishing."}</p>
              </div>
            </section>

            <section className="rounded-[30px] border border-[var(--border)] bg-[var(--panel)] p-5">
              <p className="text-sm font-medium text-[var(--text)]">Publishing checklist</p>
              <div className="mt-4 space-y-3">
                {checks.map((check) => (
                  <div key={check.label} className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-3">
                    <span className="text-sm text-[var(--text)]">{check.label}</span>
                    <span className={`text-sm ${check.ok ? "text-emerald-300" : "text-amber-300"}`}>{check.ok ? "Ready" : "Fix"}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[30px] border border-[var(--border)] bg-[var(--panel)] p-5">
              <p className="text-sm font-medium text-[var(--text)]">Final metadata review</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <p className="text-[var(--muted)]">Keywords</p>
                  <p className="mt-2 text-[var(--text)]">{draft.keywords || "No keywords added."}</p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <p className="text-[var(--muted)]">Hero alt text</p>
                  <p className="mt-2 text-[var(--text)]">{draft.altText || "No alt text added."}</p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] p-4">
                  <p className="text-[var(--muted)]">Internal notes</p>
                  <p className="mt-2 text-[var(--text)]">{draft.notes || "No internal notes."}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
          </div>
        </div>
      </Card>

      <DataTable
        title="Editorial library"
        rows={rows}
        loading={loading}
        page={page}
        totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
        onPageChange={setPage}
        onAdd={handleNew}
        addLabel="Create article"
        onEditRow={handleSelect}
        onDeleteRow={deleteItem}
        toolbar={
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search title, keyword, author..."
              className="h-11 w-[250px] rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
            />
            <SelectMenu
              value={status}
              onChange={(nextValue) => {
                setStatus(nextValue);
                setPage(1);
              }}
              options={["All", "Draft", "Scheduled", "Published", "Archived"]}
            />
          </div>
        }
        columns={[
          {
            key: "title",
            label: "Title",
            render: (value, row) => (
              <button type="button" onClick={() => handleSelect(row)} className="flex cursor-pointer items-center gap-3 text-left">
                <div className="h-12 w-16 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)]">
                  {row.heroImage ? <img src={row.heroImage} alt={row.altText || value} className="h-full w-full object-cover" /> : null}
                </div>
                <div>
                  <p>{value}</p>
                  <p className="text-xs text-[var(--muted)]">{row.slug}</p>
                </div>
              </button>
            ),
          },
          {
            key: "category",
            label: "Structure",
            render: (value, row) => (
              <div>
                <p>{value}</p>
                <p className="text-xs text-[var(--muted)]">{row.classification}</p>
              </div>
            ),
          },
          { key: "author", label: "Author" },
          { key: "seoScore", label: "SEO", render: (value) => `${value}/100` },
          { key: "status", label: "Status", render: (value) => <StatusBadge value={value} /> },
          { key: "publishDate", label: "Publish" },
          { key: "notes", label: "Notes", render: (value) => <span className="text-[var(--muted)]">{value}</span> },
        ]}
      />

    </>
  );
}
