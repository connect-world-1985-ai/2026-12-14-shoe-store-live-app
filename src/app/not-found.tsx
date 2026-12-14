import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="display text-4xl">Not on the floor</h1>
      <p className="mt-4 text-sm text-[var(--muted)]">That page is not part of the shop.</p>
      <Link href="/shop" className="mt-6 inline-block underline">
        Browse shoes
      </Link>
    </div>
  );
}
