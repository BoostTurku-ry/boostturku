import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { BoostLogo } from "@/components/brand/BoostLogo";
import { hasDatabase } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="w-full max-w-[22rem]">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <BoostLogo className="h-6 text-boost" />
          <span className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">Admin</span>
        </div>
        <div className="rounded-2xl border border-line bg-panel p-7 shadow-[0_18px_40px_-28px_rgb(37_3_26/0.35)]">
          <h1 className="heading text-xl text-ink">Sign in</h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">For the Boost board. We&apos;ll email you a one-time link, so there&apos;s no password to remember.</p>
          <Suspense>
            <LinkError searchParams={searchParams} />
          </Suspense>
          <div className="mt-6">
            {hasDatabase() ? (
              <LoginForm />
            ) : (
              <p className="rounded-lg border border-dashed border-line p-4 text-[13px] text-ink-muted">
                The admin isn&apos;t connected to a database yet. Add the Supabase keys to the environment (see README).
              </p>
            )}
          </div>
        </div>
        <p className="mt-6 text-center text-[13px] text-ink-muted">
          <Link href="/" className="transition-colors hover:text-ink">
            ← Back to boostturku.com
          </Link>
        </p>
      </div>
    </main>
  );
}

async function LinkError({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  if (error !== "link") return null;
  return (
    <p className="mt-4 rounded-lg bg-boost-soft p-3 text-[13px] text-boost">
      That sign-in link didn&apos;t work. It may have expired or been used already. Request a new one below.
    </p>
  );
}
