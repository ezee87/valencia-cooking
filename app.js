/* ==========================================================================
   PLANTILLA PASTELERÍA · motor (igual en todas las webs)
   1. Lee window.NEGOCIO (datos.js) y pinta la página.
   2. Arma el pedido y lo manda por WhatsApp.
   3. Si cargaron GSAP + ScrollTrigger (y no se pidió reducir movimiento),
      añade las animaciones y el scroll suave con Lenis.
   Si un dato no está en datos.js, esa parte no se muestra.
   ========================================================================== */
(() => {
  'use strict';

  const D = window.NEGOCIO || {};
  const raiz = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animar = !!(window.gsap && window.ScrollTrigger) && !reducir;
  const puntero = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esMovil = () => matchMedia('(max-width: 999px)').matches;

  // ---------- Utilidades ----------
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rico = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  const hay = v => Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== '';
  const slug = s => String(s || 'web').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function azar(semilla) {
    let a = semilla >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hexRgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgbHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mezclar = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const aclarar = (c, t) => mezclar(c, '#ffffff', t);
  const oscurecer = (c, t) => mezclar(c, '#000000', t);
  const esClaro = c => { const [r, g, b] = hexRgb(c); return (r * 299 + g * 587 + b * 114) / 1000 > 165; };
  const leerVar = n => getComputedStyle(raiz).getPropertyValue(n).trim();
  const euros = v => typeof v === 'number'
    ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v)
    : String(v);
  const mayus = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const listaY = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const nota = v => typeof v === 'number' ? v.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : String(v ?? '');

  const ICONOS = {
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    izq: '<path d="M15 5l-7 7 7 7"/>',
    der: '<path d="M9 5l7 7-7 7"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mapa: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    tel: '<path d="M6.6 3.5h2.6l1.5 4-2 1.3a11 11 0 0 0 6.5 6.5l1.3-2 4 1.5v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/>',
    mano: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5V4a1.5 1.5 0 0 1 3 0v7m0-5.5a1.5 1.5 0 0 1 3 0V12m0-4.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.4a6 6 0 0 1-4.8-2.4L4.4 15a1.6 1.6 0 0 1 2.5-2l1.1 1.3"/>'
  };
  const ico = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICONOS[n]}</svg>`;
  const WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3z"/></svg>';
  const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  const estrellas = (n = 5) => `<span class="estrellas" aria-hidden="true">${ESTRELLA.repeat(Math.max(0, Math.min(5, Math.round(n))))}</span>`;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  const CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z"/></svg>';

  // Imagen dentro de un contenedor .foto (si no existe, queda el bloque de color)
  const foto = (src, alt = '', clase = '', attrs = '') => `<div class="foto ${clase}${src ? '' : ' vacia'}">${src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${attrs}>` : ''}</div>`;
  document.addEventListener('error', e => {
    const el = e.target;
    if (el.tagName === 'IMG' && el.parentElement?.classList.contains('foto')) { el.parentElement.classList.add('vacia'); el.remove(); }
    else if (el.tagName === 'IMG' && el.closest('.gal-pieza, .pegatina')) el.closest('.gal-pieza, .pegatina').remove();
  }, true);

  function titulo(t, tag = 'h2', id = '') {
    if (!hay(t)) return '';
    const partes = String(t).split('\n');
    const cuerpo = partes.length > 1
      ? `<span class="t-acento">${rico(partes[0])}</span><span class="t-grande">${partes.slice(1).map(rico).join('<br>')}</span>`
      : `<span class="t-grande">${rico(partes[0])}</span>`;
    return `<${tag} class="titulo"${id ? ` id="${id}"` : ''}>${cuerpo}</${tag}>`;
  }
  // Cada \n del texto es un bloque aparte: así el navegador equilibra el ancho de sus renglones por separado
  const bloques = t => String(t).split('\n').map(l => `<span class="bloque">${rico(l)}</span>`).join(' ');
  const intro = t => hay(t) ? `<p class="intro aparece">${bloques(t)}</p>` : '';

  // ---------- Tema y letras ----------
  const T = D.tema || {};
  const VARS = { fondo: '--fondo', portada: '--portada', tono: '--tono', superficie: '--superficie', tinta: '--tinta', suave: '--suave', primario: '--primario', sobrePrimario: '--sobre-primario', acento: '--acento', sobreAcento: '--sobre-acento', dorado: '--dorado', oscuro: '--oscuro', sobreOscuro: '--sobre-oscuro', radio: '--radio' };
  Object.entries(VARS).forEach(([k, v]) => { if (hay(T[k])) raiz.style.setProperty(v, T[k]); });
  raiz.style.setProperty('--bg', T.fondo || T.portada || '');   // la portada lleva su propio fondo
  if (T.portada) $('meta[name="theme-color"]')?.setAttribute('content', T.portada);

  const F = D.tipografias || {};
  const familias = [...new Set([F.titulos, F.texto, F.acento].filter(f => f && f.google).map(f => f.google))];
  let letrasListas = Promise.resolve();
  if (familias.length) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + familias.join('&family=') + '&display=swap';
    letrasListas = new Promise(res => {
      l.onload = () => {
        const cargas = [F.titulos, F.texto, F.acento].filter(f => f && f.familia).map(f => document.fonts.load(`${f.peso || 400} 1em "${f.familia}"`).catch(() => {}));
        Promise.all(cargas).then(() => document.fonts.ready).then(res, res);
      };
      l.onerror = res;
    });
    document.head.appendChild(l);
  }
  if (F.titulos?.familia) raiz.style.setProperty('--f-titulos', `"${F.titulos.familia}", ${F.titulos.respaldo || 'Georgia, serif'}`);
  if (F.texto?.familia) raiz.style.setProperty('--f-texto', `"${F.texto.familia}", ${F.texto.respaldo || 'system-ui, sans-serif'}`);
  if (F.acento?.familia) raiz.style.setProperty('--f-acento', `"${F.acento.familia}", ${F.acento.respaldo || 'cursive'}`);
  else raiz.classList.add('sin-acento');
  if (F.titulos?.peso) raiz.style.setProperty('--t-peso', F.titulos.peso);
  if (F.titulos?.espaciado) raiz.style.setProperty('--t-espaciado', F.titulos.espaciado);
  if (F.titulos?.variacion) raiz.style.setProperty('--t-variacion', F.titulos.variacion);

  if (D.seo?.titulo || D.nombre) document.title = D.seo?.titulo || D.nombre;
  if (D.seo?.descripcion) $('meta[name="description"]')?.setAttribute('content', D.seo.descripcion);

  // ---------- Contacto ----------
  const C = D.contacto || {};
  const numeroWa = String(C.whatsapp || C.telefono || '').replace(/\D/g, '');
  const enlaceWa = texto => numeroWa ? `https://wa.me/${numeroWa}${texto ? '?text=' + encodeURIComponent(texto) : ''}` : '';
  const instagram = hay(C.instagram) ? (/^https?:/.test(C.instagram) ? C.instagram : `https://www.instagram.com/${String(C.instagram).replace(/^@/, '')}/`) : '';
  const usuarioInsta = instagram ? '@' + instagram.replace(/\/+$/, '').split('/').pop() : '';
  const enlaceMapa = C.enlaceMapa || (hay(C.mapa || C.direccion) ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.mapa || C.direccion)}` : '');
  const V = D.valoracion || {};
  const enlaceResenas = V.enlace || C.enlaceMapa || '';

  // ---------- Horario ----------
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIAS_PL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const porDia = Array(7).fill(null);
  (D.horario || []).forEach(f => (f.dias || []).forEach(d => { porDia[d] = f.tramos || []; }));
  const hayHorario = porDia.some(Boolean);
  const hora = h => String(h).replace(/^0(\d)/, '$1');
  const horasDe = d => porDia[d] == null ? '' : porDia[d].length ? porDia[d].map(([a, b]) => `${hora(a)} – ${hora(b)}`).join(' y ') : 'Cerrado';
  const minutos = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + (b || 0); };
  function estadoAhora() {
    if (!hayHorario) return null;
    const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
    const d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
    const hoy = porDia[d] || [];
    const abierto = hoy.find(([a, b]) => m >= minutos(a) && m < minutos(b));
    if (abierto) return { abierto: true, texto: `Abierto ahora · hasta las ${hora(abierto[1])}` };
    const luego = hoy.find(([a]) => minutos(a) > m);
    if (luego) return { abierto: false, texto: `Cerrado ahora · abre hoy a las ${hora(luego[0])}` };
    for (let k = 1; k <= 7; k++) {
      const dd = (d + k) % 7;
      if (porDia[dd]?.length) return { abierto: false, texto: `Cerrado ahora · abre ${k === 1 ? 'mañana' : 'el ' + DIAS[dd]} a las ${hora(porDia[dd][0][0])}` };
    }
    return null;
  }

  // ==========================================================================
  // TARTA DIBUJADA (SVG): la de «por dentro», la del resumen y la de respaldo
  // Capas, de abajo arriba: 0 bizcocho, 1 relleno, 2 cobertura, 3 decoración.
  // ==========================================================================
  const SEPARACION = [6, -64, -146, -232];
  const PLATO_SEP = 34;
  function coloresCapas(extra = {}) {
    const capas = D.porDentro?.capas || [];
    const base = { bizcocho: '#E8C38B', relleno: '#B5486F', cobertura: '#FFF4EA', decoracion: '#8D5CB5' };
    ['bizcocho', 'relleno', 'cobertura', 'decoracion'].forEach((k, i) => { if (capas[i]?.color) base[k] = capas[i].color; });
    return { ...base, dorado: T.dorado || '#C9A04E', ...extra };
  }
  function tartaSVG({ id = 't', colores = coloresCapas(), explotada = false, numeros = false, vista = 'completa', etiqueta = '' } = {}) {
    const c = colores;
    const cx = 200, rx = 150, ry = 34;
    const r = azar(11);
    const defs = [];
    const grad = (gid, base, fuerza = 1) => defs.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${cx - rx}" y1="0" x2="${cx + rx}" y2="0"><stop offset="0" stop-color="${oscurecer(base, .3 * fuerza)}"/><stop offset=".17" stop-color="${base}"/><stop offset=".42" stop-color="${aclarar(base, .2 * fuerza)}"/><stop offset=".74" stop-color="${base}"/><stop offset="1" stop-color="${oscurecer(base, .36 * fuerza)}"/></linearGradient>`);
    const lado = (top, bot) => `M${cx - rx} ${top}V${bot}A${rx} ${ry} 0 0 0 ${cx + rx} ${bot}V${top}Z`;
    const frente = (x, top, bot, m = 4) => { const s = Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); return [top + ry * s + m, bot + ry * s - m]; };
    const motas = (n, top, bot, colA, colB, rmin, rmax) => {
      let out = '';
      for (let i = 0; i < n; i++) {
        const x = cx - rx + 10 + r() * (2 * rx - 20);
        const [a, b] = frente(x, top, bot);
        if (b <= a) continue;
        const y = a + r() * (b - a);
        out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(rmin + r() * (rmax - rmin)).toFixed(1)}" ry="${(rmin * .8 + r() * (rmax - rmin) * .7).toFixed(1)}" fill="${r() > .45 ? colA : colB}"/>`;
      }
      return out;
    };
    const num = (i, y, color) => numeros ? `<g class="capa-num"><path d="M${cx + rx + 3} ${y}H${cx + rx + 17}" stroke="${oscurecer(color, .25)}" stroke-width="2" stroke-dasharray="2 3"/><circle cx="${cx + rx + 33}" cy="${y}" r="15" fill="${color}" stroke="#fff" stroke-width="2.5"/><text x="${cx + rx + 33}" y="${y + .5}" text-anchor="middle" dominant-baseline="central" fill="${esClaro(color) ? '#2a1a26' : '#fff'}">${i + 1}</text></g>` : '';
    const sep = SEPARACION.map(v => explotada ? v : 0);
    const capa = (i, contenido) => `<g class="capa" data-i="${i}" data-dy="${SEPARACION[i]}"${sep[i] ? ` transform="translate(0 ${sep[i]})"` : ''}>${contenido}</g>`;

    // Plato y sombra
    defs.push(`<radialGradient id="${id}-sombra"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`);
    grad(`${id}-oro`, c.dorado, 1.2);
    const plato = `<g class="plato" data-dy="${PLATO_SEP}"${explotada ? ` transform="translate(0 ${PLATO_SEP})"` : ''}>
      <ellipse cx="${cx}" cy="482" rx="200" ry="44" fill="url(#${id}-sombra)"/>
      <ellipse cx="${cx}" cy="461" rx="186" ry="46" fill="${oscurecer(c.dorado, .32)}"/>
      <ellipse cx="${cx}" cy="453" rx="186" ry="46" fill="url(#${id}-oro)"/>
      <ellipse cx="${cx}" cy="453" rx="178" ry="42" fill="none" stroke="${aclarar(c.dorado, .45)}" stroke-width="1.5" opacity=".7"/>
    </g>`;

    // 0 · Bizcocho
    grad(`${id}-b`, c.bizcocho);
    const bizcocho = capa(0, `<path d="${lado(332, 446)}" fill="url(#${id}-b)"/>
      ${motas(90, 332, 446, oscurecer(c.bizcocho, .2), aclarar(c.bizcocho, .3), 1.2, 3.6)}
      <ellipse cx="${cx}" cy="332" rx="${rx}" ry="${ry}" fill="${aclarar(c.bizcocho, .16)}"/>
      ${Array.from({ length: 26 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .86; return `<circle cx="${(cx + Math.cos(a) * rx * d).toFixed(1)}" cy="${(332 + Math.sin(a) * ry * d).toFixed(1)}" r="${(1 + r() * 1.8).toFixed(1)}" fill="${oscurecer(c.bizcocho, .12)}" opacity=".55"/>`; }).join('')}
      ${num(0, 404, c.bizcocho)}`);

    // 1 · Relleno
    grad(`${id}-r`, c.relleno);
    const relleno = capa(1, `<path d="${lado(300, 332)}" fill="url(#${id}-r)"/>
      ${motas(34, 300, 332, oscurecer(c.relleno, .3), aclarar(c.relleno, .35), 1, 2.4)}
      <ellipse cx="${cx}" cy="300" rx="${rx}" ry="${ry}" fill="${aclarar(c.relleno, .12)}"/>
      <ellipse cx="${cx - 30}" cy="295" rx="${rx * .55}" ry="${ry * .35}" fill="#fff" opacity=".16"/>
      ${num(1, 330, c.relleno)}`);

    // 2 · Cobertura (con chorreones por delante y un borde de manga)
    grad(`${id}-c`, c.cobertura, .8);
    let gotas = '';
    for (let i = 0; i < 11; i++) {
      const th = Math.PI * (.07 + .86 * (i + .5 * r()) / 11);
      const x = cx + rx * Math.cos(th), y = 300 + ry * Math.sin(th);
      const w = 15 + r() * 9, L = 16 + r() * 42;
      gotas += `<path d="M${(x - w / 2).toFixed(1)} ${(y - 6).toFixed(1)}V${(y + L - w / 2).toFixed(1)}A${(w / 2).toFixed(1)} ${(w / 2).toFixed(1)} 0 0 0 ${(x + w / 2).toFixed(1)} ${(y + L - w / 2).toFixed(1)}V${(y - 6).toFixed(1)}Z"/>`;
    }
    const cuentas = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return { x: cx + Math.cos(a) * (rx - 4), y: 262 + Math.sin(a) * (ry - 2) }; })
      .sort((a, b) => a.y - b.y)
      .map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9.5" fill="${aclarar(c.cobertura, .25)}" stroke="${oscurecer(c.cobertura, .1)}" stroke-width="1.2"/>`).join('');
    const cobertura = capa(2, `<g fill="url(#${id}-c)"><path d="${lado(262, 300)}"/>${gotas}</g>
      <ellipse cx="${cx}" cy="262" rx="${rx}" ry="${ry}" fill="${aclarar(c.cobertura, .12)}"/>
      <ellipse cx="${cx - 26}" cy="257" rx="${rx * .6}" ry="${ry * .38}" fill="#fff" opacity=".35"/>
      ${cuentas}
      ${num(2, 300, c.cobertura)}`);

    // 3 · Decoración: rosetones, perlas y un ramito de flores
    defs.push(`<radialGradient id="${id}-perla" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${aclarar(c.dorado, .7)}"/><stop offset=".45" stop-color="${c.dorado}"/><stop offset="1" stop-color="${oscurecer(c.dorado, .35)}"/></radialGradient>`);
    const piezas = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 2 * i / 7 + .3;
      piezas.push({ y: 262 + Math.sin(a) * 23, svg: (y => `<g transform="translate(${(cx + Math.cos(a) * 112).toFixed(1)} ${(y - 6).toFixed(1)})"><circle r="14" fill="${c.decoracion}"/><path d="M-8 1a8 7 0 1 1 8 6.5a5.5 5 0 1 1-4.6-5.8a2.6 2.6 0 1 1 2.6 2.7" fill="none" stroke="${oscurecer(c.decoracion, .3)}" stroke-width="2" stroke-linecap="round"/><circle cx="-4.5" cy="-6" r="3.5" fill="#fff" opacity=".3"/></g>`)(262 + Math.sin(a) * 23) });
    }
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2, d = .45 + r() * .5;
      const y = 262 + Math.sin(a) * 26 * d;
      piezas.push({ y, svg: `<circle cx="${(cx + Math.cos(a) * 128 * d).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="${(3.5 + r() * 3).toFixed(1)}" fill="url(#${id}-perla)"/>` });
    }
    const flor = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 1, 2, 3, 4].map(k => { const a = k / 5 * Math.PI * 2 - Math.PI / 2; return `<ellipse cx="${(Math.cos(a) * 9).toFixed(1)}" cy="${(Math.sin(a) * 8).toFixed(1)}" rx="8" ry="7" fill="${col}"/>`; }).join('')}<circle r="5" fill="url(#${id}-perla)"/></g>`;
    piezas.push({ y: 250, svg: `<path d="M${cx - 30} 256q8-18 22-22M${cx + 26} 252q-6-18-20-24" stroke="${oscurecer(c.decoracion, .35)}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>` });
    piezas.push({ y: 251, svg: flor(cx - 26, 236, 1.05, aclarar(c.decoracion, .1)) });
    piezas.push({ y: 252, svg: flor(cx + 24, 230, 1.15, c.decoracion) });
    piezas.push({ y: 262, svg: flor(cx, 248, .95, aclarar(c.decoracion, .35)) });
    const decoracion = capa(3, piezas.sort((a, b) => a.y - b.y).map(p => p.svg).join('') + num(3, 236, c.decoracion));

    const VISTAS = { completa: '0 -30 400 590', mini: '16 196 368 318', portada: '0 176 400 344' };
    const accesible = etiqueta ? `role="img" aria-label="${esc(etiqueta)}"` : 'aria-hidden="true" focusable="false"';
    return `<svg class="tarta-svg" viewBox="${VISTAS[vista] || VISTAS.completa}" ${accesible}><defs>${defs.join('')}</defs>${plato}${bizcocho}${relleno}${cobertura}${decoracion}</svg>`;
  }

  // ---------- Fideos y perlas de decoración ----------
  // evitar: zona [x1, y1, x2, y2] en % sin fideos; movil: zonas donde se ocultan en pantallas estrechas
  function fideos(semilla, n, evitar = null, movil = []) {
    const r = azar(semilla);
    const en = (z, x, y) => z && x > z[0] && x < z[2] && y > z[1] && y < z[3];
    const dentro = (x, y) => en(evitar, x, y);
    const colores = ['var(--acento)', 'var(--primario)', 'color-mix(in srgb, var(--acento) 45%, #fff)', 'var(--superficie)', 'color-mix(in srgb, var(--dorado) 70%, #fff)'];
    let out = '';
    for (let i = 0; i < n; i++) {
      let x, y, k = 0;
      do { x = r() * 96 + 1; y = r() * 92 + 3; } while (dentro(x, y) && ++k < 30);
      const cls = movil.some(z => en(z, x, y)) ? ' sin-movil' : '';
      x = x.toFixed(1); y = y.toFixed(1);
      const prof = (.4 + r() * 1.2).toFixed(2);
      if (r() < .3) out += `<i class="perla${cls}" data-prof="${prof}" style="--x:${x}%;--y:${y}%;--l:${Math.round(8 + r() * 9)}px;--c:var(--dorado)"></i>`;
      else out += `<i class="fideo${cls}" data-prof="${prof}" style="--x:${x}%;--y:${y}%;--r:${Math.round(r() * 180)}deg;--l:${Math.round(16 + r() * 14)}px;--c:${colores[Math.floor(r() * colores.length)]}"></i>`;
    }
    return `<div class="fideos" aria-hidden="true">${out}</div>`;
  }

  // ---------- Bordes de sección: ola y goteo ----------
  // Chocolate que cae. Cada gota tiene su tamaño, su largo y su momento de arrancar;
  // trazoGoteo(g, p) dibuja el conjunto en un punto p del recorrido (0 = nada, 1 = entero).
  const GOTEO_ALTO = 220;
  const goteos = [];
  function trazoGoteo(g, p) {
    const f = n => n.toFixed(1);
    const suave = t => t * t * (3 - 2 * t);
    const grosor = 1 - Math.pow(1 - Math.min(1, p * 1.5), 2);
    const base = x => (36 + Math.sin(x / 97 + g.semilla) * 6 + Math.sin(x / 41 + g.semilla * 2) * 3) * grosor;
    let borde = `M0 0H1440V${f(base(1440))}`;
    for (let x = 1420; x >= 0; x -= 20) borde += `L${x} ${f(base(x))}`;
    borde += 'V0Z';
    let gotas = '', brillos = '';
    g.lista.forEach(({ x, w, L, t0 }) => {
      const t = suave(Math.max(0, Math.min(1, (p - t0) / (1 - t0))));
      if (t <= 0) return;
      const hombro = Math.min(18, w * .7), fl = hombro * Math.min(1, t * 2.5);
      const rb = w / 2 * (1 + (w < 16 ? .32 : .12) * t), ry = rb * Math.min(1, t * 3);   // primero se abomba, luego cae
      const iz = x - w / 2, de = x + w / 2, y0 = base(x), yT = y0 + fl + L * t, yc = y0 + fl + L * t * .6;
      gotas += `M${f(iz - hombro)} 0V${f(base(iz - hombro) - .4)}Q${f(iz)} ${f(y0)} ${f(iz)} ${f(y0 + fl)}C${f(iz)} ${f(yc)} ${f(x - rb)} ${f(yc)} ${f(x - rb)} ${f(yT)}A${f(rb)} ${f(ry)} 0 0 0 ${f(x + rb)} ${f(yT)}C${f(x + rb)} ${f(yc)} ${f(de)} ${f(yc)} ${f(de)} ${f(y0 + fl)}Q${f(de)} ${f(y0)} ${f(de + hombro)} ${f(base(de + hombro) - .4)}V0Z`;
      const lb = (L * t + fl) * .6;
      if (w > 24 && lb > 8) { const a = Math.max(3, w * .12), bx = iz + w * .2; brillos += `M${f(bx)} ${f(y0 + 8)}a${f(a / 2)} ${f(a / 2)} 0 0 1 ${f(a)} 0v${f(lb)}a${f(a / 2)} ${f(a / 2)} 0 0 1 ${f(-a)} 0Z`; }
    });
    return { borde, gotas, brillos };
  }
  function goteo(color, semilla = 3) {
    const r = azar(semilla), lista = [];
    let x = 20 + r() * 40;
    while (x < 1420) {
      const t = r();
      const w = t < .25 ? 9 + r() * 7 : t < .65 ? 20 + r() * 16 : 40 + r() * 30;       // fina, mediana, gorda
      const L = w < 17 ? 60 + r() * 75 : w < 37 ? 36 + r() * 78 : 22 + r() * 58;       // las finas caen más
      lista.push({ x, w, L, t0: .04 + r() * .34 });
      x += w + (t < .3 ? 20 : 32) + r() * 90;
    }
    const g = { semilla, lista }, t = trazoGoteo(g, 1);
    goteos.push(g);
    return `<div class="borde borde-goteo" data-goteo="${goteos.length - 1}" aria-hidden="true"><svg viewBox="0 0 1440 ${GOTEO_ALTO}" preserveAspectRatio="xMidYMin slice">
      <g class="goteo-sombra" transform="translate(0 6)"><path data-t="borde" d="${t.borde}"/><path data-t="gotas" d="${t.gotas}"/></g>
      <g fill="${color}"><path data-t="borde" d="${t.borde}"/><path data-t="gotas" d="${t.gotas}"/></g>
      <path class="goteo-brillo" data-t="brillos" d="${t.brillos}"/></svg></div>`;
  }
  function ola(color) {
    return `<div class="borde borde-ola" aria-hidden="true"><svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 120V64C130 40 250 22 400 40S640 102 820 92 1060 34 1200 30 1380 44 1440 56V120Z" fill="${color}" class="goteo-sombra" transform="translate(0 -8)"/><path d="M0 120V70C160 30 300 18 460 42S760 104 960 86 1290 20 1440 52V120Z" fill="${color}"/></svg></div>`;
  }

  // ==========================================================================
  // SECCIONES
  // ==========================================================================
  const A = D.armador || {};
  const hayArmador = hay(A.pasos);
  const TX = Object.assign({
    botonCabecera: 'Encargar',
    siguiente: 'Siguiente',
    anterior: 'Anterior',
    revisar: 'Revisar el pedido',
    paso: 'Paso {n} de {t}',
    opcional: 'opcional',
    eligeUna: 'Elige una opción para seguir.',
    escribeAlgo: 'Rellena este paso para seguir.',
    eligeFecha: 'Elige una fecha para seguir.',
    resumen: 'Tu tarta',
    resumenSub: 'Se actualiza mientras eliges',
    precioEstimado: 'Precio estimado',
    sinPrecio: 'Te confirmamos el precio por WhatsApp',
    aviso: 'El pedido queda confirmado cuando te respondamos por WhatsApp. Si tienes una foto de referencia, mándala en ese mismo chat.',
    enviar: 'Enviar pedido por WhatsApp',
    faltan: 'Te falta: {lista}.',
    reiniciar: 'Empezar de nuevo',
    abierto: 'Se ha abierto WhatsApp con tu pedido. Si no se abrió, {enlace}.',
    abrirAqui: 'toca aquí',
    verResumen: 'Ver resumen',
    barra: '{n} de {t} pasos',
    saludo: 'Hola! Quiero encargar una tarta:',
    antelacion: 'Encargos con al menos {n} {dias} de antelación.',
    cerrado: 'Cerrado: {dias}.',
    elegida: 'Has elegido:'
  }, A.textos || {});
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

  const secciones = [];
  const menu = [];

  const marcaHTML = lado => `${D.logo ? `<img src="${esc(D.logo.src || D.logo)}" alt="" width="${lado}" height="${lado}">` : ''}<span class="marca-texto"><span class="marca-nombre">${esc(D.nombreCorto || D.nombre || '')}</span>${hay(D.firma) ? `<span class="marca-firma">${esc(D.firma)}</span>` : ''}</span>`;

  // 1 · Portada
  function portada() {
    const P = D.portada || {};
    const lineas = String(P.titulo || D.nombre || '').split('\n');
    const h1 = lineas.map(l => `<span class="linea-mascara"><span class="linea">${rico(l)}</span></span>`).join('');
    // Con vídeo, la foto hace de póster; con «reducir movimiento», solo la foto.
    const conVideo = P.foto && P.video && !reducir;
    const escena = !P.foto
      ? tartaSVG({ id: 'tp', vista: 'portada', etiqueta: 'Ilustración de una tarta' })
      : conVideo
        ? `<div class="portada-marco"><video class="portada-video" src="${esc(P.video)}" poster="${esc(P.foto)}" muted playsinline loop autoplay preload="auto" role="img" aria-label="${esc(P.fotoAlt || '')}"></video></div>`
        : `<div class="portada-marco"><img src="${esc(P.foto)}" alt="${esc(P.fotoAlt || '')}" fetchpriority="high" decoding="async"></div>`;
    const pegatinas = (P.pegatinas || []).slice(0, 2).map((p, i) => `<figure class="pegatina pegatina-${i + 1}" data-prof="${i ? .7 : 1.3}"><img src="${esc(p.src || p)}" alt="${esc(p.alt || '')}" decoding="async"></figure>`).join('');
    const sello = hay(P.sello) ? `<div class="sello" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="sello-c" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs><text><textPath href="#sello-c" textLength="282" lengthAdjust="spacing">${esc(P.sello)}</textPath></text></svg><span class="sello-centro">${CORAZON}</span></div>` : '';
    const notaG = hay(V.nota) ? `<a class="nota-google" href="#opiniones"><b>${esc(nota(V.nota))}</b><span>${estrellas(5)}<small>${hay(V.cantidad) ? `${esc(V.cantidad)} reseñas en Google` : 'en Google'}</small></span></a>` : '';
    return `<section class="portada" id="inicio" data-tono="portada" aria-labelledby="titulo-portada">
      ${fideos(21, 16, [2, 12, 50, 94], [[0, 6, 100, 30], [0, 62, 100, 100]])}
      <div class="envoltura portada-grid">
        <div class="portada-texto">
          ${hay(D.lugar) ? `<p class="portada-lugar">${esc(D.lugar)}</p>` : ''}
          <h1 class="portada-titulo" id="titulo-portada">${h1}</h1>
          ${hay(P.subtitulo) ? `<p class="portada-sub">${bloques(P.subtitulo)}</p>` : ''}
          <div class="portada-acciones">
            ${hayArmador ? `<a class="boton boton-magnetico" href="#armador">${esc(P.boton || 'Encarga tu tarta')} ${ico('flecha')}</a>` : numeroWa ? `<a class="boton boton-wa" href="${enlaceWa(C.mensajeWhatsapp)}" target="_blank" rel="noopener">${WA} ${esc(P.boton || 'Escríbenos')}</a>` : ''}
            ${notaG}
          </div>
        </div>
        <div class="portada-escena">
          <div class="portada-tarta">${escena}</div>
          ${pegatinas}
          ${sello}
          <div class="portada-marca">${marcaHTML(66)}</div>
        </div>
      </div>
      <a class="portada-bajar" href="#${hay(D.especialidades?.items) ? 'especialidades' : 'armador'}" aria-label="Bajar a la siguiente sección"><span>Baja</span><i></i></a>
      ${hay(D.especialidades?.items) ? '' : goteoPortada()}
    </section>`;
  }

  // El chorreado de la portada cuelga dentro de Especialidades: así sigue a la vista mientras esa sección está fijada
  const goteoPortada = () => goteo(T.portada || leerVar('--portada') || '#FCE1E3', 5);

  // 2 · Especialidades
  function especialidades() {
    const E = D.especialidades;
    if (!hay(E?.items)) return '';
    menu.push(['#especialidades', E.menu || 'Especialidades']);
    const tarjetas = E.items.map((it, i) => `<article class="esp-card">
        ${foto(it.foto, it.alt || it.nombre, 'esp-foto', it.encuadre ? `style="object-position:${esc(it.encuadre)}"` : '')}
        <h3>${esc(it.nombre)}</h3>
        ${hay(it.frase) ? `<p>${rico(it.frase)}</p>` : ''}
        <div class="esp-pie">
          ${it.desde != null && it.desde !== '' ? `<span class="precio-desde">desde <b>${esc(euros(it.desde))}</b></span>` : ''}
          ${hayArmador ? `<a class="esp-encargar" href="#armador" data-elige='${esc(JSON.stringify(it.elige || {}))}' aria-label="Encargar: ${esc(it.nombre)}">${ico('flecha')}</a>` : ''}
        </div>
      </article>`).join('');
    return `<section class="seccion esp" id="especialidades" data-tono="fondo" aria-labelledby="titulo-esp">
      ${goteoPortada()}
      <div class="envoltura esp-cab">
        <div class="seccion-cab">${titulo(E.titulo || 'Especialidades', 'h2', 'titulo-esp')}${intro(E.intro)}</div>
        <p class="esp-ayuda aparece">${ico('mano')}<span>Desliza para ver más</span></p>
      </div>
      <div class="esp-ventana" tabindex="0" role="region" aria-label="${esc(E.menu || 'Especialidades')}: lista que se desliza de lado">
        <div class="esp-pista">${tarjetas}</div>
      </div>
      <div class="esp-progreso" aria-hidden="true"><i></i></div>
    </section>`;
  }

  // 3 · La tarta por dentro
  function porDentro() {
    const PD = D.porDentro;
    if (!hay(PD?.capas)) return '';
    menu.push(['#por-dentro', PD.menu || 'Por dentro']);
    const col = coloresCapas();
    const colorDe = [col.bizcocho, col.relleno, col.cobertura, col.decoracion];
    const fichas = PD.capas.slice(0, 4).map((c, i) => `<li class="pd-ficha" style="--c:${esc(colorDe[i])}"><span class="pd-num" style="color:${esClaro(colorDe[i]) ? '#2a1a26' : '#fff'}">${i + 1}</span><h3>${esc(c.nombre)}</h3><p>${rico(c.texto || '')}</p></li>`).join('');
    const nombres = PD.capas.slice(0, 4).map(c => c.nombre.toLowerCase());
    return `<section class="seccion pd" id="por-dentro" data-tono="tono" aria-labelledby="titulo-pd">
      <div class="envoltura pd-grid">
        <div class="pd-tarta">${tartaSVG({ id: 'pd', explotada: true, numeros: true, etiqueta: `Ilustración de una tarta separada en capas: ${nombres.join(', ')}` })}</div>
        <div class="pd-texto">
          <div class="seccion-cab">${titulo(PD.titulo || 'La tarta\npor dentro', 'h2', 'titulo-pd')}${intro(PD.intro)}</div>
          <ol class="pd-fichas">${fichas}</ol>
          ${hayArmador ? `<a class="boton pd-cta" href="#armador">${esc(PD.boton || 'Ahora, ármala tú')} ${ico('flecha')}</a>` : ''}
        </div>
      </div>
    </section>`;
  }

  // 4 · Armador (el HTML; la lógica está más abajo)
  function armador() {
    if (!hayArmador) return '';
    menu.push(['#armador', A.menu || 'Encargar']);
    const pasos = A.pasos.map((p, i) => pasoHTML(p, i)).join('');
    const chips = A.pasos.map((p, i) => `<li data-chip="${esc(p.id)}"><button type="button" class="arm-chip" data-ir-a="${esc(p.id)}"><i>${i + 1}</i>${esc(p.etiqueta || p.titulo)}</button></li>`).join('');
    const filas = A.pasos.map(p => `<div class="res-fila" data-fila="${esc(p.id)}"><dt>${esc(p.etiqueta || p.titulo)}</dt><dd></dd></div>${(p.campos || []).map(c => `<div class="res-fila" data-fila="${esc(p.id)}" data-campo="${esc(c.id)}"><dt>${esc(c.etiqueta)}</dt><dd></dd></div>`).join('')}`).join('');
    return `<section class="seccion armador" id="armador" data-tono="fondo" aria-labelledby="titulo-arm">
      <div class="envoltura">
        <div class="seccion-cab lateral">${titulo(A.titulo || 'Arma tu\npedido', 'h2', 'titulo-arm')}${intro(A.intro)}</div>
        <div class="arm">
          <div class="arm-principal">
            <nav class="arm-pasos" aria-label="Pasos del pedido"><ol>${chips}</ol></nav>
            <div class="arm-progreso" aria-hidden="true"><i></i></div>
            <form class="arm-form" novalidate>
              ${pasos}
              <div class="arm-nav">
                <button type="button" class="boton boton-borde" data-mover="-1">${ico('izq')} ${esc(TX.anterior)}</button>
                <button type="button" class="boton" data-mover="1"><span>${esc(TX.siguiente)}</span> ${ico('der')}</button>
              </div>
            </form>
          </div>
          <aside class="arm-resumen" id="arm-resumen" aria-labelledby="res-titulo" tabindex="-1" data-lenis-prevent>
            <div class="res-cab">
              <div class="res-tarta"></div>
              <div><h3 id="res-titulo">${esc(TX.resumen)}</h3><p>${esc(TX.resumenSub)}</p></div>
              <button type="button" class="res-cerrar" aria-label="Cerrar el resumen">${ico('cerrar')}</button>
            </div>
            <dl class="res-lista">${filas}</dl>
            <div class="res-precio" aria-live="polite"></div>
            <p class="res-aviso" id="res-aviso">${ico('info')}<span>${rico(TX.aviso)}</span></p>
            ${numeroWa ? `<button type="button" class="boton boton-wa res-enviar" aria-describedby="res-aviso">${WA} ${esc(TX.enviar)}</button>` : ''}
            <p class="res-faltan" role="alert"></p>
            <button type="button" class="res-reiniciar">${esc(TX.reiniciar)}</button>
          </aside>
          <div class="res-velo" aria-hidden="true"></div>
          <div class="res-barra" aria-hidden="true">
            <div class="res-mini"></div>
            <div class="res-barra-txt"><b>${esc(TX.resumen)}</b><span></span></div>
            <button type="button" class="boton res-abrir" aria-controls="arm-resumen" aria-expanded="false" tabindex="-1">${esc(TX.verResumen)}</button>
          </div>
        </div>
      </div>
    </section>`;
  }

  function precioTexto(op) {
    if (typeof op.precio === 'number') return euros(op.precio);
    if (typeof op.suplemento === 'number' && op.suplemento > 0) return '+' + euros(op.suplemento);
    return '';
  }
  function pasoHTML(p, i) {
    const obl = p.obligatorio ? '' : ` <small>(${esc(TX.opcional)})</small>`;
    const leyenda = `<legend><span class="arm-num"></span><span class="arm-tit" tabindex="-1">${rico(p.titulo || p.etiqueta)}${obl}</span></legend>${hay(p.ayuda) ? `<p class="arm-ayuda">${rico(p.ayuda)}</p>` : ''}`;
    let cuerpo = '';
    if (p.tipo === 'unica' || p.tipo === 'multiple') {
      const conFoto = (p.opciones || []).some(o => o.foto);
      const conColor = !conFoto && (p.opciones || []).some(o => o.color);
      const tipo = p.tipo === 'unica' ? 'radio' : 'checkbox';
      const ops = (p.opciones || []).map(o => `<label class="op" data-op="${esc(o.id)}">
          <input type="${tipo}" name="p-${esc(p.id)}" value="${esc(o.id)}">
          <span class="op-cara">
            ${conFoto ? foto(o.foto, '', 'op-foto') : conColor ? `<span class="op-muestra" style="--c:${esc(o.color || '#ddd')}"></span>` : ''}
            <span class="op-marca" aria-hidden="true">${ico('check')}</span>
            <span class="op-nombre">${esc(o.nombre)}</span>
            ${hay(o.detalle) ? `<span class="op-detalle">${rico(o.detalle)}</span>` : ''}
            ${precioTexto(o) ? `<span class="op-precio">${esc(precioTexto(o))}</span>` : ''}
          </span>
        </label>`).join('');
      const pide = (p.opciones || []).filter(o => o.pide).map(o => campoHTML(`pide-${p.id}-${o.id}`, o.pide, `data-pide="${esc(o.id)}"`)).join('');
      cuerpo = `<div class="arm-opciones${conColor ? ' con-color' : ''}${!conFoto && !conColor ? ' sin-foto' : ''}">${ops}</div>${pide}`;
      if (p.extra) cuerpo += campoHTML(`x-${p.id}`, p.extra);
    } else if (p.tipo === 'texto') {
      cuerpo = campoHTML(`t-${p.id}`, { etiqueta: p.campoEtiqueta || p.etiqueta || p.titulo, placeholder: p.placeholder, max: p.max, parrafo: p.parrafo !== false, oculta: true });
    } else if (p.tipo === 'fecha') {
      cuerpo = `<div class="cal" data-cal></div>`;
    }
    cuerpo += (p.campos || []).map(c => campoHTML(`c-${c.id}`, c)).join('');
    const nota = hay(p.nota) ? `<p class="arm-nota">${ico('info')}<span>${rico(p.nota)}</span></p>` : '';
    return `<fieldset class="arm-paso" data-paso="${esc(p.id)}" data-i="${i}" hidden>${leyenda}${cuerpo}${nota}<p class="arm-error" hidden></p></fieldset>`;
  }
  function campoHTML(id, c, attrs = '') {
    const obl = c.obligatorio ? '' : ` <small>(${esc(TX.opcional)})</small>`;
    const max = c.max ? ` maxlength="${Number(c.max)}"` : '';
    const auto = c.autocompletar ? ` autocomplete="${esc(c.autocompletar)}"` : ' autocomplete="off"';
    const control = c.parrafo
      ? `<textarea id="${id}" name="${id}" rows="4"${max} placeholder="${esc(c.placeholder || '')}"></textarea>`
      : `<input id="${id}" name="${id}" type="${c.tipo === 'tel' ? 'tel' : 'text'}"${max}${auto} placeholder="${esc(c.placeholder || '')}">`;
    return `<div class="campo" ${attrs}><label for="${id}"${c.oculta ? ' class="oculto-visual"' : ''}>${esc(c.etiqueta)}${c.oculta ? '' : obl}</label>${control}${c.max ? `<span class="contador" aria-hidden="true"></span>` : ''}</div>`;
  }

  // 5 · Galería
  let galPiezas = [], galVisibles = 8;
  function galeria() {
    const G = D.galeria;
    const items = (G?.items || G?.fotos || []).filter(it => it && (it.src || it.video));
    if (items.length < 3) return '';
    menu.push(['#galeria', G.menu || 'Galería']);
    galVisibles = Number(G.visibles) > 0 ? Number(G.visibles) : 8;
    galPiezas = items.map((it, i) => {
      const media = it.video
        ? `<video data-src="${esc(it.video)}" ${it.poster || it.src ? `poster="${esc(it.poster || it.src)}"` : ''} muted playsinline loop preload="none" aria-hidden="true"></video>`
        : `<img src="${esc(it.src)}" alt="${esc(it.alt || '')}" loading="lazy" decoding="async">`;
      return `<figure class="gal-pieza" data-i="${i}"><button type="button" aria-label="Ver en grande${it.alt ? ': ' + esc(it.alt) : ''}"><div class="foto revela">${media}</div>${it.video ? `<span class="es-video">${PLAY}</span>` : ''}${hay(it.titulo) ? `<figcaption>${esc(it.titulo)}</figcaption>` : ''}</button></figure>`;
    });
    return `<section class="seccion gal" id="galeria" data-tono="portada" aria-labelledby="titulo-gal">
      <div class="envoltura">
        <div class="seccion-cab lateral">${titulo(G.titulo || 'Galería', 'h2', 'titulo-gal')}${intro(G.intro)}</div>
        <div class="gal-columnas" id="gal-columnas"></div>
        ${items.length > galVisibles ? `<div class="gal-mas"><button type="button" class="boton" aria-controls="gal-columnas">${esc(G.botonMas || 'Ver más tartas')} ${ico('abajo')}</button></div>` : ''}
      </div>
    </section>`;
  }

  // 6 · Cómo encargar
  function comoEncargar() {
    const CE = D.comoEncargar;
    if (!hay(CE?.pasos)) return '';
    const n = Number(A.antelacionDias);
    // Valencia Cooking: la antelación ya la avisa el calendario del pedido; aquí no se repite
    const antel = n > 0 ? `<div class="antelacion aparece"><b>${n}</b><span>${n === 1 ? 'día' : 'días'} de antelación<small>${esc(CE.antelacionTexto || 'como mínimo, para preparar tu encargo')}</small></span></div>` : '';
    const pasos = CE.pasos.slice(0, 3).map((p, i) => `<li class="como-paso" style="--i:${i}">
        <div><span class="como-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(p.titulo)}</h3><p>${rico(p.texto || '')}</p></div>
        ${p.foto ? foto(p.foto, p.alt || '', 'como-foto') : ''}
      </li>`).join('');
    return `<section class="seccion como" id="como-encargar" data-tono="fondo" aria-labelledby="titulo-como">
      <div class="envoltura como-grid">
        <div class="como-lado">
          <div class="seccion-cab" style="margin:0">${titulo(CE.titulo || 'Cómo\nencargar', 'h2', 'titulo-como')}${intro(CE.intro)}</div>
          ${hayArmador ? `<a class="boton aparece" href="#armador">${esc(CE.boton || 'Empieza tu pedido')} ${ico('flecha')}</a>` : ''}
        </div>
        <ol class="como-lista">${pasos}</ol>
      </div>
    </section>`;
  }

  // 7 · Opiniones
  function opiniones() {
    const R = D.resenas;
    const items = (R?.items || []).slice(0, 4);
    if (!items.length && !hay(V.nota)) return '';
    menu.push(['#opiniones', R?.menu || 'Opiniones']);
    const nota_ = hay(V.nota) ? `<a class="opi-nota" ${enlaceResenas ? `href="${esc(enlaceResenas)}" target="_blank" rel="noopener"` : 'href="#opiniones"'} aria-label="${esc(nota(V.nota))} de 5 en Google${hay(V.cantidad) ? `, ${esc(V.cantidad)} reseñas` : ''}"><b data-nota="${esc(String(V.nota).replace(',', '.'))}">${esc(nota(V.nota))}</b><span class="opi-nota-lado">${estrellas(5)}<small>${hay(V.cantidad) ? `${esc(V.cantidad)} reseñas en Google` : 'Valoración en Google'}</small></span></a>` : '';
    const lista = items.map(it => `<li class="opi-item">
        <blockquote${it.idioma ? ` lang="${esc(it.idioma)}"` : ''}>${rico(it.texto)}</blockquote>
        <div class="opi-autor"><span class="opi-ini" aria-hidden="true">${esc(String(it.autor || '?').trim().charAt(0))}</span><div><cite>${esc(it.autor)}</cite><small>${it.nota ? `${'★'.repeat(Math.round(it.nota))} · ` : ''}Reseña de Google</small></div></div>
      </li>`).join('');
    const color = T.oscuro || leerVar('--oscuro');
    // Tarjetas de opinión (imágenes con el texto dentro): carrusel con la nota de Google al lado.
    // Van enteras, en su proporción exacta; al tocarlas se abren en grande.
    const caps = (R?.capturas || []).filter(c => c && c.src);
    const capturas = caps.length ? `<div class="capt">
        <div class="capt-lado aparece">
          ${nota_}
          <div class="capt-flechas"><button type="button" class="capt-flecha" data-capt="-1" aria-label="Tarjetas anteriores">${ico('izq')}</button><button type="button" class="capt-flecha" data-capt="1" aria-label="Más tarjetas">${ico('der')}</button></div>
        </div>
        <ul class="capt-pista" tabindex="0" role="region" aria-label="Tarjetas de opinión: lista que se desliza de lado">${caps.map((c, i) => `<li class="capt-item"><button type="button" data-capt-i="${i}" aria-label="Ver en grande: ${esc(c.alt || 'tarjeta de opinión')}"><img src="${esc(c.src)}" alt="${esc(c.alt || '')}" width="720" height="1280" ${i ? 'loading="lazy" ' : ''}decoding="async" draggable="false"></button></li>`).join('')}</ul>
      </div>` : '';
    return `<section class="seccion opi" id="opiniones" aria-labelledby="titulo-opi">
      ${ola(color)}
      <div class="envoltura">
        <div class="opi-cab">${titulo(R?.titulo || 'Opiniones', 'h2', 'titulo-opi')}<div class="opi-lado">${capturas ? '' : nota_}${intro(R?.intro)}</div></div>
        ${capturas}
        ${lista && capturas && hay(R.itemsTitulo) ? `<div class="opi-google-cab aparece"><h3 class="capt-tit">${rico(R.itemsTitulo)}</h3>${hay(R.itemsIntro) ? `<p class="capt-intro">${bloques(R.itemsIntro)}</p>` : ''}</div>` : ''}
        ${lista ? `<ul class="opi-lista">${lista}</ul>` : ''}
        ${enlaceResenas ? `<p class="opi-pie aparece"><a class="enlace-flecha" href="${esc(enlaceResenas)}" target="_blank" rel="noopener">Leer todas las reseñas en Google ${ico('flecha')}</a></p>` : ''}
      </div>
      ${goteo(color, 9)}
    </section>`;
  }

  // 8 · Preguntas
  function preguntas() {
    const Q = D.preguntas;
    if (!hay(Q?.items)) return '';
    const lista = Q.items.map(q => `<details class="preg aparece"><summary>${esc(q.pregunta)}<i aria-hidden="true"></i></summary><div class="preg-resp"><p>${rico(q.respuesta).replace(/\n/g, '<br>')}</p></div></details>`).join('');
    return `<section class="seccion preg-sec" id="preguntas" data-tono="fondo" aria-labelledby="titulo-preg">
      <div class="envoltura preg-grid">
        <div class="seccion-cab">${titulo(Q.titulo || 'Preguntas\nfrecuentes', 'h2', 'titulo-preg')}${intro(Q.intro)}</div>
        <div class="preg-lista">${lista}</div>
      </div>
    </section>`;
  }

  // 9 · Contacto
  function contacto() {
    if (!hay(C.direccion) && !numeroWa && !hayHorario) return '';
    menu.push(['#contacto', C.menu || 'Contacto']);
    // Días seguidos con el mismo horario van en una sola fila: «Lunes a viernes»
    const grupos = [];
    [1, 2, 3, 4, 5, 6, 0].filter(d => porDia[d] != null).forEach(d => {
      const g = grupos[grupos.length - 1], ant = g?.dias[g.dias.length - 1];
      if (g && g.horas === horasDe(d) && (ant + 1) % 7 === d) g.dias.push(d); else grupos.push({ dias: [d], horas: horasDe(d) });
    });
    const rotulo = ds => mayus(ds.length > 1 ? `${DIAS[ds[0]]} ${ds.length > 2 ? 'a' : 'y'} ${DIAS[ds[ds.length - 1]]}` : DIAS[ds[0]]);
    const hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' })).getDay();
    const horario = hayHorario ? `<div class="con-bloque aparece"><h3>Horario</h3><p class="estado-hoy" data-estado></p><dl class="horario">${grupos.map(g => `<div class="${g.dias.includes(hoy) ? 'hoy' : ''}"><dt>${rotulo(g.dias)}</dt><dd class="${porDia[g.dias[0]].length ? '' : 'cerrado'}">${esc(g.horas)}</dd></div>`).join('')}</dl></div>` : '';
    const mapaQ = C.mapa || C.direccion;
    return `<section class="seccion con" id="contacto" data-tono="tono" aria-labelledby="titulo-con">
      <div class="envoltura">
        <div class="seccion-cab">${titulo(C.titulo || D.contactoTitulo || 'Contacto', 'h2', 'titulo-con')}${intro(C.intro)}</div>
        <div class="con-grid">
          <div class="con-datos">
            ${hay(C.direccion) ? `<div class="con-bloque con-dir aparece"><h3>Dirección</h3><p>${enlaceMapa ? `<a href="${esc(enlaceMapa)}" target="_blank" rel="noopener">${esc(C.direccion)}</a>` : esc(C.direccion)}</p></div>` : ''}
            ${horario}
            <div class="con-botones aparece">
              ${numeroWa ? `<a class="boton boton-wa" href="${enlaceWa(C.mensajeWhatsapp)}" target="_blank" rel="noopener">${WA} WhatsApp</a>` : ''}
              ${C.telefono ? `<a class="boton boton-borde" href="tel:${esc(String(C.telefono).replace(/\s/g, ''))}">${ico('tel')} Llamar</a>` : ''}
              ${instagram ? `<a class="boton boton-borde" href="${esc(instagram)}" target="_blank" rel="noopener">${ico('insta')} Instagram</a>` : ''}
              ${enlaceMapa ? `<a class="boton boton-borde" href="${esc(enlaceMapa)}" target="_blank" rel="noopener">${ico('mapa')} Cómo llegar</a>` : ''}
            </div>
          </div>
          <div class="con-visual">
            ${hay(mapaQ) ? `<div class="con-mapa revela"><iframe title="Mapa: ${esc(C.direccion || mapaQ)}" src="https://maps.google.com/maps?q=${encodeURIComponent(mapaQ)}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ''}
            ${C.foto ? `<figure class="con-foto" data-prof="1">${foto(C.foto, C.fotoAlt || '')}${hay(C.fotoPie) ? `<figcaption>${esc(C.fotoPie)}</figcaption>` : ''}</figure>` : ''}
          </div>
        </div>
      </div>
    </section>`;
  }

  // 10 · Cierre y pie
  function cierre() {
    const K = D.cierre || {};
    const palabras = (D.cinta || []).filter(Boolean);
    const grupo = palabras.map(p => `<span>${esc(p)}</span><i></i>`).join('');
    const color = T.primario || leerVar('--primario');
    return `<section class="seccion cierre" id="cierre" aria-labelledby="titulo-cierre">
      ${ola(color)}
      ${fideos(33, 18, [14, 12, 86, 78])}
      <div class="envoltura">
        <h2 class="cierre-titulo" id="titulo-cierre">${rico(K.titulo || '¿Qué celebramos?').replace(/\n/g, '<br>')}</h2>
        ${hay(K.texto) ? `<p class="cierre-texto">${bloques(K.texto)}</p>` : ''}
        <div class="cierre-botones">
          ${hayArmador ? `<a class="boton boton-magnetico" href="#armador">${esc(K.boton || 'Encarga tu tarta')} ${ico('flecha')}</a>` : ''}
          ${numeroWa ? `<a class="boton boton-borde" href="${enlaceWa(C.mensajeWhatsapp)}" target="_blank" rel="noopener">${WA} ${esc(K.botonWhatsapp || 'Pregunta por WhatsApp')}</a>` : ''}
        </div>
      </div>
      ${palabras.length ? `<div class="cinta" aria-hidden="true"><div class="cinta-in"><div class="cinta-grupo">${grupo}${grupo}</div><div class="cinta-grupo">${grupo}${grupo}</div></div></div>` : ''}
    </section>`;
  }
  function pie() {
    const corto = D.nombreCorto || D.nombre || '';
    const anio = new Date().getFullYear();
    const horas = (D.horario || []).map(f => `<li>${esc(f.texto)}: ${esc(f.horas || (f.tramos?.length ? f.tramos.map(([a, b]) => `${hora(a)}–${hora(b)}`).join(' y ') : 'Cerrado'))}</li>`).join('');
    return `<footer class="pie">
      <div class="envoltura">
        <div class="pie-grid">
          <div><h3>${esc(D.nombre || '')}</h3><p class="pie-lema">${esc(D.lema || D.lugar || '')}</p></div>
          ${hay(C.direccion) ? `<div><h3>Visítanos</h3><p>${esc(C.direccion)}</p>${enlaceMapa ? `<p><a href="${esc(enlaceMapa)}" target="_blank" rel="noopener">Cómo llegar →</a></p>` : ''}</div>` : '<div></div>'}
          ${horas ? `<div><h3>Horario</h3><ul>${horas}</ul></div>` : '<div></div>'}
          <div><h3>Escríbenos</h3><ul>
            ${numeroWa ? `<li><a href="${enlaceWa(C.mensajeWhatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>` : ''}
            ${C.telefono ? `<li><a href="tel:${esc(String(C.telefono).replace(/\s/g, ''))}">${esc(C.telefono)}</a></li>` : ''}
            ${instagram ? `<li><a href="${esc(instagram)}" target="_blank" rel="noopener">Instagram ${esc(usuarioInsta)}</a></li>` : ''}
            ${C.email ? `<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>` : ''}
          </ul></div>
        </div>
        <p class="pie-marca" aria-hidden="true">${[...corto].map(ch => `<span>${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</p>
        <div class="pie-legal">
          <span>© ${anio} ${esc(D.nombre || '')}${hay(D.creditoFotos) ? ` · ${esc(D.creditoFotos)}` : ''}</span>
          ${hay(D.credito?.texto) ? `<span>${D.credito.url ? `<a href="${esc(D.credito.url)}" target="_blank" rel="noopener">${esc(D.credito.texto)}</a>` : esc(D.credito.texto)}</span>` : ''}
        </div>
      </div>
    </footer>`;
  }

  function cabecera() {
    const enlaces = menu.filter(([h]) => h !== '#armador').map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('');
    return `<a class="saltar" href="${hayArmador ? '#armador' : '#contenido'}">${hayArmador ? 'Ir directo al pedido' : 'Saltar al contenido'}</a>
      <header class="cab" id="cab">
        <div class="cab-in">
          <a class="marca" href="#inicio" aria-label="${esc(D.nombre || '')}, ir al inicio">${marcaHTML(44)}</a>
          <nav class="cab-nav" aria-label="Secciones">${enlaces}</nav>
          <div class="cab-acciones">
            ${hayArmador ? `<a class="boton boton-chico" href="#armador">${esc(TX.botonCabecera)}</a>` : ''}
            <button type="button" class="boton-menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir el menú"><span></span><span></span><span></span></button>
          </div>
        </div>
      </header>
      <div class="menu" id="menu" inert data-lenis-prevent>
        <div class="menu-techo" aria-hidden="true">${goteo('var(--acento)', 12)}</div>
        <nav aria-label="Menú">${menu.filter(([h]) => h !== '#armador').map(([h, t], i) => `<a href="${h}"><i aria-hidden="true">${i + 1}</i><span>${esc(t)}</span>${ico('flecha')}</a>`).join('')}</nav>
        <div class="menu-pie">
          ${hayArmador ? `<a class="boton" href="#armador">${esc(D.portada?.boton || 'Encarga tu tarta')} ${ico('flecha')}</a>` : ''}
          <div class="menu-redes">
            ${numeroWa ? `<a href="${enlaceWa(C.mensajeWhatsapp)}" target="_blank" rel="noopener">${WA} WhatsApp</a>` : ''}
            ${instagram ? `<a href="${esc(instagram)}" target="_blank" rel="noopener">${ico('insta')} Instagram</a>` : ''}
          </div>
        </div>
      </div>`;
  }

  // ---------- Pintar ----------
  const app = $('#app');
  const cuerpo = [portada(), especialidades(), porDentro(), armador(), galeria(), comoEncargar(), opiniones(), preguntas(), contacto(), cierre()].join('');
  app.innerHTML = cabecera() + `<main id="contenido">${cuerpo}</main>` + pie()
    + `<a class="subir" href="#inicio" aria-label="Volver al inicio">${ico('arriba')}</a>`;

  // ==========================================================================
  // COMPORTAMIENTO (con o sin animaciones)
  // ==========================================================================
  let lenis = null;
  let refrescar = () => {};
  const cab = $('#cab');
  const altoCab = () => cab?.offsetHeight || 70;
  function irA(destino, inmediato = false) {
    const el = typeof destino === 'string' ? $(destino) : destino;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'inicio' ? 0 : -altoCab() + 4, duration: inmediato ? 0 : 1.5, immediate: inmediato });
    else el.scrollIntoView({ behavior: reducir || inmediato ? 'auto' : 'smooth', block: 'start' });
  }

  // Enlaces internos
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    cerrarMenu();
    if (a.dataset.elige && a.dataset.elige !== '{}') aplicarEleccion(a.dataset.elige);
    irA(el);
    history.replaceState(null, '', id);
    const foco = id === '#armador' ? $('.arm-paso:not([hidden]) .arm-tit') : el;
    if (foco) { if (!foco.hasAttribute('tabindex')) foco.setAttribute('tabindex', '-1'); setTimeout(() => foco.focus({ preventScroll: true }), lenis ? 900 : 300); }
  });

  // Cabecera: fondo al bajar, se esconde al bajar y vuelve al subir
  let ultimaY = scrollY, cabTic = false;
  // Flecha para volver arriba: no sale en la portada ni donde taparía algo (secciones fijadas y armador).
  // En el móvil, además, solo al subir o al llegar al final.
  const subir = $('.subir'), estorba = $$('.esp, .pd, .armador'), final = $('.pie'), oscuras = $$('.opi, .cierre, .pie');
  function revisarSubir(y) {
    const linea = innerHeight - 60;
    const tapa = estorba.some(s => { const r = s.getBoundingClientRect(); return r.top < linea && r.bottom > linea - 40; });
    const enPie = final && final.getBoundingClientRect().top < innerHeight;
    const bajandoMovil = esMovil() && cab.classList.contains('oculta') && !enPie;
    subir.classList.toggle('en-oscuro', oscuras.some(s => { const r = s.getBoundingClientRect(); return r.top < linea + 18 && r.bottom > linea + 18; }));
    subir.classList.toggle('visible', y > innerHeight * .9 && !tapa && !bajandoMovil);
  }
  function revisarCab() {
    const y = scrollY;
    cab.classList.toggle('con-fondo', y > 30);
    const bajando = y > ultimaY + 4, subiendo = y < ultimaY - 4;
    if (bajando && y > 500 && !document.body.classList.contains('menu-abierto') && !cab.contains(document.activeElement)) cab.classList.add('oculta');
    else if (subiendo || y < 200) cab.classList.remove('oculta');
    revisarSubir(y);
    ultimaY = y; cabTic = false;
  }
  addEventListener('scroll', () => { if (!cabTic) { cabTic = true; requestAnimationFrame(revisarCab); } }, { passive: true });
  cab.addEventListener('focusin', () => cab.classList.remove('oculta'));
  revisarCab();

  // Menú del móvil
  const botonMenu = $('.boton-menu'), panelMenu = $('#menu');
  function cerrarMenu() {
    if (!panelMenu?.classList.contains('abierto')) return;
    panelMenu.classList.remove('abierto'); panelMenu.inert = true;
    botonMenu.setAttribute('aria-expanded', 'false'); botonMenu.setAttribute('aria-label', 'Abrir el menú');
    document.body.classList.remove('menu-abierto'); lenis?.start();
  }
  botonMenu?.addEventListener('click', () => {
    if (panelMenu.classList.contains('abierto')) { cerrarMenu(); botonMenu.focus(); return; }
    panelMenu.classList.add('abierto'); panelMenu.inert = false;
    botonMenu.setAttribute('aria-expanded', 'true'); botonMenu.setAttribute('aria-label', 'Cerrar el menú');
    document.body.classList.add('menu-abierto'); lenis?.stop();
    if (animar) {
      gsap.fromTo('#menu nav a, .menu-pie > *', { y: 34, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .8, delay: .2, ease: 'expo.out' });
      const b = $('.menu .borde-goteo'), g = goteos[Number(b.dataset.goteo)], trazos = $$('path', b), e = { p: 0 };
      const pintar = () => { const t = trazoGoteo(g, e.p); trazos.forEach(x => x.setAttribute('d', t[x.dataset.t])); };
      pintar();
      gsap.to(e, { p: 1, duration: 1.9, delay: .15, ease: 'power2.out', onUpdate: pintar });
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panelMenu?.classList.contains('abierto')) { cerrarMenu(); botonMenu.focus(); } });

  // Estado del horario (abierto / cerrado)
  const est = estadoAhora();
  $$('[data-estado]').forEach(el => { if (est) { el.textContent = est.texto; el.classList.toggle('abierto', est.abierto); } else el.remove(); });

  // Preguntas: abrir y cerrar con altura animada
  $$('.preg').forEach(d => {
    const s = $('summary', d), r = $('.preg-resp', d);
    s.addEventListener('click', e => {
      if (reducir || !r.animate) return;
      e.preventDefault();
      if (d.open) {
        const a = r.animate([{ height: r.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
        d.classList.add('cerrando');
        a.onfinish = () => { d.open = false; d.classList.remove('cerrando'); refrescar(); };
      } else {
        d.open = true;
        const h = r.offsetHeight;
        r.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = refrescar;
      }
    });
  });
  $$('.preg-resp').forEach(r => { r.style.overflow = 'hidden'; });

  // Ajustar la marca gigante del pie al ancho
  function ajustarMarca() {
    const m = $('.pie-marca');
    if (!m) return;
    m.style.fontSize = '100px';
    const cs = getComputedStyle(m.parentElement);
    const ancho = m.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const a = m.firstElementChild, b = m.lastElementChild;
    if (!a || !b) return;
    // El eje óptico de la letra cambia el ancho con el tamaño: se corrige en varias pasadas
    let fs = 100;
    for (let i = 0; i < 4; i++) {
      const w = b.getBoundingClientRect().right - a.getBoundingClientRect().left;
      if (w <= 0) return;
      const nuevo = Math.min(280, fs * ancho / w * .98);
      if (Math.abs(nuevo - fs) < .5) break;
      fs = nuevo;
      m.style.fontSize = fs.toFixed(1) + 'px';
    }
  }
  // Titular de portada: si una línea no cabe en su columna, se achica
  function ajustarTitular() {
    const h = $('.portada-titulo');
    if (!h) return;
    h.style.fontSize = '';
    const base = parseFloat(getComputedStyle(h).fontSize);
    const ancho = h.clientWidth;
    let fs = base;
    for (let i = 0; i < 3; i++) {
      const mayor = Math.max(...$$('.linea', h).map(l => l.scrollWidth));
      if (mayor <= ancho) break;
      fs = fs * ancho / mayor * .97;
      h.style.fontSize = fs.toFixed(1) + 'px';
    }
  }
  const ajustes = () => { ajustarTitular(); ajustarMarca(); };
  ajustes();
  letrasListas.then(() => { ajustes(); refrescar(); });
  let tRes, anchoPrevio = innerWidth;
  addEventListener('resize', () => { if (innerWidth === anchoPrevio) return; anchoPrevio = innerWidth; clearTimeout(tRes); tRes = setTimeout(ajustes, 150); });

  // ---------- Galería: columnas y visor ----------
  const galCols = $('.gal-columnas');
  const galItems = (D.galeria?.items || D.galeria?.fotos || []).filter(it => it && (it.src || it.video));
  let galN = 0;
  function repartirGaleria() {
    if (!galCols) return false;
    const n = matchMedia('(max-width: 700px)').matches ? 2 : esMovil() ? 3 : 4;
    if (n === galN) return false;
    galN = n;
    galCols.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    const cols = Array.from({ length: n }, () => []);
    // Cerrada, solo filas completas; abierta, todas
    const cuantas = galAbierta || galPiezas.length <= galVisibles ? galPiezas.length : Math.max(n, galVisibles - galVisibles % n);
    galPiezas.slice(0, cuantas).forEach((html, i) => cols[i % n].push(html));
    galCols.innerHTML = cols.map(c => `<div class="gal-col">${c.join('')}</div>`).join('');
    $$('.gal-pieza', galCols).forEach(conectarPieza);
    return true;
  }
  // ---------- Descargas en segundo plano (Valencia Cooking) ----------
  // Fotos y vídeos bajan de a 4, en orden. Cada vídeo se baja entero a memoria (blob) y recién
  // entonces se le da al <video>: así ni la galería ni el visor se traban. Mientras, se ve el póster.
  const blobVideo = {}, promVideo = {};
  const cola = [];
  let activas = 0, colaAbierta = false;   // la cola espera a que esté lo de la portada
  const abrirCola = () => { colaAbierta = true; siguiente(); };
  const hayUrgente = () => [...enCurso].some(t => t.urgente);
  const siguiente = () => { while (colaAbierta && !hayUrgente() && activas < 4 && cola.length) { const t = cola.shift(); activas++; t.fn().finally(() => { activas--; siguiente(); }); } };
  const enCola = (fn, urgente = false) => new Promise(r => { const t = { fn: () => fn().then(r, r) }; urgente ? cola.unshift(t) : cola.push(t); siguiente(); });
  const reintento = fn => fn().catch(() => new Promise(r => setTimeout(r, 400)).then(fn));
  const enCurso = new Set();   // descargas de vídeo de fondo que se pueden pausar
  function pedirVideo(src, urgente = false) {
    if (!promVideo[src]) {
      let lanzar;
      promVideo[src] = new Promise(r => { lanzar = r; });
      const tarea = { src };
      tarea.fn = () => {
        const ctl = new AbortController();
        tarea.ctl = ctl; enCurso.add(tarea);
        const bajar = () => fetch(src, { signal: ctl.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
        return (tarea.urgente ? bajar() : reintento(bajar))
          .then(b => { lanzar(blobVideo[src] = URL.createObjectURL(b)); })
          .catch(e => {
            if (ctl.signal.aborted) { cola.unshift(tarea); return; }   // pausada: vuelve a la cola y sigue luego
            lanzar(src);                                               // si falla, se usa el archivo tal cual
          })
          .finally(() => enCurso.delete(tarea));
      };
      promVideo[src].tarea = tarea;
      cola.push(tarea); siguiente();
    }
    if (urgente && !blobVideo[src]) {
      // Lo pide el visor: se pausan las demás descargas de vídeo y este baja solo, ya
      const tarea = promVideo[src].tarea;
      tarea.urgente = true;
      enCurso.forEach(t => { if (t !== tarea && !t.urgente) t.ctl.abort(); });
      const k = cola.indexOf(tarea);
      if (k >= 0) { cola.splice(k, 1); activas++; tarea.fn().finally(() => { activas--; siguiente(); }); }
    }
    return promVideo[src];
  }
  const pedirImg = src => enCola(() => reintento(() => new Promise((ok, mal) => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(ok);
    im.onerror = mal; im.src = src;
  })).catch(() => {}));
  function conectarPieza(f) {
    const vv = $('video', f);
    if (vv && vv.dataset.src && !reducir) pedirVideo(vv.dataset.src).then(u => { vv.src = u; if (vv.dataset.visible) vv.play().catch(() => {}); });
    $('button', f).addEventListener('click', () => abrirVisor(Number(f.dataset.i)));
    const v = $('video', f);
    if (v && !reducir) videoAlVerse(v);
  }
  let galAbierta = false;
  $('.gal-mas button')?.addEventListener('click', e => {
    galAbierta = true;
    const cols = $$('.gal-col', galCols), nuevas = [];
    for (let i = $$('.gal-pieza', galCols).length; i < galPiezas.length; i++) {
      cols[i % galN].insertAdjacentHTML('beforeend', galPiezas[i]);
      const f = cols[i % galN].lastElementChild;
      conectarPieza(f); nuevas.push(f);
    }
    e.currentTarget.parentElement.remove();
    if (animar) gsap.fromTo(nuevas.map(f => $('.revela', f)), { clipPath: 'inset(100% 0 0 0 round var(--radio))' }, { clipPath: 'inset(0% 0 0 0 round var(--radio))', stagger: .07, duration: 1.2, ease: 'expo.inOut' });
    $$('img', galCols).forEach(m => { if (!m.complete) m.addEventListener('load', () => refrescar(), { once: true }); });
    $('button', nuevas[0])?.focus({ preventScroll: true });
    refrescar();
  });
  const videosVistos = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.dataset.visible = '1'; if (v.getAttribute('src')) { v.preload = 'auto'; v.play().catch(() => {}); } }
    else { delete v.dataset.visible; v.pause(); }
  }), { threshold: .25 }) : null;
  function videoAlVerse(v) { videosVistos?.observe(v); }
  repartirGaleria();
  // El vídeo de portada se pausa cuando sale de la pantalla
  const videoPortada = $('.portada-video');
  if (videoPortada) { videoPortada.muted = true; videoAlVerse(videoPortada); }

  // ---------- Tarjetas de opinión: carrusel y visor ----------
  const captPista = $('.capt-pista');
  const capts = (D.resenas?.capturas || []).filter(c => c && c.src);
  if (captPista) {
    const paso = () => { const li = $('.capt-item', captPista); return li ? li.offsetWidth + parseFloat(getComputedStyle(captPista).columnGap || 0) : 300; };
    const flechas = $$('[data-capt]');
    const marcarFlechas = () => {
      const max = captPista.scrollWidth - captPista.clientWidth - 2;
      flechas.forEach(b => { b.disabled = Number(b.dataset.capt) < 0 ? captPista.scrollLeft <= 2 : captPista.scrollLeft >= max; });
    };
    flechas.forEach(b => b.addEventListener('click', () => captPista.scrollBy({ left: Number(b.dataset.capt) * paso() * Math.max(1, Math.floor(captPista.clientWidth / paso()) - 1), behavior: reducir ? 'auto' : 'smooth' })));
    captPista.addEventListener('scroll', () => requestAnimationFrame(marcarFlechas), { passive: true });
    addEventListener('resize', marcarFlechas);
    marcarFlechas();
    // Arrastrar con el ratón (con el dedo ya se desliza solo)
    let arrastre = null, arrastrado = false;
    captPista.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arrastre = { x: e.clientX, s: captPista.scrollLeft }; arrastrado = false;
    });
    addEventListener('pointermove', e => {
      if (!arrastre) return;
      const dx = e.clientX - arrastre.x;
      if (!arrastrado && Math.abs(dx) > 6) { arrastrado = true; captPista.classList.add('arrastrando'); }
      if (arrastrado) captPista.scrollLeft = arrastre.s - dx;
    });
    addEventListener('pointerup', () => {
      if (!arrastre) return;
      arrastre = null;
      if (arrastrado) {
        captPista.classList.remove('arrastrando');
        // Al soltar, que encaje en la tarjeta más cercana
        const p = paso(); captPista.scrollTo({ left: Math.round(captPista.scrollLeft / p) * p, behavior: reducir ? 'auto' : 'smooth' });
      }
    });
    // Visor
    let captVisor = null, captI = 0, captVolver = null;
    const verCapt = i => {
      captI = (i + capts.length) % capts.length;
      const c = capts[captI], img = $('img', captVisor);
      img.src = c.src; img.alt = c.alt || '';
      $('.capt-visor-n', captVisor).textContent = `${captI + 1} de ${capts.length}`;
      [1, -1].forEach(d => { new Image().src = capts[(captI + d + capts.length) % capts.length].src; });
    };
    const abrirCapt = i => {
      if (!captVisor) {
        captVisor = document.createElement('dialog');
        captVisor.className = 'capt-visor';
        captVisor.setAttribute('aria-label', 'Tarjeta de opinión');
        captVisor.setAttribute('data-lenis-prevent', '');
        captVisor.innerHTML = `<button type="button" class="visor-boton capt-visor-cerrar" aria-label="Cerrar">${ico('cerrar')}</button>
          <button type="button" class="visor-boton capt-visor-flecha" data-cv="-1" aria-label="Anterior">${ico('izq')}</button>
          <figure><img src="" alt="" width="720" height="1280"><figcaption class="capt-visor-n" aria-live="polite"></figcaption></figure>
          <button type="button" class="visor-boton capt-visor-flecha" data-cv="1" aria-label="Siguiente">${ico('der')}</button>`;
        document.body.appendChild(captVisor);
        $('.capt-visor-cerrar', captVisor).addEventListener('click', () => captVisor.close());
        $$('[data-cv]', captVisor).forEach(b => b.addEventListener('click', () => verCapt(captI + Number(b.dataset.cv))));
        captVisor.addEventListener('click', e => { if (e.target === captVisor) captVisor.close(); });
        captVisor.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); verCapt(captI + d); } });
        captVisor.addEventListener('close', () => { lenis?.start(); captVolver?.focus({ preventScroll: true }); });
      }
      captVolver = document.activeElement;
      verCapt(i);
      lenis?.stop();
      captVisor.showModal();
      $('.capt-visor-cerrar', captVisor).focus();
    };
    captPista.addEventListener('click', e => {
      const b = e.target.closest('[data-capt-i]');
      if (!b) return;
      if (arrastrado) { arrastrado = false; e.preventDefault(); return; }
      abrirCapt(Number(b.dataset.captI));
    });
  }

  // Visor: una polaroid sobre el color de la portada, con todas las piezas en una tira abajo
  let visor = null, visorI = 0, visorVolver = null;
  const formas = {};     // proporción de cada pieza, en cuanto se conoce
  const mini = it => it.video ? (it.poster || it.src || '') : it.src;
  function abrirVisor(i) {
    if (!visor) {
      visor = document.createElement('dialog');
      visor.className = 'visor';
      visor.setAttribute('aria-label', 'Galería');
      visor.setAttribute('data-lenis-prevent', '');
      visor.innerHTML = `${fideos(47, 16, [26, 4, 74, 96])}
        <button type="button" class="visor-boton visor-cerrar" aria-label="Cerrar">${ico('cerrar')}</button>
        <div class="visor-escena">
          <button type="button" class="visor-boton visor-flecha" data-v="-1" aria-label="Anterior">${ico('izq')}</button>
          <figure class="visor-polaroid"><div class="visor-medio"></div><figcaption><span aria-live="polite"></span><small></small></figcaption></figure>
          <button type="button" class="visor-boton visor-flecha" data-v="1" aria-label="Siguiente">${ico('der')}</button>
        </div>
        <div class="visor-tira"><div class="visor-tira-in">${galItems.map((it, k) => `<button type="button" data-ir="${k}" aria-label="${k + 1} de ${galItems.length}${it.alt ? ': ' + esc(it.alt) : ''}">${mini(it) ? `<img src="${esc(mini(it))}" alt="" loading="lazy" decoding="async">` : ''}${it.video ? `<i>${PLAY}</i>` : ''}</button>`).join('')}</div></div>`;
      document.body.appendChild(visor);
      $('.visor-cerrar', visor).addEventListener('click', () => visor.close());
      $$('[data-v]', visor).forEach(b => b.addEventListener('click', () => mostrar(visorI + Number(b.dataset.v), Number(b.dataset.v))));
      $$('[data-ir]', visor).forEach(b => b.addEventListener('click', () => { const k = Number(b.dataset.ir); if (k !== visorI) mostrar(k, k > visorI ? 1 : -1); }));
      addEventListener('keydown', e => {
        if (!visor.open) return;
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); mostrar(visorI + d, d); }
      });
      visor.addEventListener('click', e => { if (e.target === visor || e.target.classList.contains('visor-escena')) visor.close(); });
      visor.addEventListener('close', () => { $('.visor-medio', visor).innerHTML = ''; lenis?.start(); visorVolver?.focus({ preventScroll: true }); });
      // Deslizar con el dedo
      const escena = $('.visor-escena', visor);
      let x0 = null, y0 = 0;
      escena.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
      escena.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) mostrar(visorI + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    visorVolver = document.activeElement;
    lenis?.stop();
    visor.showModal();
    mostrar(i, 0);
    if (animar) gsap.from($$('.visor-flecha, .visor-cerrar, .visor-tira', visor), { opacity: 0, y: 14, stagger: .05, duration: .6, ease: 'power3.out', delay: .15, clearProps: 'all' });
  }
  function mostrar(i, sentido = 0) {
    const n = galItems.length;
    visorI = (i + n) % n;
    const it = galItems[visorI], yo = visorI;
    const carta = $('.visor-polaroid', visor), medio = $('.visor-medio', visor);
    medio.innerHTML = it.video
      ? `<video ${blobVideo[it.video] ? `src="${esc(blobVideo[it.video])}"` : ''} ${mini(it) ? `poster="${esc(mini(it))}"` : ''} muted playsinline loop ${reducir ? '' : 'autoplay'} aria-label="${esc(it.alt || 'Vídeo')}"></video><button type="button" class="visor-play" aria-label="Pausar o reproducir el vídeo">${PLAY}</button>`
      : `<img src="${esc(it.src)}" alt="${esc(it.alt || '')}">`;
    const forma = (w, h) => { if (w && h) { formas[yo] = Math.max(.56, Math.min(1.5, w / h)); if (yo === visorI) carta.style.setProperty('--ar', formas[yo].toFixed(3)); } };
    carta.style.setProperty('--ar', (formas[yo] || .75).toFixed(3));
    const el = medio.firstElementChild;
    if (it.video) {
      el.muted = true;
      if (!blobVideo[it.video]) pedirVideo(it.video, true).then(u => { if (visorI === yo && el.isConnected) { el.src = u; if (!reducir) el.play().catch(() => {}); } });
      el.addEventListener('loadedmetadata', () => forma(el.videoWidth, el.videoHeight));
      const marca = () => medio.classList.toggle('en-pausa', el.paused);
      el.addEventListener('play', marca); el.addEventListener('pause', marca); marca();
      $('.visor-play', medio).addEventListener('click', () => el.paused ? el.play().catch(() => {}) : el.pause());
    } else if (el.complete) forma(el.naturalWidth, el.naturalHeight);
    else el.addEventListener('load', () => forma(el.naturalWidth, el.naturalHeight));
    $('figcaption span', visor).textContent = it.titulo || it.alt || '';
    $('figcaption small', visor).textContent = `${visorI + 1} de ${n}`;
    // La siguiente y la anterior, ya cargadas
    [1, n - 1].forEach(d => { const m = mini(galItems[(visorI + d) % n]); if (m) new Image().src = m; });
    const tira = $('.visor-tira', visor);
    $$('[data-ir]', tira).forEach((b, k) => {
      if (k !== visorI) return b.removeAttribute('aria-current');
      b.setAttribute('aria-current', 'true');
      tira.scrollTo({ left: b.offsetLeft - (tira.clientWidth - b.offsetWidth) / 2, behavior: sentido && !reducir ? 'smooth' : 'auto' });
    });
    const giro = [-1.6, 1.2, -.7, 1.8][visorI % 4];
    if (animar) gsap.fromTo(carta, { x: sentido * 90, y: sentido ? 0 : 50, rotate: giro + (sentido || .6) * 7, opacity: 0, scale: .94 }, { x: 0, y: 0, rotate: giro, opacity: 1, scale: 1, duration: .75, ease: 'expo.out', overwrite: true });
    else carta.style.transform = `rotate(${giro}deg)`;
  }

  // ==========================================================================
  // ARMADOR DE PEDIDOS
  // ==========================================================================
  const claveBorrador = 'pedido-' + slug(D.nombre);
  const est0 = () => {
    const r = {};
    (A.pasos || []).forEach(p => { if (p.porDefecto != null) r[p.id] = p.porDefecto; });
    return { paso: 0, r, x: {}, c: {}, pide: {} };
  };
  let E = est0();
  let intentoEnvio = false;
  const pasoPor = id => A.pasos.find(p => p.id === id);
  const elegidas = () => { const s = new Set(); A.pasos.forEach(p => { const v = E.r[p.id]; if (Array.isArray(v)) v.forEach(x => s.add(x)); else if (v && (p.tipo === 'unica')) s.add(v); }); return s; };
  function activos() {
    const saltar = new Set();
    A.pasos.forEach(p => {
      if (p.tipo !== 'unica' && p.tipo !== 'multiple') return;
      [].concat(E.r[p.id] || []).forEach(id => (p.opciones.find(o => o.id === id)?.saltar || []).forEach(s => saltar.add(s)));
    });
    return A.pasos.filter(p => !saltar.has(p.id));
  }
  function opcionesVisibles(p) {
    const sel = elegidas();
    const vis = (p.opciones || []).filter(o => !hay(o.solo) || o.solo.some(id => sel.has(id)));
    return vis.length ? vis : (p.opciones || []);
  }

  // Fechas
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const sumarDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fechaMin = () => sumarDias(hoy0(), Math.max(0, Number(A.antelacionDias) || 0));
  const fechaMax = () => sumarDias(hoy0(), Number(A.diasMaximos) || 365);
  const diasCerrados = () => Array.isArray(A.diasCerrados) ? A.diasCerrados : porDia.map((t, d) => (t && t.length === 0 ? d : null)).filter(d => d !== null);
  function fechaCerrada(s) {
    return (A.fechasCerradas || []).some(f => {
      const [a, b] = String(f).split('/');
      return b ? s >= a && s <= b : s === a;
    });
  }
  function fechaValida(s) {
    if (!s) return false;
    const d = deIso(s);
    return d >= fechaMin() && d <= fechaMax() && !diasCerrados().includes(d.getDay()) && !fechaCerrada(s);
  }
  const fechaCorta = s => { const d = deIso(s); return `${DIAS[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const fechaLarga = s => { const d = deIso(s); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };

  // Valores para el resumen y el mensaje
  function valor(p, paraMensaje = false) {
    const v = E.r[p.id];
    if (p.tipo === 'unica' || p.tipo === 'multiple') {
      const t = [].concat(v || []).map(id => (p.opciones || []).find(x => x.id === id)).filter(Boolean).map(o => {
        let n = paraMensaje && o.corto ? o.corto : o.nombre;
        const pide = (E.pide[`${p.id}.${o.id}`] || '').trim();
        if (o.pide && pide) n += `: ${pide}`;
        return n;
      }).join(', ');
      const extra = (E.x[p.id] || '').trim();
      if (!t || !p.extra || !extra) return t;
      return t + ', ' + fmt(p.extra.formato || 'texto "{v}"', { v: extra });
    }
    if (p.tipo === 'texto') return String(v || '').trim();
    if (p.tipo === 'fecha') return v && fechaValida(v) ? (paraMensaje ? fechaCorta(v) : fechaLarga(v)) : '';
    return '';
  }
  const campoValor = id => String(E.c[id] || '').trim();
  function faltan() {
    const lista = [];
    activos().forEach(p => {
      const vacio = p.tipo === 'multiple' ? ![].concat(E.r[p.id] || []).length : !valor(p);
      if (p.obligatorio && vacio) lista.push({ paso: p.id, nombre: p.etiqueta || p.titulo });
      if (p.tipo === 'unica') {
        const o = (p.opciones || []).find(x => x.id === E.r[p.id]);
        if (o?.pide && o.pide.obligatorio !== false && !(E.pide[`${p.id}.${o.id}`] || '').trim()) lista.push({ paso: p.id, nombre: o.pide.etiqueta, pide: o.id });
      }
      (p.campos || []).forEach(c => { if (c.obligatorio && !campoValor(c.id)) lista.push({ paso: p.id, campo: c.id, nombre: c.etiqueta }); });
    });
    return lista;
  }
  function precio() {
    let total = 0, base = false, completo = true, algo = false;
    activos().forEach(p => {
      if (p.tipo !== 'unica' && p.tipo !== 'multiple') return;
      // Un paso sin ningún precio (p. ej. el tipo de producto) no cuenta para el cálculo
      const conPrecio = (p.opciones || []).some(o => typeof o.precio === 'number' || typeof o.suplemento === 'number');
      if (!conPrecio) return;
      [].concat(E.r[p.id] || []).forEach(id => {
        const o = (p.opciones || []).find(x => x.id === id);
        if (!o) return;
        algo = true;
        if (typeof o.precio === 'number') { total += o.precio; base = true; }
        else if (typeof o.suplemento === 'number') total += o.suplemento;
        else completo = false;
      });
    });
    return algo && base && completo ? total : null;
  }
  function mensaje() {
    const M = A.mensaje || {};
    const L = [M.saludo || TX.saludo];
    const act = new Set(activos().map(p => p.id));
    const ref = r => {
      const [pid, cid] = String(r).split('.');
      if (!act.has(pid)) return null;
      if (cid) return campoValor(cid);
      return valor(pasoPor(pid), true);
    };
    if (hay(M.lineas)) {
      M.lineas.forEach(l => {
        const refs = [].concat(l.de || []);
        const vals = refs.map(ref);
        if (vals.every(v => v === null)) return;
        const txt = vals.filter(Boolean).join(', ');
        if (txt) L.push(`• ${l.etiqueta}: ${txt}`);
        else if (hay(l.vacio)) L.push(`• ${l.etiqueta}: ${l.vacio}`);
      });
    } else {
      activos().forEach(p => {
        const v = valor(p, true);
        if (v) L.push(`• ${p.etiqueta || p.titulo}: ${v}`);
        else if (hay(p.vacio)) L.push(`• ${p.etiqueta || p.titulo}: ${p.vacio}`);
        (p.campos || []).forEach(c => { if (campoValor(c.id)) L.push(`• ${c.etiqueta}: ${campoValor(c.id)}`); });
      });
    }
    const pr = precio();
    if (pr !== null) L.push(`${TX.precioEstimado}: ${euros(pr)}`);
    if (hay(M.despedida)) L.push(M.despedida);
    return L.join('\n');
  }

  // Borrador
  function guardar() {
    try { localStorage.setItem(claveBorrador, JSON.stringify({ v: 1, t: Date.now(), ...E })); } catch (_) { /* sin almacenamiento */ }
  }
  function recuperar() {
    try {
      const b = JSON.parse(localStorage.getItem(claveBorrador) || 'null');
      if (!b || b.v !== 1 || Date.now() - b.t > 1000 * 60 * 60 * 24 * 45) return;
      A.pasos.forEach(p => {
        const v = b.r?.[p.id];
        if (v == null) return;
        if (p.tipo === 'unica' && (p.opciones || []).some(o => o.id === v)) E.r[p.id] = v;
        else if (p.tipo === 'multiple' && Array.isArray(v)) E.r[p.id] = v.filter(id => (p.opciones || []).some(o => o.id === id));
        else if (p.tipo === 'texto' && typeof v === 'string') E.r[p.id] = v;
        else if (p.tipo === 'fecha' && fechaValida(v)) E.r[p.id] = v;
      });
      E.x = b.x || {}; E.c = b.c || {}; E.pide = b.pide || {};
      E.paso = Math.max(0, Math.min(Number(b.paso) || 0, A.pasos.length - 1));
    } catch (_) { /* borrador dañado: se ignora */ }
  }

  // Calendario accesible
  let calMes = null, calFoco = null;
  function pintarCal(p, enfocar = false) {
    const caja = $(`.arm-paso[data-paso="${p.id}"] [data-cal]`);
    if (!caja) return;
    const min = fechaMin(), max = fechaMax();
    const sel = E.r[p.id] && fechaValida(E.r[p.id]) ? E.r[p.id] : '';
    if (!calFoco) calFoco = sel || primeraLibre(min);
    if (!calMes) { const d = deIso(calFoco); calMes = new Date(d.getFullYear(), d.getMonth(), 1); }
    const y = calMes.getFullYear(), m = calMes.getMonth();
    const primero = new Date(y, m, 1);
    const hueco = (primero.getDay() + 6) % 7;
    const diasMes = new Date(y, m + 1, 0).getDate();
    const hoyS = iso(hoy0());
    let filas = '', celdas = '';
    for (let i = 0; i < hueco; i++) celdas += '<td></td>';
    for (let d = 1; d <= diasMes; d++) {
      const f = new Date(y, m, d), s = iso(f);
      const ok = fechaValida(s);
      celdas += `<td><button type="button" class="cal-dia${s === hoyS ? ' hoy' : ''}" data-f="${s}" aria-label="${fechaLarga(s)}${ok ? '' : ', no disponible'}" aria-pressed="${s === sel}"${ok ? '' : ' aria-disabled="true"'} tabindex="${s === calFoco ? 0 : -1}">${d}</button></td>`;
      if ((hueco + d) % 7 === 0) { filas += `<tr>${celdas}</tr>`; celdas = ''; }
    }
    if (celdas) filas += `<tr>${celdas}</tr>`;
    const cerrados = diasCerrados();
    const n = Number(A.antelacionDias) || 0;
    const ley = [];
    if (n > 0) ley.push(fmt(TX.antelacion, { n, dias: n === 1 ? 'día' : 'días' }));
    if (cerrados.length) ley.push(fmt(TX.cerrado, { dias: listaY(cerrados.map(d => DIAS_PL[d])) }));
    caja.innerHTML = `<div class="cal-cab">
        <button type="button" data-mes="-1" aria-label="Mes anterior"${new Date(y, m, 0) < min ? ' disabled' : ''}>${ico('izq')}</button>
        <h4 class="cal-mes" id="cal-mes-${esc(p.id)}" aria-live="polite">${mayus(MESES[m])} de ${y}</h4>
        <button type="button" data-mes="1" aria-label="Mes siguiente"${new Date(y, m + 1, 1) > max ? ' disabled' : ''}>${ico('der')}</button>
      </div>
      <table class="cal-tabla" role="grid" aria-labelledby="cal-mes-${esc(p.id)}">
        <thead><tr>${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => `<th scope="col" abbr="${DIAS[(i + 1) % 7]}">${l}</th>`).join('')}</tr></thead>
        <tbody>${filas}</tbody>
      </table>
      ${ley.length ? `<div class="cal-leyenda">${ley.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <p class="cal-elegida" aria-live="polite">${sel ? `${esc(TX.elegida)} <span>${mayus(fechaLarga(sel))}</span>` : ''}</p>`;
    if (enfocar) $(`.cal-dia[data-f="${calFoco}"]`, caja)?.focus();
  }
  function primeraLibre(desde) {
    for (let i = 0; i < 400; i++) { const s = iso(sumarDias(desde, i)); if (fechaValida(s)) return s; }
    return iso(desde);
  }
  function moverFocoCal(p, nueva) {
    const d = deIso(nueva);
    if (d < sumarDias(fechaMin(), -31) || d > sumarDias(fechaMax(), 31)) return;
    calFoco = nueva;
    if (d.getMonth() !== calMes.getMonth() || d.getFullYear() !== calMes.getFullYear()) calMes = new Date(d.getFullYear(), d.getMonth(), 1);
    pintarCal(p, true);
  }

  // Pintar el estado del armador
  let resumenTarta = '';
  function pintar({ animarPaso = 0, enfocar = false } = {}) {
    if (!hayArmador) return;
    const act = activos();
    if (E.paso >= act.length) E.paso = act.length - 1;
    const actual = act[E.paso];
    const ids = new Set(act.map(p => p.id));
    const falt = intentoEnvio ? faltan() : [];
    const faltPasos = new Set(falt.map(f => f.paso));

    // Chips
    $$('[data-chip]').forEach(li => {
      const id = li.dataset.chip, b = $('button', li);
      li.hidden = !ids.has(id);
      const k = act.findIndex(p => p.id === id);
      if (k >= 0) $('i', b).textContent = k + 1;
      const p = pasoPor(id);
      const lleno = p.tipo === 'multiple' ? [].concat(E.r[id] || []).length > 0 : !!valor(p);
      b.classList.toggle('hecho', lleno && id !== actual.id);
      b.classList.toggle('falta', faltPasos.has(id));
      if (id === actual.id) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const chipActual = $(`[data-chip="${actual.id}"]`);
    if (chipActual) { const ol = chipActual.parentElement; ol.scrollTo({ left: chipActual.offsetLeft - ol.clientWidth / 2 + chipActual.clientWidth / 2, behavior: reducir ? 'auto' : 'smooth' }); }
    $('.arm-progreso i').style.setProperty('--p', (E.paso + 1) / act.length);

    // Pasos
    $$('.arm-paso').forEach(fs => {
      const p = pasoPor(fs.dataset.paso);
      const visible = p.id === actual.id;
      fs.hidden = !visible;
      $('.arm-num', fs).textContent = fmt(TX.paso, { n: act.findIndex(x => x.id === p.id) + 1, t: act.length });
      if (p.opciones) {
        const vis = new Set(opcionesVisibles(p).map(o => o.id));
        $$('.op', fs).forEach(l => { l.hidden = !vis.has(l.dataset.op); });
        $$('[data-pide]', fs).forEach(c => { c.hidden = E.r[p.id] !== c.dataset.pide; });
      }
    });
    if (actual.tipo === 'fecha') pintarCal(actual);

    // Botones
    const [ant, sig] = $$('[data-mover]');
    ant.disabled = E.paso === 0;
    $('span', sig).textContent = E.paso === act.length - 1 ? TX.revisar : TX.siguiente;

    // Resumen
    $$('.res-fila').forEach(f => {
      const p = pasoPor(f.dataset.fila);
      f.hidden = !ids.has(p.id);
      const cid = f.dataset.campo;
      const v = cid ? campoValor(cid) : valor(p);
      const falta = falt.some(x => x.paso === p.id && (cid ? x.campo === cid : !x.campo));
      f.classList.toggle('falta', falta);
      $('dd', f).innerHTML = v
        ? `<button type="button" data-ir-a="${esc(p.id)}">${esc(v)}</button>`
        : `<span class="vacio">${falta ? 'Falta' : '—'}</span>`;
    });
    const pr = precio();
    const caja = $('.res-precio');
    caja.classList.toggle('a-confirmar', pr === null);
    caja.innerHTML = pr === null ? esc(TX.sinPrecio) : `<span>${esc(TX.precioEstimado)}</span><b>${esc(euros(pr))}</b>`;

    // Tarta del resumen con los colores elegidos
    const extra = {};
    act.forEach(p => {
      if (!p.capa) return;
      const ids = [].concat(E.r[p.id] || []);
      const o = ids.map(id => (p.opciones || []).find(x => x.id === id)).find(x => x && /^#[0-9a-f]{3,8}$/i.test(x.color || ''));
      if (o) extra[p.capa] = o.color;
    });
    const nuevo = tartaSVG({ id: 'res', vista: 'mini', colores: coloresCapas(extra) });
    if (nuevo !== resumenTarta) {
      resumenTarta = nuevo;
      $('.res-tarta').innerHTML = nuevo;
      $('.res-mini').innerHTML = tartaSVG({ id: 'mini', vista: 'mini', colores: coloresCapas(extra) });
      if (animar) gsap.fromTo('.res-tarta svg, .res-mini svg', { scale: .85, rotate: -6 }, { scale: 1, rotate: 0, duration: .7, ease: 'back.out(2.5)', transformOrigin: '50% 80%' });
    }
    const hechos = act.filter(p => p.tipo === 'multiple' ? [].concat(E.r[p.id] || []).length : valor(p)).length;
    $('.res-barra-txt span').textContent = falt.length ? fmt(TX.faltan, { lista: [...new Set(falt.map(f => f.nombre))].join(', ') })
      : `${fmt(TX.barra, { n: hechos, t: act.length })} · ${pr === null ? 'precio a confirmar' : euros(pr)}`;
    $('.res-barra').classList.toggle('con-faltas', falt.length > 0);
    $('.res-faltan').textContent = falt.length ? fmt(TX.faltan, { lista: [...new Set(falt.map(f => f.nombre))].join(', ') }) : '';

    guardar();

    // Transición entre pasos
    const fs = $(`.arm-paso[data-paso="${actual.id}"]`);
    if (animarPaso && animar) {
      gsap.fromTo(fs, { x: animarPaso * 36, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .55, ease: 'expo.out', clearProps: 'transform' });
      gsap.fromTo($$('.op:not([hidden]), .campo, .cal', fs), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .035, ease: 'power3.out', delay: .05, clearProps: 'transform' });
    }
    if (enfocar) $('.arm-tit', fs)?.focus({ preventScroll: true });
  }

  function sincronizarControles() {
    A.pasos.forEach(p => {
      const fs = $(`.arm-paso[data-paso="${p.id}"]`);
      if (p.tipo === 'unica' || p.tipo === 'multiple') {
        const v = [].concat(E.r[p.id] || []);
        $$('input[type="radio"], input[type="checkbox"]', fs).forEach(i => { i.checked = v.includes(i.value); });
        if (p.extra) $(`#x-${p.id}`).value = E.x[p.id] || '';
        (p.opciones || []).filter(o => o.pide).forEach(o => { $(`#pide-${p.id}-${o.id}`).value = E.pide[`${p.id}.${o.id}`] || ''; });
      }
      if (p.tipo === 'texto') $(`#t-${p.id}`).value = E.r[p.id] || '';
      (p.campos || []).forEach(c => { $(`#c-${c.id}`).value = E.c[c.id] || ''; });
    });
    $$('.campo [maxlength]').forEach(contar);
  }
  function contar(el) {
    const c = el.parentElement.querySelector('.contador');
    if (c) c.textContent = `${el.value.length} / ${el.maxLength}`;
  }

  function errorPaso(p) {
    const fs = $(`.arm-paso[data-paso="${p.id}"]`);
    const err = $('.arm-error', fs);
    $$('.campo', fs).forEach(c => c.classList.remove('con-error'));
    const f = faltan().filter(x => x.paso === p.id);
    if (!f.length) { err.hidden = true; return false; }
    const prim = f[0];
    err.textContent = prim.campo || prim.pide ? `Falta: ${prim.nombre}.` : p.tipo === 'fecha' ? TX.eligeFecha : p.tipo === 'texto' ? TX.escribeAlgo : TX.eligeUna;
    err.hidden = false;
    f.forEach(x => {
      const id = x.campo ? `c-${x.campo}` : x.pide ? `pide-${p.id}-${x.pide}` : p.tipo === 'texto' ? `t-${p.id}` : '';
      if (id) $(`#${id}`)?.closest('.campo')?.classList.add('con-error');
    });
    if (animar) gsap.fromTo(err, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    return true;
  }
  function irPaso(k, { enfocar = true } = {}) {
    const act = activos();
    k = Math.max(0, Math.min(k, act.length - 1));
    const dir = Math.sign(k - E.paso) || 1;
    E.paso = k;
    calMes = null; calFoco = null;
    pintar({ animarPaso: dir, enfocar });
    // Si el principio del paso quedó fuera de la vista, sube hasta él
    const top = $('.arm-principal').getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * .6) {
      const destino = scrollY + top - altoCab() - 12;
      if (lenis) lenis.scrollTo(destino, { duration: .8 }); else scrollTo({ top: destino, behavior: reducir ? 'auto' : 'smooth' });
    }
  }
  function mover(dir) {
    const act = activos();
    const actual = act[E.paso];
    if (dir > 0 && errorPaso(actual)) return;
    if (dir > 0 && E.paso === act.length - 1) { revisar(); return; }
    irPaso(E.paso + dir);
  }
  function revisar() {
    if (esMovil()) abrirResumen();
    else { $('.arm-resumen').focus({ preventScroll: true }); if (animar) gsap.fromTo('.arm-resumen', { scale: .98 }, { scale: 1, duration: .6, ease: 'elastic.out(1, .4)' }); }
  }

  // Resumen en el móvil (hoja que sube)
  const resumen = $('.arm-resumen'), velo = $('.res-velo'), barra = $('.res-barra'), botonResumen = $('.res-abrir');
  function modoResumen() { if (resumen) resumen.inert = esMovil() && !resumen.classList.contains('abierto'); }
  function abrirResumen() {
    resumen.classList.add('abierto'); velo.classList.add('visible'); resumen.inert = false;
    botonResumen.setAttribute('aria-expanded', 'true'); lenis?.stop();
    setTimeout(() => resumen.focus({ preventScroll: true }), 50);
  }
  function cerrarResumen(volver = true) {
    if (!resumen.classList.contains('abierto')) return;
    resumen.classList.remove('abierto'); velo.classList.remove('visible');
    botonResumen.setAttribute('aria-expanded', 'false'); lenis?.start(); modoResumen();
    if (volver) botonResumen.focus({ preventScroll: true });
  }

  function aplicarEleccion(json) {
    if (!hayArmador) return;
    let el = {};
    try { el = JSON.parse(json || '{}'); } catch (_) { return; }
    Object.entries(el).forEach(([pid, oid]) => { const p = pasoPor(pid); if (p && (p.opciones || []).some(o => o.id === oid)) E.r[pid] = p.tipo === 'multiple' ? [oid] : oid; });
    limpiarOcultas();
    sincronizarControles();
    const act = activos();
    const sig = act.findIndex(p => !(p.tipo === 'multiple' ? [].concat(E.r[p.id] || []).length : valor(p)));
    E.paso = sig >= 0 ? sig : 0;
    calMes = null; calFoco = null;
    pintar({ animarPaso: 1 });
  }
  function limpiarOcultas() {
    A.pasos.forEach(p => {
      if (!p.opciones) return;
      const vis = new Set(opcionesVisibles(p).map(o => o.id));
      if (p.tipo === 'unica' && E.r[p.id] && !vis.has(E.r[p.id])) delete E.r[p.id];
      if (p.tipo === 'multiple' && Array.isArray(E.r[p.id])) E.r[p.id] = E.r[p.id].filter(id => vis.has(id));
    });
  }

  function enviar() {
    intentoEnvio = true;
    const f = faltan();
    pintar();
    if (f.length) {
      const act = activos();
      const k = act.findIndex(p => p.id === f[0].paso);
      cerrarResumen(false);
      irPaso(k);
      errorPaso(act[k]);
      if (animar) gsap.fromTo('.arm-pasos .falta', { scale: 1.12 }, { scale: 1, duration: .6, ease: 'elastic.out(1, .4)', stagger: .05 });
      return;
    }
    const url = enlaceWa(mensaje());
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    $('.res-faltan').innerHTML = fmt(esc(TX.abierto), { enlace: `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(TX.abrirAqui)}</a>` });
    $('.res-faltan').style.color = 'var(--primario)';
  }

  if (hayArmador) {
    recuperar();
    sincronizarControles();
    const form = $('.arm-form');
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('change', e => {
      const i = e.target;
      const fs = i.closest('.arm-paso');
      if (!fs) return;
      const p = pasoPor(fs.dataset.paso);
      if (i.type === 'radio') E.r[p.id] = i.value;
      else if (i.type === 'checkbox') {
        let v = $$(`input[name="p-${p.id}"]:checked`, fs).map(x => x.value);
        if (p.max && v.length > p.max) { i.checked = false; v = v.filter(x => x !== i.value); }
        E.r[p.id] = v;
      } else return;
      limpiarOcultas();
      sincronizarControles();
      $('.arm-error', fs).hidden = true;
      pintar();
    });
    form.addEventListener('input', e => {
      const i = e.target;
      if (!i.matches('input[type="text"], input[type="tel"], textarea')) return;
      const id = i.id;
      if (id.startsWith('t-')) E.r[id.slice(2)] = i.value;
      else if (id.startsWith('x-')) E.x[id.slice(2)] = i.value;
      else if (id.startsWith('c-')) E.c[id.slice(2)] = i.value;
      else if (id.startsWith('pide-')) { const fs = i.closest('.arm-paso'); const p = fs.dataset.paso; E.pide[`${p}.${id.slice(6 + p.length)}`] = i.value; }
      if (i.maxLength > 0) contar(i);
      i.closest('.campo')?.classList.remove('con-error');
      pintar();
    });
    // Avanzar solo al tocar una tarjeta con el ratón o el dedo (no con las flechas del teclado)
    form.addEventListener('click', e => {
      const op = e.target.closest('.op input[type="radio"]');
      if (!op || e.detail === 0) return;
      const fs = op.closest('.arm-paso');
      const p = pasoPor(fs.dataset.paso);
      const o = p.opciones.find(x => x.id === op.value);
      if (p.extra || o?.pide || hay(p.campos)) return;
      setTimeout(() => { const act = activos(); if (act[E.paso]?.id === p.id && E.paso < act.length - 1) irPaso(E.paso + 1, { enfocar: false }); }, 420);
    });
    form.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('input[type="text"], input[type="tel"]')) { e.preventDefault(); mover(1); }
    });
    // Calendario
    form.addEventListener('click', e => {
      const b = e.target.closest('.cal-dia, [data-mes]');
      if (!b) return;
      const fs = b.closest('.arm-paso'); const p = pasoPor(fs.dataset.paso);
      if (b.dataset.mes) {
        calMes = new Date(calMes.getFullYear(), calMes.getMonth() + Number(b.dataset.mes), 1);
        calFoco = primeraLibre(calMes < fechaMin() ? fechaMin() : calMes);
        if (deIso(calFoco).getMonth() !== calMes.getMonth()) calFoco = iso(calMes);
        pintarCal(p);
        $(`[data-mes="${b.dataset.mes}"]`, fs)?.focus();
        return;
      }
      if (b.getAttribute('aria-disabled') === 'true') return;
      E.r[p.id] = b.dataset.f; calFoco = b.dataset.f;
      $('.arm-error', fs).hidden = true;
      pintar();
      $(`.cal-dia[data-f="${calFoco}"]`, fs)?.focus();
    });
    form.addEventListener('keydown', e => {
      const b = e.target.closest('.cal-dia');
      if (!b) return;
      const p = pasoPor(b.closest('.arm-paso').dataset.paso);
      const d = deIso(b.dataset.f);
      const pasos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      let nueva = null;
      if (pasos[e.key]) nueva = sumarDias(d, pasos[e.key]);
      else if (e.key === 'Home') nueva = sumarDias(d, -((d.getDay() + 6) % 7));
      else if (e.key === 'End') nueva = sumarDias(d, 6 - ((d.getDay() + 6) % 7));
      else if (e.key === 'PageUp') nueva = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28));
      else if (e.key === 'PageDown') nueva = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28));
      if (!nueva) return;
      e.preventDefault();
      moverFocoCal(p, iso(nueva));
    });
    $$('[data-mover]').forEach(b => b.addEventListener('click', () => mover(Number(b.dataset.mover))));
    $('.arm').addEventListener('click', e => {
      const b = e.target.closest('[data-ir-a]');
      if (!b) return;
      const k = activos().findIndex(p => p.id === b.dataset.irA);
      if (k < 0) return;
      cerrarResumen(false);
      irPaso(k);
    });
    $('.res-enviar')?.addEventListener('click', enviar);
    $('.res-reiniciar').addEventListener('click', () => {
      E = est0(); intentoEnvio = false; calMes = null; calFoco = null;
      try { localStorage.removeItem(claveBorrador); } catch (_) { /* nada */ }
      $('.res-faltan').textContent = ''; $('.res-faltan').style.color = '';
      $$('.arm-error').forEach(x => { x.hidden = true; });
      sincronizarControles(); cerrarResumen(false); irPaso(0);
    });
    botonResumen.addEventListener('click', () => resumen.classList.contains('abierto') ? cerrarResumen() : abrirResumen());
    $('.res-cerrar').addEventListener('click', () => cerrarResumen());
    velo.addEventListener('click', () => cerrarResumen());
    resumen.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarResumen(); });
    matchMedia('(max-width: 999px)').addEventListener('change', () => { cerrarResumen(false); modoResumen(); });
    modoResumen();
    // La barra del móvil solo aparece mientras se ve el armador
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        const v = e.isIntersecting;
        barra.classList.toggle('visible', v);
        barra.setAttribute('aria-hidden', String(!v));
        botonResumen.tabIndex = v ? 0 : -1;
      }, { rootMargin: '-35% 0px -35% 0px' }).observe($('.arm'));
    }
    pintar();
  }

  // ==========================================================================
  // ANIMACIONES (solo con GSAP y sin "reducir movimiento")
  // ==========================================================================
  const cargador = $('.cargador');
  function quitarCargador() { raiz.classList.add('listo'); }

  // ---------- Precarga (Valencia Cooking) ----------
  // Durante la pantalla de carga se bajan enteras todas las imágenes y todos los vídeos.
  // Los de la galería quedan en memoria (blob): ni la galería ni el visor vuelven a pedirlos y no se traban.
  function precargar(alAvanzar = () => {}) {
    // Lo esencial: lo que se ve al abrir (fotos de la portada y el vídeo del hero listo para reproducirse)
    const directa = src => new Promise(r => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(r); im.onerror = r; im.src = src; });
    const esenciales = $$('.portada img[src], .cab img[src]').map(i => directa(i.getAttribute('src')));
    if (videoPortada) esenciales.push(new Promise(r => {
      if (videoPortada.readyState >= 4) return r();
      ['canplaythrough', 'error'].forEach(ev => videoPortada.addEventListener(ev, r, { once: true }));
    }));
    let hechas = 0;
    esenciales.forEach(p => p.then(() => alAvanzar(++hechas / esenciales.length)));
    // El resto, en segundo plano y en orden de aparición: fotos, y después los vídeos de la galería
    Promise.all(esenciales).then(() => {
      const imgs = new Set();
      $$('img[src]').forEach(i => imgs.add(i.getAttribute('src')));
      galItems.forEach(it => { if (it.poster) imgs.add(it.poster); if (it.src) imgs.add(it.src); });
      capts.forEach(c => imgs.add(c.src));
      [...imgs].reverse().forEach(src => enCola(() => reintento(() => directa(src)).catch(() => {}), true));
      if (!reducir) galItems.forEach(it => { if (it.video) pedirVideo(it.video); });
      abrirCola();
    });
    return Promise.all(esenciales);
  }

  if (!animar) {
    precargar();
    quitarCargador();
    addEventListener('resize', () => repartirGaleria());
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const haySplit = !!window.SplitText;
  if (haySplit) gsap.registerPlugin(window.SplitText);
  raiz.classList.add('anim');
  ScrollTrigger.config({ ignoreMobileResize: true });
  let tRef;
  refrescar = () => { clearTimeout(tRef); tRef = setTimeout(() => ScrollTrigger.refresh(), 120); };

  // Primero la página arriba y sin restaurar la posición anterior; después Lenis, que así arranca en 0
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: .1, smoothWheel: true, wheelMultiplier: .95 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  const tonos = { portada: leerVar('--portada'), fondo: leerVar('--fondo'), tono: leerVar('--tono') };

  // Seguro: pase lo que pase con la animación de entrada, a los 9 s la pantalla de carga se va y el scroll queda libre
  let scrollLibre = false;
  function liberarScroll() {
    if (scrollLibre) return;
    scrollLibre = true;
    lenis?.resize(); lenis?.start();
  }
  setTimeout(() => { if (!scrollLibre) { quitarCargador(); liberarScroll(); ScrollTrigger.refresh(); } }, 9000);

  // ---------- Pantalla de carga ----------
  const num = $('.cargador-num');
  const fotoPortada = $('.portada-tarta img');
  const contador = { v: 0 };
  const marcar = f => gsap.to(contador, { v: Math.round(f * 99), duration: .4, overwrite: true, onUpdate: () => { num.textContent = Math.round(contador.v); } });
  const esperas = [letrasListas, precargar(marcar)];
  if (fotoPortada) esperas.push(fotoPortada.decode ? fotoPortada.decode().catch(() => {}) : new Promise(r => { fotoPortada.onload = fotoPortada.onerror = r; }));
  const minimo = new Promise(r => setTimeout(r, 700));
  // Tope por si la conexión es muy lenta: pasado este tiempo la página se abre igual y lo que falta sigue bajando
  const tope = new Promise(r => setTimeout(r, 6000));
  Promise.race([Promise.all([Promise.all(esperas), minimo]), tope]).then(() => {
    gsap.to(contador, { v: 100, duration: .3, onUpdate: () => { num.textContent = Math.round(contador.v); } });
    montar();
    const tl = gsap.timeline({ delay: .35, onComplete: () => {
      quitarCargador(); liberarScroll(); ScrollTrigger.refresh();
      if (location.hash.length > 1 && $(location.hash)) irA(location.hash, true);
    } });
    tl.to('.cargador-centro', { autoAlpha: 0, y: -24, duration: .45, ease: 'power2.in' })
      .to(cargador, { y: () => -(innerHeight + 200), duration: 1.15, ease: 'expo.inOut' }, '<.05')
      .add(entradaPortada(), '-=.7');
  });

  // ---------- Partir textos ----------
  function partir(el, tipo) {
    if (!haySplit || !el) return null;
    return window.SplitText.create(el, { type: tipo, mask: tipo.includes('lines') ? 'lines' : undefined, linesClass: 'sl', charsClass: 'sc', wordsClass: 'sw' });
  }

  // ---------- Entrada de la portada ----------
  function entradaPortada() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.4 } });
    const lineas = $$('.portada-titulo .linea');
    const letras = haySplit ? lineas.flatMap(l => partir(l, 'chars')?.chars || []) : lineas;
    tl.from(letras, { yPercent: 115, rotate: haySplit ? 8 : 3, stagger: haySplit ? .022 : .1, duration: 1.3 }, 0)
      .from('.portada-tarta', { scale: .82, yPercent: 10, autoAlpha: 0, duration: 1.6 }, .15)
      .from('.pegatina', { scale: 0, rotate: -40, stagger: .12, ease: 'back.out(1.8)', duration: 1 }, .55)
      .from('.sello', { scale: 0, rotate: -160, ease: 'back.out(1.6)', duration: 1.2 }, .7)
      .from('.portada-marca', { y: 34, autoAlpha: 0, duration: 1.2 }, .75)
      .from('.portada-lugar, .portada-sub, .portada-acciones, .portada-bajar', { y: 26, autoAlpha: 0, stagger: .08, duration: 1 }, .45)
      .from('.portada .fideos > *', { scale: 0, autoAlpha: 0, stagger: { each: .03, from: 'random' }, ease: 'back.out(3)', duration: .8 }, .5);
    return tl;
  }

  // ---------- Todo lo que depende del scroll ----------
  function montar() {
    // Los pines primero: los disparadores creados después ya cuentan con su espacio
    especialidadesScroll();
    porDentroScroll();

    // Color de fondo de la página: cambia suave entre secciones claras
    $$('.seccion[data-tono]').forEach(s => ScrollTrigger.create({
      trigger: s, start: 'top 62%', end: 'bottom 62%',
      onToggle: self => { if (self.isActive) gsap.to(raiz, { '--bg': tonos[s.dataset.tono] || tonos.fondo, duration: .8, ease: 'power2.out', overwrite: 'auto' }); }
    }));

    // Portada al hacer scroll
    gsap.timeline({ scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.portada-tarta', { yPercent: -3, scale: 1.03, ease: 'none' }, 0)
      .to('.portada-titulo', { yPercent: -7, ease: 'none' }, 0)
      .to('.pegatina-1', { yPercent: -28, rotate: 9, ease: 'none' }, 0)
      .to('.pegatina-2', { yPercent: -15, rotate: -8, ease: 'none' }, 0)
      .to('.sello', { yPercent: -20, ease: 'none' }, 0)
      .to('.portada .fideos', { yPercent: -9, ease: 'none' }, 0);
    // Fideos que siguen al ratón
    if (puntero) {
      const capas = $$('.portada .fideo, .portada .perla, .pegatina');
      const movs = capas.map(el => ({ x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }), p: Number(el.dataset.prof || 1) }));
      $('.portada').addEventListener('pointermove', e => {
        const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
        movs.forEach(m => { m.x(dx * 36 * m.p); m.y(dy * 28 * m.p); });
      });
    }

    // Títulos de sección
    $$('.seccion .titulo').forEach(t => {
      const grande = $('.t-grande', t) || t;
      const ac = $('.t-acento', t);
      const sp = partir(grande, 'lines');
      const tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 85%', once: true } });
      if (ac) tl.from(ac, { autoAlpha: 0, y: 20, rotate: -14, duration: 1, ease: 'back.out(2)' }, 0);
      tl.from(sp ? sp.lines : grande, { yPercent: 110, duration: 1.2, stagger: .1, ease: 'expo.out' }, .08);
    });
    // Apariciones sueltas
    ScrollTrigger.batch('.aparece', { start: 'top 92%', once: true, onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, stagger: .08, duration: 1, ease: 'expo.out' }) });
    ScrollTrigger.batch('.revela', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { clipPath: 'inset(0% 0 0 0 round var(--radio))', stagger: .1, duration: 1.3, ease: 'expo.inOut' }) });

    // Goteos: se alargan al pasar
    $$('main .borde-goteo').forEach(b => {
      const g = goteos[Number(b.dataset.goteo)], trazos = $$('path', b), fijado = b.closest('.esp') && pinEsp, e = { p: 0 };
      // Todos igual: arrancan sin gotas y chorrean con el scroll (y se recogen al subir). El de la portada empieza con el primer scroll
      const pintar = () => { const t = trazoGoteo(g, e.p); trazos.forEach(x => x.setAttribute('d', t[x.dataset.t])); };
      pintar();
      // "scrub" con retardo: sigue cayendo un poco al parar, como algo espeso
      gsap.to(e, { p: 1, ease: 'none', onUpdate: pintar, scrollTrigger: { trigger: b, start: 'top bottom', end: fijado ? 'top 20%' : 'top 22%', scrub: 1.1 } });
    });
    $$('.borde-ola svg').forEach(s => gsap.fromTo(s, { scaleY: .2 }, { scaleY: 1, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top bottom', end: 'bottom 60%', scrub: true } }));

    galeriaScroll();
    comoScroll();
    opinionesScroll();
    cierreScroll();
    botonesMagneticos();

    $$('img').forEach(i => { if (!i.complete) i.addEventListener('load', refrescar, { once: true }); });
    addEventListener('load', refrescar);
  }

  // 2 · Especialidades: carril horizontal fijado
  let pinEsp = null;
  function especialidadesScroll() {
    const sec = $('.esp');
    if (!sec) return;
    const pista = $('.esp-pista'), ventana = $('.esp-ventana');
    const ayuda = $('.esp-ayuda span');
    if (ayuda) { ayuda.textContent = 'Sigue bajando'; $('.esp-ayuda svg').outerHTML = ico('abajo'); }
    const cabEsp = $('.esp-cab', sec);
    if (cabEsp) pista.prepend(cabEsp);
    const margen = () => parseFloat(getComputedStyle(ventana).paddingLeft) || 0;
    const distancia = () => Math.max(0, pista.scrollWidth + margen() - ventana.clientWidth);
    if (distancia() < 40) return;
    const barra = $('.esp-progreso i');
    const mover = gsap.to(pista, {
      x: () => -distancia(), ease: 'none',
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => '+=' + distancia(), pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: s => { if (barra) barra.style.transform = `scaleX(${s.progress})`; }
      }
    });
    pinEsp = mover.scrollTrigger;
    $$('.esp-card', pista).forEach(card => {
      gsap.to(card, { '--giro': '0deg', ease: 'none', scrollTrigger: { containerAnimation: mover, trigger: card, start: 'left 95%', end: 'center 55%', scrub: true } });
      const img = $('img', card);
      if (img) gsap.fromTo(img, { xPercent: -7, scale: 1.18 }, { xPercent: 7, scale: 1.18, ease: 'none', scrollTrigger: { containerAnimation: mover, trigger: card, start: 'left right', end: 'right left', scrub: true } });
    });
  }

  // 3 · La tarta por dentro: capas que se separan
  function porDentroScroll() {
    const sec = $('.pd');
    if (!sec) return;
    const capas = $$('.pd .capa'), plato = $('.pd .plato'), numeros = $$('.pd .capa-num'), fichas = $$('.pd-ficha'), cta = $('.pd-cta');
    gsap.set(capas, { y: 0 }); gsap.set(plato, { y: 0 });
    gsap.set(numeros, { autoAlpha: 0, scale: .4, transformOrigin: '50% 50%' });
    gsap.set(fichas, { autoAlpha: 0, y: 40 });
    if (cta) gsap.set(cta, { autoAlpha: 0, y: 20 });
    const pasos = fichas.length;
    // En el móvil, con la tarta cerrada, el título y el botón se arriman a ella; al separarse las capas, el título sube a su sitio
    const cabPd = $('.pd .seccion-cab'), dibujo = $('.pd-tarta'), estrecho = () => matchMedia('(max-width: 900px)').matches;
    const bajaTitulo = () => estrecho() ? Math.max(0, dibujo.offsetTop + dibujo.offsetHeight * .37 - cabPd.offsetTop - cabPd.offsetHeight - 26) : 0;
    const subeBoton = () => estrecho() && cta ? Math.min(0, dibujo.offsetTop + dibujo.offsetHeight * .93 + 26 - cta.offsetTop) : 0;
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * (2.2 + pasos * .55)), pin: true, scrub: .9, anticipatePin: 1, invalidateOnRefresh: true }
    });
    capas.forEach(c => tl.to(c, { y: Number(c.dataset.dy), duration: 1.4 }, 0));
    tl.fromTo(cabPd, { y: bajaTitulo }, { y: 0, duration: 1.1 }, 0);
    tl.to(plato, { y: Number(plato.dataset.dy), duration: 1.4 }, 0)
      .to(numeros, { autoAlpha: 1, scale: 1, stagger: .1, duration: .4, ease: 'back.out(2)' }, 1);
    fichas.forEach((f, i) => {
      const t = 1.7 + i * 1.2;
      const capa = capas.find(c => Number(c.dataset.i) === i);
      tl.to(f, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.out' }, t)
        .to(capas.filter(c => c !== capa), { opacity: .32, duration: .4 }, t)
        .to(capa, { opacity: 1, scale: 1.05, transformOrigin: '50% 60%', duration: .45 }, t);
      if (i < pasos - 1) tl.to(f, { autoAlpha: 0, y: -40, duration: .45, ease: 'power3.in' }, t + .85).to(capa, { scale: 1, duration: .4 }, t + .85);
    });
    const fin = 1.7 + pasos * 1.2 + .3;
    tl.to(fichas[pasos - 1], { autoAlpha: 0, y: -40, duration: .45 }, fin)
      .to(capas, { y: 0, opacity: 1, scale: 1, duration: 1.3 }, fin + .1)
      .to(plato, { y: 0, duration: 1.3 }, fin + .1)
      .to(cabPd, { y: bajaTitulo, duration: 1.2 }, fin + .2)
      .to(numeros, { autoAlpha: 0, scale: .4, duration: .4 }, fin + .1);
    if (cta) tl.fromTo(cta, { autoAlpha: 0, y: () => subeBoton() + 20 }, { autoAlpha: 1, y: subeBoton, immediateRender: false, duration: .6, ease: 'back.out(2)' }, fin + .9);
    tl.to({}, { duration: .5 });
  }

  // 5 · Galería: columnas a distinta velocidad
  function galeriaScroll() {
    const sec = $('.gal');
    if (!sec) return;
    const montarCols = () => {
      const cols = $$('.gal-col', sec);
      const vel = cols.length === 2 ? [-6, 8] : [-6, 10, -8, 7];
      const tw = cols.map((c, i) => gsap.fromTo(c, { y: -vel[i] * 4 }, { y: vel[i] * 5, ease: 'none', scrollTrigger: { trigger: $('.gal-columnas', sec), start: 'top bottom', end: 'bottom top', scrub: true } }));
      return () => tw.forEach(t => { t.scrollTrigger?.kill(); t.kill(); gsap.set(t.targets(), { clearProps: 'transform' }); });
    };
    let deshacer = montarCols();
    // Valencia Cooking: sin zoom en las piezas, se ven a su tamaño y en su formato (9:16)
    addEventListener('resize', () => {
      if (!repartirGaleria()) return;
      deshacer();
      ScrollTrigger.batch($$('.gal .revela'), { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { clipPath: 'inset(0% 0 0 0 round var(--radio))', stagger: .1, duration: 1.3, ease: 'expo.inOut' }) });
      deshacer = montarCols();
      refrescar();
    });
  }

  // 6 · Cómo encargar: tarjetas que se apilan
  function comoScroll() {
    const pasos = $$('.como-paso');
    pasos.forEach((p, i) => {
      const sig = pasos[i + 1];
      if (!sig) return;
      gsap.to(p, { scale: .93, '--velo': .1, ease: 'none', scrollTrigger: { trigger: sig, start: 'top 85%', end: 'top 30%', scrub: true } });
    });
    pasos.forEach(p => gsap.from($('.como-num', p), { scale: 0, rotate: -30, duration: 1, ease: 'back.out(2.2)', scrollTrigger: { trigger: p, start: 'top 80%', once: true } }));
  }

  // 7 · Opiniones
  function opinionesScroll() {
    const n = $('.opi-nota b');
    if (n) {
      const fin = parseFloat(n.dataset.nota);
      if (!isNaN(fin)) {
        const o = { v: 0 };
        gsap.to(o, { v: fin, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 85%', once: true }, onUpdate: () => { n.textContent = nota(Math.round(o.v * 10) / 10); } });
      }
      gsap.from('.opi-nota .estrellas svg', { scale: 0, rotate: -90, stagger: .08, duration: .7, ease: 'back.out(3)', scrollTrigger: { trigger: n, start: 'top 85%', once: true } });
    }
    $$('.opi-item').forEach((it, i) => gsap.from(it, { y: 90, rotate: i % 2 ? 7 : -7, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: it, start: 'top 92%', once: true } }));
  }

  // 10 · Cierre y pie
  function cierreScroll() {
    const t = $('.cierre-titulo');
    if (t && haySplit) {
      const sp = partir(t, 'chars,lines');
      gsap.from(sp.chars, { yPercent: 120, rotate: 10, stagger: .02, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%', once: true } });
    }
    gsap.from('.cierre .fideos > *', { y: -260, autoAlpha: 0, rotate: '+=180', stagger: { each: .03, from: 'random' }, duration: 1.4, ease: 'bounce.out', scrollTrigger: { trigger: '.cierre', start: 'top 70%', once: true } });
    gsap.from('.pie-marca span', { yPercent: 100, autoAlpha: 0, stagger: .035, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.pie-marca', start: 'top 95%', once: true } });
  }

  // Botones que se acercan al puntero (solo con ratón)
  function botonesMagneticos() {
    if (!puntero) return;
    $$('.boton-magnetico').forEach(b => {
      const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1, .4)' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }
})();
