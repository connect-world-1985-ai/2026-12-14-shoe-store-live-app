import Link from "next/link";
import { removeCartItem, updateCartItem } from "@/lib/actions";
import { getCart } from "@/lib/cart";
import { FREE_SHIPPING_AT, money } from "@/lib/demo";

export const metadata = { title: "Bag" };

export default async function CartPage() {
  const cart = await getCart();
  const remaining = Math.max(0, FREE_SHIPPING_AT - cart.subtotalCents);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="display text-4xl">Your bag</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {cart.signedIn ? "Saved to your account." : "Kept in this browser until you sign in."}
      </p>

      {cart.lines.length === 0 ? (
        <div className="mt-10 border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
          <p className="display text-3xl">The bag is empty.</p>
          <Link href="/shop" className="mt-6 inline-block bg-[var(--ink)] px-5 py-3 text-sm text-[var(--paper)]">
            Browse the floor
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_300px]">
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {cart.lines.map((line) => (
              <li key={line.id} className="grid grid-cols-[96px_1fr] gap-4 py-5 sm:grid-cols-[120px_1fr_auto]">
                <Link href={`/product/${line.slug}`} className="bg-[var(--soft)]">
                  <img src={line.image} alt="" className="aspect-square w-full object-cover" />
                </Link>
                <div>
                  <Link href={`/product/${line.slug}`} className="display text-2xl hover:underline">
                    {line.name}
                  </Link>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {line.colour} · US {line.size}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <form action={updateCartItem} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={line.id} />
                      <label className="sr-only" htmlFor={`qty-${line.id}`}>
                        Quantity for {line.name}
                      </label>
                      <select
                        id={`qty-${line.id}`}
                        name="quantity"
                        defaultValue={String(line.quantity)}
                        className="border border-[var(--line)] bg-white px-2 py-2 text-sm"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((qty) => (
                          <option key={qty} value={qty}>
                            {qty}
                          </option>
                        ))}
                      </select>
                      <button className="text-sm underline">Update</button>
                    </form>
                    <form action={removeCartItem}>
                      <input type="hidden" name="id" value={line.id} />
                      <button className="text-sm text-[var(--clay)] underline">Remove</button>
                    </form>
                  </div>
                </div>
                <p className="col-start-2 text-sm sm:col-start-auto sm:text-right">{money(line.lineCents)}</p>
              </li>
            ))}
          </ul>
          <aside className="h-fit border border-[var(--line)] bg-[var(--card)] p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{money(cart.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>{cart.shippingCents === 0 ? "Free" : money(cart.shippingCents)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--line)] pt-2 text-base">
                <dt>Total</dt>
                <dd>{money(cart.totalCents)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
              {remaining > 0 ? `Add ${money(remaining)} for free shipping.` : "Free shipping is included."}
            </p>
            {cart.signedIn ? (
              <Link href="/checkout" data-testid="checkout" className="mt-5 block bg-[var(--moss)] px-4 py-3 text-center text-sm text-[#f6f1ea]">
                Checkout
              </Link>
            ) : (
              <Link href="/login?next=/checkout" data-testid="checkout" className="mt-5 block bg-[var(--moss)] px-4 py-3 text-center text-sm text-[#f6f1ea]">
                Sign in to check out
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
