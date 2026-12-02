import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard, PostCover, PostMeta } from "@/components/sections/blog/PostCard";
import { JoinSection } from "@/components/sections/shared/JoinSection";
import { Container } from "@/components/ui/Container";
import { getPublishedPost, getPublishedPosts } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  // Cache Components needs at least one entry; other posts render on their first visit.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "welcome" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt || undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt || undefined,
      publishedTime: post.published_at,
      authors: [post.author],
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  const more = (await getPublishedPosts()).filter((p) => p.id !== post.id).slice(0, 3);
  // Lazy-load images in the text; the cover above them loads first.
  const html = renderMarkdown(post.body).replaceAll("<img ", '<img loading="lazy" decoding="async" ');

  return (
    <>
      <article className="pt-36 pb-14 sm:pt-40 sm:pb-20">
        <Container size="narrow">
          <Link href="/blog" className="mb-6 inline-block text-sm text-ink-muted transition-colors hover:text-ink">
            ← All posts
          </Link>
          <h1 className="heading text-balance text-[clamp(2.25rem,4.6vw,3.5rem)] leading-[1.05] text-ink">{post.title}</h1>
          <PostMeta post={post} className="mt-5" />
        </Container>

        {post.cover_url && (
          <Container className="mt-10 sm:mt-12">
            <PostCover post={post} preload sizes="(min-width: 1152px) 1088px, 95vw" className="aspect-[16/9] rounded-3xl" />
          </Container>
        )}

        <Container size="narrow" className="mt-10 sm:mt-12">
          <div className="prose-boost" dangerouslySetInnerHTML={{ __html: html }} />
        </Container>
      </article>

      {more.length > 0 && (
        <section className="border-t border-line bg-surface py-14 sm:py-20">
          <Container size="wide">
            <div className="flex items-end justify-between gap-6">
              <h2 className="heading text-[2rem] text-ink sm:text-4xl">More from the blog</h2>
              <Link href="/blog" className="shrink-0 text-sm font-medium text-ink hover:text-boost">
                All posts →
              </Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <div className="pt-14 sm:pt-20">
        <JoinSection />
      </div>
    </>
  );
}
