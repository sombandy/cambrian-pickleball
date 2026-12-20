"use client";

import { useTransition } from "react";
import Link from "next/link";

// Shown only when the changelog fails and there is no previously cached page to fall back on.
export default function ChangelogError({ retry }: { retry: () => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <main className="pb-16 space-y-6">
      <aside
        role="alert"
        className="surface-card rounded-[30px] p-6 sm:p-8 text-center"
      >
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-court mb-2">
          Changelog temporarily unavailable
        </p>
        <p className="font-display text-xl font-semibold text-ink mb-2">
          Could not load recent changes
        </p>
        <p className="text-sm text-muted max-w-md mx-auto mb-6">
          The rankings changelog could not be loaded right now. Please try again
          shortly.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(retry)}
            className="primary-button inline-block rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {isPending ? "Retrying…" : "Try again"}
          </button>
          <Link
            href="/rankings"
            className="soft-button inline-block rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Back to Rankings
          </Link>
        </div>
      </aside>
    </main>
  );
}
