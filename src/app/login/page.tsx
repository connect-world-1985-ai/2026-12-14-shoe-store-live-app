import Link from "next/link";
import { logIn } from "@/lib/actions";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/";
  const error = params.error === "credentials" ? "That email and password did not match." : "";

  return (
    <div className="mx-auto grid max-w-6xl md:grid-cols-2">
      <div className="hidden bg-[var(--soft)] md:block">
        <img src="/images/login-side.webp" alt="A chestnut chelsea boot on a limestone plinth" className="h-full max-h-[760px] w-full object-cover" />
      </div>
      <div className="px-4 py-12 md:px-12">
        <h1 className="display text-4xl">Sign in</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Your bag and orders stay with the account.</p>
        {error ? (
          <p role="alert" className="mt-5 border border-[var(--clay)] bg-[#f8ece7] px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
        <form action={logIn} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Email
            <input name="email" type="email" autoComplete="username" required className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal" />
          </label>
          <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            Password
            <input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal" />
          </label>
          <button className="bg-[var(--moss)] px-5 py-3 text-sm text-[#f6f1ea]" data-testid="login-submit">
            Sign in
          </button>
        </form>
        <aside className="mt-8 border border-[var(--line)] bg-[var(--card)] p-4 text-sm leading-6">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Demo account</p>
          <p className="mt-2">
            Email <strong>{DEMO_EMAIL}</strong>
          </p>
          <p>
            Password <strong>{DEMO_PASSWORD}</strong>
          </p>
        </aside>
        <p className="mt-6 text-sm">
          New here?{" "}
          <Link href={`/signup?next=${encodeURIComponent(next)}`} className="underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
