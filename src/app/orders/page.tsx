import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { money } from "@/lib/demo";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/orders");
  const orders = await query<{
    id: string;
    number: string;
    total_cents: number;
    created_at: Date;
    status: string;
    items: number;
  }>(
    `SELECT o.id, o.number, o.total_cents, o.created_at, o.status,
            COALESCE(SUM(i.quantity), 0)::int AS items
     FROM orders o
     LEFT JOIN order_items i ON i.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [user.id],
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="display text-4xl">Orders</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Signed in as {user.email}</p>
      {orders.rows.length === 0 ? (
        <div className="mt-10 border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
          <p className="display text-3xl">No orders yet.</p>
          <Link href="/shop" className="mt-6 inline-block underline">
            Find a shoe
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]" data-testid="order-history">
          {orders.rows.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="flex items-center justify-between gap-4 py-5 hover:underline">
                <span>
                  <span className="display block text-2xl">{order.number}</span>
                  <span className="mt-1 block text-sm text-[var(--muted)]">
                    {formatWhen(order.created_at)} · {order.items} {order.items === 1 ? "item" : "items"} · {order.status}
                  </span>
                </span>
                <span>{money(Number(order.total_cents))}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatWhen(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
