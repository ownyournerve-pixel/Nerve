# Phase 5 — Real Shopify Storefront

This phase replaces the local preview commerce with the real Shopify Storefront API while keeping the NERVE design, pages and EN / AR / RTL experience.

## What changed

### Products and collections (Storefront API)
- Added `src/shopify/config.ts`, `client.ts`, `queries.ts`, `types.ts`, `map.ts`, `catalog.tsx` and `cart.ts`.
- The catalog is loaded once from Shopify with GraphQL over `fetch`:
  - `products` (paginated, 100 per page) with title, description, options, images, variants, prices, compare-at prices, `availableForSale` per variant and handle.
  - `collections` with their product handles.
  - Queries use `@inContext(country: EG)` so prices are requested in the Egypt market.
- `mapShopifyProduct` maps each Shopify product to the existing `Product` shape:
  - `id` and `handle` are the Shopify product handle.
  - `price` is the lowest variant price, `compareAtPrice` is taken from the matching variant.
  - `sizes` comes from the Size option (or variant titles, or `One size`).
  - `options` keeps the raw Shopify options (colour, size, etc.) and `variants` keeps variant ids and per-variant availability.
  - `category` is matched from product type / tags / collection handles; `line` (Women / Men) uses tags.
  - `stock` is `100` when at least one variant is available and `0` when none is. The Storefront API only exposes `availableForSale` without the inventory scope, so the UI never shows a fake "only N left" claim.
  - `currency` defaults to EGP; the UI formats all prices in EGP.
- **API version**: `2026-10` is used by default. It was checked on 23 December 2026 against Shopify's API versioning documentation and is the latest stable Storefront API version. A valid override can be set with `VITE_SHOPIFY_API_VERSION`.
- `/shop` and `/shop/:category`:
  1. First try a Shopify collection whose handle equals the URL slug.
  2. Then fall back to product type / tags / category mapping for the existing slugs: `drop-01`, `hoodies`, `tees`, `knitwear`, `cargos`, `accessories`, `women`, `men`.
- `/product/:handle` loads the product by its Shopify handle.
- `/product/gust` and other old sample URLs now show "Piece not found" or the setup state; there is no sample catalogue in the app.
- The sample `pieces` array, sample product helpers, the fake checkout form, mock receipt, local promo code math, local shipping fee math, local governorate form and local order reference generator were removed.
- `src/utils/egypt.ts` now only keeps `formatEGP` and `recommendSize` (used by the Size Finder). The existing test file was updated to cover those helpers.
- Home, Shop, Product, Quick View, Search, Bag, Fit Room (wardrobe), About product links and the "Fit Room" teaser now read from the Shopify catalog. Lookbook, About prose and editorial photos keep their NERVE content and brand images.
- "Complete the look" on product pages shows other live Shopify products instead of hardcoded sample IDs.

### Cart (Shopify Cart API)
- Cart id is stored in `localStorage` under `nerve.shopify.cart.v1`.
- On start the app reloads the cart with the `cart` query. If Shopify says the cart no longer exists, the stored id is cleared.
- Uses `cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove` and `cart` with `@inContext(country: EG)`. `cartCreate` sets `buyerIdentity.countryCode: EG`.
- The bag drawer shows real lines from Shopify: product image/name, selected options, quantity controls, remove button, subtotal, applied discount codes and total from `cart.cost`. Shipping and taxes are labelled "Calculated at checkout".
- Header bag count uses `cart.totalQuantity`.
- All cart mutations go through a queue so rapid clicks do not create two carts. If a stored cart expired during add, the app creates a new cart and retries once.
- Product pages and Quick View support colour and size option selection with per-variant availability; unavailable combinations are disabled.
- The old local promo input, governorate/area inputs, free-shipping progress math and local promo modal apply action are removed. The community code card now only copies the code and tells the customer to enter it at Shopify checkout.

### Checkout
- The fake `/checkout` form and mock receipt are removed.
- The bag "Proceed to checkout" button is a direct link to `cart.checkoutUrl` (Shopify hosted checkout).
- `/checkout` now shows the real bag summary and subtotal/total from Shopify plus a "Continue to Shopify checkout" button that opens `cart.checkoutUrl`.
- Payment methods (card, InstaPay, cash on delivery) and shipping/discounts are configured by the store owner in Shopify and appear in Shopify checkout.

### Routes and deep links
- Routes stay `/`, `/shop`, `/shop/:category`, `/product/:handle`, `/wardrobe`, `/lookbook`, `/about`, `/checkout`.
- Added `vercel.json` with an SPA fallback rewrite to `/index.html` so deep links work on refresh on Vercel.
- Vite dev server already falls back to `index.html` for deep links.

### Configuration and setup state
- Only public env vars are used:
  - `VITE_SHOPIFY_STORE_DOMAIN`
  - `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN` (public Storefront access token)
  - optional `VITE_SHOPIFY_API_VERSION`
- No Admin API token is used or requested anywhere.
- `.env.example` added; `.gitignore` excludes `.env`, `.env.local` and other local env files.
- If the env vars are missing, Shop, Product, Home product sections, Fit Room, Bag and Checkout show a friendly setup state in EN and AR. No sample products are shown and no fake product cards appear.
- There is no mock mode. The app never falls back to fake products.

### Files of interest
- `src/shopify/*` — Storefront client, queries, mapping, catalog provider, Cart API helpers.
- `src/components/ShopifySetup.tsx` — setup / loading / error states (EN + AR).
- `src/main.tsx` — cart state, bag drawer, search, routing, providers.
- `src/store.tsx` — Shop, Product page, Checkout page.
- `src/collection.ts` — shared `Product` type and editorial data only (no sample products).
- `src/ui.tsx` — product images now use Shopify product images with a neutral NERVE placeholder when an image is missing.
- `src/shopify.css` — setup state, loading spinner, checkout and placeholder styles.
- `scripts/check-shopify.mjs` — env validation + one Storefront query.
- `vercel.json` — SPA fallback.

## How to set env vars

1. Copy `.env.example` to `.env.local`.
2. Fill in:

```env
VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-public-storefront-access-token
```

3. Restart `npm run dev`.
4. On Vercel, add the same two variables in Project Settings → Environment Variables for Production / Preview / Development, then redeploy.

Never commit `.env.local`. Never put a token in code, chat or commits.

## Shopify setup checklist (for the store owner)

1. In Shopify Admin, install the **Headless** sales channel.
2. Create a **new storefront** in the Headless channel (for example "NERVE Web").
3. Open the storefront settings and copy the **public Storefront API access token** into `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN`. Do not use an Admin API token.
4. Set the store's default/local currency to **EGP** and make sure the **Egypt market** is active, so Storefront prices return in EGP.
5. In the Headless channel, enable the storefront permissions you need: products, collections, cart and checkout.
6. Add **Egypt shipping zones and rates** (and free-shipping rules if wanted), plus payment providers / cash on delivery, in Shopify settings. Shopify checkout shows them.
7. Publish the products to the Headless sales channel. Use these conventions for the category routes:
   - Collection handle matching the route slug (`drop-01`, `hoodies`, `tees`, `knitwear`, `cargos`, `accessories`, `women`, `men`) is used first.
   - Otherwise the app matches product type / tags. Helpful tags: `drop-01`, `hoodies`, `tees`, `knitwear`, `cargos`, `accessories`, `women`, `men`.
   - Give products a Size option (values like `XS`–`XL`, or `One size`) and, if needed, a Color option.
8. If the promo cards `NERVE10` and `DROP10` are still used, create those discount codes in Shopify Admin. The storefront no longer applies discounts locally.
9. Add products to the Headless channel. If the catalogue is empty the shop shows an empty-category message instead of sample products.

## Check script

```bash
npm run check:shopify
```

`scripts/check-shopify.mjs` reads process env and `.env` / `.env.local`, validates both public env vars, rejects Admin-style tokens, checks the domain format, and sends one Storefront query (`shop` + first 3 products) to the configured API version. It exits non-zero with a clear message on missing variables or Shopify errors.

Observed runs in this phase:
- Without env vars: exits `1` with `missing VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN.` and instructions.
- With a fake Admin-style token (`shpat_...`): exits `1` with "the token looks like an Admin API token."
- With `example.myshopify.com` and a fake public-format token: exits `1` with `Shopify returned HTTP 401` and a token/channel hint.
- A passing run requires real store credentials and was **not** possible in this phase.

## What was tested and passed

- `npx tsc --noEmit` (`npm run lint`) — passed, exit `0`.
- `npm run build` (`tsc --noEmit && vite build`) — passed, exit `0` (509 modules transformed; Vite reports the existing chunk-size warning for the single JS bundle).
- `npm test` (`node --test src/utils/egypt.test.ts`) — passed, 3 tests (formatEGP EN/AR, invalid value safety, recommendSize).
- `npm run check:shopify` without env vars — failed clearly as expected (exit `1`), no results invented.
- Browser check with headless Chromium against the dev server (`127.0.0.1:3000`), routes `/`, `/shop`, `/shop/hoodies`, `/product/gust`, `/wardrobe`, `/lookbook`, `/about`, `/checkout`, each in EN and AR at 390px and 1440px:
  - EN pages have `lang="en"` and `dir="ltr"`; AR pages have `lang="ar"` and `dir="rtl"`; language toggle switches both and stores the language.
  - Setup state is visible in EN and AR on Shop, Product, Home product sections, Fit Room, Bag, Checkout when env vars are missing. No `.card` product elements render; no sample product names appear.
  - Lookbook and About render their brand content in EN and AR.
  - No horizontal page overflow at 390px or 1440px on the checked routes.
  - No console errors or page errors were recorded.
  - Bag drawer opens and shows the compact setup state in EN.
  - Checked screenshots visually: NERVE header, announcement bar, hero, typography, dark setup panel and RTL mirroring look consistent at 390px and 1440px. (Screenshots were test artifacts and are not committed.)

## What needs real credentials / was not tested

Real Shopify calls could **not** be tested in this phase because no store domain or public Storefront access token was available.

Still unverified against a live store:
- That the product/collection queries and Cart mutations validate against the live 2026-10 schema and the store's granted scopes.
- Real product data mapping (options, images, compare-at prices, handles, EGP presentment prices, category/collection matching).
- Creating a cart, reloading it from `localStorage`, adding/updating/removing lines, and exact subtotal/total values from Shopify.
- That `cart.checkoutUrl` opens the hosted Shopify checkout with card / InstaPay / COD options and Egypt shipping rates.
- Error responses from a real store with wrong or revoked tokens.

Run `npm run check:shopify` with real credentials, then test product browsing, bag quantity changes, remove, refresh with the same bag, and the checkout button before going live.

## Not done in this phase

- **Arabic product content in Shopify**: the Storefront queries fetch one language. `nameAr`, `descriptionAr`, `colorAr` fall back to the English Shopify fields. The site UI itself is fully EN / AR with RTL. Arabic product copy needs Shopify translated content / `@inContext(language: AR)` plus Shopify language setup.
- **Paymob**: no Paymob integration. Payments are whatever the store owner enables in Shopify checkout. Paymob would be a Shopify payment provider setup, not custom storefront code.
- **Bosta / Mylerz**: no courier API integration. Shipping zones/rates and fulfillment are handled in Shopify Admin. Bosta/Mylerz can be connected through Shopify shipping/fulfillment apps or manual fulfillment later.
- **Customer accounts / order history** — not built.
- **Inventory counts / low-stock badges** — only `availableForSale` is used; exact inventory needs an inventory scope and is not shown to avoid fake scarcity numbers.
- **Lookbook / About / Fit Room content from Shopify** — these stay as NERVE editorial pages; the Fit Room uses live Shopify products when configured.
- **Mock mode** — not implemented, so there is no way to show fake products in a production build.
- **Automated tests for the new Shopify mapping/cart code** — only the existing utility test file was kept and updated; no new test suite was added.
- **Deployment** — `vercel.json` and env instructions are added, but no deploy was made.
