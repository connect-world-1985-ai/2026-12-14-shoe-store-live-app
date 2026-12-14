import { query } from "@/lib/db";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return Response.json({ ok: false, reason: "no-database" }, { status: 503 });
  }
  try {
    const result = await query<{ n: number }>("SELECT COUNT(*)::int AS n FROM products");
    const products = Number(result.rows[0]?.n ?? 0);
    return Response.json({ ok: products >= 20, products });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
