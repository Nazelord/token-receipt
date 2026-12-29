// Sube el zip con la API v2 de Chrome Web Store y lo envía a revisión
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const { CWS_SERVICE_ACCOUNT_KEY, CWS_PUBLISHER_ID, CWS_EXTENSION_ID } = process.env;
if (!CWS_SERVICE_ACCOUNT_KEY || !CWS_PUBLISHER_ID || !CWS_EXTENSION_ID) throw new Error('Faltan secretos o variables de Chrome Web Store');

async function pedir(url, opciones) {
  const res = await fetch(url, opciones);
  const texto = await res.text();
  if (!res.ok) throw new Error(`${res.status} en ${url}: ${texto}`);
  return JSON.parse(texto);
}

const cuenta = JSON.parse(CWS_SERVICE_ACCOUNT_KEY);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const ahora = Math.floor(Date.now() / 1000);
const cuerpo = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
  iss: cuenta.client_email, scope: 'https://www.googleapis.com/auth/chromewebstore',
  aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 600,
})}`;
const firma = createSign('RSA-SHA256').update(cuerpo).sign(cuenta.private_key, 'base64url');
const { access_token } = await pedir('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${cuerpo}.${firma}` }),
});

const headers = { Authorization: `Bearer ${access_token}` };
const api = 'https://chromewebstore.googleapis.com';
const item = `publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}`;
const subida = await pedir(`${api}/upload/v2/${item}:upload`, { method: 'POST', headers, body: readFileSync(process.argv[2]) });
let estado = subida.uploadState;
for (let i = 0; estado === 'IN_PROGRESS' && i < 30; i++) {
  await new Promise((r) => setTimeout(r, 10000));
  estado = (await pedir(`${api}/v2/${item}:fetchStatus`, { headers })).lastAsyncUploadState;
}
if (estado !== 'SUCCEEDED') throw new Error('La subida terminó en ' + estado);
const publicada = await pedir(`${api}/v2/${item}:publish`, { method: 'POST', headers });
console.log('Enviada a revisión:', publicada.state);
