"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="display text-4xl">The floor did not load</h1>
      <p className="mt-4 text-sm text-[var(--muted)]">Something went wrong on this page. Try it again.</p>
      <button onClick={() => reset()} className="mt-6 bg-[var(--moss)] px-5 py-3 text-sm text-[#f6f1ea]">
        Try again
      </button>
    </div>
  );
}
