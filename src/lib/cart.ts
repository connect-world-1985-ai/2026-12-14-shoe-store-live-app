import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getProductsByIds, getProduct } from "./catalog";
import type { Product } from "./catalog-data";
import { shippingCents } from "./demo";
import { databaseConfigured, query } from "./db";
import { getUser } from "./auth";

const BAG = "marlow_bag";

export type GuestLine = {
  productId: string;
  colour: string;
  size: string;
  quantity: number;
};

export type CartLine = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  colour: string;
  colourHex: string;
  size: string;
  quantity: number;
  unitPriceCents: number;
  lineCents: number;
};

export type CartView = {
  lines: CartLine[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  signedIn: boolean;
};

export function lineKey(line: { productId: string; colour: string; size: string }) {
  return `${line.productId}|${line.colour}|${line.size}`;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

function sanitize(value: unknown): GuestLine[] {
  if (!Array.isArray(value)) return [];
  const lines: GuestLine[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Partial<GuestLine>;
    if (typeof row.productId !== "string" || typeof row.colour !== "string" || typeof row.size !== "string") continue;
    const quantity = Math.min(8, Math.max(1, Math.floor(Number(row.quantity) || 1)));
    lines.push({ productId: row.productId, colour: row.colour, size: row.size, quantity });
    if (lines.length >= 24) break;
  }
  return lines;
}

export async function readGuestBag() {
  const jar = await cookies();
  const raw = jar.get(BAG)?.value;
  if (!raw) return [];
  try {
    return sanitize(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function writeGuestBag(lines: GuestLine[]) {
  const jar = await cookies();
  jar.set(BAG, JSON.stringify(lines), cookieOptions());
}

export async function clearGuestBag() {
  const jar = await cookies();
  jar.delete(BAG);
}

function enrich(product: Product, line: { id: string; colour: string; size: string; quantity: number }): CartLine | null {
  if (!product.sizes.includes(line.size)) return null;
  const colour = product.colours.find((item) => item.name === line.colour);
  if (!colour) return null;
  const quantity = Math.min(8, Math.max(1, line.quantity));
  return {
    id: line.id,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    colour: colour.name,
    colourHex: colour.hex,
    size: line.size,
    quantity,
    unitPriceCents: product.priceCents,
    lineCents: product.priceCents * quantity,
  };
}

function summarize(lines: CartLine[], signedIn: boolean): CartView {
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const shipping = shippingCents(subtotalCents);
  return {
    lines,
    subtotalCents,
    shippingCents: shipping,
    totalCents: subtotalCents + shipping,
    signedIn,
  };
}

const emptyCart: CartView = {
  lines: [],
  subtotalCents: 0,
  shippingCents: 0,
  totalCents: 0,
  signedIn: false,
};

export async function getCart(): Promise<CartView> {
  if (!databaseConfigured()) return emptyCart;
  const user = await getUser();
  if (user) {
    const result = await query<{
      id: string;
      product_id: string;
      colour: string;
      size: string;
      quantity: number;
    }>(
      `SELECT id, product_id, colour, size, quantity
       FROM cart_items
       WHERE user_id = $1
       ORDER BY created_at ASC`,
      [user.id],
    );
    const products = await getProductsByIds(result.rows.map((row) => row.product_id));
    const byId = new Map(products.map((product) => [product.id, product]));
    const lines = result.rows.flatMap((row) => {
      const product = byId.get(row.product_id);
      if (!product) return [];
      const line = enrich(product, {
        id: row.id,
        colour: row.colour,
        size: row.size,
        quantity: Number(row.quantity),
      });
      return line ? [line] : [];
    });
    return summarize(lines, true);
  }

  const guest = await readGuestBag();
  const products = await getProductsByIds(guest.map((line) => line.productId));
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines = guest.flatMap((line) => {
    const product = byId.get(line.productId);
    if (!product) return [];
    const enriched = enrich(product, { ...line, id: lineKey(line) });
    return enriched ? [enriched] : [];
  });
  return summarize(lines, false);
}

export async function getCartCount() {
  try {
    const cart = await getCart();
    return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  } catch {
    return 0;
  }
}

export function selectionError(product: Product, colour: string, size: string) {
  if (!size || !product.sizes.includes(size)) return "size";
  if (!product.colours.some((item) => item.name === colour)) return "colour";
  return null;
}

export async function addLine(productId: string, colour: string, size: string, quantity: number) {
  const product = await getProduct(productId);
  if (!product) return { error: "missing" as const };
  const problem = selectionError(product, colour, size);
  if (problem) return { error: problem, slug: product.slug };
  const user = await getUser();
  const qty = Math.min(8, Math.max(1, quantity));
  if (user) {
    await query(
      `INSERT INTO cart_items (id, user_id, product_id, colour, size, quantity)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, product_id, colour, size)
       DO UPDATE SET quantity = LEAST(8, cart_items.quantity + EXCLUDED.quantity)`,
      [randomUUID(), user.id, product.id, colour, size, qty],
    );
  } else {
    const bag = await readGuestBag();
    const existing = bag.find((line) => line.productId === product.id && line.colour === colour && line.size === size);
    if (existing) existing.quantity = Math.min(8, existing.quantity + qty);
    else bag.push({ productId: product.id, colour, size, quantity: qty });
    await writeGuestBag(bag);
  }
  return { error: null, slug: product.slug };
}

export async function setLineQuantity(id: string, quantity: number) {
  const user = await getUser();
  const qty = Math.floor(quantity);
  if (user) {
    if (qty < 1) await query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2", [id, user.id]);
    else await query("UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3", [Math.min(8, qty), id, user.id]);
    return;
  }
  const bag = await readGuestBag();
  const next = bag.flatMap((line) => {
    if (lineKey(line) !== id) return [line];
    if (qty < 1) return [];
    return [{ ...line, quantity: Math.min(8, qty) }];
  });
  await writeGuestBag(next);
}

export async function mergeGuestBag(userId: string) {
  const bag = await readGuestBag();
  for (const line of bag) {
    const product = await getProduct(line.productId);
    if (!product || selectionError(product, line.colour, line.size)) continue;
    await query(
      `INSERT INTO cart_items (id, user_id, product_id, colour, size, quantity)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, product_id, colour, size)
       DO UPDATE SET quantity = LEAST(8, cart_items.quantity + EXCLUDED.quantity)`,
      [randomUUID(), userId, product.id, line.colour, line.size, line.quantity],
    );
  }
  await clearGuestBag();
}
