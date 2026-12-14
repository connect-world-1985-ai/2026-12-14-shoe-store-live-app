import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { listProducts } from "@/lib/catalog";
import { CATEGORY_LABEL, categoryImage, type Category } from "@/lib/catalog-data";
import { FREE_SHIPPING_AT, SHIPPING_CENTS, money } from "@/lib/demo";

export default async function HomePage() {
  const featured = (await listProducts({ sort: "featured" })).filter((product) => product.featured);
  const categories = Object.entries(CATEGORY_LABEL) as [Category, string][];

  return (
    <div>
      <section className="relative min-h-[70vh] bg-[var(--soft)]">
        <img
          src="/images/hero.webp"
          alt="A pair of cognac sneakers on an oak plinth in a limestone shop"
          className="h-[78vh] min-h-[520px] w-full object-cover"
        />
        <div className="absolute bottom-4 left-4 right-4 max-w-md bg-[var(--paper)] p-6 sm:bottom-8 sm:left-8 sm:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">The winter floor</p>
          <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl">Good shoes, quietly made.</h1>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
            Twenty-four styles for running, walking, weather, and the rooms where you take them off.
          </p>
          <Link href="/shop" className="mt-6 inline-block bg-[var(--ink)] px-5 py-3 text-sm tracking-wide text-[var(--paper)]">
            Shop the collection
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-3xl">By last</h2>
          <Link href="/shop" className="text-sm underline">
            All shoes
          </Link>
        </div>
        <ul className="mt-6 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-5">
          {categories.map(([id, label]) => (
            <li key={id} className="w-36 shrink-0 md:w-auto">
              <Link href={`/shop?category=${id}`} className="group block">
                <div className="aspect-[4/5] overflow-hidden bg-[var(--soft)]">
                  <img src={categoryImage(id)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-2 text-sm">{label}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="display text-3xl">On the floor</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
          A short edit from the full floor. Shipping is {money(SHIPPING_CENTS)}, and free from {money(FREE_SHIPPING_AT)}.
        </p>
        <div className="mt-8">
          <ProductGrid products={featured} />
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-6xl items-center gap-8 px-4 md:grid-cols-2">
        <img src="/images/still-life.webp" alt="A wooden shoe last, folded leather, linen thread, and a sole sample" className="w-full object-cover" />
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">A note</p>
          <h2 className="display mt-3 text-4xl leading-tight">Made for the demo, not a factory.</h2>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
            Every shoe photograph on this site was generated for Marlow. There are no real brand marks, and the names are ours. Sign in, fill a bag, and place a demo order. The history stays with your account.
          </p>
        </div>
      </section>
    </div>
  );
}
