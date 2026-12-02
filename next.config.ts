import type { NextConfig } from "next";

// Blog images live in the Supabase project's public "blog" bucket.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // Event cover images come from the lu.ma calendar.
      { protocol: "https", hostname: "images.lumacdn.com", pathname: "/**" },
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : []),
    ],
  },
  experimental: {
    // Blog image uploads from the admin (resized in the browser first, so usually well under this).
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Addresses from the old Webflow site.
  async redirects() {
    return [
      { source: "/post/:slug", destination: "/blog/:slug", permanent: true },
      { source: "/blogs", destination: "/blog", permanent: true },
      { source: "/resources", destination: "/blog", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
