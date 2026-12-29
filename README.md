# UPRA — Cinematic 3D Soap Store

A luxury e-commerce site for UPRA with real-time 3D soap bars, rendered product "photography", and a complete shopping flow. It's plain HTML, CSS and JavaScript with no build step. Three.js loads from a CDN.

## Run locally

```powershell
node server.js 5173
```

Then open http://localhost:5173.

## Before launch: replace placeholder content

| What | Where |
| --- | --- |
| **Logo**: drop in the original UPRA logo with the same filename. The header, loader, footer, favicon, the engraving on the bars and the 3D pack cartons all use it. | `assets/logo.svg` |
| **Prices** (still placeholders) and **bar colours** (each bar has two layers, `color` and `layer2`) | `js/data.js` → `PRODUCTS` |
| **Ratings, ingredients, weight**: hidden while `null`; filling them in shows them on the page | `js/data.js` |
| **Benefits copy**: kept to design and experience language; replace it with verified benefits | `js/data.js` → `BENEFITS` |
| **Currency, shipping costs** | `js/data.js` → `STORE` |
| **FAQ answers, social links, contact email** | `js/data.js` |
| **About, Shipping & Returns, Privacy text**: dashed boxes on the page mark the placeholders | `js/app.js` (info pages) |

## Structure

- `index.html`: shell (header, footer, cart drawer, search, quick view, loader)
- `css/styles.css`: the whole design system and responsive layouts
- `js/data.js`: all store content
- `js/soap3d.js`: 3D engine. It builds the two-layer bars and the pack cartons (modelled on the real UPRA boxes) procedurally and handles the hero stage, the 360° showcase, product renders and the lifestyle scene (travertine, linen, ceramics, sunlight through leaves).
- `js/app.js`: router, cart and wishlist (saved in localStorage), pages, animations

## Going live

- **Checkout is a demo.** It validates the form and shows a confirmation, but it takes no payment. Connect a payment provider in `mountCheckout` (in `js/app.js`).
- **Newsletter and contact forms** need an email or CRM service.
- **SEO:** every page has its own address (`/shop`, `/product/de-tan`), served by the single-page setting in `wrangler.jsonc`. For full search indexing, move to server-rendered or pre-rendered routes, for example by porting to Next.js or Astro.
