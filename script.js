/* global productos, CATEGORIAS */
const WHATSAPP = "573126068990";
const CESTA_KEY = "pauli-cesta";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icono = (nombre) => `<svg class="ic" aria-hidden="true"><use href="#i-${nombre}"/></svg>`;
const conMacrame = (nombre) => (/macram/i.test(nombre) ? nombre : `${nombre} en macramé`);
const formatoPrecio = (precio) =>
  precio === null ? "Precio a consultar" : `$${precio.toLocaleString("es-CO")}`;
const urlWhatsApp = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
/** Photo key -> optimized file, e.g. "arbol-vida-01" -> "images/web/arbol-vida-01-640.webp" */
const SIZES_TARJETA = "(max-width: 560px) 46vw, (max-width: 1100px) 31vw, 300px";
const webp = (clave, ancho = 640) => `images/web/${clave}-${ancho}.webp`;

/* ---------- Catalog ---------- */

function crearMedia({ imagenes, nombre }) {
  const slides = imagenes
    .map((src, i) => {
      const srcset = `${webp(src, 400)} 400w, ${webp(src)} 640w`;
      const fuente = i === 0 ? `src="${webp(src)}" srcset="${srcset}"` : `data-src="${webp(src)}" data-srcset="${srcset}"`;
      return `<img class="producto-imagen${i === 0 ? " activa" : ""}" ${fuente} data-full="${webp(src, 1200)}" sizes="${SIZES_TARJETA}" alt="${conMacrame(nombre)}, foto ${i + 1} de ${imagenes.length}" width="640" height="800" loading="lazy" decoding="async" />`;
    })
    .join("");
  if (imagenes.length === 1) return `<div class="producto-media">${slides}</div>`;
  const dots = imagenes.map((_, i) => `<span class="dot${i === 0 ? " activo" : ""}"></span>`).join("");
  return `
    <div class="producto-media carrusel">
      ${slides}
      <button class="carrusel-btn prev" type="button" aria-label="Foto anterior de ${nombre}">${icono("chevron-left")}</button>
      <button class="carrusel-btn next" type="button" aria-label="Foto siguiente de ${nombre}">${icono("chevron-right")}</button>
      <div class="dots" aria-hidden="true">${dots}</div>
      <span class="fotos-count">${imagenes.length} fotos</span>
    </div>`;
}

function crearDetalles({ material, medidas, color }) {
  return [
    ["tag", material],
    ["ruler", medidas],
    ["palette", color],
  ]
    .filter(([, valor]) => valor)
    .map(([nombre, valor]) => `<li>${icono(nombre)}<span>${valor}</span></li>`)
    .join("");
}

function crearTarjetaProducto(producto, indice) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "producto-card";
  const pregunta = urlWhatsApp(`Hola Pauli, me interesa: ${producto.nombre}`);
  tarjeta.innerHTML = `
    ${crearMedia(producto)}
    <div class="producto-body">
      <p class="producto-cat">${CATEGORIAS[producto.categoria]}</p>
      <h3 class="producto-nombre">${producto.nombre}</h3>
      <p class="producto-precio">${formatoPrecio(producto.precio)}</p>
      <ul class="producto-detalles">${crearDetalles(producto)}</ul>
      ${producto.nota ? `<p class="producto-nota">${producto.nota}</p>` : ""}
      <div class="producto-acciones">
        <button class="btn btn-primary btn-agregar" type="button" data-agregar="${indice}">
          ${icono("plus")}<span>Agregar al pedido</span>
        </button>
        <a class="btn-icono" href="${pregunta}" target="_blank" rel="noopener" aria-label="Preguntar por ${producto.nombre} en WhatsApp">${icono("message-circle")}</a>
      </div>
    </div>`;
  configurarCarrusel($(".carrusel", tarjeta));
  return tarjeta;
}

const cargarSlide = (img) => {
  if (img?.dataset.src) {
    img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
    img.removeAttribute("data-srcset");
  }
};

function configurarCarrusel(media) {
  if (!media) return;
  const slides = $$(".producto-imagen", media);
  const dots = $$(".dot", media);
  let actual = 0;
  const ir = (destino) => {
    slides[actual].classList.remove("activa");
    dots[actual].classList.remove("activo");
    actual = (destino + slides.length) % slides.length;
    cargarSlide(slides[actual]);
    cargarSlide(slides[(actual + 1) % slides.length]);
    slides[actual].classList.add("activa");
    dots[actual].classList.add("activo");
  };
  media.addEventListener("pointerenter", () => cargarSlide(slides[1]), { once: true });
  $(".prev", media).addEventListener("click", () => ir(actual - 1));
  $(".next", media).addEventListener("click", () => ir(actual + 1));
  let inicioX = 0;
  media.addEventListener("touchstart", (e) => (inicioX = e.touches[0].clientX), { passive: true });
  media.addEventListener(
    "touchend",
    (e) => {
      const diff = inicioX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) ir(diff > 0 ? actual + 1 : actual - 1);
    },
    { passive: true },
  );
}

function renderizarCatalogo(categoria = "todo") {
  const grid = $("#grid-productos");
  const fragmento = document.createDocumentFragment();
  productos.forEach((producto, indice) => {
    if (categoria === "todo" || producto.categoria === categoria) {
      fragmento.appendChild(crearTarjetaProducto(producto, indice));
    }
  });
  grid.replaceChildren(fragmento);
  const total = grid.children.length;
  $("[data-catalogo-resumen]").textContent =
    `${total} ${total === 1 ? "pieza tejida" : "piezas tejidas"} a pedido. Toca una foto para verla en grande.`;
  actualizarBotonesAgregar();
}

function renderizarFiltros() {
  const contenedor = $("[data-filtros]");
  const opciones = [["todo", "Todo"], ...Object.entries(CATEGORIAS)];
  contenedor.innerHTML = opciones
    .map(
      ([clave, etiqueta], i) =>
        `<button type="button" class="filtro" data-filtro="${clave}" aria-pressed="${i === 0}">${etiqueta}</button>`,
    )
    .join("");
  contenedor.addEventListener("click", (event) => {
    const boton = event.target.closest("[data-filtro]");
    if (!boton) return;
    $$(".filtro", contenedor).forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
    renderizarCatalogo(boton.dataset.filtro);
  });
}

/* ---------- Order basket ---------- */

const productoPorNombre = (nombre) => productos.find((p) => p.nombre === nombre);

function leerCesta() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CESTA_KEY) || "{}");
    return Object.fromEntries(
      Object.entries(guardada).filter(
        ([nombre, cantidad]) => productoPorNombre(nombre) && Number.isInteger(cantidad) && cantidad > 0,
      ),
    );
  } catch {
    return {};
  }
}

let cesta = leerCesta();
let intereses = new Set();

function guardarCesta(nueva) {
  cesta = nueva;
  try {
    localStorage.setItem(CESTA_KEY, JSON.stringify(cesta));
  } catch {
    /* storage unavailable: the basket still works for this visit */
  }
  renderizarCesta();
  actualizarBotonesAgregar();
  actualizarPreview();
}

function cambiarCantidad(nombre, delta) {
  const cantidad = Math.max(0, Math.min(99, (cesta[nombre] || 0) + delta));
  const { [nombre]: _omitida, ...resto } = cesta;
  guardarCesta(cantidad > 0 ? { ...resto, [nombre]: cantidad } : resto);
}

function crearFilaCesta(nombre, cantidad) {
  const producto = productoPorNombre(nombre);
  const fila = document.createElement("li");
  fila.className = "cesta-item";
  fila.dataset.nombre = nombre;
  fila.innerHTML = `
    <img src="${webp(producto.imagenes[0], 400)}" alt="" width="56" height="56" loading="lazy" />
    <div><p class="cesta-nombre"></p><p class="cesta-precio">${formatoPrecio(producto.precio)}</p></div>
    <div class="cantidad">
      <button type="button" data-delta="-1" aria-label="Quitar uno">${icono("minus")}</button>
      <span>${cantidad}</span>
      <button type="button" data-delta="1" aria-label="Agregar uno">${icono("plus")}</button>
    </div>`;
  $(".cesta-nombre", fila).textContent = nombre;
  return fila;
}

function calcularTotal() {
  return Object.entries(cesta).reduce(
    (acc, [nombre, cantidad]) => {
      const { precio } = productoPorNombre(nombre);
      return precio === null ? { ...acc, consultar: true } : { ...acc, suma: acc.suma + precio * cantidad };
    },
    { suma: 0, consultar: false },
  );
}

const textoTotal = () => {
  const { suma, consultar } = calcularTotal();
  return `${formatoPrecio(suma)}${consultar ? " + piezas a consultar" : ""}`;
};

function renderizarCesta() {
  const entradas = Object.entries(cesta);
  const unidades = entradas.reduce((t, [, c]) => t + c, 0);
  $("[data-cesta-lista]").replaceChildren(...entradas.map(([n, c]) => crearFilaCesta(n, c)));
  $("[data-cesta]").hidden = unidades === 0;
  $("[data-cesta-total]").textContent = `Total estimado ${textoTotal()}`;
  $("[data-intereses-label]").textContent = unidades ? "¿Te interesa algo más?" : "¿Qué te gustaría?";
  $$("[data-cesta-count]").forEach((el) => {
    el.textContent = unidades;
    el.hidden = unidades === 0;
  });
  $("[data-flotante-texto]").textContent = unidades ? "Ver mi pedido" : "Pedir por WhatsApp";
}

function actualizarBotonesAgregar() {
  $$("[data-agregar]").forEach((boton) => {
    const cantidad = cesta[productos[Number(boton.dataset.agregar)].nombre] || 0;
    boton.classList.toggle("en-cesta", cantidad > 0);
    $("span", boton).innerHTML =
      cantidad > 0
        ? `<b class="larga">En tu pedido</b><b class="corta">Agregado</b> (${cantidad})`
        : `Agregar<b class="larga"> al pedido</b>`;
  });
}

/* ---------- WhatsApp form ---------- */

function leerFormulario(form) {
  const datos = new FormData(form);
  const campo = (nombre) => String(datos.get(nombre) || "").trim();
  return {
    nombre: campo("nombre"),
    ciudad: campo("ciudad"),
    fecha: campo("fecha"),
    entrega: campo("entrega"),
    detalles: campo("detalles"),
  };
}

function componerMensaje({ nombre, ciudad, fecha, entrega, detalles }) {
  const piezas = Object.entries(cesta).map(
    ([pieza, cantidad]) => `• ${cantidad} x ${pieza} (${formatoPrecio(productoPorNombre(pieza).precio)})`,
  );
  const categorias = [...intereses].map((clave) => CATEGORIAS[clave]).join(", ");
  return [
    `Hola Pauli${nombre ? `, soy ${nombre}` : ""}${ciudad ? ` de ${ciudad}` : ""}. Quiero hacer un pedido.`,
    piezas.length ? `\nPiezas:\n${piezas.join("\n")}\nTotal estimado: ${textoTotal()}` : "",
    categorias ? `\nMe interesa: ${categorias}` : "",
    detalles ? `Detalles: ${detalles}` : "",
    `\nEntrega: ${entrega}`,
    `Para cuándo: ${fecha}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function actualizarPreview() {
  const form = $("[data-pedido-form]");
  $("[data-preview]").textContent = componerMensaje(leerFormulario(form));
  if (form.dataset.intentado) validar(form, { enfocar: false });
}

function validar(form, { enfocar = true } = {}) {
  const datos = leerFormulario(form);
  const errores = {
    nombre: datos.nombre.length < 2,
    contenido: Object.keys(cesta).length === 0 && intereses.size === 0 && !datos.detalles,
  };
  Object.entries(errores).forEach(([clave, invalido]) =>
    $(`[data-error="${clave}"]`, form).classList.toggle("visible", invalido),
  );
  form.elements.nombre.setAttribute("aria-invalid", String(errores.nombre));
  if (enfocar && errores.nombre) form.elements.nombre.focus();
  else if (enfocar && errores.contenido) $("[data-chips] button", form)?.focus();
  return !errores.nombre && !errores.contenido;
}

function renderizarChips() {
  const contenedor = $("[data-chips]");
  contenedor.innerHTML = Object.entries(CATEGORIAS)
    .map(([clave, etiqueta]) => `<button type="button" class="chip" data-chip="${clave}" aria-pressed="false">${etiqueta}</button>`)
    .join("");
  contenedor.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-chip]");
    if (!chip) return;
    const clave = chip.dataset.chip;
    const nuevos = new Set(intereses);
    if (nuevos.has(clave)) nuevos.delete(clave);
    else nuevos.add(clave);
    intereses = nuevos;
    chip.setAttribute("aria-pressed", String(nuevos.has(clave)));
    actualizarPreview();
  });
}

function configurarPedido() {
  const form = $("[data-pedido-form]");
  document.addEventListener("click", (event) => {
    const agregar = event.target.closest("[data-agregar]");
    if (agregar) cambiarCantidad(productos[Number(agregar.dataset.agregar)].nombre, 1);
    const delta = event.target.closest("[data-delta]");
    if (delta) cambiarCantidad(delta.closest(".cesta-item").dataset.nombre, Number(delta.dataset.delta));
  });
  form.addEventListener("input", actualizarPreview);
  form.addEventListener("change", actualizarPreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.dataset.intentado = "1";
    if (!validar(form)) return;
    const url = urlWhatsApp(componerMensaje(leerFormulario(form)));
    const ventana = window.open(url, "_blank", "noopener");
    if (!ventana) window.location.href = url;
  });
  renderizarChips();
  renderizarCesta();
  actualizarPreview();
}

/* ---------- Lightbox ---------- */

function configurarLightbox() {
  const lightbox = $("#lightbox");
  const imagen = $("img", lightbox);
  const cerrarBtn = $(".lightbox-close", lightbox);
  let origen = null;
  const cerrar = () => {
    if (!lightbox.classList.contains("activo")) return;
    lightbox.classList.remove("activo");
    lightbox.inert = true;
    origen?.focus();
  };
  document.addEventListener("click", (event) => {
    const foto = event.target.closest(".producto-imagen");
    if (!foto) return;
    origen = $(".btn-agregar", foto.closest(".producto-card"));
    imagen.src = foto.dataset.full;
    imagen.alt = foto.alt;
    lightbox.classList.add("activo");
    lightbox.inert = false;
    cerrarBtn.focus();
  });
  cerrarBtn.addEventListener("click", cerrar);
  lightbox.addEventListener("click", (event) => event.target === lightbox && cerrar());
  document.addEventListener("keydown", (event) => event.key === "Escape" && cerrar());
}

/* ---------- Motion (only while each scene is on screen) ---------- */

const clamp01 = (n) => Math.min(1, Math.max(0, n));

function pintarHero(hero, puntero) {
  const progreso = clamp01(window.scrollY / hero.offsetHeight);
  $$("[data-depth]", hero).forEach((plano) => {
    const profundidad = Number(plano.dataset.depth);
    const giro = Number(plano.dataset.sway || 0) * (progreso * 6 + puntero.x * 1.5);
    const x = puntero.x * 14 * profundidad;
    const y = -progreso * 150 * profundidad + puntero.y * 8 * profundidad;
    plano.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${giro}deg)`;
  });
}

function pintarCord(seccion, linea, largo) {
  const { top } = $(".cord-track", seccion).getBoundingClientRect();
  const alto = window.innerHeight;
  const progreso = clamp01((alto * 0.9 - top) / (alto * 0.55));
  linea.style.strokeDashoffset = `${largo * (1 - progreso)}`;
  $$("[data-paso]", seccion).forEach((paso, i) => paso.classList.toggle("atado", progreso >= (i + 0.3) / 3));
}

function observarVisibilidad(elementos, alCambiar) {
  const observer = new IntersectionObserver((entries) =>
    entries.forEach((entry) => alCambiar(entry.target, entry.isIntersecting)),
  );
  elementos.forEach((el) => observer.observe(el));
}

function configurarMovimiento() {
  const navbar = $("#navbar");
  const hero = $("[data-hero]");
  const cord = $("[data-cord]");
  const linea = $("[data-cord-line]");
  const largo = linea.getTotalLength();
  const inset = $("[data-parallax]");
  const flotante = $("[data-flotante]");
  const visibles = new Set([hero]);
  const puntero = { x: 0, y: 0 };
  linea.style.strokeDasharray = `${largo}`;
  let pendiente = false;

  const pintar = () => {
    pendiente = false;
    navbar.classList.toggle("scrolled", window.scrollY > 24);
    if (reduceMotion) return;
    if (visibles.has(hero)) pintarHero(hero, puntero);
    if (visibles.has(cord)) pintarCord(cord, linea, largo);
    if (visibles.has(inset)) {
      const rect = inset.getBoundingClientRect();
      const centro = rect.top + rect.height / 2 - window.innerHeight / 2;
      inset.style.transform = `translate3d(0, ${centro * Number(inset.dataset.parallax)}px, 0)`;
    }
  };
  const pedir = () => {
    if (!pendiente) requestAnimationFrame(pintar);
    pendiente = true;
  };

  observarVisibilidad([hero, cord, inset, $("#pedido")], (el, visible) => {
    if (visible) visibles.add(el);
    else visibles.delete(el);
    flotante.classList.toggle("oculta", visibles.has(hero) || visibles.has($("#pedido")));
    pedir();
  });
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir, { passive: true });
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      puntero.x = e.clientX / window.innerWidth - 0.5;
      puntero.y = e.clientY / window.innerHeight - 0.5;
      pedir();
    });
  }
  if (reduceMotion) {
    linea.style.strokeDashoffset = "0";
    $$("[data-paso]", cord).forEach((p) => p.classList.add("atado"));
  }
  pintar();
}

document.addEventListener("DOMContentLoaded", () => {
  $("[data-year]").textContent = new Date().getFullYear();
  renderizarFiltros();
  renderizarCatalogo();
  configurarPedido();
  configurarLightbox();
  configurarMovimiento();
});
