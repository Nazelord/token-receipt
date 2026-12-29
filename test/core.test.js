const test = require('node:test');
const assert = require('node:assert');
const { analizar, costo, tokensDefiniciones } = require('../extension/core.js');
const x = (n) => 'a'.repeat(n);
const uso = (name) => ({ type: 'tool_use', name, input: {} });
const res = (name, n) => ({ type: 'tool_result', name, content: x(n) });
const data = { current_leaf_message_uuid: 'b', chat_messages: [
  { uuid: 'a', sender: 'human', content: [{ type: 'text', text: x(45) }] },
  { uuid: 'b', parent_message_uuid: 'a', sender: 'assistant', content: [
    uso('ToolSearch'), { type: 'tool_result', name: 'ToolSearch', content: [] },
    uso('grande'), uso('chica'), res('grande', 21000), res('chica', 700),
    { type: 'text', text: x(1400) } ] } ] };

test('agrupa las herramientas paralelas en 3 llamadas', () => {
  const a = analizar(data);
  assert.equal(a.llamadas.length, 3);
  assert.equal(a.cargaDiferida, true);
});
test('el desglose suma el total y el resultado grande encabeza', () => {
  const r = costo(analizar(data).llamadas, 'sonnet');
  assert.ok(Math.abs(r.fuentes.reduce((s, f) => s + f[1], 0) - r.sinCache) < 1e-12);
  assert.equal(r.fuentes[0][0], 'Resultado: grande');
});
test('las definiciones se cuentan en cada llamada', () => {
  const sin = costo(analizar(data, 0).llamadas, 'sonnet').sinCache;
  const con = costo(analizar(data, 300).llamadas, 'sonnet').sinCache;
  assert.ok(Math.abs(con - sin - (3 * 300 * 2) / 1e6) < 1e-12);
  assert.equal(tokensDefiniciones(' 300 '), 300);
});
test('las búsquedas suman su cargo y aceptan un tamaño estimado', () => {
  const d = { current_leaf_message_uuid: 'a', chat_messages: [{ uuid: 'a', sender: 'assistant', content: [
    uso('web_search'), res('web_search', 1800), { type: 'text', text: x(40) }] }] };
  const a = analizar(d);
  assert.equal(a.busquedas, 1);
  const r = costo(a.llamadas, 'sonnet', a.busquedas);
  assert.equal(r.fuentes[0][0], 'Cargo por búsquedas web');
  assert.ok(costo(analizar(d, 0, 10000).llamadas, 'sonnet', 1).sinCache > r.sinCache);
});
