export const DEMO_EMAIL = "demo@marlow.shop";
export const DEMO_PASSWORD = "DemoShoes2026";
export const DEMO_NAME = "Demo Shopper";
export const DEMO_USER_ID = "00000000-0000-4000-8000-0000000000d1";

export const FREE_SHIPPING_AT = 15000;
export const SHIPPING_CENTS = 1200;

export const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Germany",
  "France",
  "Canada",
  "Australia",
  "Netherlands",
  "Sweden",
  "Ireland",
  "Japan",
  "Singapore",
  "New Zealand",
];

export function shippingCents(subtotalCents: number) {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= FREE_SHIPPING_AT ? 0 : SHIPPING_CENTS;
}

export function money(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function safeNext(value: FormDataEntryValue | null) {
  const next = String(value || "");
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/";
  return next;
}
