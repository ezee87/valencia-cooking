// ============================================================================
// VALENCIA COOKING · València
// De dónde sale cada dato:
//   - Ficha de Google Maps (11/12/2026): dirección, horario, nota, reseñas y teléfono.
//   - Instagram @valencia_cooking: WhatsApp de encargos, opciones sin gluten / sin
//     lactosa / sin azúcar / vegana, tipos de tarta, cupcakes, figuras y mesas dulces.
// Lo marcado con CONFIRMAR hay que verificarlo con el negocio antes de entregar.
// Las rutas img/… ya están decididas: los archivos salen de img/originales/ (ver prompts/valencia-cooking.md).
// ============================================================================

window.NEGOCIO = {
  nombre: "Valencia Cooking",
  nombreCorto: "Valencia Cooking",
  firma: "por Soha",
  rubro: "Tartas personalizadas por encargo",
  ciudad: "València",
  lugar: "Tartas personalizadas · Benimaclet, València",
  lema: "Tartas personalizadas por encargo en Benimaclet, València.",

  seo: {
    titulo: "Valencia Cooking | Tartas personalizadas en València",
    descripcion: "Tartas personalizadas, cupcakes y mesas dulces por encargo en Benimaclet, València. Con opción sin gluten, sin lactosa o vegana. Pide por WhatsApp."
  },

  contacto: {
    whatsapp: "+34 602 87 60 42",       // el que publica en Instagram para encargos
    telefono: "+34 602 87 60 42",       // el mismo de WhatsApp (confirmado: se usa el de Instagram)
    mensajeWhatsapp: "¡Hola! Quería preguntaros por una tarta.",
    instagram: "valencia_cooking",
    email: "",
    direccion: "Carrer d'Emili Baró, 45, Benimaclet, 46020 València",
    mapa: "Valencia cooking - Tartas personalizadas, Carrer d'Emili Baró 45, València",
    enlaceMapa: "https://www.google.com/maps/place/?q=place_id:ChIJT6PO4y5JYA0RjXTWU851Umw",
    titulo: "Contacto\nestamos en Benimaclet",
    intro: "Ven a recoger tu tarta o pásate a contarnos tu idea.\nPara encargar, lo más rápido es WhatsApp.",
    foto: "img/soha.webp",
    fotoAlt: "Soha, de Valencia Cooking",
    fotoPie: "Soha, la mente y el corazón de Valencia Cooking"   // así se presenta en su Instagram
  },

  logo: "img/logo.png",

  valoracion: { nota: 4.9, cantidad: 69 },     // Google Maps, 11/12/2026

  // ---------- Identidad visual (colores de su logo: menta, rosa y lila) ----------
  // Punto de partida: se puede afinar con las fotos reales.
  tema: {
    portada: "#B8EEDF",      // menta del logo, aclarada
    fondo: "#FFF9F1",
    tono: "#FFE4EF",         // rosa del glaseado
    superficie: "#FFFFFF",
    tinta: "#2A1747",        // uva oscura: textos, bordes de pegatina y sombras duras
    suave: "#5A4870",
    primario: "#2A1747",
    sobrePrimario: "#FFF9F1",
    acento: "#C2185B",       // rosa fuerte
    sobreAcento: "#FFFFFF",
    dorado: "#F2B544",
    oscuro: "#2A1747",
    sobreOscuro: "#FFF4F8",
    radio: "26px"
  },
  tipografias: {
    titulos: { familia: "Bagel Fat One", google: "Bagel+Fat+One", peso: 400, espaciado: "-0.01em" },
    texto:   { familia: "Nunito Sans", google: "Nunito+Sans:wght@400..800" },
    acento:  { familia: "Pacifico", google: "Pacifico", respaldo: "cursive" }
  },

  // ---------- 1. Portada ----------
  portada: {
    titulo: "Tu idea,\nconvertida\n*en tarta*",
    subtitulo: "Tartas personalizadas por encargo en València.\nNos cuentas lo que imaginas y lo hacemos realidad.",
    boton: "Encarga tu tarta",
    foto: "img/portada.webp",
    video: "img/portada.mp4",            // opcional: si el diseño usa vídeo en la portada
    fotoAlt: "Tarta de granja con granero rojo, animalitos y valla de madera",
    pegatinas: [
      { src: "img/pegatina-yusef.webp", alt: "Tarta crema con un osito, banderines y «Yusef» en dorado" },
      { src: "img/pegatina-marian.webp", alt: "Tarta de pirata con rayas rojas, figura de pirata y «Marian»" }
    ],
    sello: "Más de 5000 tartas · Creadas con amor · "     // dato de su biografía de Instagram
  },

  // ---------- 2. Especialidades ----------
  especialidades: {
    titulo: "Especialidades\npara cada locura",
    intro: "Ideas para empezar.\nToca la flecha y tu pedido arranca con esa opción.",
    items: [
      { nombre: "Tartas temáticas", frase: "Un barco pirata, una granja, el fondo del mar o el salvaje Oeste. Todo cabe en una tarta.", foto: "img/esp-pirata.webp", alt: "Tarta de pirata con rayas rojas, figura de pirata y bandera", elige: { producto: "tarta", decoracion: "tematica" } },
      { nombre: "Tartas vintage", frase: "Bordes de manga, lazos y mucho color, con aire de otra época.", foto: "img/esp-animal-print.webp", alt: "Tarta vintage con estampado de leopardo y bordes rosas", elige: { producto: "tarta", decoracion: "vintage" } },
      { nombre: "Primeros cumpleaños", frase: "Para su primer año o para celebrar cada cumplemés.", foto: "img/esp-limones.webp", alt: "Tarta con rayas amarillas, limones y «5 meses» escrito en verde", elige: { producto: "tarta", decoracion: "tematica" } },
      { nombre: "Elegantes y de boda", frase: "Líneas limpias y flores, para los días que piden algo especial.", foto: "img/esp-boda.webp", alt: "Tarta de boda blanca de tres pisos con flores blancas", elige: { producto: "tarta", decoracion: "flores" } },
      { nombre: "Cupcakes personalizados", frase: "Con los colores y los detalles de tu fiesta, uno a uno.", foto: "img/esp-cupcakes.webp", alt: "Caja de seis cupcakes con crema blanca y perlas", elige: { producto: "cupcakes" } },
      { nombre: "Mesas dulces y saladas", frase: "La tarta, y todo lo que va alrededor, con un mismo estilo.", foto: "img/esp-mesa.webp", alt: "Mesa dulce y salada de cumpleaños con velas y flores", elige: { producto: "mesa" } },
      { nombre: "Figuras e impresión comestible", frase: "Solo la figura o la imagen, para rematar tu propia tarta.", foto: "img/esp-figuras.webp", alt: "Figura de una vaquita junto a un granero rosa", elige: { producto: "figuras" } }
    ]
  },

  // ---------- 3. La tarta por dentro ----------
  porDentro: {
    titulo: "Bonita por fuera,\nrica por dentro",
    intro: "Cuatro capas, y en todas decides tú.",
    capas: [
      { nombre: "Bizcocho", texto: "La base de todo. Dinos qué sabor te apetece y te contamos las opciones.", color: "#F0CE94" },
      { nombre: "Relleno", texto: "El secreto entre capa y capa. Frutal, cremoso o de chocolate: tú eliges por dónde tirar.", color: "#E8799F" },
      { nombre: "Cobertura", texto: "Crema con textura o fondant liso, según el diseño que tengas en mente.", color: "#FFF6EC" },
      { nombre: "Decoración", texto: "Figuras, flores, nombres y detalles hechos a mano. Aquí es donde tu idea cobra vida.", color: "#6CD8C0" }
    ],
    boton: "Ahora, ármala tú"
  },

  // ---------- 4. Arma tu pedido ----------
  armador: {
    titulo: "Arma tu\npedido",
    intro: "Elige paso a paso.\nAl final se abre WhatsApp con el pedido ya escrito: solo tienes que enviarlo.",
    antelacionDias: 21,                 // confirmado: así el calendario abre desde enero, como su agenda
    fechasCerradas: [],                 // CONFIRMAR agenda: su Instagram decía «Agenda Enero, Febrero Abierta»
    textos: {
      sinPrecio: "Te confirmamos el precio por WhatsApp",
      aviso: "El pedido queda confirmado cuando te respondamos por WhatsApp. Si tienes una foto de referencia, mándala en ese mismo chat.",
      saludo: "¡Hola! Quiero hacer un encargo:"
    },
    pasos: [
      {
        id: "producto", etiqueta: "Producto", titulo: "¿Qué te preparamos?", tipo: "unica", obligatorio: true,
        opciones: [
          { id: "tarta", nombre: "Tarta personalizada", detalle: "Con el tema, los colores y el nombre que quieras.", foto: "" },
          { id: "cupcakes", nombre: "Cupcakes personalizados", detalle: "Decorados a juego con tu celebración.", foto: "", saltar: ["cobertura"] },
          { id: "mesa", nombre: "Mesa dulce o salada", detalle: "Para fiestas y eventos.", foto: "", saltar: ["bizcocho", "relleno", "cobertura"],
            pide: { etiqueta: "¿Qué te gustaría en la mesa?", placeholder: "Por ejemplo: tarta, cupcakes y algo salado", max: 160, obligatorio: false } },
          { id: "figuras", nombre: "Figuras para tu tarta", detalle: "Solo la figura, sin tarta.", foto: "", saltar: ["bizcocho", "relleno", "cobertura", "decoracion", "opciones"],
            pide: { etiqueta: "¿Qué figura necesitas?", placeholder: "Por ejemplo: un gatito blanco sentado", max: 160, obligatorio: true } },
          { id: "impresion", nombre: "Impresión comestible", detalle: "Tu imagen, lista para poner en una tarta.", foto: "", saltar: ["tamano", "bizcocho", "relleno", "cobertura", "decoracion", "opciones"],
            pide: { etiqueta: "¿Qué quieres imprimir?", placeholder: "Por ejemplo: una foto, en tamaño A4", max: 160, obligatorio: true } }
        ]
      },
      {
        // Cantidades orientativas para que el cliente sepa qué pedir. CONFIRMAR los tamaños y mínimos reales.
        id: "tamano", etiqueta: "Tamaño", titulo: "¿Para cuántos?", tipo: "unica", obligatorio: true,
        ayuda: "Si dudas, elige lo más cercano y lo ajustamos por WhatsApp.",
        opciones: [
          { id: "r10", nombre: "Unas 10 raciones", corto: "10 raciones", solo: ["tarta"] },
          { id: "r15", nombre: "Unas 15 raciones", corto: "15 raciones", solo: ["tarta"] },
          { id: "r25", nombre: "Unas 25 raciones", corto: "25 raciones", solo: ["tarta"] },
          { id: "r40", nombre: "40 raciones o más", corto: "40 raciones o más", solo: ["tarta"] },
          { id: "c6", nombre: "Unos 6 cupcakes", corto: "6 cupcakes", solo: ["cupcakes"] },
          { id: "c12", nombre: "Unos 12 cupcakes", corto: "12 cupcakes", solo: ["cupcakes"] },
          { id: "c24", nombre: "24 cupcakes o más", corto: "24 cupcakes o más", solo: ["cupcakes"] },
          { id: "m20", nombre: "Hasta 20 invitados", corto: "hasta 20 invitados", solo: ["mesa"] },
          { id: "m50", nombre: "De 20 a 50 invitados", corto: "de 20 a 50 invitados", solo: ["mesa"] },
          { id: "m51", nombre: "Más de 50 invitados", corto: "más de 50 invitados", solo: ["mesa"] },
          { id: "f1", nombre: "Una figura", corto: "una figura", solo: ["figuras"] },
          { id: "f3", nombre: "Dos o tres figuras", corto: "dos o tres figuras", solo: ["figuras"] },
          { id: "f4", nombre: "Más de tres figuras", corto: "más de tres figuras", solo: ["figuras"] }
        ]
      },
      {
        // Texto libre: no publica una lista de sabores. Los ejemplos salen de reseñas de Google. CONFIRMAR
        id: "bizcocho", etiqueta: "Bizcocho", titulo: "¿De qué sabor lo quieres?", tipo: "texto", parrafo: false, max: 80,
        placeholder: "Por ejemplo: vainilla, tres leches u Oreo con chocolate",
        ayuda: "¿No lo tienes claro? Déjalo en blanco y te contamos las opciones por WhatsApp."
      },
      {
        id: "relleno", etiqueta: "Relleno", titulo: "¿Y por dentro?", tipo: "texto", parrafo: false, max: 80,
        placeholder: "Por ejemplo: fresa o Kinder Bueno",
        ayuda: "También puedes dejarlo en blanco y te aconsejamos."
      },
      {
        id: "cobertura", etiqueta: "Cobertura", titulo: "¿Qué acabado te gusta más?", tipo: "unica", capa: "cobertura",
        opciones: [
          { id: "crema", nombre: "Crema", corto: "crema", detalle: "Con manga, bordes y texturas.", color: "#FFF1DC" },
          { id: "fondant", nombre: "Fondant", corto: "fondant", detalle: "Liso, para figuras y diseños limpios.", color: "#FFFFFF" },
          { id: "consejo", nombre: "Lo que me aconsejéis", corto: "la que me aconsejéis", detalle: "Según el diseño que quieras.", color: "#CFF3EA" }
        ]
      },
      {
        id: "decoracion", etiqueta: "Decoración", titulo: "¿Qué estilo va contigo?", tipo: "unica", obligatorio: true, capa: "decoracion",
        ayuda: "Elige lo que más se parezca a tu idea. Los detalles nos los cuentas por WhatsApp, con fotos si tienes.",
        extra: { etiqueta: "Texto, nombre o edad", placeholder: "Por ejemplo: Feliz cumple, Ana", max: 60, formato: "texto \"{v}\"" },
        opciones: [
          { id: "tematica", nombre: "Temática o personajes", corto: "temática", detalle: "Cuéntanos cuál y lo hacemos a tu manera.", foto: "img/op-tematica.webp", color: "#E2574C" },
          { id: "vintage", nombre: "Vintage", corto: "vintage", detalle: "Bordes de manga y mucho color.", foto: "img/op-vintage.webp", color: "#F29CB7" },
          { id: "flores", nombre: "Elegante o con flores", corto: "elegante, con flores", detalle: "Delicada y con pocos elementos.", foto: "img/op-flores.webp", color: "#B9A5DE" },
          { id: "chorreon", nombre: "Chorreón de chocolate", corto: "chorreón de chocolate", detalle: "Con lo que quieras por encima.", foto: "img/op-chorreon.webp", color: "#4A2C20" },
          { id: "foto", nombre: "Con una foto impresa", corto: "con foto comestible", detalle: "Una imagen que también se come.", foto: "img/op-foto.webp", color: "#7CB7E8" },
          { id: "otra", nombre: "Otra idea", corto: "otra idea (os mando foto)", detalle: "Mándanos la referencia por WhatsApp.", foto: "img/op-otra.webp", color: "#6CD8C0" }
        ]
      },
      {
        // Las cuatro figuran en su biografía de Instagram
        id: "opciones", etiqueta: "Opciones", titulo: "¿La necesitas sin algo?", tipo: "multiple",
        ayuda: "Si no necesitas nada especial, pasa al siguiente paso.",
        nota: "Si es por celiaquía o por una alergia, cuéntanoslo en el paso siguiente y te explicamos cómo la preparamos.",
        opciones: [
          { id: "gluten", nombre: "Sin gluten", corto: "sin gluten" },
          { id: "lactosa", nombre: "Sin lactosa", corto: "sin lactosa" },
          { id: "azucar", nombre: "Sin azúcar", corto: "sin azúcar" },
          { id: "vegana", nombre: "Vegana", corto: "vegana" }
        ]
      },
      {
        id: "alergias", etiqueta: "Alergias", titulo: "¿Alguna alergia o algo que debamos saber?", tipo: "texto", max: 400,
        placeholder: "Por ejemplo: alergia a los frutos secos, la queremos en tonos verdes, es una sorpresa…"
      },
      {
        id: "fecha", etiqueta: "Fecha", titulo: "¿Para qué día la necesitas?", tipo: "fecha", obligatorio: true,
        nota: "Trabajamos con agenda. Si tu fecha está cerca, escríbenos igualmente y te decimos si llegamos."
      },
      {
        id: "entrega", etiqueta: "Entrega", titulo: "Recogida y tu nombre", tipo: "unica", obligatorio: true, porDefecto: "recogida",
        opciones: [
          { id: "recogida", nombre: "Recogida en Benimaclet", corto: "recogida", detalle: "Carrer d'Emili Baró, 45 · València" }
        ],
        nota: "Si necesitas otra forma de entrega, pregúntanos por WhatsApp.",
        campos: [{ id: "nombre", etiqueta: "Tu nombre", placeholder: "Nombre y apellido", obligatorio: true, autocompletar: "name", max: 60 }]
      }
    ],
    mensaje: {
      lineas: [
        { etiqueta: "Producto", de: ["producto"] },
        { etiqueta: "Tamaño", de: ["tamano"] },
        { etiqueta: "Bizcocho", de: ["bizcocho"], vacio: "el que me aconsejéis" },
        { etiqueta: "Relleno", de: ["relleno"], vacio: "el que me aconsejéis" },
        { etiqueta: "Cobertura", de: ["cobertura"] },
        { etiqueta: "Decoración", de: ["decoracion"] },
        { etiqueta: "Opciones", de: ["opciones"] },
        { etiqueta: "Alergias o notas", de: ["alergias"], vacio: "ninguna" },
        { etiqueta: "Fecha", de: ["fecha", "entrega"] },
        { etiqueta: "Nombre", de: ["entrega.nombre"] }
      ]
    }
  },

  // ---------- 5. Galería ----------
  galeria: {
    titulo: "Galería\nideas que ya\nson tartas",
    intro: "Cada una empezó con un mensaje.\nToca la que quieras para verla en grande.",
    visibles: 8,
    botonMas: "Ver más tartas",
    items: [
      { video: "img/gal-elegante.mp4", poster: "img/gal-elegante.webp", alt: "Tarta vintage blanca con lazos, frambuesas y velas doradas" },
      { video: "img/gal-pirata.mp4", poster: "img/gal-pirata.webp", alt: "Tarta de pirata por un 50 cumpleaños, con figura y bandera" },
      { video: "img/gal-mar.mp4", poster: "img/gal-mar.webp", alt: "Tarta de dos pisos del fondo del mar, con conchas y estrellas" },
      { video: "img/gal-cactus.mp4", poster: "img/gal-cactus.webp", alt: "Decorando una tarta amarilla con cactus, flores de crema y una guindilla" },
      { video: "img/gal-boda.mp4", poster: "img/gal-boda.webp", alt: "Tarta de boda blanca que esconde por dentro pisos de superhéroes" },
      { video: "img/gal-granja.mp4", poster: "img/gal-granja.webp", alt: "Tarta de granja con granero rojo, animalitos y valla de madera" },
      { video: "img/gal-western.mp4", poster: "img/gal-western.webp", alt: "Tarta del Oeste con un caballo pintado, cartel de madera y herradura" },
      { video: "img/gal-gato.mp4", poster: "img/gal-gato.webp", alt: "Tarta oscura con un gato negro y chorreón de chocolate blanco" },
      { video: "img/gal-animal-print.mp4", poster: "img/gal-animal-print.webp", alt: "Tarta vintage con estampado de leopardo rosa" },
      { video: "img/gal-granja-rosa.mp4", poster: "img/gal-granja-rosa.webp", alt: "Tarta rosa con granero, vaquita y patito de figuras" },
      { video: "img/gal-byn.mp4", poster: "img/gal-byn.webp", alt: "Tarta de corazón mitad negra y mitad blanca, con dos nombres" },
      { video: "img/gal-limones.mp4", poster: "img/gal-limones.webp", alt: "Tarta de rayas amarillas con limones para un cumplemés" }
    ]
  },

  // ---------- 6. Cómo encargar ----------
  comoEncargar: {
    titulo: "Cómo\nencargar",
    intro: "De tu idea a la mesa, en tres pasos.",
    pasos: [
      { titulo: "Eliges", texto: "Arma tu pedido aquí: qué quieres, para cuántos, sabores, estilo y fecha.", foto: "img/como-eliges.webp", alt: "Tarta de dos pisos del fondo del mar con «30» dorado" },
      { titulo: "Nos escribes", texto: "El pedido llega a nuestro WhatsApp ya escrito. Si tienes una foto de referencia, mándala en el mismo chat.", foto: "img/como-escribes.webp", alt: "Decorando una tarta con manga pastelera" },
      { titulo: "Recoges", texto: "Te confirmamos precio y fecha, y vienes a por ella a Benimaclet.", foto: "img/como-recoges.webp", alt: "Unas manos sacan una tarta de su caja" }
    ],
    boton: "Empieza tu pedido"
  },

  // ---------- 7. Opiniones ----------
  // Reseñas textuales de su ficha de Google, recortadas con «…». No reescribir.
  resenas: {
    // Primero las tarjetas que mandan los clientes (capturas) y debajo las reseñas de Google (items)
    titulo: "Opiniones\nlo que nos\nmandáis",
    intro: "Tarjetas que comparten nuestros clientes,\ncada una con su tarta.",
    itemsTitulo: "Y lo que dicen en Google",
    itemsIntro: "Algunas reseñas, tal cual las escribieron.",
    items: [
      { autor: "María Martín", texto: "Sin duda, el mejor sitio de tartas de toda Valencia. … consigue plasmar perfectamente la idea que tienes en mente e incluso te aconseja para hacer cada tarta todavía más especial." },
      { autor: "José Manuel López", texto: "Sin palabras, encargué una tarta personalizada y el resultado fue increíble. Era espectacular, exactamente como la había imaginado y además estaba buenísima." },
      { autor: "Lucia Machado", texto: "Pedí unos cupcakes acá y la verdad superaron mis expectativas!! El diseño quedó muy lindo, se nota la dedicación en cada detalle y el sabor, buenísimo!!" },
      { autor: "Amparo Moreno", texto: "La tarta estaba muy buena!! El diseño era lo que esperábamos y por supuesto nos ha encantado ! Muy atentos y cuidadosos con los detalles." }
    ],
    // Tarjetas de opinión que el negocio publica en sus historias de Instagram («feedback»).
    // Son imágenes con el texto dentro: van tal cual, sin recortar la tarjeta.
    capturas: [
      { src: "img/opinion-01.webp", alt: "Sandra: «Muy buen trato desde el minuto uno y la tarta espectacular!», con su tarta de corazón mitad negra y mitad blanca" },
      { src: "img/opinion-02.webp", alt: "María recomienda Valencia Cooking junto a su tarta de limones y una caja de cupcakes" },
      { src: "img/opinion-18.webp", alt: "Tamara agradece su tarta de boda de tres pisos con flores blancas" },
      { src: "img/opinion-13.webp", alt: "Sari cuenta que su tarta de boda de Oreo y chocolate fue espectacular" },
      { src: "img/opinion-14.webp", alt: "Sara, que hizo su pedido desde Gran Canaria, con su tarta negra «Big Boss»" },
      { src: "img/opinion-10.webp", alt: "Elena opina sobre su tarta de obras con grúa, excavadora y tractor" },
      { src: "img/opinion-08.webp", alt: "Verónica: «Las tartas más bonitas de Valencia», con una tarta de gatitos superhéroes" },
      { src: "img/opinion-12.webp", alt: "Balma: «sin duda la tarta de mis sueños», con su tarta vintage amarilla y rosa" },
      { src: "img/opinion-11.webp", alt: "Marina: «Los cupcakes más ricos que me he comido en mi vida»" },
      { src: "img/opinion-15.webp", alt: "Vicente, encantado con la tarta de vaquita para la niña" },
      { src: "img/opinion-16.webp", alt: "Carol: «Tiene magia en sus manos», con una tarta vintage rosa y negra" },
      { src: "img/opinion-17.webp", alt: "José, con su tarta verde con un perrito de figura" },
      { src: "img/opinion-07.webp", alt: "Opinión de un bautizo, con tarta blanca, rosas y un elefante de figura" },
      { src: "img/opinion-09.webp", alt: "Eli opina sobre la tarta de Spider-Man del cumpleaños de su hijo" },
      { src: "img/opinion-03.webp", alt: "Eva sopla las velas de su tarta de Minion y da las gracias por mensaje" },
      { src: "img/opinion-04.webp", alt: "Una clienta con su tarta de fresas y un mensaje de agradecimiento" },
      { src: "img/opinion-06.webp", alt: "Souad agradece su mesa de cumpleaños" }
    ]
  },

  // ---------- 8. Preguntas ----------
  preguntas: {
    titulo: "Preguntas\nantes de encargar",
    intro: "¿Te queda otra duda?\nEscríbenos por WhatsApp.",
    items: [
      { pregunta: "¿Con cuánta antelación tengo que encargarla?", respuesta: "Trabajamos con agenda, así que cuanto antes nos escribas, mejor. Si es para muy pronto, pregúntanos igualmente y te decimos si llegamos." },
      { pregunta: "¿Hacéis tartas sin gluten, sin lactosa o veganas?", respuesta: "Sí, hay opción sin gluten, sin lactosa, sin azúcar y vegana. Márcalo en el pedido y, si es por celiaquía o alergia, cuéntanoslo para explicarte cómo la preparamos." },
      { pregunta: "¿Podéis copiar una tarta que he visto en una foto?", respuesta: "Mándanos la foto por WhatsApp y te decimos cómo la haríamos. También podemos partir de ella y llevarla a tu estilo." },
      { pregunta: "¿Vendéis figuras o impresiones comestibles sin la tarta?", respuesta: "Sí, puedes encargar solo las figuras o la impresión comestible. Elígelo en el primer paso del pedido." },
      { pregunta: "¿Hacéis tartas de boda?", respuesta: "Sí. Cuéntanos la fecha, cuántos invitados seréis y el estilo que buscáis, y lo hablamos por WhatsApp." },
      { pregunta: "¿Puedo hacer todo el pedido online?", respuesta: "Sí. Lo puedes cerrar todo por WhatsApp y solo vienes a recoger la tarta." },
      { pregunta: "¿Dónde se recoge?", respuesta: "En Carrer d'Emili Baró, 45, en Benimaclet. Si necesitas otra forma de entrega, pregúntanos por WhatsApp." }
    ]
  },

  // ---------- Horario ----------
  // El de Google Maps, con el domingo cerrado (confirmado).
  horario: [
    { texto: "Lunes a sábado", horas: "9:00 – 14:00 y 17:00 – 20:00", dias: [1, 2, 3, 4, 5, 6], tramos: [["09:00", "14:00"], ["17:00", "20:00"]] },
    { texto: "Domingo", horas: "Cerrado", dias: [0], tramos: [] }
  ],

  // ---------- 10. Cierre y pie ----------
  cierre: {
    titulo: "¿Tienes\nuna idea?",
    texto: "Cuéntanosla, por loca que sea.\nNosotros la hacemos tarta.",
    boton: "Encarga tu tarta",
    botonWhatsapp: "Pregúntanos por WhatsApp"
  },
  cinta: ["Tartas temáticas", "Cupcakes", "Vintage", "Mesas dulces", "Figuras", "Bodas", "Sin gluten", "Veganas"],

  credito: { texto: "", url: "" }
};
