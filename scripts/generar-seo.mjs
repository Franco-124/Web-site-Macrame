#!/usr/bin/env node
/**
 * Generates the SEO/AEO layer from productos.js and seo-data.mjs:
 *  - JSON-LD (Store, ItemList of Products, FAQPage) inside index.html
 *  - static catalog fallback (<noscript>) and visible FAQ inside index.html
 *  - sitemap.xml (with image entries) and llms.txt
 *
 * Run after editing products or FAQ:  node scripts/generar-seo.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
import { SITIO, FAQ } from "./seo-data.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = (archivo) => readFileSync(path.join(RAIZ, archivo), "utf8");
const escribir = (archivo, contenido) => writeFileSync(path.join(RAIZ, archivo), contenido);

function cargarProductos() {
  const contexto = {};
  vm.runInNewContext(`${leer("productos.js")}\nthis.CATEGORIAS = CATEGORIAS; this.productos = productos;`, contexto);
  return { CATEGORIAS: contexto.CATEGORIAS, productos: contexto.productos };
}

const escapar = (texto) =>
  String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const absoluta = (ruta) => new URL(ruta, SITIO.url).href;
const foto = (clave) => absoluta(`images/web/${clave}-1200.webp`);
const pesos = (precio) => `$${precio.toLocaleString("es-CO")}`;
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const conMacrame = (nombre) => (/macram/i.test(nombre) ? nombre : `${nombre} en macramé`);

function describir(p) {
  return [
    `${conMacrame(p.nombre)} tejido a mano en Amagá, Antioquia.`,
    `Material: ${p.material}.`,
    p.medidas ? `Medidas: ${p.medidas}.` : "",
    p.color ? `Colores: ${p.color}.` : "",
    p.nota ? `${mayuscula(p.nota)}.` : "",
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\.\./g, ".");
}

function rangoPrecios(productos) {
  const precios = productos.map((p) => p.precio).filter((p) => p !== null);
  return { min: Math.min(...precios), max: Math.max(...precios) };
}

function faqCompleta(productos) {
  const { min, max } = rangoPrecios(productos);
  return [
    ...FAQ.slice(0, 2),
    {
      pregunta: "¿Cuánto cuesta una pieza en macramé?",
      respuesta: `Los precios van desde ${pesos(min)} hasta ${pesos(max)} pesos colombianos según la pieza. Los recordatorios y los diseños a medida se cotizan por WhatsApp.`,
    },
    ...FAQ.slice(2),
  ];
}

function jsonLd({ CATEGORIAS, productos }, faq) {
  const tienda = {
    "@type": "Store",
    "@id": `${SITIO.url}#tienda`,
    name: SITIO.nombre,
    description: SITIO.descripcion,
    url: SITIO.url,
    telephone: SITIO.telefono,
    image: absoluta(SITIO.imagen),
    logo: absoluta("images/icon-512.png"),
    priceRange: `${pesos(rangoPrecios(productos).min)} - ${pesos(rangoPrecios(productos).max)}`,
    currenciesAccepted: "COP",
    paymentAccepted: "Nequi, transferencia bancaria",
    areaServed: { "@type": "Country", name: "Colombia" },
    address: {
      "@type": "PostalAddress",
      addressLocality: SITIO.localidad,
      addressRegion: SITIO.region,
      addressCountry: SITIO.pais,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITIO.telefono,
      contactType: "sales",
      availableLanguage: "es",
      url: SITIO.whatsapp,
    },
  };
  const lista = {
    "@type": "ItemList",
    name: "Catálogo de macramé Pauli Encanto",
    itemListElement: productos
      .filter((p) => p.precio !== null)
      .map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: conMacrame(p.nombre),
          description: describir(p),
          image: p.imagenes.map(foto),
          category: CATEGORIAS[p.categoria],
          material: p.material,
          brand: { "@type": "Brand", name: SITIO.nombre },
          offers: {
            "@type": "Offer",
            price: p.precio,
            priceCurrency: "COP",
            availability: "https://schema.org/MadeToOrder",
            url: `${SITIO.url}#catalogo`,
            seller: { "@id": `${SITIO.url}#tienda` },
          },
        },
      })),
  };
  const preguntas = {
    "@type": "FAQPage",
    mainEntity: faq.map(({ pregunta, respuesta }) => ({
      "@type": "Question",
      name: pregunta,
      acceptedAnswer: { "@type": "Answer", text: respuesta },
    })),
  };
  const grafo = { "@context": "https://schema.org", "@graph": [tienda, lista, preguntas] };
  return `<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, "\\u003c")}</script>`;
}

function catalogoEstatico({ CATEGORIAS, productos }) {
  const items = productos
    .map(
      (p) => `<li><h3>${escapar(conMacrame(p.nombre))}</h3><p>${escapar(CATEGORIAS[p.categoria])} · ${p.precio === null ? "Precio a consultar" : pesos(p.precio)}</p><p>${escapar(describir(p))}</p><img src="images/web/${p.imagenes[0]}-400.webp" alt="${escapar(conMacrame(p.nombre))}" width="400" height="500" loading="lazy" /></li>`,
    )
    .join("");
  return `<noscript><ul class="catalogo-estatico">${items}</ul></noscript>`;
}

const faqHtml = (faq) =>
  faq
    .map(({ pregunta, respuesta }) => `<details class="faq-item"><summary>${escapar(pregunta)}</summary><p>${escapar(respuesta)}</p></details>`)
    .join("\n          ");

function reemplazarBloque(html, nombre, contenido) {
  const patron = new RegExp(`(<!-- seo:${nombre}:inicio -->)[\\s\\S]*?(<!-- seo:${nombre}:fin -->)`);
  if (!patron.test(html)) throw new Error(`Marker seo:${nombre} not found in index.html`);
  return html.replace(patron, (_, inicio, fin) => `${inicio}\n${contenido}\n${fin}`);
}

function sitemap({ productos }) {
  const hoy = new Date().toISOString().slice(0, 10);
  const imagenes = [SITIO.imagen.replace(/^images\/web\/(.+)-1200\.webp$/, "$1"), ...productos.flatMap((p) => p.imagenes)];
  const etiquetas = [...new Set(imagenes)].map((clave) => `    <image:image><image:loc>${foto(clave)}</image:loc></image:image>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITIO.url}</loc>
    <lastmod>${hoy}</lastmod>
${etiquetas}
  </url>
</urlset>
`;
}

function llmsTxt({ CATEGORIAS, productos }, faq) {
  const porCategoria = Object.entries(CATEGORIAS)
    .map(([clave, etiqueta]) => {
      const lineas = productos
        .filter((p) => p.categoria === clave)
        .map((p) => `- ${conMacrame(p.nombre)}: ${p.precio === null ? "precio a consultar" : `${pesos(p.precio)} COP`}. ${describir(p)}`);
      return `### ${etiqueta}\n\n${lineas.join("\n")}`;
    })
    .join("\n\n");
  const preguntas = faq.map(({ pregunta, respuesta }) => `### ${pregunta}\n\n${respuesta}`).join("\n\n");
  return `# ${SITIO.nombre}

> ${SITIO.descripcion}

- Sitio: ${SITIO.url}
- WhatsApp y Nequi: ${SITIO.telefono} (${SITIO.whatsapp})
- Ubicación: ${SITIO.localidad}, ${SITIO.region}, Colombia
- Envíos: domicilio gratis en Amagá; resto de Colombia por Interrapidísimo
- Pagos: Nequi o transferencia bancaria, abono del 50% al confirmar

## Catálogo

${porCategoria}

## Preguntas frecuentes

${preguntas}
`;
}

function main() {
  const datos = cargarProductos();
  const faq = faqCompleta(datos.productos);
  let html = leer("index.html");
  html = reemplazarBloque(html, "jsonld", `    ${jsonLd(datos, faq)}`);
  html = reemplazarBloque(html, "catalogo", `          ${catalogoEstatico(datos)}`);
  html = reemplazarBloque(html, "faq", `          ${faqHtml(faq)}`);
  escribir("index.html", html);
  escribir("sitemap.xml", sitemap(datos));
  escribir("llms.txt", llmsTxt(datos, faq));
  console.log(`SEO generated: ${datos.productos.length} products, ${faq.length} FAQ entries.`);
}

main();
