// ============================================================
//  CONFIGURACIÓN DEL CALENDARIO DE ADVIENTO (puertas)
//  Edita este archivo y súbelo a GitHub. No hace falta tocar index.html
//  Prueba sin editar:  index.html?puertas=hielo&fondo=aurora   ·   index.html?demo
// ============================================================
const CONFIG = {
  mes: 12,
  anio: new Date().getFullYear(),
  bloquearPorFecha: false,  // true = cada puerta solo se abre desde su día
  segundosPopup: 12,        // segundos antes de cerrar solo el premio (0 = no se cierra)
  apertura: "aleatorio",    // bisagra, corredera, persiana, destello o aleatorio
  abierta: "estatica",       // Recompensa ya abierta: estatica, aura, estrellas, nieve o rayos
  retorno: "zoom",          // zoom: vuelve a su casilla; instantaneo: cierra al instante
  presentacion: "zoom",     // zoom: puerta → imagen → explicación; tarjeta: presentación clásica
  pausaInterior: 1.8,       // segundos que se ve lo de dentro de la puerta antes del premio

  // Tema de las puertas:
  //  "madera" (corona) | "jengibre" | "hielo" | "baston" | "luces" | "santa" | "imagen" | "mixto"
  //  "imagen" usa TUS dibujos como puerta (ver puertaImagen)
  puertas: "imagen",
  // Para el tema "imagen": una ruta o una lista que se reparte entre las 25 puertas
  //  ej. "img/puerta.png"   o   ["img/p1.png", "img/p2.png", "img/p3.png"]
  puertaImagen: Array.from({ length: 25 }, (_, i) => "puertas/dia-" + String(i + 1).padStart(2, "0") + ".png"),

  // Fondo: "transparente" | "panel" | "luces" | "aurora" | "bosque"
  fondo: "transparente",
  nieve: true,
  // Animación de la tarjeta: "pop" | "giro" | "caida" | "deslizar" | "rebote" | "aleatorio"
  animacion: "aleatorio",
  // Efecto al abrir: "destellos" | "nieve" | "confeti" | "ninguno" | "aleatorio"
  efecto: "aleatorio",

  // Reiniciar: botón invisible abajo a la derecha (aparece con el ratón en "Interactuar").
  // Clic derecho sobre una puerta abierta = vuelve a cerrar solo esa.
  botonReiniciar: true,
  panelPrueba: false,

  // Contenido de cada día (todo opcional):
  //   interior: imagen que se ve DENTRO de la puerta al abrirla ("img/d1.png") o un emoji ("🎅")
  //   imagen / titulo / texto: la tarjeta que aparece después
  //   puerta: (tema "imagen") dibujo propio de esa puerta
  //   animacion / efecto: para que ese día use uno concreto
  dias: {
    1:  { titulo: "Corona de bienvenida", texto: "Elige a alguien del chat para darle la bienvenida a bordo del Bunny Express.", interior: "🎄", imagen: "premios/corona.png" },
    2:  { titulo: "¡Día 2!",  texto: "Escribe aquí tu mensaje", interior: "", imagen: "" },
    3:  { titulo: "¡Día 3!",  texto: "", interior: "", imagen: "" },
    4:  { titulo: "¡Día 4!",  texto: "", interior: "", imagen: "" },
    5:  { titulo: "¡Día 5!",  texto: "", interior: "", imagen: "" },
    6:  { titulo: "¡Día 6!",  texto: "", interior: "", imagen: "" },
    7:  { titulo: "¡Día 7!",  texto: "", interior: "", imagen: "" },
    8:  { titulo: "¡Día 8!",  texto: "", interior: "", imagen: "" },
    9:  { titulo: "¡Día 9!",  texto: "", interior: "", imagen: "" },
    10: { titulo: "¡Día 10!", texto: "", interior: "", imagen: "" },
    11: { titulo: "¡Día 11!", texto: "", interior: "", imagen: "" },
    12: { titulo: "¡Día 12!", texto: "", interior: "", imagen: "" },
    13: { titulo: "¡Día 13!", texto: "", interior: "", imagen: "" },
    14: { titulo: "¡Día 14!", texto: "", interior: "", imagen: "" },
    15: { titulo: "¡Día 15!", texto: "", interior: "", imagen: "" },
    16: { titulo: "¡Día 16!", texto: "", interior: "", imagen: "" },
    17: { titulo: "¡Día 17!", texto: "", interior: "", imagen: "" },
    18: { titulo: "¡Día 18!", texto: "", interior: "", imagen: "" },
    19: { titulo: "¡Día 19!", texto: "", interior: "", imagen: "" },
    20: { titulo: "¡Día 20!", texto: "", interior: "", imagen: "" },
    21: { titulo: "¡Día 21!", texto: "", interior: "", imagen: "" },
    22: { titulo: "¡Día 22!", texto: "", interior: "", imagen: "" },
    23: { titulo: "¡Día 23!", texto: "", interior: "", imagen: "" },
    24: { titulo: "¡Día 24!", texto: "Nochebuena 🎄", interior: "🎄", imagen: "" },
    25: { titulo: "¡Feliz Navidad!", texto: "Gracias por acompañarme 💖", interior: "🎅", imagen: "", animacion: "caida", efecto: "confeti" },
  },
};
