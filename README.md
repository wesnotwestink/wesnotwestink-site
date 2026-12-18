# Wesnotwest Ink website

A plain static site (no build step) for GitHub Pages, with a shopping cart that checks out through PayPal.

## Files
- `index.html` – the page (home banner, shop, about, contact)
- `styles.css` – the look
- `shop-data.js` – **edit this one**: PayPal account, contact email, shipping, and the list of artwork with prices
- `shop.js` – cart and PayPal checkout code
- `images/` – artwork, logo, banner
- `CNAME` – tells GitHub Pages to serve the site at www.wesnotwestink.com

## Before going live
1. In `shop-data.js` set `paypalAccount` to the email of the PayPal Business account, `contactEmail`, real prices and sizes, then `samplePrices: false`.
2. Mark a piece sold with `sold: true`.

## Domain (Network Solutions DNS)
- `www` CNAME → `<github-username>.github.io`
- `@` A records → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
