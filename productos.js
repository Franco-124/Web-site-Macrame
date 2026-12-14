/**
 * Product catalog. Each item: nombre, categoria (key of CATEGORIAS),
 * imagenes (photo keys: images/web/<key>-640.webp and -1200.webp), material, optional medidas/color/nota,
 * precio in COP (null = price on request).
 */
const CATEGORIAS = {
  navidad: "Navidad",
  plantas: "Plantas y repisas",
  pared: "Pared y ventanas",
  mesa: "Mesa y velas",
  llaveros: "Llaveros y recordatorios",
};

const productos = [
  {
    nombre: "Recordatorios angelitos",
    categoria: "llaveros",
    imagenes: [
      "recordatorios-angelitos-01",
      "recordatorios-angelitos-02"
    ],
    material: "Algodón + alitas y corazón en MDF",
    precio: null,
    nota: "Entregados en bolsa con tarjeta personalizada. Precio a consultar según cantidad."
  },
  {
    nombre: "Atrapasueños en macramé",
    categoria: "pared",
    imagenes: [
      "atrapasuenos-01",
      "atrapasuenos-02",
      "atrapasuenos-03",
      "atrapasuenos-04"
    ],
    material: "Algodón + nombre en MDF",
    color: "Color a elección",
    precio: 120000,
    nota: "Diferentes diseños disponibles, personalizados con el nombre que quieras."
  },
  {
    nombre: "Cortinas en macramé",
    categoria: "pared",
    imagenes: [
      "cortinas-01",
      "cortinas-02",
      "cortinas-03"
    ],
    material: "Algodón",
    medidas: "A la medida de tu puerta o ventana",
    color: "Color a elección",
    precio: null,
    nota: "Precio a cotizar según medidas, color y material."
  },
  {
    nombre: "Angelitos de la Navidad",
    categoria: "navidad",
    imagenes: [
      "angelitos-luz-01"
    ],
    material: "Algodón de 3mm + Aro en madera",
    medidas: "20 cm de largo",
    color: "Rojo, verde con brillos, verde sin brillo, café moca, vinotinto, beis y lila",
    precio: 30000,
    nota: "Combo de 3 angelitos. Perfectos para el árbol."
  },
  {
    nombre: "Angelito de Luz (Versión Grande)",
    categoria: "navidad",
    imagenes: [
      "angelitos-luz-02"
    ],
    material: "Algodón de 3mm + Alitas y corazón en MDF",
    medidas: "20 cm de largo",
    color: "Rojo, verde con brillos, verde sin brillo, café moca, vinotinto, beis y lila",
    precio: 40000,
    nota: "Combo de 3 angelitos. Perfectos para el árbol."
  },
  {
    nombre: "Angelitos con Alitas en Piola",
    categoria: "navidad",
    imagenes: [
      "angelitos-luz-03"
    ],
    material: "Algodón de 3mm + Corazón en MDF",
    medidas: "14 cm de largo",
    color: "Rojo, beis, verde esmeralda, café, moca, rojo con brillos, verde con brillo, lila y vino tinto",
    precio: 27000,
    nota: "Combo de 3 angelitos. Perfectos para el árbol."
  },
  {
    nombre: "Santas",
    categoria: "navidad",
    imagenes: [
      "navidad-santas-01",
      "navidad-santas-02"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Rojo, cafe y verde",
    precio: 18000,
    nota: "paquete 3x 45.000 con brillo o sin brillo"
  },
  {
    nombre: "Arbolitos",
    categoria: "navidad",
    imagenes: [
      "navidad-arbolitos-01"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Verde, rojo y  café beis",
    precio: 12000,
    nota: "3x 30.000"
  },
  {
    nombre: "Trío navideño",
    categoria: "navidad",
    imagenes: [
      "navidad-trio-01",
      "navidad-trio-02"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Rojo Vinotinto,  verde o café",
    precio: 40000,
    nota: "Santa +Arbolito +Reno $40.000"
  },
  {
    nombre: "Recordatorios",
    categoria: "llaveros",
    imagenes: [
      "recordatorios-01"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Color a elección",
    precio: null,
    nota: "Precio a consultar según cantidad."
  },
  {
    nombre: "Portavela o Portavaso Alma",
    categoria: "mesa",
    imagenes: [
      "portavela-alma-01",
      "portavela-alma-02",
      "portavela-alma-03"
    ],
    material: "Piola de algodón de 3mm",
    medidas: "14 cm de largo x10 cm de ancho",
    color: "Crudo",
    precio: 12000
  },
  {
    nombre: "Portamacetas Alma",
    categoria: "plantas",
    imagenes: [
      "portamacetas-alma-01"
    ],
    material: "Piola de algodón de 3mm",
    medidas: "70cm de largo",
    precio: 15000,
    nota: "El precio puede variar si deseas más largo o con accesorios en madera"
  },
  {
    nombre: "Repisa en macramé",
    categoria: "plantas",
    imagenes: [
      "repisa-macrame-01",
      "repisa-macrame-ejemplo-01"
    ],
    material: "Piola de algodón de 3mm + Palo de madera + Tabla de madera(40cm x 20cm x 2cm)",
    medidas: "45cm x40cm",
    color: "Crudo con detalles en café",
    precio: 90000
  },
  {
    nombre: "Portamacetas Aura",
    categoria: "plantas",
    imagenes: [
      "portamacetas-aura-01"
    ],
    material: "Piola de algodón de 3mm",
    medidas: "70cm de largo",
    precio: 15000
  },
  {
    nombre: "Porta Maceta Hilos de Calma",
    categoria: "plantas",
    imagenes: [
      "portamacetas-hilos-calma-01"
    ],
    material: "Piola de algodón de 3mm",
    medidas: "100cm de largo",
    precio: 18000
  },
  {
    nombre: "Portamacetas Nudos con Alma",
    categoria: "plantas",
    imagenes: [
      "portamacetas-nudos-alma-01"
    ],
    material: "Piola de algodón de 3mm + Aro en madera + Pepas en madera",
    medidas: "100cm de largo",
    color: "Crudo con detalles en café",
    precio: 25000
  },
  {
    nombre: "Llaveros femeninos",
    categoria: "llaveros",
    imagenes: [
      "llaveros-femeninos-01",
      "llaveros-femeninos-02",
      "llaveros-femeninos-03",
      "llaveros-femeninos-04",
      "llaveros-femeninos-05",
      "llaveros-femeninos-06"
    ],
    material: "Algodón de 3mm",
    color: "Colores variados",
    precio: 15000,
    nota: "Personalizados con el nombre que quieras"
  },
  {
    nombre: "Llaveros masculinos",
    categoria: "llaveros",
    imagenes: [
      "llaveros-masculinos-01",
      "llaveros-masculinos-02",
      "llaveros-masculinos-03"
    ],
    material: "Algodón de 3mm",
    color: "Colores variados",
    precio: 13000,
    nota: "Personalizados con el nombre que quieras"
  },
  {
    nombre: "Portamacetas Esencia del Alma",
    categoria: "plantas",
    imagenes: [
      "portamacetas-esencia-alma-01"
    ],
    material: "Piola de algodón de 3mm + Aros en madera",
    medidas: "120cm de largo",
    color: "Crudo",
    precio: 18000
  },
  {
    nombre: "Colección de 2 Puestos",
    categoria: "plantas",
    imagenes: [
      "portamacetas-coleccion-2-puestos-01"
    ],
    material: "Piola de algodón de 3mm",
    medidas: "150cm de largo",
    precio: 25000
  },
  {
    nombre: "Portamacetas Alma Natural",
    categoria: "plantas",
    imagenes: [
      "portamacetas-alma-natural-01"
    ],
    material: "Algodón de 3mm",
    medidas: "70cm",
    precio: 20000
  },
  {
    nombre: "Tapiz trenzas de paz",
    categoria: "mesa",
    imagenes: [
      "tapiz-trenzas-paz-02",
      "tapiz-trenzas-paz-01",
      "tapiz-individuales-01",
      "tapiz-individuales-02"
    ],
    material: "Algodón de 3mm",
    medidas: "28 cm x18cm aproximadamente",
    color: "Crudo (próximamente más colores)",
    precio: 20000
  },
  {
    nombre: "Árbol de la vida",
    categoria: "pared",
    imagenes: [
      "arbol-vida-01",
      "arbol-vida-02",
      "arbol-vida-03"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Color a elección",
    precio: 45000
  },
  {
    nombre: "Cortinero con plumas",
    categoria: "pared",
    imagenes: [
      "cortinero-plumas-01",
      "cortinero-plumas-02",
      "cortinero-plumas-03"
    ],
    material: "Algodón de 3mm",
    medidas: "lo puedes personalizar a tu gusto",
    color: "Color a elección",
    precio: 20000,
    nota: "Precio por unidad. El par vale $35.000"
  }
];
