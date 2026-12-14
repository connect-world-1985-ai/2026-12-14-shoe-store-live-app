import { addToCart } from "@/lib/actions";
import type { Product } from "@/lib/catalog-data";

export function BuyBox({ product }: { product: Product }) {
  return (
    <form action={addToCart} className="mt-8 space-y-6">
      <input type="hidden" name="productId" value={product.id} />
      <fieldset>
        <legend className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Colour</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.colours.map((colour, index) => (
            <label key={colour.name} className="cursor-pointer">
              <input
                type="radio"
                name="colour"
                value={colour.name}
                defaultChecked={index === 0}
                className="peer sr-only"
              />
              <span className="inline-flex items-center gap-2 border border-[var(--line)] bg-white px-3 py-2 text-sm peer-checked:border-[var(--ink)] peer-checked:bg-[var(--ink)] peer-checked:text-[var(--paper)]">
                <span className="h-3 w-3 rounded-full border border-black/20" style={{ background: colour.hex }} />
                {colour.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">US size</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.sizes.map((size) => (
            <label key={size} className="cursor-pointer">
              <input type="radio" name="size" value={size} required className="peer sr-only" data-testid={`size-${size}`} />
              <span className="inline-flex h-11 min-w-11 items-center justify-center border border-[var(--line)] bg-white px-3 text-sm peer-checked:border-[var(--ink)] peer-checked:bg-[var(--ink)] peer-checked:text-[var(--paper)]">
                {size}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
        Quantity
        <select name="quantity" defaultValue="1" className="mt-3 block w-28 border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal">
          {[1, 2, 3, 4].map((qty) => (
            <option key={qty} value={qty}>
              {qty}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        data-testid="add-to-cart"
        className="w-full bg-[var(--moss)] px-5 py-3.5 text-sm tracking-wide text-[#f6f1ea] hover:bg-[#1b2b22] sm:w-auto"
      >
        Add to bag
      </button>
      <p className="text-sm text-[var(--muted)]">The photograph shows {product.colours[0]?.name}. Other colours are the same last.</p>
    </form>
  );
}
