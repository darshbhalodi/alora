# ALORA — Parfums (build)
React + Vite + TypeScript · three.js (R3F) · GSAP ScrollTrigger · Lenis · Zustand.

    npm install
    npm run dev

- `src/data.ts` — all copy and product data (edit here).
- `src/Scene.tsx` — one fixed WebGL canvas (ortho camera, 1 unit = 1 px). Bottles follow DOM `[data-anchor]` elements each frame; clicking a bottle flies it into the product page while the others fall away.
- `src/Home.tsx` — diagonal arc carousel + star seal (wheel / drag / arrows / Enter).
- `src/Product.tsx` — hero, story, other extraits arc (with "Yours" dock), tunnel, composition, worn & wanted, CTA footer.
- One clock: GSAP ticker drives Lenis, ScrollTrigger and the R3F renderer.
- Layering: DOM text (z2) < WebGL canvas (z5) < header (z20). Replace placeholder photo tiles in `Product.tsx` with your own images.
Not built yet: WebGL spray mist (intro uses a CSS bloom), mobile texture tiers, travertine/walnut PBR maps.

## Adding photos
Drop JPGs in `public/photos/` named `hero-1.jpg`, `hero-2.jpg` (hero polaroids) and `worn-1.jpg` … `worn-8.jpg` ("Worn & wanted"), or change the paths in `src/data.ts`. Missing files fall back to the dark placeholder tiles. Portrait ~4:5, about 1200px tall, is ideal.

## v2 — shop upgrade
- **Header:** Shop · Contact · Hire me (left), logo (centre), Menu + live cart count (right). Hash routes: `#/` `#/p/3` `#/shop` `#/contact` `#/checkout` `#/success` (`src/nav.ts`).
- **Shop:** filter by family, sort by price, quick add (`Pages.tsx`). Product pages get a sticky buy bar with size (30/50/100 ml) + quantity (`BuyBar.tsx`).
- **Cart:** persisted Zustand store (`cart.ts`) + slide-in drawer, free-shipping nudge. Prices/sizes/shipping/contact/hire details are all in `data.ts`.
- **Checkout is a DEMO.** `checkout.ts → placeOrder()` is the one function to replace with `POST /api/orders` + Razorpay Checkout + server-side signature verification. The server must recompute prices itself.
- **Edit before launch:** `contact` and `hire` in `data.ts` hold placeholder email / phone / WhatsApp.
- The WebGL canvas is paused and hidden on plain pages (shop, contact, checkout).
