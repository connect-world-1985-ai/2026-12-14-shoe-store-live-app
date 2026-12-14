"use server";

import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { passwordMatches, createSession, destroySession, getUser } from "./auth";
import { addLine, clearGuestBag, getCart, mergeGuestBag, setLineQuantity } from "./cart";
import { query, withTransaction } from "./db";
import { COUNTRIES, safeNext } from "./demo";

function isUnique(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "23505";
}

function refreshShop() {
  revalidatePath("/", "layout");
  revalidatePath("/cart");
}

export async function logIn(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = safeNext(formData.get("next"));
  const found = await query<{ id: string; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [email],
  );
  const row = found.rows[0];
  const ok = await passwordMatches(password, row?.password_hash);
  if (!row || !ok) redirect(`/login?error=credentials&next=${encodeURIComponent(next)}`);
  await createSession(row.id);
  await mergeGuestBag(row.id);
  redirect(next);
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");
  const next = safeNext(formData.get("next"));
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk || name.length < 2 || name.length > 80 || password.length < 8) {
    redirect(`/signup?error=invalid&next=${encodeURIComponent(next)}`);
  }
  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    await query(
      "INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)",
      [id, email, name, passwordHash],
    );
  } catch (error) {
    if (isUnique(error)) redirect(`/signup?error=exists&next=${encodeURIComponent(next)}`);
    throw error;
  }
  await createSession(id);
  await mergeGuestBag(id);
  redirect(next);
}

export async function logOut() {
  await destroySession();
  redirect("/");
}

export async function addToCart(formData: FormData) {
  const productId = String(formData.get("productId") || "");
  const colour = String(formData.get("colour") || "");
  const size = String(formData.get("size") || "");
  const quantity = Math.floor(Number(formData.get("quantity") || 1));
  const result = await addLine(productId, colour, size, quantity);
  if (result.error === "missing") redirect("/shop");
  if (result.error) redirect(`/product/${result.slug}?error=${result.error}`);
  refreshShop();
  redirect(`/product/${result.slug}?added=1`);
}

export async function updateCartItem(formData: FormData) {
  const id = String(formData.get("id") || "");
  const quantity = Math.floor(Number(formData.get("quantity")));
  if (!id || !Number.isFinite(quantity)) redirect("/cart");
  await setLineQuantity(id, quantity);
  refreshShop();
}

export async function removeCartItem(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (id) await setLineQuantity(id, 0);
  refreshShop();
}

function readShipping(formData: FormData) {
  const ship = {
    name: String(formData.get("name") || "").trim(),
    line1: String(formData.get("line1") || "").trim(),
    line2: String(formData.get("line2") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    region: String(formData.get("region") || "").trim(),
    postal: String(formData.get("postal") || "").trim(),
    country: String(formData.get("country") || "").trim(),
  };
  if (
    ship.name.length < 2 ||
    ship.name.length > 80 ||
    ship.line1.length < 4 ||
    ship.line1.length > 120 ||
    ship.line2.length > 120 ||
    ship.city.length < 2 ||
    ship.city.length > 80 ||
    ship.region.length < 2 ||
    ship.region.length > 80 ||
    !/^[A-Za-z0-9][A-Za-z0-9 \-]{1,11}$/.test(ship.postal) ||
    !COUNTRIES.includes(ship.country)
  ) {
    return { error: "Check the shipping address. Every field except the second line is required." };
  }
  return { ship };
}

function orderNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let value = "MW-";
  for (const byte of bytes) value += alphabet[byte % alphabet.length];
  return value;
}

export async function placeOrder(_prev: { error: string }, formData: FormData): Promise<{ error: string }> {
  const user = await getUser();
  if (!user) redirect("/login?next=/checkout");
  const cart = await getCart();
  if (cart.lines.length === 0) return { error: "Your bag is empty." };
  const shipping = readShipping(formData);
  if ("error" in shipping && shipping.error) return { error: shipping.error };
  const ship = shipping.ship;
  if (!ship) return { error: "Check the shipping address." };

  const orderId = randomUUID();
  try {
    await withTransaction(async (client) => {
      let number = "";
      for (let attempt = 0; attempt < 5; attempt += 1) {
        number = orderNumber();
        const existing = await client.query("SELECT 1 FROM orders WHERE number = $1", [number]);
        if (existing.rowCount === 0) break;
        number = "";
      }
      if (!number) throw new Error("order-number");
      await client.query(
        `INSERT INTO orders
          (id, user_id, number, status, email, ship_name, ship_line1, ship_line2, ship_city, ship_region, ship_postal, ship_country, subtotal_cents, shipping_cents, total_cents, payment_label)
         VALUES ($1,$2,$3,'confirmed',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          orderId,
          user.id,
          number,
          user.email,
          ship.name,
          ship.line1,
          ship.line2,
          ship.city,
          ship.region,
          ship.postal,
          ship.country,
          cart.subtotalCents,
          cart.shippingCents,
          cart.totalCents,
          "Demo checkout",
        ],
      );
      for (const line of cart.lines) {
        await client.query(
          `INSERT INTO order_items
            (id, order_id, product_id, name, image, colour, size, quantity, unit_price_cents)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            randomUUID(),
            orderId,
            line.productId,
            line.name,
            line.image,
            line.colour,
            line.size,
            line.quantity,
            line.unitPriceCents,
          ],
        );
      }
      await client.query("DELETE FROM cart_items WHERE user_id = $1", [user.id]);
    });
  } catch {
    return { error: "We could not place that order. Please try again." };
  }
  await clearGuestBag();
  revalidatePath("/", "layout");
  redirect(`/orders/${orderId}?confirmed=1`);
}
