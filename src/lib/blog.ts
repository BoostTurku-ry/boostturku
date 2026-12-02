import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasDatabase } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

/** Cache tag for everything the public blog shows. Admin actions call updateTag() with it. */
export const BLOG_TAG = "blog-posts";

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover_url: string | null;
  cover_alt: string;
  author: string;
  published_at: string;
};

export type Post = PostSummary & { body: string };

const SUMMARY_FIELDS = "id, slug, title, excerpt, cover_url, cover_alt, author, published_at";

/** Published posts, newest first, without their text. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheTag(BLOG_TAG);
  if (!hasDatabase()) return [];
  const { data, error } = await createServiceClient()
    .from("posts")
    .select(SUMMARY_FIELDS)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(500)
    .returns<PostSummary[]>();
  // Saving in the admin refreshes this right away; a failed fetch is only cached briefly.
  if (error) {
    console.error("[blog] posts", error.message);
    cacheLife("minutes");
  } else cacheLife("days");
  return data ?? [];
}

/** One published post by its address, or null. */
export async function getPublishedPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(BLOG_TAG);
  if (!hasDatabase()) return null;
  const { data, error } = await createServiceClient()
    .from("posts")
    .select(`${SUMMARY_FIELDS}, body`)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<Post>();
  if (error) {
    console.error("[blog] post", error.message);
    cacheLife("minutes");
  } else cacheLife("days");
  return data ?? null;
}
