// Wakes one phone when its rest ends. It is told only the phone's push address and a time, never the workout.
// The message sent is empty: the phone itself knows what the next set is.
import { DurableObject } from 'cloudflare:workers';

const HOSTS = ['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com'], MAX = 15 * 60e3;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* one key pair for this server, made the first time it is needed and kept here */
export class Keys extends DurableObject {
  pair() {
    return this.ctx.blockConcurrencyWhile(async () => {
      let j = await this.ctx.storage.get('jwk');
      if (!j) { const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); j = { priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; await this.ctx.storage.put('jwk', j); }
      return j;
    });
  }
  async pub() { return (await this.pair()).pub; }
  async auth(aud) {
    const j = await this.pair(), enc = o => b64(new TextEncoder().encode(JSON.stringify(o))), key = await crypto.subtle.importKey('jwk', j.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const body = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud, exp: Math.floor(Date.now() / 1000) + 3600, sub: this.env.ORIGIN + '/training-app/' });
    return `vapid t=${body}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(body)))}, k=${j.pub}`;
  }
}

/* one per phone: the rest that is running now, if any */
export class Phone extends DurableObject {
  async set(endpoint, at) { await this.ctx.storage.put('endpoint', endpoint); await this.ctx.storage.setAlarm(at); }
  async cancel() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() {
    const endpoint = await this.ctx.storage.get('endpoint'); if (!endpoint) return;
    const auth = await this.env.KEYS.get(this.env.KEYS.idFromName('keys')).auth(new URL(endpoint).origin);
    const r = await fetch(endpoint, { method: 'POST', headers: { Authorization: auth, TTL: '90', Urgency: 'high', 'Content-Length': '0' } });
    if (!r.ok) console.log('push refused', r.status, (await r.text()).slice(0, 200));
  }
}

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
    const say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } }), path = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method === 'GET') return path === '/key' ? say({ key: await env.KEYS.get(env.KEYS.idFromName('keys')).pub() }) : say({ ok: 'training-app-push' });
    if (req.method !== 'POST' || req.headers.get('Origin') !== env.ORIGIN) return say({ error: 'not allowed' }, 403);
    let x, u; try { x = await req.json(); u = new URL(x.endpoint); } catch { return say({ error: 'bad request' }, 400); }
    if (x.endpoint.length > 1000 || !(env.TEST_HOST ? u.host === env.TEST_HOST : u.protocol === 'https:' && HOSTS.includes(u.host))) return say({ error: 'unknown push service' }, 400);
    const phone = env.PHONE.get(env.PHONE.idFromName(x.endpoint));
    if (path === '/cancel') { await phone.cancel(); return say({ ok: true }); }
    if (path !== '/rest' || !(x.in >= 1 && x.in * 1000 <= MAX)) return say({ error: 'bad request' }, 400);
    await phone.set(x.endpoint, Date.now() + x.in * 1000); return say({ ok: true });
  }
};
