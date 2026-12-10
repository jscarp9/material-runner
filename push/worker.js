// LoadOut push server. Sends lock screen notifications to the LoadOut app (iOS 16.4+ home screen apps, Android, desktop).
// Secret: VAPID_PRIVATE (JWK of a P-256 key). No storage: the app sends the subscriptions it wants to reach.
const ORIGIN = 'https://jscarp9.github.io';
const SUBJECT = 'https://jscarp9.github.io/material-runner/';
const APP_KEY = 'loadout-7f3k9q2m';
const cors = {'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type'};
const json = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {...cors, 'Content-Type': 'application/json'}});
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - String(s).length % 4) % 4)), c => c.charCodeAt(0));
const concat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; };
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);

function okEndpoint(u) { try { return /(^|\.)(push\.apple\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(new URL(u).hostname); } catch (e) { return false; } }
function publicKey(env) { const j = JSON.parse(env.VAPID_PRIVATE); return b64u(concat(new Uint8Array([4]), fromB64u(j.x), fromB64u(j.y))); }
async function vapidAuth(endpoint, env) {
  const jwk = JSON.parse(env.VAPID_PRIVATE);
  const key = await crypto.subtle.importKey('jwk', {...jwk, ext: true}, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const head = b64u(enc.encode(JSON.stringify({typ: 'JWT', alg: 'ES256'})));
  const body = b64u(enc.encode(JSON.stringify({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT})));
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${publicKey(env)}`;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name: 'HKDF', hash: 'SHA-256', salt, info}, k, len * 8));
}
// RFC 8291 (aes128gcm) payload encryption
export async function encryptPayload(sub, payload) {
  const uaPub = fromB64u(sub.keys.p256dh), auth = fromB64u(sub.keys.auth);
  const uaKey = await crypto.subtle.importKey('raw', uaPub, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const as = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, aes, concat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function sendOne(sub, payload, env) {
  if (!sub || !okEndpoint(sub.endpoint) || !sub.keys) return 400;
  const body = await encryptPayload(sub, payload);
  const r = await fetch(sub.endpoint, {method: 'POST', body, headers: {Authorization: await vapidAuth(sub.endpoint, env), TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream'}});
  return r.status;
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});
    if (req.method === 'GET' && url.pathname === '/') return json({ok: true, app: 'LoadOut push', vapid: env.VAPID_PRIVATE ? publicKey(env) : null});
    if (req.method === 'POST' && url.pathname === '/send') {
      let b; try { b = await req.json(); } catch (e) { return json({error: 'bad json'}, 400); }
      if (b.key !== APP_KEY) return json({error: 'nope'}, 403);
      const subs = (Array.isArray(b.subs) ? b.subs : []).slice(0, 40);
      const payload = JSON.stringify({title: clip(b.title, 80), body: clip(b.body, 240), url: clip(b.url || SUBJECT, 200), tag: clip(b.tag || '', 40)});
      const results = await Promise.all(subs.map(s => sendOne(s, payload, env).catch(() => 500)));
      return json({results});
    }
    return json({error: 'not found'}, 404);
  }
};
