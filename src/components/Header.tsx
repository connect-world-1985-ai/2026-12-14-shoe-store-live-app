import Link from "next/link";
import { logOut } from "@/lib/actions";
import { getUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { CATEGORY_LABEL, type Category } from "@/lib/catalog-data";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";

const categories = Object.entries(CATEGORY_LABEL) as [Category, string][];

export async function Header() {
  const user = await getUser();
  const count = await getCartCount();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)]/92 backdrop-blur-md">
      <div className="bg-[var(--moss)] px-4 py-2 text-center text-[11px] leading-5 tracking-wide text-[#f3eee6] sm:text-xs">
        Demonstration shop. Checkout is pretend, and card numbers are never collected. Demo sign-in: {DEMO_EMAIL} · {DEMO_PASSWORD}
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3">
        <Link href="/" className="display text-[1.7rem] leading-none tracking-tight">
          Marlow
        </Link>
        <form action="/shop" className="col-span-3 md:col-span-1 md:col-start-2">
          <label className="sr-only" htmlFor="search">
            Search shoes
          </label>
          <input
            id="search"
            name="q"
            data-testid="search"
            placeholder="Search shoes, colours, categories"
            className="w-full border border-[var(--line)] bg-white px-3 py-2.5 text-base placeholder:text-[var(--muted)]"
          />
        </form>
        <nav className="col-start-3 row-start-1 flex items-center gap-4 text-sm">
          {user ? (
            <Link href="/orders" data-testid="orders-link" className="hover:underline">
              Orders
            </Link>
          ) : (
            <Link href="/login" className="hover:underline">
              Sign in
            </Link>
          )}
          {user ? (
            <form action={logOut}>
              <button className="hover:underline">Log out</button>
            </form>
          ) : null}
          <Link href="/cart" data-testid="cart-link" className="hover:underline">
            Bag <span data-testid="cart-count">{count}</span>
          </Link>
        </nav>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-3 text-sm" aria-label="Categories">
        <Link href="/shop" className="shrink-0 hover:underline">
          All
        </Link>
        {categories.map(([id, label]) => (
          <Link key={id} href={`/shop?category=${id}`} className="shrink-0 hover:underline">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
