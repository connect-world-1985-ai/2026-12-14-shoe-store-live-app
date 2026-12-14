import { readFileSync } from "node:fs";
import { join } from "node:path";
import bcrypt from "bcryptjs";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { catalog } from "./catalog-data";
import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD, DEMO_USER_ID } from "./demo";

const globalForPg = globalThis as unknown as {
  pool?: Pool;
  ready?: Promise<void>;
};

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL) && process.env.NEXT_PHASE !== "phase-production-build";
}

function makePool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const ssl = /sslmode=require/i.test(url) || process.env.PGSSL === "require";
  return new Pool({
    connectionString: url,
    max: 5,
    connectionTimeoutMillis: 8000,
    ssl: ssl ? { rejectUnauthorized: false } : undefined,
  });
}

export function getPool() {
  if (!globalForPg.pool) globalForPg.pool = makePool();
  return globalForPg.pool;
}

async function migrateAndSeed() {
  const sql = readFileSync(join(process.cwd(), "migrations/001_init.sql"), "utf8");
  const pool = getPool();
  await pool.query(sql);
  for (const product of catalog) {
    await pool.query(
      `INSERT INTO products
        (id, slug, name, category, audience, price_cents, description, details, image, colours, sizes, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12)
       ON CONFLICT (id) DO UPDATE SET
         slug = EXCLUDED.slug,
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         audience = EXCLUDED.audience,
         price_cents = EXCLUDED.price_cents,
         description = EXCLUDED.description,
         details = EXCLUDED.details,
         image = EXCLUDED.image,
         colours = EXCLUDED.colours,
         sizes = EXCLUDED.sizes,
         featured = EXCLUDED.featured`,
      [
        product.id,
        product.slug,
        product.name,
        product.category,
        product.audience,
        product.priceCents,
        product.description,
        product.details,
        product.image,
        JSON.stringify(product.colours),
        JSON.stringify(product.sizes),
        product.featured,
      ],
    );
  }
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await pool.query(
    `INSERT INTO users (id, email, name, password_hash)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       name = EXCLUDED.name`,
    [DEMO_USER_ID, DEMO_EMAIL, DEMO_NAME, passwordHash],
  );
}

export function ready() {
  if (!databaseConfigured()) return Promise.resolve();
  if (!globalForPg.ready) {
    globalForPg.ready = migrateAndSeed().catch((error) => {
      globalForPg.ready = undefined;
      throw error;
    });
  }
  return globalForPg.ready;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  await ready();
  return getPool().query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>) {
  await ready();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
