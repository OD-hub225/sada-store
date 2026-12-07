# SADA — online store

A static storefront for @sada_fustan with no build step and no dependencies. You can open `index.html` directly or upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).

## Files
- `data.js`: everything you edit, including products, prices, sizes, delivery fees, the WhatsApp number, and all English/Arabic text.
- `app.js`: pages, cart, checkout and animations.
- `styles.css`: the look (blush, marble, neon and arch shapes taken from the showroom).
- `assets/img/`: dress photos (`<product-id>.webp`).

## Adding a dress
1. Put a dress-only photo (on a hanger, white background, portrait 3:4) at `assets/img/<id>.webp`.
2. Add an entry to `PRODUCTS` in `data.js` with the same `id`, a `cat` (`jalabiya`, `toob`, `kaftan`, `evening`), a `price` in EGP, `sizes` (`['OS']` = one size), and the English and Arabic name and description.

## How orders work
Checkout collects the customer's details, delivery method and payment choice. The thank-you page then opens WhatsApp with the full order pre-filled and addressed to `CONFIG.whatsapp`. No payment is taken online.

**Please check before going live:** prices, delivery fees (`CONFIG.delivery`), the free-delivery threshold, delivery times, the exchange policy, and the size-guide measurements are placeholders.
