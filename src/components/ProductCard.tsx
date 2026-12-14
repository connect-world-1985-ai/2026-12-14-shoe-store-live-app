import Link from "next/link";
import { AUDIENCE_LABEL, CATEGORY_LABEL, type Product } from "@/lib/catalog-data";
import { money } from "@/lib/demo";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <Link href={`/product/${product.slug}`} data-testid={`product-${product.slug}`} className="group block">
        <div className="aspect-square overflow-hidden bg-[var(--soft)]">
          <img
            src={product.image}
            alt={`${product.name} in ${product.colours[0]?.name ?? "the studio colour"}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {CATEGORY_LABEL[product.category]} · {AUDIENCE_LABEL[product.audience]}
            </p>
            <h3 className="display mt-1 text-xl leading-tight">{product.name}</h3>
          </div>
          <p className="shrink-0 text-sm">{money(product.priceCents)}</p>
        </div>
      </Link>
      <ul className="mt-2 flex gap-1.5" aria-label="Colours">
        {product.colours.map((colour) => (
          <li key={colour.name}>
            <span
              title={colour.name}
              className="block h-3 w-3 rounded-full border border-black/15"
              style={{ background: colour.hex }}
            />
          </li>
        ))}
      </ul>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
