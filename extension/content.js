// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 CJ Sanchez
// Píldora en el cuadro de escritura + panel. Vive en Shadow DOM para no tocar los estilos de claude.ai.
(() => {
  // Idioma según navigator.language: español si empieza por "es", inglés en el resto
  const es = /^es/i.test(navigator.language);
  const t = (esp, eng) => (es ? esp : eng);
  const ETIQUETAS = {
    'Texto de respuestas': 'Response text', 'Razonamiento visible': 'Visible reasoning',
    'Llamadas a herramientas': 'Tool calls', 'Definiciones de herramientas': 'Tool definitions',
    'Tus mensajes': 'Your messages', 'Adjuntos': 'Attachments', 'Otros': 'Other',
    'Cargo por búsquedas web': 'Web search fee',
  };
  const etiquetar = (n) => (es ? n : ETIQUETAS[n] || n.replace(/^Resultado: herramienta$/, 'Result: tool').replace(/^Resultado: /, 'Result: '));

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;z-index:99999;display:none';
  const raiz = host.attachShadow({ mode: 'open' });
  document.body.appendChild(host);

  const el = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };

  const estilo = el('style');
  estilo.textContent = `
    :host { --fondo: rgba(255,255,255,.82); --texto: #1d1d1f; --suave: #6e6e73; --linea: rgba(0,0,0,.1);
      --relleno: rgba(118,118,128,.12); --activo: #fff; --acento: #007aff; }
    :host(.oscuro) { --fondo: rgba(44,44,46,.82); --texto: #f5f5f7; --suave: #a1a1a6; --linea: rgba(255,255,255,.12);
      --relleno: rgba(118,118,128,.28); --activo: #636366; --acento: #0a84ff; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; }
    button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
    button:focus-visible, textarea:focus-visible { outline: 2px solid var(--acento); outline-offset: 2px; }
    .pildora, .panel { background: var(--fondo); color: var(--texto); border: .5px solid var(--linea);
      -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); }
    .pildora { height: 24px; padding: 0 10px; border-radius: 12px; font-size: 12px; font-weight: 500; white-space: nowrap;
      display: flex; align-items: center; gap: 6px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .punto { width: 6px; height: 6px; border-radius: 3px; background: var(--acento); }
    .panel { position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%); width: 320px; max-height: 60vh;
      overflow: auto; padding: 16px; border-radius: 18px; font-size: 13px; box-shadow: 0 12px 40px rgba(0,0,0,.22); }
    [hidden] { display: none !important; }
    .segmentos { display: flex; padding: 2px; border-radius: 9px; background: var(--relleno); }
    .segmentos button { flex: 1; padding: 4px 0; border-radius: 7px; font-size: 12px; text-transform: capitalize; }
    .segmentos button[aria-pressed="true"] { background: var(--activo); box-shadow: 0 1px 4px rgba(0,0,0,.14); font-weight: 600; }
    .cifra { font-size: 32px; font-weight: 700; letter-spacing: -.02em; margin-top: 14px; font-variant-numeric: tabular-nums; }
    .suave { color: var(--suave); font-size: 11px; line-height: 1.4; }
    .titulo { font-weight: 600; margin: 16px 0 8px; }
    .fila { display: flex; justify-content: space-between; gap: 12px; font-variant-numeric: tabular-nums; }
    .fila span:first-child { overflow-wrap: anywhere; }
    .barra { height: 4px; border-radius: 2px; background: var(--relleno); margin: 4px 0 10px; }
    .barra div { height: 100%; border-radius: 2px; background: var(--acento); }
    .aviso { margin-top: 10px; padding: 8px 10px; border-radius: 10px; background: rgba(255,159,10,.16); font-size: 11px; }
    details { margin-top: 12px; } summary { cursor: pointer; color: var(--acento); font-size: 12px; }
    .firma { display: block; margin-top: 12px; padding-top: 10px; border-top: .5px solid var(--linea); text-align: center;
      font-size: 11px; color: var(--suave); text-decoration: none; }
    .firma:hover { color: var(--acento); }
    textarea { width: 100%; margin-top: 6px; padding: 8px; border-radius: 10px; border: .5px solid var(--linea);
      background: var(--relleno); color: var(--texto); font-size: 12px; resize: vertical; }
  `;

  const pildora = el('button', 'pildora');
  const etiqueta = el('span', '', t('Costo API', 'API cost'));
  pildora.append(el('span', 'punto'), etiqueta);
  pildora.setAttribute('aria-expanded', 'false');

  const panel = el('div', 'panel');
  panel.hidden = true;
  const segmentos = el('div', 'segmentos');
  const salida = el('div');
  const ajustes = el('details');
  const defs = el('textarea');
  defs.rows = 2;
  defs.placeholder = t('Tokens o JSON de tools/list', 'Tokens or tools/list JSON');
  const porBusqueda = el('textarea');
  porBusqueda.rows = 1;
  porBusqueda.placeholder = t('Tokens estimados por búsqueda web', 'Estimated tokens per web search');
  ajustes.append(el('summary', '', t('Ajustes: lo que no llega al navegador', 'Settings: what the browser never gets')), defs, porBusqueda);
  const firma = el('a', 'firma', t('Hecho por', 'Made by') + ' CJ Sanchez · cjsanchez.dev');
  firma.href = 'https://cjsanchez.dev';
  firma.target = '_blank';
  firma.rel = 'noopener noreferrer';
  panel.append(segmentos, salida, ajustes, firma);
  raiz.append(estilo, panel, pildora);
  chrome.storage.local.get('defs').then((v) => { defs.value = v.defs || ''; });
  chrome.storage.local.get('porBusqueda').then((v) => { porBusqueda.value = v.porBusqueda || ''; });

  let datos = null, modelo = 'sonnet', url = location.pathname;
  const usd = (n) => '$' + n.toFixed(n < 0.1 ? 4 : 2);
  const botones = Object.keys(PRECIOS).map((m) => {
    const b = el('button', '', m);
    b.onclick = () => { modelo = m; elegido = true; pintar(); };
    segmentos.append(b);
    return [m, b];
  });

  function pintar() {
    for (const [m, b] of botones) b.setAttribute('aria-pressed', String(m === modelo));
    if (!datos) return;
    const a = analizar(datos, tokensDefiniciones(defs.value), Number(porBusqueda.value) || 0);
    if (!a.llamadas.length) { salida.textContent = t('No encontré respuestas en este chat.', 'No responses found in this chat.'); return; }
    const r = costo(a.llamadas, modelo, a.busquedas);
    const minimo = a.busquedas && !Number(porBusqueda.value) ? '≥ ' : '';
    etiqueta.textContent = `${minimo}${usd(r.sinCache)} ${t('por API', 'via API')}`;
    const abierto = salida.querySelector('details')?.open;
    salida.textContent = '';
    salida.append(el('div', 'cifra', minimo + usd(r.sinCache)),
      el('div', 'suave', t(`Sin caché · ${usd(r.conCache)} con caché · ${a.llamadas.length} llamadas`, `No cache · ${usd(r.conCache)} cached · ${a.llamadas.length} calls`)),
      el('div', 'titulo', t('Dónde se va', 'Where it goes')));
    for (const [nombre, n] of r.fuentes) {
      const pct = (n / r.sinCache) * 100;
      const fila = el('div', 'fila');
      fila.append(el('span', '', etiquetar(nombre)), el('span', '', `${Math.round(pct)}%`));
      const barra = el('div', 'barra'), lleno = el('div');
      lleno.style.width = pct + '%';
      barra.append(lleno);
      salida.append(fila, barra);
    }
    const porLlamada = el('details');
    porLlamada.open = !!abierto;
    porLlamada.append(el('summary', '', t('Ver por llamada', 'Per call')));
    r.porLlamada.forEach((c, i) => {
      const fila = el('div', 'fila suave');
      fila.append(el('span', '', `${i + 1}. ${c.entrada.toLocaleString()} → ${c.salida.toLocaleString()} tok`), el('span', '', usd(c.usd)));
      porLlamada.append(fila);
    });
    salida.append(porLlamada);
    if (a.busquedas) salida.append(el('div', 'aviso', t(`Búsquedas web: ${a.busquedas}. El navegador recibe solo una parte de sus resultados, así que sus tokens están subcontados.`, `Web searches: ${a.busquedas}. The browser only gets part of their results, so their tokens are undercounted.`)));
    if (a.cargaDiferida && !defs.value.trim()) salida.append(el('div', 'aviso', t('Se cargaron herramientas sobre la marcha y sus definiciones no están contadas.', 'Tools were loaded on the fly and their definitions are not counted.')));
    salida.append(el('div', 'suave', t('Estimación. No incluye imágenes ni el razonamiento completo.', 'Estimate. Excludes images and full reasoning.')));
  }

  let turno = 0, elegido = false;
  async function leer() {
    const pedido = location.pathname, mio = ++turno;
    if (!datos) salida.textContent = t('Leyendo este chat…', 'Reading this chat…');
    try {
      const chat = pedido.match(/\/chat\/([\w-]+)/)?.[1];
      const org = document.cookie.match(/lastActiveOrg=([\w-]+)/)?.[1];
      if (!chat || !org) throw new Error(t('Abre un chat primero.', 'Open a chat first.'));
      const res = await fetch(`/api/organizations/${org}/chat_conversations/${chat}?tree=True&rendering_mode=messages&render_all_tools=true`);
      if (!res.ok) throw new Error(t('claude.ai respondió ', 'claude.ai returned ') + res.status);
      const json = await res.json();
      if (mio !== turno || pedido !== location.pathname) return;
      datos = json;
      if (!elegido) modelo = Object.keys(PRECIOS).find((m) => (json.model || '').includes(m)) || modelo;
      pintar();
    } catch (e) {
      if (mio === turno && !datos) salida.textContent = e.message;
    }
  }

  const abrir = (si) => { panel.hidden = !si; pildora.setAttribute('aria-expanded', String(si)); };
  pildora.onclick = () => { const si = panel.hidden; abrir(si); if (si) { pintar(); leer(); } };
  const leerSiEsChat = () => { if (/^\/chat\//.test(location.pathname)) leer(); };
  defs.onchange = () => { chrome.storage.local.set({ defs: defs.value }); pintar(); };
  porBusqueda.onchange = () => { chrome.storage.local.set({ porBusqueda: porBusqueda.value }); pintar(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
  document.addEventListener('pointerdown', (e) => { if (!e.composedPath().includes(host)) abrir(false); });

  // La píldora va en la fila inferior, en el hueco entre el aviso y el selector de modelo
  let aviso = null;
  function buscarAviso(entrada) {
    if (aviso?.isConnected) return aviso;
    for (let n = entrada.parentElement; n; n = n.parentElement) {
      const textos = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      for (let t = textos.nextNode(); t; t = textos.nextNode()) {
        if (!entrada.contains(t) && /can make mistakes|puede cometer errores/i.test(t.textContent)) return (aviso = t);
      }
    }
    return null;
  }
  const medir = (nodo) => { const r = document.createRange(); r.selectNodeContents(nodo); return r.getBoundingClientRect(); };

  // El tema sale del color de fondo que claude.ai está mostrando, no del sistema
  const lienzo = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function temaOscuro() {
    for (const n of [document.body, document.documentElement]) {
      lienzo.clearRect(0, 0, 1, 1);
      lienzo.fillStyle = getComputedStyle(n).backgroundColor;
      lienzo.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = lienzo.getImageData(0, 0, 1, 1).data;
      if (a > 127) return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
    }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function ubicar() {
    if (url !== location.pathname) { url = location.pathname; datos = null; elegido = false; turno++; etiqueta.textContent = t('Costo API', 'API cost'); salida.textContent = ''; abrir(false); leerSiEsChat(); }
    const entrada = document.querySelector('[data-testid="chat-input"], div.ProseMirror');
    if (!entrada || !/^\/chat\//.test(location.pathname)) { host.style.display = 'none'; return; }
    const caja = entrada.getBoundingClientRect();
    // Solo botones justo debajo del cuadro, para no confundirlos con títulos de chats
    const selector = [...document.querySelectorAll('button')]
      .filter((b) => /haiku|sonnet|opus|fable/i.test(b.textContent))
      .map((b) => b.getBoundingClientRect())
      .find((r) => r.width && r.top >= caja.bottom - 8 && r.top < caja.bottom + 90);
    const nota = buscarAviso(entrada);
    host.style.display = 'block';
    const ancho = pildora.offsetWidth;
    const izquierda = nota ? medir(nota).right : caja.left;
    const cabe = selector && selector.left - izquierda >= ancho + 16;
    host.style.left = (cabe ? (izquierda + selector.left) / 2 : caja.left + caja.width / 2) - ancho / 2 + 'px';
    host.style.top = (cabe ? selector.top + selector.height / 2 - 12 : caja.top - 40) + 'px';
    host.classList.toggle('oscuro', temaOscuro());
  }
  // Cuando claude.ai termina de recibir una respuesta, su petición aparece aquí
  let espera;
  new PerformanceObserver((lista) => {
    if (!lista.getEntries().some((e) => /\/chat_conversations\/[^/]+\/(retry_)?completion/.test(e.name))) return;
    clearTimeout(espera);
    espera = setTimeout(leerSiEsChat, 1000);
  }).observe({ type: 'resource' });

  setInterval(ubicar, 300);
  ubicar();
  leerSiEsChat();
})();
