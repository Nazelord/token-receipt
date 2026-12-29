// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 CJ Sanchez
// Cálculo puro, sin DOM ni red. USD por millón de tokens (diciembre 2026).
const PRECIOS = {
  haiku:  { in: 0.10, out: 0.50, read: 0.01 },
  sonnet: { in: 2,    out: 10,   read: 0.10 },
  opus:   { in: 4,    out: 20,   read: 0.20 },
  fable:  { in: 8,    out: 40,   read: 0.20 },
};
const tok = (s) => Math.ceil((s || '').length / 3.8);

// Acepta un número de tokens o el JSON de tools/list
function tokensDefiniciones(s) {
  const t = (s || '').trim();
  return /^\d+$/.test(t) ? Number(t) : tok(t);
}

function ramaActual(data) {
  const porId = new Map((data.chat_messages || []).map((m) => [m.uuid, m]));
  const rama = [];
  for (let m = porId.get(data.current_leaf_message_uuid); m; m = porId.get(m.parent_message_uuid)) rama.unshift(m);
  return rama.length ? rama : data.chat_messages || [];
}

function fuente(b) {
  if (b.type === 'text') return ['Texto de respuestas', b.text];
  if (b.type === 'thinking') return ['Razonamiento visible', b.thinking];
  if (b.type === 'tool_use') return ['Llamadas a herramientas', (b.name || '') + JSON.stringify(b.input ?? {})];
  if (b.type === 'tool_result') return ['Resultado: ' + (b.name || 'herramienta'), JSON.stringify(b.content ?? '')];
  return ['Otros', JSON.stringify(b)];
}

const esBusqueda = (nombre) => /web_?search/i.test(nombre || '');
const USD_POR_BUSQUEDA = 0.01; // la API cobra $10 por 1,000 búsquedas

const sumar = (obj, k, n) => { if (n) obj[k] = (obj[k] || 0) + n; };

// Reconstruye las llamadas al modelo y de qué está hecha cada una
function analizar(data, definiciones = 0, tokensPorBusqueda = 0) {
  const lista = [];
  const contexto = {};
  let cargaDiferida = false, busquedas = 0;
  sumar(contexto, 'Definiciones de herramientas', definiciones);
  const facturar = (salida) => lista.push({ entrada: { ...contexto }, salida });
  for (const m of ramaActual(data)) {
    const bloques = m.content || [];
    if (m.sender !== 'assistant') {
      for (const b of bloques) sumar(contexto, 'Tus mensajes', tok(fuente(b)[1]));
      for (const a of m.attachments || []) sumar(contexto, 'Adjuntos', tok(a.extracted_content));
      continue;
    }
    let salida = {}, resultados = {}, hayResultados = false;
    const cerrar = () => {
      if (Object.keys(salida).length) facturar(salida);
      for (const grupo of [salida, resultados]) for (const [k, n] of Object.entries(grupo)) sumar(contexto, k, n);
      salida = {}; resultados = {}; hayResultados = false;
    };
    for (const b of bloques) {
      const [nombre, texto] = fuente(b);
      if (b.name === 'ToolSearch' || b.name === 'tool_search') cargaDiferida = true;
      if (b.type === 'tool_use' && esBusqueda(b.name)) busquedas++;
      if (b.type === 'tool_result') {
        // El navegador solo recibe parte de cada búsqueda: se puede fijar un tamaño estimado
        const n = esBusqueda(b.name) ? Math.max(tok(texto), tokensPorBusqueda) : tok(texto);
        sumar(resultados, nombre, n); hayResultados = true; continue;
      }
      if (hayResultados) cerrar();
      sumar(salida, nombre, tok(texto));
    }
    const faltaRespuesta = hayResultados;
    cerrar();
    if (faltaRespuesta) facturar({});
  }
  return { llamadas: lista, cargaDiferida, busquedas };
}

const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);

function costo(llamadas, modelo, busquedas = 0) {
  let sinCache = 0, conCache = 0, previo = 0;
  const porFuente = {}, porLlamada = [];
  for (const c of llamadas) {
    const entrada = total(c.entrada), salida = total(c.salida);
    const p = modelo === 'haiku' && entrada > 100000 ? { in: 0.50, out: 2.50, read: 0.05 } : PRECIOS[modelo];
    const leido = Math.min(previo, entrada);
    const usd = (entrada * p.in + salida * p.out) / 1e6;
    sinCache += usd;
    conCache += (leido * p.read + (entrada - leido) * p.in * 1.25 + salida * p.out) / 1e6;
    for (const [k, n] of Object.entries(c.entrada)) sumar(porFuente, k, (n * p.in) / 1e6);
    for (const [k, n] of Object.entries(c.salida)) sumar(porFuente, k, (n * p.out) / 1e6);
    porLlamada.push({ entrada, salida, usd });
    previo = entrada;
  }
  const cargo = busquedas * USD_POR_BUSQUEDA;
  sinCache += cargo;
  conCache += cargo;
  sumar(porFuente, 'Cargo por búsquedas web', cargo);
  const fuentes = Object.entries(porFuente).sort((a, b) => b[1] - a[1]);
  return { sinCache, conCache, fuentes, porLlamada };
}

if (typeof module !== 'undefined') module.exports = { tok, tokensDefiniciones, analizar, costo };
