# Web de una pastelería de tartas por encargo (España)

Esta carpeta es la plantilla para pastelerías: una página de recorrido con scroll (pines, capas que se separan, galería con parallax) y un **armador de pedidos** que termina en un mensaje de WhatsApp ya escrito. Todo es HTML, CSS y JS estático, sin compilación ni servidor propio, para subir tal cual a Netlify o Vercel.

Primera web hecha con ella: `negocios/sweets-and-cakes-lianna`.

## Archivos

| Archivo | Qué es | ¿Se toca? |
|---|---|---|
| `datos.js` | Todo el contenido: textos, colores, tipografías, fotos, pasos del armador, horario y contacto | **Sí: es lo único que cambia entre pastelerías** |
| `img/` | Fotos y vídeos. En la plantilla hay `ejemplo-*.svg` de relleno | Sí |
| `app.js`, `estilos.css`, `index.html` | El motor, igual en todas las pastelerías | **No**, salvo que el usuario lo pida. Si se arregla algo, se arregla aquí y se copia a cada negocio |

GSAP 3.13 (ScrollTrigger y SplitText) y Lenis 1.3.4 van por CDN. Si no cargan, o si el visitante tiene «reducir movimiento», la página se ve completa y funciona igual, sin animaciones: el carril de especialidades se desliza con el dedo, la tarta por dentro sale con las cuatro fichas a la vista y el armador funciona igual.

## Crear una pastelería nueva

1. Copiar `index.html`, `estilos.css`, `app.js` y `datos.js` a `negocios/<carpeta>/`, y crear `img/` dentro. Los `ejemplo-*.svg` no se copian.
2. Reescribir `datos.js` entero con los datos del negocio (ver abajo).
3. Probar con el servidor de `webs-espana` (`python -m http.server 4320`) en `http://localhost:4320/negocios/<carpeta>/`, en escritorio y en móvil de 390 px. Abriendo el archivo con doble clic, `datos.js` no carga.

## Reglas de contenido

- Español de España, tratando al visitante de **tú**. Si el negocio es una sola persona (como Lianna), en singular: «te confirmo», «escríbeme». Si es un equipo, en plural.
- **Nunca inventes datos verificables**: precios, años, premios, ingredientes, sabores, tamaños, antelación, zonas de envío. Si un dato no está, se deja vacío o se borra y esa parte no se muestra.
  - Sin precios: los pasos van sin `precio` ni `suplemento` y el resumen dice «Te confirmamos el precio por WhatsApp».
  - Sin sabores conocidos: bizcocho y relleno como paso `texto` libre (así está Lianna).
  - Sin antelación conocida: `antelacionDias: null`.
- Reseñas: hasta 4, **textuales** de Google. Se pueden recortar con «…», nunca reescribir. Las que no están en español llevan `idioma: "en"`.
- Lo dudoso se marca con un comentario `// CONFIRMAR …` en `datos.js` y se lista en el resumen final para el usuario.

## Esquema de `datos.js`

Se lee como `window.NEGOCIO`. Cualquier bloque que falte o quede vacío desaparece de la página (y del menú).

### Identidad
- `nombre`, `nombreCorto` (cabecera y marca gigante del pie), `firma` (línea caligráfica junto al nombre), `lugar` (rótulo sobre el titular), `lema` (pie), `seo.titulo`, `seo.descripcion`.
- `logo` (opcional): `"img/logo.png"` o `{ src }`, cuadrado y transparente.
- `contacto`: `whatsapp`, `telefono`, `mensajeWhatsapp` (texto del botón general de WhatsApp), `instagram` (usuario sin @), `email`, `direccion`, `mapa` (texto que se busca en el mapa incrustado), `enlaceMapa` (ficha de Google Maps, para «Cómo llegar» y la nota de Google), `titulo`, `intro`, `foto`, `fotoAlt`, `fotoPie`.
- `valoracion: { nota, cantidad, enlace }`: la nota de Google. `enlace` es opcional, por defecto `contacto.enlaceMapa`.
- `horario`: lista de `{ texto, horas, dias, tramos }`. `dias`: 0 = domingo … 6 = sábado. `tramos: [["09:30", "14:00"], ["17:00", "20:00"]]`, o `[]` si cierra. Sirve para el «abierto ahora» del contacto **y** para bloquear días en el calendario del pedido.

### Tema y tipografías
- `tema`: `portada` (fondo de la portada: si la foto de portada es de fondo liso, ese color, para que se funda), `fondo` y `tono` (los dos claros que se alternan al bajar), `superficie`, `tinta`, `suave`, `primario` + `sobrePrimario`, `acento` + `sobreAcento`, `dorado` (perlas, bandeja de la tarta dibujada, estrellas), `oscuro` + `sobreOscuro` (opiniones, cierre y pie), `radio`.
  - Sacarlos del logo y de las fotos del negocio. `primario` con contraste de 4,5:1 frente a `sobrePrimario`; `tinta` y `suave` frente a `fondo`.
- `tipografias.titulos | texto | acento`: `{ familia, google, peso, espaciado, variacion, respaldo }`. `google` es el `family=` de Google Fonts sin el prefijo. `acento` es una caligráfica: va en la primera línea de cada título de sección y en los números.
  - Lianna: Fraunces (con `variacion: "\"SOFT\" 100"`), Figtree y Satisfy. Ejemplo: Young Serif, Outfit y Caveat. Que cada pastelería tenga la suya.

### Secciones (en este orden, fijo)
En todos los textos, `\n` es un salto de línea (úsalo para que cada frase empiece en su línea). En los títulos, el primer `\n` separa la línea caligráfica de la principal (los siguientes la parten en filas: en galería y opiniones van mejor dos filas cortas, porque la descripción queda a la derecha), y `*así*` va en cursiva y color de acento.

1. **`portada`**: `titulo`, `subtitulo`, `boton`, `foto` (mejor una tarta recortada sobre fondo liso; sin foto sale la tarta dibujada), `fotoAlt`, `pegatinas` (hasta 2 fotos pequeñas `{ src, alt }`), `sello` (texto del sello que gira).
2. **`especialidades`**: `titulo`, `intro`, `items: [{ nombre, frase, foto, alt, desde, elige }]`.
   - `desde`: precio orientativo; solo si el negocio lo publica.
   - `elige: { idPaso: "idOpción" }`: al tocar la flecha de la tarjeta, el armador arranca con eso elegido.
3. **`porDentro`**: `titulo`, `intro`, `boton`, `capas`: cuatro, en este orden: bizcocho, relleno, cobertura y decoración, cada una `{ nombre, texto, color }`. Los colores pintan la tarta dibujada.
4. **`armador`**: ver abajo.
5. **`galeria`**: `titulo`, `intro`, `items: [{ src, alt }]` o `{ video, poster, alt }`. Hacen falta al menos 3. Se ven las primeras `visibles` (por defecto 8) y el resto sale con el botón `botonMas` («Ver más tartas»): pon las mejores arriba. El visor las recorre todas.
6. **`comoEncargar`**: `titulo`, `intro`, `boton`, `pasos: [{ titulo, texto, foto }]` (eliges, nos escribes, recoges). La antelación mínima se añade sola desde `armador.antelacionDias`.
7. **`resenas`**: `titulo`, `intro`, `items: [{ autor, texto, idioma }]`.
8. **`preguntas`**: `titulo`, `intro`, `items: [{ pregunta, respuesta }]`. Las de siempre: antelación, alérgenos o sin gluten, envío o recogida, conservación. Las respuestas, solo con lo que se sepa.
9. Contacto: sale de `contacto` y `horario`.
10. **`cierre`**: `titulo`, `texto`, `boton`, `botonWhatsapp`. Más `cinta` (la cinta inclinada) y `credito: { texto, url }` en el pie.

## El armador (`armador`)

- `titulo`, `intro`.
- `antelacionDias`: mínimo de días; el calendario no deja elegir antes y se avisa en «Cómo encargar». `null` = sin límite.
- `diasMaximos`: cuántos días vista se puede encargar (por defecto 365).
- `fechasCerradas`: `["2026-12-25", "2027-08-01/2027-08-31"]` (días sueltos o rangos).
- `textos`: cambia cualquier texto del armador.
  - Los más usados: `saludo` (primera línea del mensaje), `sinPrecio`, `aviso` (lo que se avisa antes de enviar), `enviar`.
  - Los demás: `botonCabecera`, `siguiente`, `anterior`, `revisar`, `paso`, `opcional`, `eligeUna`, `escribeAlgo`, `eligeFecha`, `resumen`, `resumenSub`, `precioEstimado`, `faltan`, `reiniciar`, `abierto`, `abrirAqui`, `verResumen`, `barra`, `antelacion`, `cerrado`, `elegida`.
- `pasos`: la lista de pasos, en orden.
- `mensaje.lineas`: el mensaje de WhatsApp, línea a línea (ver abajo).

### Pasos
Campos comunes: `id`, `etiqueta` (el chip de arriba y el resumen), `titulo` (la pregunta), `tipo`, `obligatorio`, `ayuda` (texto bajo la pregunta), `nota` (texto al pie del paso).

| `tipo` | Qué es | Campos propios |
|---|---|---|
| `unica` | Tarjetas, se elige una | `opciones`, `porDefecto: "idOpción"`, `capa`, `extra`, `campos` |
| `multiple` | Tarjetas, se eligen varias | `opciones`, `max`, `capa`, `extra` |
| `texto` | Texto libre | `placeholder`, `max`, `parrafo: false` (una línea en vez de un recuadro) |
| `fecha` | Calendario | Usa `antelacionDias`, `diasMaximos`, `fechasCerradas` y los días cerrados del `horario` |

- `capa: "bizcocho" | "relleno" | "cobertura" | "decoracion"`: el `color` de la opción elegida pinta esa capa de la tarta del resumen.
- `extra: { etiqueta, placeholder, max, formato }`: un campo de texto más en el paso, por ejemplo el texto para escribir en la tarta. `formato: "texto \"{v}\""` es cómo sale en el mensaje.
- `campos: [{ id, etiqueta, placeholder, obligatorio, tipo: "tel", autocompletar, max }]`: datos del cliente dentro del paso (el nombre va siempre). En el mensaje se leen como `"idPaso.idCampo"`.

### Opciones
`{ id, nombre, detalle, corto, foto, color, precio, suplemento, saltar, solo, pide }`

- `foto` o `color`: la tarjeta muestra la foto o una muestra de color. Si no tiene ninguna de las dos, es una tarjeta de texto.
- `corto`: cómo se escribe en el mensaje («12 raciones» en vez de «Unas 12 raciones»).
- `precio`: precio base (por ejemplo, en el tamaño). `suplemento`: se suma (`0` = sin coste extra).
- `saltar: ["bizcocho", "cobertura"]`: con esta opción esos pasos desaparecen (las galletas no tienen bizcocho).
- `solo: ["idOpción", …]`: la opción solo aparece si en otro paso se eligió una de esas. Por ejemplo, los tamaños de los number cakes.
- `pide: { etiqueta, placeholder, max, obligatorio }`: al elegirla aparece un campo más. Por ejemplo, la dirección con «Envío a domicilio».

**Precio estimado**: se muestra cuando todas las opciones elegidas tienen `precio` o `suplemento` y hay al menos un `precio`. Los pasos sin ningún precio (el tipo de producto, por ejemplo) no cuentan. Si se elige algo sin precio en un paso con precios (por ejemplo, «Personaje: te pasamos presupuesto»), sale «Te confirmamos el precio por WhatsApp».

### Mensaje de WhatsApp
```js
mensaje: { lineas: [
  { etiqueta: "Producto", de: ["producto"] },
  { etiqueta: "Fecha", de: ["fecha", "entrega"] },          // junta dos pasos: «sábado 20/12, recogida»
  { etiqueta: "Alergias", de: ["alergias"], vacio: "ninguna" },
  { etiqueta: "Nombre", de: ["entrega.nombre"] }              // un campo de un paso
]}
```
- Una línea de un paso que se saltó no sale.
- Una línea vacía sin `vacio` tampoco sale.
- Si hay precio estimado, se añade al final.

El mensaje se abre en `https://wa.me/<número>?text=…`. El pedido se guarda en el navegador (localStorage, 45 días), así que si el cliente recarga no lo pierde.

## Fotos
- WebP de unos 1000–1400 px de lado, calidad 80–86. La de portada, mejor recortada sobre fondo liso o del mismo color que `tema.portada`. Si el fondo de la foto no es exactamente ese color, se nota el recorte: hay que igualarlo en una copia.
- Los vídeos de proceso de Instagram quedan muy bien en la galería (`video` + `poster`, MP4 corto y sin sonido).
- En `alt`, qué se ve en la tarta, en una frase.

## Si se cambia el motor
Cambiar `app.js` o `estilos.css` aquí y copiarlos a cada pastelería en `negocios/`. Luego subir el `?v=` de `index.html` en todas.

Antes de dar un cambio por bueno, probar:
- escritorio 1440×900 y móvil 390×844;
- sin GSAP (CDN bloqueado) y con «reducir movimiento»;
- el armador entero: validación, mensaje, recarga y saltos de pasos.

## Entrega (cuando el cliente compra)
- Borrar `<meta name="robots" content="noindex, nofollow">` de `index.html`.
- Favicon: cambiar los colores en `favicon.svg` y volver a exportar `favicon.png` (180×180, para el móvil).
- Completar `credito` solo si el cliente acepta.
