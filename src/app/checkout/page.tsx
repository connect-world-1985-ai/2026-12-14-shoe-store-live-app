import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/checkout");
  const cart = await getCart();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="display text-4xl">Checkout</h1>
      {cart.lines.length === 0 ? (
        <div className="mt-10 border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
          <p className="display text-3xl">Nothing to check out.</p>
          <Link href="/shop" className="mt-6 inline-block underline">
            Return to the shop
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <CheckoutForm
            summary={{
              lines: cart.lines.map((line) => ({
                name: line.name,
                quantity: line.quantity,
                size: line.size,
                colour: line.colour,
                lineCents: line.lineCents,
              })),
              subtotalCents: cart.subtotalCents,
              shippingCents: cart.shippingCents,
              totalCents: cart.totalCents,
              email: user.email,
            }}
          />
        </div>
      )}
    </div>
  );
}
