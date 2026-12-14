"use client";

export function SortSelect({ value }: { value: string }) {
  return (
    <select
      name="sort"
      aria-label="Sort"
      defaultValue={value}
      className="border border-[var(--line)] bg-white px-3 py-2.5 text-sm"
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      <option value="featured">Featured</option>
      <option value="price-asc">Price, low to high</option>
      <option value="price-desc">Price, high to low</option>
      <option value="name">Name</option>
    </select>
  );
}
