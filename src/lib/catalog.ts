import type { Audience, Category, Colour, Product } from "./catalog-data";
import { query } from "./db";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  audience: Audience;
  price_cents: number;
  description: string;
  details: string;
  image: string;
  colours: Colour[] | string;
  sizes: string[] | string;
  featured: boolean;
};

function asArray<T>(value: T[] | string): T[] {
  if (typeof value === "string") return JSON.parse(value) as T[];
  return value;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    audience: row.audience,
    priceCents: Number(row.price_cents),
    description: row.description,
    details: row.details,
    image: row.image,
    colours: asArray<Colour>(row.colours),
    sizes: asArray<string>(row.sizes),
    featured: row.featured,
  };
}

const CATEGORIES = new Set(["running", "casual", "boots", "formal", "kids"]);
const AUDIENCES = new Set(["women", "men", "kids"]);
const SORTS: Record<string, string> = {
  featured: "featured DESC, name ASC",
  "price-asc": "price_cents ASC, name ASC",
  "price-desc": "price_cents DESC, name ASC",
  name: "name ASC",
};

function likePattern(q: string) {
  return `%${q.trim().slice(0, 80).replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export async function listProducts(filters: {
  q?: string;
  category?: string;
  audience?: string;
  sort?: string;
}) {
  const where: string[] = [];
  const params: unknown[] = [];
  const q = filters.q?.trim();
  if (q) {
    params.push(likePattern(q));
    const index = `$${params.length}`;
    where.push(
      `(name ILIKE ${index} ESCAPE '\\' OR description ILIKE ${index} ESCAPE '\\' OR category ILIKE ${index} ESCAPE '\\' OR colours::text ILIKE ${index} ESCAPE '\\')`,
    );
  }
  if (filters.category && CATEGORIES.has(filters.category)) {
    params.push(filters.category);
    where.push(`category = $${params.length}`);
  }
  if (filters.audience === "kids") {
    where.push(`audience = 'kids'`);
  } else if (filters.audience && AUDIENCES.has(filters.audience)) {
    params.push(filters.audience);
    where.push(`(audience = $${params.length} OR audience = 'unisex')`);
  }
  const order = SORTS[filters.sort || "featured"] || SORTS.featured;
  const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${order}`;
  const result = await query<ProductRow>(sql, params);
  return result.rows.map(mapProduct);
}

export async function getProduct(id: string) {
  const result = await query<ProductRow>("SELECT * FROM products WHERE id = $1", [id]);
  return result.rows[0] ? mapProduct(result.rows[0]) : null;
}

export async function getProductsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const result = await query<ProductRow>("SELECT * FROM products WHERE id = ANY($1::text[])", [ids]);
  return result.rows.map(mapProduct);
}
