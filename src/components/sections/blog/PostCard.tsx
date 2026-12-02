import Image from "next/image";
import Link from "next/link";
import { BoostLogo } from "@/components/brand/BoostLogo";
import type { PostSummary } from "@/lib/blog";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/dates";

/** Cover image, or a plain Boost panel for posts without one (many older posts). */
export function PostCover({ post, sizes, className, preload }: { post: PostSummary; sizes: string; className?: string; preload?: boolean }) {
  return (
    <div className={cn("relative overflow-hidden bg-night", className)}>
      {post.cover_url ? (
        <Image
          src={post.cover_url}
          alt={post.cover_alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <BoostLogo title="" className="absolute inset-0 m-auto h-8 text-white/80" />
      )}
      {/* Hairline edge, so white logo-style covers don't melt into the page */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-ink/10 ring-inset" />
    </div>
  );
}

export function PostMeta({ post, className }: { post: PostSummary; className?: string }) {
  return (
    <p className={cn("meta-label text-ink-muted", className)}>
      {formatDateTime(post.published_at).long} · {post.author}
    </p>
  );
}

/** A post in the blog grid. On phones it's a compact row: a small thumbnail beside the title. */
export function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-4 sm:block">
      <PostCover
        post={post}
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 112px"
        className="aspect-[4/3] rounded-xl sm:aspect-[16/10] sm:rounded-2xl"
      />
      <div className="min-w-0">
        <PostMeta post={post} className="text-[10px] sm:mt-5 sm:text-xs" />
        <h3 className="heading mt-1.5 text-base leading-snug text-ink transition-colors group-hover:text-boost sm:mt-2 sm:text-[1.35rem]">{post.title}</h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 hidden leading-relaxed text-ink-soft sm:block">{post.excerpt}</p>}
      </div>
    </Link>
  );
}
