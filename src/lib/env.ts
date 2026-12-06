import "server-only";

/**
 * Server-side configuration. Every value is optional at build time so the site
 * still builds and runs without a backend; features that need a value check
 * for it and degrade clearly (see `.env.example` for what each one does).
 */
/**
 * The address this deployment is reached at, for sign-in links and links in emails.
 * Vercel preview deployments (e.g. the staging branch) use their own branch URL, so
 * signing in there doesn't bounce you to the live site. Production uses
 * NEXT_PUBLIC_SITE_URL when set, otherwise the project's production domain from
 * Vercel (the custom domain once it's added, the .vercel.app address before that).
 */
function resolveSiteUrl() {
  const https = (host?: string) => (host ? `https://${host}` : undefined);
  const url =
    (process.env.VERCEL_ENV === "preview" ? https(process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL) : undefined) ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    https(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export const env = {
  siteUrl: resolveSiteUrl(),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "Boost Turku <noreply@mail.boostturku.com>",
  /** Where the board is notified about new members and messages. */
  notifyEmail: process.env.NOTIFY_EMAIL ?? "",
  /** Weekly member-register backup goes here (optional). */
  backupEmail: process.env.BACKUP_EMAIL ?? "",
  cronSecret: process.env.CRON_SECRET ?? "",
};

export const hasDatabase = () => Boolean(env.supabaseUrl && env.supabasePublishableKey && env.supabaseSecretKey);
export const hasEmail = () => Boolean(env.resendApiKey);
