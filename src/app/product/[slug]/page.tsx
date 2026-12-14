import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/BuyBox";
import { getProduct } from "@/lib/catalog";
import { AUDIENCE_LABEL, CATEGORY_LABEL } from "@/lib/catalog-data";
import { money } from "@/lib/demo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return { title: product?.name ?? "Shoe" };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const product = await getProduct(slug);
  if (!product) notFound();
  const added = query.added === "1";
  const error = query.error === "size" ? "Choose a size." : query.error === "colour" ? "Choose a colour." : "";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2 md:py-12">
      <div className="bg-[var(--soft)]">
        <img
          src={product.image}
          alt={`${product.name} in ${product.colours[0]?.name ?? "studio colour"}`}
          className="aspect-square w-full object-cover"
        />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
          <Link href={`/shop?category=${product.category}`} className="hover:underline">
            {CATEGORY_LABEL[product.category]}
          </Link>
          {" · "}
          {AUDIENCE_LABEL[product.audience]}
        </p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">{product.name}</h1>
        <p className="mt-3 text-lg">{money(product.priceCents)}</p>
        <p className="mt-5 max-w-prose text-sm leading-7">{product.description}</p>
        {added ? (
          <p role="status" className="mt-5 border border-[var(--moss)] bg-[#e7efe9] px-4 py-3 text-sm">
            Added to your bag. <Link href="/cart" className="underline">View bag</Link>
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-5 border border-[var(--clay)] bg-[#f8ece7] px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
        <BuyBox product={product} />
        <details className="mt-8 border-t border-[var(--line)] pt-4">
          <summary className="cursor-pointer text-sm">Materials and fit</summary>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{product.details}</p>
        </details>
      </div>
    </div>
  );
}
