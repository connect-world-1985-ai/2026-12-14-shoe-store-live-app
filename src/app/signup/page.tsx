import Link from "next/link";
import { signUp } from "@/lib/actions";

export const metadata = { title: "Create account" };

const errors: Record<string, string> = {
  invalid: "Use a real email, a name, and a password of at least 8 characters.",
  exists: "An account with that email already exists. Sign in instead.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/";
  const error = typeof params.error === "string" ? errors[params.error] : "";

  return (
    <div className="mx-auto grid max-w-6xl md:grid-cols-2">
      <div className="hidden bg-[var(--soft)] md:block">
        <img src="/images/still-life.webp" alt="Leather, thread, and a wooden shoe last" className="h-full max-h-[760px] w-full object-cover" />
      </div>
      <div className="px-4 py-12 md:px-12">
        <h1 className="display text-4xl">Create an account</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">A name, an email, and a password. That is the whole form.</p>
        {error ? (
          <p role="alert" className="mt-5 border border-[var(--clay)] bg-[#f8ece7] px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
        <form action={signUp} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Name
            <input name="name" autoComplete="name" required minLength={2} className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal" />
          </label>
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Email
            <input name="email" type="email" autoComplete="email" required className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal" />
          </label>
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Password
            <input name="password" type="password" autoComplete="new-password" required minLength={8} className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal" />
          </label>
          <button className="bg-[var(--moss)] px-5 py-3 text-sm text-[#f6f1ea]" data-testid="signup-submit">
            Create account
          </button>
        </form>
        <p className="mt-6 text-sm">
          Already have an account?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
