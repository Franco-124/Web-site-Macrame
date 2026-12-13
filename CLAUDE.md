# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static e-commerce showcase for **Pauli Encanto**, a Colombian macramé artisan business. No build tooling: pure HTML/CSS/JavaScript served as-is. Deployed by Vercel from GitHub `main` (project `web-site-macrame`).

## Running Locally

```
python -m http.server 8000
```

Then open `http://localhost:8000`. No install, no build step.

## Architecture

- **`index.html`**: single page in Spanish. Fixed navbar > hero (layered stage: photo plate, wooden rod, two hanging product tags) > facts strip > catalog (`#catalogo`, filled by JS) > taller > "Cómo pedir" (scroll-drawn cord that ties a knot per step) > WhatsApp order form (`#pedido`) > footer. Holds an inline SVG icon sprite (`#i-<name>` symbols, Lucide paths); use icons with `<svg class="ic"><use href="#i-name"/></svg>`. No icon library is loaded.
- **`productos.js`**: `CATEGORIAS` map and the `productos` array (data only).
- **`script.js`**: rendering and behavior.
  - `renderizarFiltros()` / `renderizarCatalogo(categoria)`: filter chips and cards.
  - `crearTarjetaProducto(producto, indice)`: card with lazy carousel (only the first slide loads; others load on navigation).
  - Basket (`cesta`, persisted in `localStorage` key `pauli-cesta`) and the WhatsApp form: `componerMensaje()` builds the message, `validar()` requires a name plus at least one piece, interest chip or detail. Live message preview.
  - `configurarMovimiento()`: one rAF-throttled scroll handler; hero depth, cord drawing and inset parallax run only while their section is on screen. Honors `prefers-reduced-motion`.
- **`styles.css`**: all styles, tokens in `:root`. Breakpoints at 1080px, 860px and 560px. Self-hosted fonts in `fonts/` (Playfair Display + Manrope, latin subset).
- **`vercel.json`**: cache headers for fonts, images, CSS/JS.

## Product Data and Images

Each product: `nombre`, `categoria` (key of `CATEGORIAS`), `imagenes` (photo keys), `material`, optional `medidas`, `color`, `nota`, and `precio` (COP integer, `null` = price on request).

Photos exist only as WebP in `images/web/<key>-400.webp`, `-640.webp` and `-1200.webp` (lightbox). To add a photo, export the three sizes, for example:

```
cwebp -q 70 -m 6 -resize 640 0 -metadata none foto.jpg -o images/web/<key>-640.webp
```

(same for 400 and 1100 → `-1200.webp`), then reference `<key>` in `productos.js`.

## SEO / AEO (generated, do not hand-edit)

`node scripts/generar-seo.mjs` rewrites the blocks between `<!-- seo:jsonld|catalogo|faq:inicio -->` and `...:fin -->` in `index.html` (Store + Product ItemList + FAQPage JSON-LD, a `<noscript>` catalog for crawlers that skip JS, the visible FAQ) and regenerates `sitemap.xml` and `llms.txt`. **Run it after every change to `productos.js` or `scripts/seo-data.mjs`**, then commit the outputs. Business facts and FAQ answers live in `scripts/seo-data.mjs`; keep them true. `robots.txt` allows Google and AI crawlers. `.vercelignore` keeps `scripts/` out of the deploy.

## WhatsApp Integration

All CTAs go to `+573126068990`. Card icon buttons open a chat about that product; the order form composes one message with the basket, interests, city, delivery type and timing.
