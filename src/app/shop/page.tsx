import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { SortSelect } from "@/components/SortSelect";
import { listProducts } from "@/lib/catalog";
import { AUDIENCE_LABEL, CATEGORY_LABEL, type Audience, type Category } from "@/lib/catalog-data";

type Search = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

function href(current: Record<string, string>, overrides: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  const next = { ...current, ...overrides };
  for (const [key, value] of Object.entries(next)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

export const metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const q = one(raw.q).trim();
  const category = one(raw.category);
  const audience = one(raw.audience);
  const sort = one(raw.sort) || "featured";
  const current = { q, category, audience, sort: sort === "featured" ? "" : sort };
  const products = await listProducts({ q, category, audience, sort });
  const categories = Object.entries(CATEGORY_LABEL) as [Category, string][];
  const audiences = Object.entries(AUDIENCE_LABEL).filter(([id]) => id !== "unisex") as [Audience, string][];
  const noun = products.length === 1 ? "shoe" : "shoes";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">The floor</p>
      <h1 className="display mt-2 text-4xl">
        {q ? `Results for “${q}”` : category && category in CATEGORY_LABEL ? CATEGORY_LABEL[category as Category] : "All shoes"}
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {products.length} {noun}
      </p>

      <form action="/shop" className="mt-6 flex flex-wrap items-center gap-2">
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="audience" value={audience} />
        <label className="sr-only" htmlFor="shop-q">
          Search within results
        </label>
        <input
          id="shop-q"
          name="q"
          defaultValue={q}
          placeholder="Search again"
          className="min-w-48 flex-1 border border-[var(--line)] bg-white px-3 py-2.5 text-base"
        />
        <SortSelect value={sort} />
        <button className="border border-[var(--ink)] px-4 py-2.5 text-sm">Apply</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Filter href={href(current, { category: undefined })} active={!category}>
          All
        </Filter>
        {categories.map(([id, label]) => (
          <Filter key={id} href={href(current, { category: id })} active={category === id}>
            {label}
          </Filter>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-[var(--line)] sm:inline-block" />
        {audiences.map(([id, label]) => (
          <Filter key={id} href={href(current, { audience: audience === id ? undefined : id })} active={audience === id}>
            {label}
          </Filter>
        ))}
      </div>

      <div className="mt-10">
        {products.length === 0 ? (
          <div className="border border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
            <p className="display text-3xl">Nothing matched.</p>
            <p className="mt-3 text-sm text-[var(--muted)]">Try a colour, a category, or a shorter word.</p>
            <Link href="/shop" className="mt-6 inline-block underline">
              Clear the search
            </Link>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  );
}

function Filter({ href: to, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      className={`border px-3 py-1.5 ${active ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]" : "border-[var(--line)] bg-white"}`}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
