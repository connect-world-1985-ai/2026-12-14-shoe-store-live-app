import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { money } from "@/lib/demo";

type OrderRow = {
  id: string;
  number: string;
  status: string;
  email: string;
  ship_name: string;
  ship_line1: string;
  ship_line2: string;
  ship_city: string;
  ship_region: string;
  ship_postal: string;
  ship_country: string;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  payment_label: string;
  created_at: Date;
};

type ItemRow = {
  id: string;
  name: string;
  image: string;
  colour: string;
  size: string;
  quantity: number;
  unit_price_cents: number;
  product_id: string;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Order ${id.slice(0, 8)}` };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getUser();
  if (!user) redirect("/login?next=/orders");
  const { id } = await params;
  const queryParams = await searchParams;
  const orderResult = await query<OrderRow>("SELECT * FROM orders WHERE id = $1 AND user_id = $2", [id, user.id]);
  const order = orderResult.rows[0];
  if (!order) notFound();
  const items = await query<ItemRow>(
    "SELECT id, name, image, colour, size, quantity, unit_price_cents, product_id FROM order_items WHERE order_id = $1",
    [order.id],
  );
  const confirmed = queryParams.confirmed === "1";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {confirmed ? (
        <p role="status" data-testid="order-confirmed" className="mb-6 border border-[var(--moss)] bg-[#e7efe9] px-4 py-3 text-sm leading-6">
          Order {order.number} is confirmed. This was a demo payment, so nothing was charged and nothing will ship.
        </p>
      ) : null}
      <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{order.status}</p>
      <h1 className="display mt-2 text-4xl" data-testid="order-number">
        {order.number}
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}
      </p>

      <ul className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {items.rows.map((item) => (
          <li key={item.id} className="grid grid-cols-[80px_1fr_auto] gap-4 py-4">
            <img src={item.image} alt="" className="aspect-square w-full bg-[var(--soft)] object-cover" />
            <div>
              <p className="display text-xl">{item.name}</p>
              <p className="text-sm text-[var(--muted)]">
                {item.colour} · US {item.size} · {item.quantity}
              </p>
            </div>
            <p className="text-sm">{money(Number(item.unit_price_cents) * Number(item.quantity))}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Ships to</h2>
          <p className="mt-2 text-sm leading-6">
            {order.ship_name}
            <br />
            {order.ship_line1}
            {order.ship_line2 ? <><br />{order.ship_line2}</> : null}
            <br />
            {order.ship_city}, {order.ship_region} {order.ship_postal}
            <br />
            {order.ship_country}
          </p>
        </section>
        <section>
          <h2 className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Payment</h2>
          <p className="mt-2 text-sm leading-6">{order.payment_label}. No card data was taken.</p>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{money(Number(order.subtotal_cents))}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{Number(order.shipping_cents) === 0 ? "Free" : money(Number(order.shipping_cents))}</dd>
            </div>
            <div className="flex justify-between text-base">
              <dt>Total</dt>
              <dd>{money(Number(order.total_cents))}</dd>
            </div>
          </dl>
        </section>
      </div>
      <Link href="/orders" className="mt-10 inline-block text-sm underline">
        All orders
      </Link>
    </div>
  );
}
