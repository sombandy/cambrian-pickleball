"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function RetryButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
      className="primary-button inline-block rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
    >
      {isPending ? "Retrying…" : "Try again"}
    </button>
  );
}
