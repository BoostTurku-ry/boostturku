import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostEditor } from "@/components/admin/PostEditor";
import { AdminHeader, Skeleton } from "@/components/admin/ui";
import { getAdminPost } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  return (
    <>
      <AdminHeader back={{ href: "/admin/blog", label: "Blog" }} title="Edit post" />
      <Suspense fallback={<Skeleton rows={10} />}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/blog/[id]">["params"] }) {
  const { id } = await params;
  const post = await getAdminPost(id);
  if (!post) notFound();
  // Keyed by id so moving between posts starts a fresh editor.
  return <PostEditor key={post.id} post={post} />;
}
