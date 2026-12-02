import type { Metadata } from "next";
import Link from "next/link";
import { PostCard, PostCover, PostMeta } from "@/components/sections/blog/PostCard";
import { Container } from "@/components/ui/Container";
import { getPublishedPosts, type PostSummary } from "@/lib/blog";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Blog",
  description: "Program recaps, founder stories and news from Boost Turku, the student entrepreneurship society in Turku.",
};

/** Posts shown as cards under the featured one; everything older goes to the archive. */
const LATEST = 6;

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  const [featured, ...rest] = posts;
  const latest = rest.slice(0, LATEST);
  const archive = rest.slice(LATEST);
  const firstYear = posts.at(-1) ? formatDateTime(posts.at(-1)!.published_at).year : null;

  return (
    <>
      {/* Header: the title on the left, the newest post beside it */}
      <section className="pt-36 pb-14 sm:pt-40 sm:pb-20">
        <Container size="wide">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-5 lg:pb-2">
              <h1 className="heading text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.02] text-ink">
                News and <span className="text-boost">stories</span> from Boost.
              </h1>
              <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-ink-soft">
                Program recaps, founder stories and news from the community, written by the people who run Boost.
              </p>
              {firstYear && (
                <p className="mt-6 text-sm text-ink-muted">
                  {posts.length} posts since {firstYear}
                </p>
              )}
            </div>

            {featured ? (
              <Link href={`/blog/${featured.slug}`} className="group block lg:col-span-7">
                <PostCover post={featured} preload sizes="(min-width: 1024px) 56vw, 92vw" className="aspect-[16/9] rounded-3xl" />
                <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-8">
                  <div className="min-w-0">
                    <PostMeta post={featured} />
                    <h2 className="heading mt-2 text-balance text-2xl leading-tight text-ink transition-colors group-hover:text-boost sm:text-3xl">
                      {featured.title}
                    </h2>
                    {featured.excerpt && <p className="mt-2 line-clamp-2 leading-relaxed text-ink-soft">{featured.excerpt}</p>}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-ink">
                    Read
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            ) : (
              <p className="text-ink-muted lg:col-span-7">No posts yet. Check back soon.</p>
            )}
          </div>

          {latest.length > 0 && (
            <div className="mt-14 grid gap-x-6 gap-y-6 border-t border-line pt-10 sm:mt-20 sm:grid-cols-2 sm:gap-y-12 sm:pt-12 lg:grid-cols-3">
              {latest.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {archive.length > 0 && (
        <section className="border-t border-line bg-surface py-14 sm:py-20">
          <Container size="wide">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2 className="heading text-[2rem] text-ink sm:text-5xl lg:text-[3.25rem]">From the archive</h2>
              {/* Jump to a year */}
              <nav aria-label="Archive years" className="flex flex-wrap gap-1.5">
                {byYear(archive).map(([year]) => (
                  <a
                    key={year}
                    href={`#year-${year}`}
                    className="rounded-sm border border-line px-2.5 py-1 text-sm text-ink-soft tabular-nums transition-colors hover:border-ink hover:text-ink"
                  >
                    {year}
                  </a>
                ))}
              </nav>
            </div>

            {/* The list flows through three columns (years can continue in the next one), so it takes a third of the height. */}
            <div className="mt-12 gap-x-10 sm:columns-2 lg:columns-3">
              {byYear(archive).map(([year, items]) => (
                <section key={year} id={`year-${year}`} className="mb-10 scroll-mt-28">
                  <h3 className="flex break-after-avoid items-baseline justify-between border-b border-ink/15 pb-2">
                    <span className="heading text-2xl text-ink">{year}</span>
                    <span className="text-xs text-ink-muted tabular-nums">{items.length}</span>
                  </h3>
                  <ul>
                    {items.map((post) => {
                      const date = formatDateTime(post.published_at);
                      return (
                        <li key={post.id} className="break-inside-avoid border-b border-line">
                          <Link href={`/blog/${post.slug}`} className="group grid grid-cols-[3.25rem_1fr] gap-3 py-2.5">
                            <span className="meta-label pt-[3px] text-[10px] text-ink-muted">
                              {date.day} {date.month}
                            </span>
                            <span className="text-[15px] leading-snug text-ink group-hover:text-boost">{post.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

function byYear(posts: PostSummary[]) {
  const groups = new Map<string, PostSummary[]>();
  for (const post of posts) {
    const year = formatDateTime(post.published_at).year;
    groups.set(year, [...(groups.get(year) ?? []), post]);
  }
  return [...groups.entries()];
}
