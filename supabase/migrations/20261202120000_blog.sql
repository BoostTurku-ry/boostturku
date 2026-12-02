-- Blog posts, written by the board in /admin/blog.
-- Same access model as the rest: the website reads published posts with the secret
-- key; only admins (public.admins) can read or change anything through the API.

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  -- The public address: /blog/<slug>. Lowercase words joined by hyphens (old Webflow posts can have several in a row).
  slug text not null unique check (slug ~ '^[a-z0-9]+(-+[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 3 and 200),
  -- Shown on the blog list and in link previews.
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  -- Markdown.
  body text not null default '' check (char_length(body) <= 100000),
  cover_url text check (char_length(cover_url) <= 1000),
  cover_alt text not null default '' check (char_length(cover_alt) <= 300),
  author text not null default 'Boost Turku' check (char_length(author) between 2 and 120),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);

create index posts_published_idx on public.posts (status, published_at desc);

comment on table public.posts is 'Blog posts shown at /blog. Drafts are only visible in the admin.';

create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

alter table public.posts enable row level security;

create policy "Board can manage posts" on public.posts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Images: a public bucket. Anyone can view the files (they're on public pages);
-- uploads go through the admin, which checks the board list and uses the secret key.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog', 'blog', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;
