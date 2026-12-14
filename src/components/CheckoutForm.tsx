"use client";

import { useActionState } from "react";
import { placeOrder } from "@/lib/actions";
import { COUNTRIES, money } from "@/lib/demo";

type SummaryLine = {
  name: string;
  quantity: number;
  size: string;
  colour: string;
  lineCents: number;
};

export function CheckoutForm({
  summary,
}: {
  summary: {
    lines: SummaryLine[];
    subtotalCents: number;
    shippingCents: number;
    totalCents: number;
    email: string;
  };
}) {
  const [state, action, pending] = useActionState(placeOrder, { error: "" });

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div className="space-y-8">
        <section>
          <h2 className="display text-2xl">Shipping</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="name" autoComplete="name" className="sm:col-span-2" />
            <Field label="Address" name="line1" autoComplete="address-line1" className="sm:col-span-2" />
            <Field label="Apartment, suite (optional)" name="line2" autoComplete="address-line2" required={false} className="sm:col-span-2" />
            <Field label="City" name="city" autoComplete="address-level2" />
            <Field label="State / region" name="region" autoComplete="address-level1" />
            <Field label="Postal code" name="postal" autoComplete="postal-code" />
            <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
              Country
              <select name="country" required defaultValue="" autoComplete="country-name" className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal">
                <option value="" disabled>
                  Choose a country
                </option>
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">Receipt email: {summary.email}</p>
        </section>
        <section className="border border-dashed border-[var(--clay)] bg-[#faf6f1] p-5">
          <h2 className="display text-2xl">Demo payment</h2>
          <p className="mt-3 text-sm leading-6">
            Nothing is charged. Marlow does not ask for a card number, an expiry date, or a security code. Placing the order marks it paid with a pretend tender called Demo checkout.
          </p>
        </section>
        {state.error ? (
          <p role="alert" className="border border-[var(--clay)] bg-[#f8ece7] px-4 py-3 text-sm">
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          data-testid="place-order"
          disabled={pending}
          className="w-full bg-[var(--moss)] px-5 py-3.5 text-sm tracking-wide text-[#f6f1ea] hover:bg-[#1b2b22] disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Placing order…" : "Place demo order"}
        </button>
      </div>
      <aside className="h-fit border border-[var(--line)] bg-[var(--card)] p-5">
        <h2 className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {summary.lines.map((line) => (
            <li key={`${line.name}-${line.size}-${line.colour}`} className="flex justify-between gap-3">
              <span>
                {line.name}
                <span className="block text-[var(--muted)]">
                  {line.colour} / US {line.size} · {line.quantity}
                </span>
              </span>
              <span>{money(line.lineCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{money(summary.subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd>{summary.shippingCents === 0 ? "Free" : money(summary.shippingCents)}</dd>
          </div>
          <div className="flex justify-between text-base">
            <dt>Total</dt>
            <dd>{money(summary.totalCents)}</dd>
          </div>
        </dl>
      </aside>
    </form>
  );
}

function Field({
  label,
  name,
  autoComplete,
  className = "",
  required = true,
}: {
  label: string;
  name: string;
  autoComplete: string;
  className?: string;
  required?: boolean;
}) {
  return (
    <label className={`block text-xs uppercase tracking-[0.16em] text-[var(--muted)] ${className}`}>
      {label}
      <input
        name={name}
        required={required}
        autoComplete={autoComplete}
        className="mt-2 w-full border border-[var(--line)] bg-white px-3 py-3 text-base normal-case tracking-normal"
      />
    </label>
  );
}
