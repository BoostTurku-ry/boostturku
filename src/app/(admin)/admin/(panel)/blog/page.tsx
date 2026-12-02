import { Add01Icon, ArrowRight01Icon, News01Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SubmitButton } from "@/components/admin/FormButtons";
import { AdminHeader, Card, CardHeader, Count, Empty, Icon, List, Skeleton, Status, formatDate } from "@/components/admin/ui";
import { createPost } from "@/lib/admin/blog-actions";
import { listPosts, type AdminPostRow } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Blog" };

export default function BlogAdminPage() {
  return (
    <>
      <AdminHeader
        title="Blog"
        intro="Posts on boostturku.com/blog. Start a draft, write it, and publish when it's ready."
        action={
          <form action={createPost}>
            <SubmitButton variant="primary" size="md">
              <Icon icon={Add01Icon} />
              New post
            </SubmitButton>
          </form>
        }
      />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Posts />
      </Suspense>
    </>
  );
}

async function Posts() {
  const posts = await listPosts();
  const drafts = posts.filter((p) => p.status === "draft");
  const published = posts.filter((p) => p.status === "published");

  if (posts.length === 0) {
    return (
      <Card>
        <Empty icon={News01Icon} title="No posts yet">
          Write the first one with New post.
        </Empty>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {drafts.length > 0 && <PostList title="Drafts" posts={drafts} />}
      {published.length > 0 && <PostList title="Published" posts={published} />}
    </div>
  );
}

function PostList({ title, posts }: { title: string; posts: AdminPostRow[] }) {
  return (
    <Card as="section">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            {title} <Count>{posts.length}</Count>
          </span>
        }
      />
      <List>
        {posts.map((p) => (
          <li key={p.id}>
            <Link
              href={`/admin/blog/${p.id}`}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-canvas/60 md:grid-cols-[minmax(0,1fr)_8rem_7rem_1rem]"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">{p.title}</span>
                <span className="block truncate text-xs text-ink-muted">{p.author}</span>
              </span>
              <span className="justify-self-end md:justify-self-start">
                {p.status === "published" ? <Status tone="good">Published</Status> : <Status tone="muted">Draft</Status>}
              </span>
              <span className="text-[13px] text-ink-muted tabular-nums">
                {p.published_at ? formatDate(p.published_at) : `Edited ${formatDate(p.updated_at)}`}
              </span>
              <Icon icon={ArrowRight01Icon} className="hidden text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink md:block" />
            </Link>
          </li>
        ))}
      </List>
    </Card>
  );
}
