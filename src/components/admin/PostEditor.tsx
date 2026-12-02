"use client";

import {
  Delete02Icon,
  Heading02Icon,
  Heading03Icon,
  Image01Icon,
  ImageUpload01Icon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link01Icon,
  LinkSquare02Icon,
  QuoteDownIcon,
  TextBoldIcon,
  TextItalicIcon,
} from "@hugeicons/core-free-icons";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Card, CardHeader, Field, Icon, Status, buttonClass, inputClass, textareaClass, type IconSvgElement } from "@/components/admin/ui";
import { deletePost, savePost, uploadBlogImage, type SavePostState } from "@/lib/admin/blog-actions";
import type { AdminPost } from "@/lib/admin/data";
import { cn } from "@/lib/cn";
import { turkuDay } from "@/lib/dates";
import { renderMarkdown } from "@/lib/markdown";
import { slugify } from "@/lib/slug";

/** Shrinks photos in the browser before upload (long side 2000px), so uploads stay small and fast. GIFs are left alone. */
async function shrinkImage(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 800_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  if (!blob) return file;
  const ext = blob.type === "image/webp" ? "webp" : "png";
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + `.${ext}`, { type: blob.type });
}

async function upload(file: File): Promise<string> {
  const data = new FormData();
  data.set("file", await shrinkImage(file));
  const result = await uploadBlogImage(data);
  if ("error" in result) throw new Error(result.error);
  return result.url;
}

type Edit = { value: string; start: number; end: number };

type ToolKey = "bold" | "italic" | "h2" | "h3" | "quote" | "bullets" | "numbers" | "link" | "image";

const TOOLS: { key: ToolKey; label: string; icon: IconSvgElement; shortcut?: string }[] = [
  { key: "bold", label: "Bold", icon: TextBoldIcon, shortcut: "Ctrl+B" },
  { key: "italic", label: "Italic", icon: TextItalicIcon, shortcut: "Ctrl+I" },
  { key: "h2", label: "Heading", icon: Heading02Icon },
  { key: "h3", label: "Subheading", icon: Heading03Icon },
  { key: "quote", label: "Quote", icon: QuoteDownIcon },
  { key: "bullets", label: "Bulleted list", icon: LeftToRightListBulletIcon },
  { key: "numbers", label: "Numbered list", icon: LeftToRightListNumberIcon },
  { key: "link", label: "Link", icon: Link01Icon, shortcut: "Ctrl+K" },
  { key: "image", label: "Image", icon: Image01Icon },
];

export function PostEditor({ post }: { post: AdminPost }) {
  const [state, action, pending] = useActionState<SavePostState, FormData>(savePost, { status: "idle" });
  const status = state.postStatus ?? post.status;
  const publishedAt = state.publishedAt !== undefined ? state.publishedAt : post.published_at;

  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  // New drafts follow the title until someone edits the address by hand.
  const [slugLocked, setSlugLocked] = useState(post.status === "published" || !post.slug.startsWith("untitled-"));
  const [body, setBody] = useState(post.body);
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [cover, setCover] = useState(post.cover_url ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);

  // Ask before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const message = pending ? "Saving…" : uploading ? uploading : dirty ? "Unsaved changes" : state.message;

  /* ---------- Text editing helpers ---------- */

  function edit(fn: (value: string, start: number, end: number) => Edit) {
    const el = textarea.current;
    if (!el) return;
    const next = fn(el.value, el.selectionStart, el.selectionEnd);
    setBody(next.value);
    setDirty(true);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.start, next.end);
    });
  }

  /** Wraps the selection, e.g. **bold**. With nothing selected, inserts a placeholder and selects it. */
  const wrap = (before: string, after: string, placeholder: string) =>
    edit((v, s, e) => {
      const inner = v.slice(s, e) || placeholder;
      return { value: v.slice(0, s) + before + inner + after + v.slice(e), start: s + before.length, end: s + before.length + inner.length };
    });

  /** Adds a prefix to every selected line, e.g. "## " or "- ". */
  const prefixLines = (prefix: string | ((i: number) => string)) =>
    edit((v, s, e) => {
      const lineStart = v.lastIndexOf("\n", s - 1) + 1;
      const block = v.slice(lineStart, e);
      const lines = block.split("\n").map((line, i) => (typeof prefix === "string" ? prefix : prefix(i)) + line.replace(/^(#{1,6} |> |- |\d+\. )/, ""));
      const replaced = lines.join("\n");
      return { value: v.slice(0, lineStart) + replaced + v.slice(e), start: lineStart, end: lineStart + replaced.length };
    });

  const insert = (text: string, selectFrom = text.length, selectTo = selectFrom) =>
    edit((v, s, e) => {
      // Images go on their own paragraph.
      const needsBreak = s > 0 && !v.slice(0, s).endsWith("\n\n") && text.startsWith("![");
      const lead = needsBreak ? (v.slice(0, s).endsWith("\n") ? "\n" : "\n\n") : "";
      return { value: v.slice(0, s) + lead + text + v.slice(e), start: s + lead.length + selectFrom, end: s + lead.length + selectTo };
    });

  async function insertImages(files: File[]) {
    setUploadError(null);
    for (const file of files.filter((f) => f.type.startsWith("image/"))) {
      setUploading(`Uploading ${file.name}…`);
      try {
        const url = await upload(file);
        const alt = "Describe the image";
        insert(`![${alt}](${url})\n\n`, 2, 2 + alt.length);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "Upload failed.");
      }
    }
    setUploading(null);
  }

  async function changeCover(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading("Uploading the cover…");
    try {
      setCover(await upload(file));
      setDirty(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    }
    setUploading(null);
  }

  const insertLink = () =>
    edit((v, s, e) => {
      const text = v.slice(s, e) || "link text";
      const out = `[${text}](https://)`;
      // Select the address part so it can be pasted over.
      const urlStart = s + text.length + 3;
      return { value: v.slice(0, s) + out + v.slice(e), start: urlStart, end: urlStart + 8 };
    });

  function runTool(key: ToolKey) {
    if (key === "bold") wrap("**", "**", "bold text");
    else if (key === "italic") wrap("_", "_", "italic text");
    else if (key === "h2") prefixLines("## ");
    else if (key === "h3") prefixLines("### ");
    else if (key === "quote") prefixLines("> ");
    else if (key === "bullets") prefixLines("- ");
    else if (key === "numbers") prefixLines((i) => `${i + 1}. `);
    else if (key === "link") insertLink();
    else imageInput.current?.click();
  }

  const isPublished = status === "published";

  return (
    <form
      onChange={() => setDirty(true)}
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const data = new FormData(event.currentTarget, submitter);
        setDirty(false);
        startTransition(() => action(data));
      }}
      className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]"
    >
      <input type="hidden" name="id" value={post.id} />
      <input type="hidden" name="current_status" value={status} />
      <input type="hidden" name="current_published_at" value={publishedAt ?? ""} />
      <input type="hidden" name="cover_url" value={cover} />

      {/* Main column: title and text */}
      <div className="min-w-0 space-y-6">
        <Card as="section">
          <div className="px-5 pt-5">
            <label className="sr-only" htmlFor="post-title">
              Title
            </label>
            <input
              id="post-title"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugLocked) setSlug(slugify(e.target.value) || slug);
              }}
              required
              placeholder="Post title"
              className="heading w-full bg-transparent text-2xl text-ink outline-none placeholder:text-ink-muted/60 sm:text-3xl"
            />
          </div>

          {/* Toolbar and write/preview switch */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-line bg-canvas/50 px-3 py-1.5">
            <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Formatting">
              {TOOLS.map((tool) => (
                <button
                  key={tool.key}
                  type="button"
                  disabled={tab === "preview"}
                  onClick={() => runTool(tool.key)}
                  title={tool.shortcut ? `${tool.label} (${tool.shortcut})` : tool.label}
                  aria-label={tool.label}
                  className="grid size-8 place-items-center rounded-md text-ink-soft transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:opacity-35"
                >
                  <Icon icon={tool.icon} size={17} />
                </button>
              ))}
            </div>
            <div className="flex rounded-lg bg-ink/[0.05] p-0.5 text-[13px]">
              {(["write", "preview"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  aria-pressed={tab === t}
                  className={cn("h-7 rounded-md px-3 capitalize transition-colors", tab === t ? "bg-panel font-medium text-ink shadow-sm" : "text-ink-muted hover:text-ink")}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <textarea
            ref={textarea}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (!(e.ctrlKey || e.metaKey)) return;
              const tool = ({ b: "bold", i: "italic", k: "link" } as const)[e.key.toLowerCase() as "b" | "i" | "k"];
              if (tool) {
                e.preventDefault();
                runTool(tool);
              }
            }}
            onPaste={(e) => {
              const files = [...e.clipboardData.files];
              if (files.some((f) => f.type.startsWith("image/"))) {
                e.preventDefault();
                void insertImages(files);
              }
            }}
            onDrop={(e) => {
              const files = [...e.dataTransfer.files];
              if (files.length) {
                e.preventDefault();
                void insertImages(files);
              }
            }}
            placeholder={"Write the post here.\n\nUse the toolbar for headings, lists and links, or paste and drop images straight in."}
            className={cn(
              "block min-h-[32rem] w-full resize-y bg-transparent px-5 py-4 text-[15px] leading-7 text-ink outline-none placeholder:text-ink-muted/70",
              tab === "preview" && "hidden",
            )}
          />
          {tab === "preview" && (
            <div className="min-h-[32rem] px-5 py-6">
              {body.trim() ? (
                <div className="prose-boost max-w-2xl" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
              ) : (
                <p className="text-sm text-ink-muted">Nothing to preview yet.</p>
              )}
            </div>
          )}
          <input
            ref={imageInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => {
              void insertImages([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
          <p className="border-t border-line px-5 py-2.5 text-xs text-ink-muted">
            Formatting uses Markdown: **bold**, _italic_, ## heading, - list, [link](https://…). Images are resized before upload.
          </p>
        </Card>
      </div>

      {/* Sidebar: publishing, details and cover */}
      <div className="space-y-6 xl:sticky xl:top-6">
        <Card as="section">
          <CardHeader title="Publishing" action={isPublished ? <Status tone="good">Published</Status> : <Status tone="muted">Draft</Status>} />
          <div className="space-y-4 px-5 py-4">
            <Field label="Publish date" hint={isPublished ? "Shown on the post. Change it to backdate." : "Leave empty to use the day you publish."}>
              <input key={publishedAt ?? "none"} type="date" name="published_on" defaultValue={publishedAt ? turkuDay(publishedAt) : ""} className={inputClass} />
            </Field>
            <div className="flex flex-wrap gap-2">
              {isPublished ? (
                <>
                  <button type="submit" name="intent" value="save" disabled={pending} className={buttonClass("primary")}>
                    Save changes
                  </button>
                  <button type="submit" name="intent" value="unpublish" disabled={pending} className={buttonClass("secondary")}>
                    Unpublish
                  </button>
                </>
              ) : (
                <>
                  <button type="submit" name="intent" value="publish" disabled={pending} className={buttonClass("primary")}>
                    Publish
                  </button>
                  <button type="submit" name="intent" value="draft" disabled={pending} className={buttonClass("secondary")}>
                    Save draft
                  </button>
                </>
              )}
            </div>
            <p aria-live="polite" className={cn("min-h-5 text-[13px]", state.status === "error" && !dirty && !pending ? "text-boost" : "text-ink-muted")}>
              {uploadError ?? message}
            </p>
            {isPublished && (
              <a href={`/blog/${state.slug ?? post.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink hover:text-boost">
                <Icon icon={LinkSquare02Icon} size={15} />
                View the post
              </a>
            )}
          </div>
        </Card>

        <Card as="section">
          <CardHeader title="Details" />
          <div className="space-y-4 px-5 py-4">
            <Field label="Address" hint={`boostturku.com/blog/${slug || "…"}`}>
              <input
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                }}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Author">
              <input name="author" defaultValue={post.author} required className={inputClass} />
            </Field>
            <Field label="Excerpt" hint={`Shown on the blog list and when the link is shared. ${excerpt.length}/300`}>
              <textarea name="excerpt" rows={3} maxLength={300} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={textareaClass} />
            </Field>
          </div>
        </Card>

        <Card as="section">
          <CardHeader title="Cover image" />
          <div className="space-y-3 px-5 py-4">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded file
              <img src={cover} alt="" className="aspect-[16/10] w-full rounded-lg border border-line object-cover" />
            ) : (
              <button
                type="button"
                onClick={() => coverInput.current?.click()}
                className="grid aspect-[16/10] w-full place-items-center rounded-lg border border-dashed border-line text-[13px] text-ink-muted transition-colors hover:border-ink/30 hover:text-ink"
              >
                <span className="flex flex-col items-center gap-1.5">
                  <Icon icon={ImageUpload01Icon} size={20} />
                  Add a cover image
                </span>
              </button>
            )}
            {cover && (
              <div className="flex gap-2">
                <button type="button" onClick={() => coverInput.current?.click()} className={buttonClass("secondary", "sm")}>
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCover("");
                    setDirty(true);
                  }}
                  className={buttonClass("ghost", "sm")}
                >
                  Remove
                </button>
              </div>
            )}
            <Field label="Image description" hint="For screen readers. Describe what's in the photo.">
              <input name="cover_alt" defaultValue={post.cover_alt} className={inputClass} />
            </Field>
            <input
              ref={coverInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                void changeCover(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </Card>

        <button
          type="button"
          onClick={() => {
            if (!window.confirm(`Delete "${title}" permanently? This can't be undone.`)) return;
            const data = new FormData();
            data.set("id", post.id);
            setDirty(false);
            startTransition(() => deletePost(data));
          }}
          className={cn(buttonClass("ghost", "sm"), "text-ink-muted hover:bg-boost-soft hover:text-boost")}
        >
          <Icon icon={Delete02Icon} size={15} />
          Delete post
        </button>
      </div>
    </form>
  );
}
