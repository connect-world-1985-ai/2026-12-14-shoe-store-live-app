# Marlow

A working demonstration shoe shop: browse, search, sign in, keep a bag, and check out with a pretend payment.

Nothing is for sale. Card numbers are never collected, and orders are not shipped.

## Demo account

- Email: `demo@marlow.shop`
- Password: `DemoShoes2026`

You can also create your own account. Bags for a signed-in shopper are stored on the account. A guest bag stays in the browser until sign-in, then it is merged.

## Run it locally

PostgreSQL and Node.js 20 or newer.

```bash
createdb marlow
cp .env.example .env.local
npm install
npm run dev
```

`DATABASE_URL` must point at Postgres. On first request the app creates the tables, loads the 24 shoes, and resets the demo account password to the value above so the published sign-in keeps working.

```bash
npm run build
npm start
```

## What is in the shop

- 24 original shoes across running, casual, boots, formal, and kids
- Text search, plus category, audience, and sort
- Sign-up and signed session cookies
- Bag: add, change quantity, remove
- Checkout with a shipping address and a clearly marked demo payment
- Order confirmation and an order history

Product, category, and shop photographs were generated for this project. They are not photographs of real branded shoes.

## Hosting

`cursor-app.json` asks Grok Build for a managed Postgres database. The schema lives in `migrations/001_init.sql`. The app also applies that file itself when `DATABASE_URL` is present, then upserts the catalog.

To publish it as a public app, open this cloud agent, choose the app named Marlow, agree to the publishing terms, and set access to Public. The host injects `DATABASE_URL`. Do not commit a database URL or a `.env` file. Private or team visibility would put the shop behind a Grok Build sign-in, which is separate from the shop's own accounts.
