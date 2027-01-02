// Previsió per hores d'AEMET per al municipi més pròxim. La clau va a Cloudflare, variable secreta AEMET_API_KEY.
// Sense clau, fora d'Espanya o si AEMET no respon, torna { disponible: false } i la pàgina amaga la línia.
import MUNICIPIS from '../_dades/municipis.js';
const BASE = 'https://opendata.aemet.es/opendata/api';
const resp = (cos, cau = 'no-store') => new Response(JSON.stringify(cos), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cau } });
const no = motiu => resp({ disponible: false, motiu });

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.AEMET_API_KEY) return no('clau');
  const q = new URL(request.url).searchParams;
  const lat = q.get('lat') ? Number(q.get('lat')) : NaN, lon = q.get('lon') ? Number(q.get('lon')) : NaN;
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return no('coordenades');
  const k = Math.cos(lat * Math.PI / 180);
  let m = null, dist = Infinity;
  for (const x of MUNICIPIS) { const d = Math.hypot(x[2] - lat, (x[3] - lon) * k) * 111.2; if (d < dist) { dist = d; m = x; } }
  if (dist > 25) return no('fora');
  const memoria = new Request(new URL('/api/aemet/' + m[1], request.url)), cau = caches.default;
  const guardat = await cau.match(memoria);
  if (guardat) return guardat;
  try {
    const senyal = { signal: AbortSignal.timeout(14000) };
    const a = await (await fetch(`${BASE}/prediccion/especifica/municipio/horaria/${m[1]}`, { headers: { api_key: env.AEMET_API_KEY.trim(), accept: 'application/json' }, ...senyal })).json();
    if (a.estado !== 200 || !String(a.datos).startsWith('https://opendata.aemet.es/')) return no('aemet-' + a.estado);
    const d = JSON.parse(new TextDecoder().decode(await (await fetch(a.datos, { signal: AbortSignal.timeout(12000) })).arrayBuffer()));
    const hores = {};
    for (const dia of d[0].prediccion.dia) for (const e of dia.estadoCielo) if (e.value && /^\d{1,2}$/.test(e.periodo)) hores[dia.fecha.slice(0, 10) + 'T' + e.periodo.padStart(2, '0') + ':00'] = parseInt(e.value, 10);
    const r = resp({ disponible: true, municipi: m[0], hores }, 'public, max-age=1800');
    waitUntil(cau.put(memoria, r.clone()));
    return r;
  } catch { return no('aemet'); }
}
