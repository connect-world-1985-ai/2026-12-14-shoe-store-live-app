import Link from "next/link";
import { CATEGORY_LABEL, type Category } from "@/lib/catalog-data";

export function Footer() {
  const categories = Object.entries(CATEGORY_LABEL) as [Category, string][];
  return (
    <footer className="mt-20 border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="display text-3xl">Marlow</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
            A fictional shoe shop. The photographs were made for this demo. Nothing is for sale, nothing is charged, and nothing is shipped.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Shop</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map(([id, label]) => (
              <li key={id}>
                <Link href={`/shop?category=${id}`} className="hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Visit</p>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            This shop does not occupy an address. Orders stay in your account history so you can look back at them.
          </p>
        </div>
      </div>
    </footer>
  );
}
