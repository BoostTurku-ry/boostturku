"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { BLOG_TAG } from "@/lib/blog";
import { turkuDay } from "@/lib/dates";
import { fromHelsinkiInput } from "@/lib/helsinki-time";
import { SLUG_PATTERN } from "@/lib/slug";
import { createServiceClient, createUserClient } from "@/lib/supabase/server";

const ID = /^[0-9a-f-]{36}$/i;

export async function createPost() {
  const admin = await requireAdmin();
  const supabase = await createUserClient();
  const { data: row, error } = await supabase
    .from("posts")
    .insert({
      title: "Untitled post",
      slug: `untitled-${crypto.randomUUID().slice(0, 8)}`,
      author: admin.name && admin.name.length >= 2 ? admin.name : "Boost Turku",
    })
    .select("id")
    .single();
  if (error || !row) throw new Error(`Could not create the post: ${error?.message}`);
  redirect(`/admin/blog/${row.id}`);
}

export type SavePostState = {
  status: "idle" | "saved" | "error";
  message?: string;
  /** After a save: what the post is now, so the editor can update its buttons. */
  postStatus?: "draft" | "published";
  slug?: string;
  publishedAt?: string | null;
};

export async function savePost(_prev: SavePostState, data: FormData): Promise<SavePostState> {
  await requireAdmin();
  const id = String(data.get("id") ?? "");
  if (!ID.test(id)) return { status: "error", message: "This post couldn't be found. Reload the page." };

  const text = (name: string, max: number) => String(data.get(name) ?? "").trim().slice(0, max);
  const title = text("title", 200);
  const slug = text("slug", 120).toLowerCase();
  const excerpt = text("excerpt", 400);
  const body = String(data.get("body") ?? "").slice(0, 100000);
  const author = text("author", 120) || "Boost Turku";
  const coverUrl = text("cover_url", 1000);
  const coverAlt = text("cover_alt", 300);
  const intent = String(data.get("intent") ?? "save");
  const current = String(data.get("current_status")) === "published" ? "published" : "draft";
  const currentPublishedAt = text("current_published_at", 40) || null;
  const publishedOn = text("published_on", 10); // YYYY-MM-DD from the date input

  if (title.length < 3) return { status: "error", message: "Give the post a title." };
  if (!SLUG_PATTERN.test(slug)) return { status: "error", message: "The address can only use lowercase letters, numbers and hyphens." };
  if (author.length < 2) return { status: "error", message: "Add an author." };
  if (coverUrl && !/^https:\/\//.test(coverUrl)) return { status: "error", message: "The cover image address isn't valid." };

  const status = intent === "publish" ? "published" : intent === "unpublish" || intent === "draft" ? "draft" : current;

  // Keep the original time unless the date was changed; a new date is published at noon Finnish time.
  let publishedAt = currentPublishedAt;
  if (/^\d{4}-\d{2}-\d{2}$/.test(publishedOn)) {
    if (!currentPublishedAt || turkuDay(currentPublishedAt) !== publishedOn) publishedAt = fromHelsinkiInput(`${publishedOn}T12:00`);
  }
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();

  const supabase = await createUserClient();
  const { error } = await supabase
    .from("posts")
    .update({
      title,
      slug,
      excerpt,
      body,
      author,
      cover_url: coverUrl || null,
      cover_alt: coverAlt,
      status,
      published_at: publishedAt,
    })
    .eq("id", id);
  if (error) {
    if (error.code === "23505") return { status: "error", message: "Another post already uses this address. Change it and save again." };
    return { status: "error", message: `Couldn't save: ${error.message}` };
  }

  updateTag(BLOG_TAG);
  const message =
    intent === "publish" && current === "draft"
      ? "Published. It's live on the blog."
      : intent === "unpublish"
        ? "Unpublished. It's a draft again."
        : status === "published"
          ? "Saved. The live post is updated."
          : "Draft saved.";
  return { status: "saved", message, postStatus: status, slug, publishedAt };
}

export async function deletePost(data: FormData) {
  await requireAdmin();
  const id = String(data.get("id") ?? "");
  if (!ID.test(id)) return;
  const supabase = await createUserClient();
  await supabase.from("posts").delete().eq("id", id);
  updateTag(BLOG_TAG);
  redirect("/admin/blog");
}

export type UploadResult = { url: string } | { error: string };

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

/** Stores an image for a post (cover or inline) and returns its public address. */
export async function uploadBlogImage(data: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = data.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "No image was selected." };
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "Use a JPG, PNG, WebP or GIF image." };
  if (file.size > 4 * 1024 * 1024) return { error: "The image is too large. Keep it under 4 MB." };

  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image";
  const now = new Date();
  const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;

  const storage = createServiceClient().storage.from("blog");
  const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) return { error: `Upload failed: ${error.message}` };
  return { url: storage.getPublicUrl(path).data.publicUrl };
}
