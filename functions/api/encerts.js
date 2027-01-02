// «Qui ho ha fet millor a València»: compara la previsió de les 18:00 amb el cel que hi ha hagut de veritat.
// El cel real el mira el satèl·lit (màscara de núvols d'EUMETSAT); si Fermí l'apunta, mana el que ha vist ell.
// Guarda a Workers KV (enllaç COMPTADORS): "encerts:prev" (previsions), "encerts:sat" (satèl·lit) i "encerts:vist" (Fermí).
//   GET  /api/encerts                 -> resultats; entre les 18:00 i les 19:59 també guarda la previsió de la nit
//   GET  /api/encerts?meu=1           -> (amb sessió) nit que es pot apuntar i què hi ha apuntat
//   POST /api/encerts {token}         -> {session} (compte de GitHub de Fermí; dura 180 dies i només serveix per a apuntar)
//   POST /api/encerts {dia, v:[a,b]}  -> apunta el cel: 0 ras, 1 a mitges, 2 tapat, null sense dada
import { onRequestGet as aemet } from './aemet.js';
import { onRequestGet as setTimer } from './turbulencia.js';

const LAT = 39.47, LON = -0.38, USUARI = 'fermibruna';
const MODELS = ['ecmwf_ifs025', 'icon_seamless', 'meteofrance_seamless', 'gfs_seamless'];
const FONTS = ['AE', '0', '1', '2', '3', '7T'];
const CC = [null, 3, 13, 25, 38, 50, 63, 75, 88, 97];
const json = (cos, status = 200, cau = 'no-store') => new Response(JSON.stringify(cos), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cau } });

export const madrid = t => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t)) p[x.type] = x.value; return { dia: `${p.year}-${p.month}-${p.day}`, hora: +p.hour, iso: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}` }; };
const mesDies = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
const aUtc = s => { const g = Date.parse(s + 'Z'); return g - (Date.parse(madrid(new Date(g)).iso + 'Z') - g); };
const hores = d => Array.from({ length: 14 }, (_, i) => `${i < 6 ? d : mesDies(d, 1)}T${String((18 + i) % 24).padStart(2, '0')}:00`);
// La nit que es pot apuntar: des de les 18:00 fins a les 18:00 de l'endemà. La segona part, a partir de la 1:00.
export const nitOberta = t => { const m = madrid(t); return { dia: m.hora >= 18 ? m.dia : mesDies(m.dia, -1), segona: m.hora >= 1 && m.hora < 18 }; };

// Codi del cel d'AEMET -> percentatge aproximat (la mateixa taula que la pàgina)
const PCT = [0, 20, 45, 65, 85, 100, 60, 100, 100, 100, 100, 60, 60];
const cel = c => PCT[c >= 11 && c <= 17 ? c - 11 : c >= 81 && c <= 83 ? c - 71 : { 2: 7, 4: 7, 5: 8, 6: 8, 3: 9, 7: 9 }[Math.floor(c / 10)] ?? 5];

async function previsio(ctx, dia, falten) {
  const sl = hores(dia), p = {}, demana = r => new Request(new URL(`/api/${r}?lat=${LAT}&lon=${LON}`, ctx.request.url));
  const posa = (k, v) => { if (falten.includes(k) && v.filter(x => x != null).length >= 10) p[k] = v; };
  await Promise.allSettled([
    (async () => {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&hourly=cloud_cover&models=${MODELS}&timezone=Europe%2FMadrid&forecast_days=3`, { signal: AbortSignal.timeout(12000) });
      const h = (await r.json()).hourly;
      MODELS.forEach((m, i) => { const c = h['cloud_cover_' + m]; if (c) posa(String(i), sl.map(t => c[h.time.indexOf(t)] ?? null)); });
    })(),
    (async () => {
      const d = await (await setTimer({ ...ctx, request: demana('turbulencia') })).json(), z = String(d.init);
      const b = Date.UTC(+z.slice(0, 4), z.slice(4, 6) - 1, +z.slice(6, 8), +z.slice(8, 10));
      posa('7T', sl.map(t => { const x = d.dataseries.find(x => Math.abs(b + x.timepoint * 36e5 - aUtc(t)) <= 54e5); return x ? CC[x.cloudcover] ?? null : null; }));
    })(),
    (async () => {
      const d = await (await aemet({ request: demana('aemet'), env: ctx.env, waitUntil: x => ctx.waitUntil(x) })).json();
      if (d.disponible) posa('AE', sl.map(t => d.hores[t] == null ? null : cel(d.hores[t])));
    })(),
  ]);
  return p;
}

async function captura(ctx, ara) {
  const m = madrid(ara);
  if (m.hora !== 18 && m.hora !== 19) return;
  const kv = ctx.env.COMPTADORS, tot = (await kv.get('encerts:prev', { type: 'json' })) || {}, ja = tot[m.dia] || {};
  const falten = FONTS.filter(f => !ja[f]);
  if (!falten.length) return;
  const nou = await previsio(ctx, m.dia, falten);
  if (!Object.keys(nou).length) return;
  tot[m.dia] = { ...ja, ...nou };
  await kv.put('encerts:prev', JSON.stringify(tot));
}

// Satèl·lit: cada mitja hora, hi ha núvol damunt de València? Torna el % de temps amb núvols [18:00-0:30, 1:00-7:00].
// La capa torna un color: blanc és núvol, verd terra sense núvols i blau mar sense núvols.
export const nuvol = p => { const [r, g, b] = [p.RED_BAND, p.GREEN_BAND, p.BLUE_BAND]; return r > 200 && g > 200 && b > 200 ? 100 : r < 60 && (g > 100 || b > 100) ? 0 : null; };
async function satelit(dia) {
  const t0 = aUtc(dia + 'T18:00'), v = Array(27).fill(null), x = .5; let k = 0;
  const un = async () => { while (k < 27) { const i = k++; try {
    const t = new Date(t0 + i * 18e5).toISOString().slice(0, 19) + 'Z';
    const r = await fetch(`https://view.eumetsat.int/geoserver/wms?service=WMS&version=1.3.0&request=GetFeatureInfo&layers=msg_fes:clm&query_layers=msg_fes:clm&styles=&crs=EPSG:4326&bbox=${LAT - x},${LON - x},${LAT + x},${LON + x}&width=101&height=101&i=50&j=50&info_format=application/json&time=${t}`, { signal: AbortSignal.timeout(6000) });
    v[i] = nuvol((await r.json()).features[0].properties);
  } catch {} } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(un));
  return [v.slice(0, 14), v.slice(14)].map(p => { const b = p.filter(x => x != null); return b.length >= 10 ? Math.round(b.reduce((a, c) => a + c, 0) / b.length) : null; });
}
// Una nit per visita, quan ja ha acabat (a partir de les 8:00). Si falla, es torna a provar al cap de 10 minuts.
async function mira(ctx, ara) {
  const kv = ctx.env.COMPTADORS, [prev, sat] = await Promise.all(['encerts:prev', 'encerts:sat'].map(k => kv.get(k, { type: 'json' })));
  const fi = madrid(new Date(+ara - 8 * 36e5)).dia, dia = Object.keys(prev || {}).sort().reverse().find(d => d < fi && !sat?.[d]);
  if (!dia || await kv.get('encerts:mirant')) return;
  await kv.put('encerts:mirant', dia, { expirationTtl: 600 });
  const v = await satelit(dia);
  if (v.every(x => x == null)) return;
  await kv.put('encerts:sat', JSON.stringify({ ...sat, [dia]: v }));
  await kv.delete('encerts:mirant');
}
const nivell = m => m == null ? null : m <= 30 ? 0 : m <= 70 ? 1 : 2;
// El cel de veritat de cada nit: el que ha apuntat Fermí i, si no ha apuntat res, el que ha vist el satèl·lit.
export const veritat = (vist, sat) => Object.fromEntries([...new Set([...Object.keys(vist), ...Object.keys(sat)])].map(d => [d, [0, 1].map(i => vist[d]?.[i] ?? nivell(sat[d]?.[i]))]));

// Mitjana de cada part de la nit (18-0 h i 1-7 h): fins a 30 % ras, fins a 70 % a mitges, més és tapat.
// Encertar val 100, fallar per un nivell 50, i dir ras quan estava tapat (o al revés) 0.
export function resultats(prev, vist) {
  const suma = {}; let nits = 0;
  for (const [dia, v] of Object.entries(vist)) {
    const p = prev[dia];
    if (!p || !v.some(x => x != null)) continue;
    nits++;
    for (const f of FONTS) if (p[f]) [p[f].slice(0, 7), p[f].slice(7)].forEach((part, i) => {
      const bons = part.filter(x => x != null);
      if (v[i] == null || !bons.length) return;
      const n = nivell(bons.reduce((a, b) => a + b, 0) / bons.length);
      const s = suma[f] ||= [0, 0]; s[0] += 100 - 50 * Math.abs(n - v[i]); s[1]++;
    });
  }
  return { nits, fonts: Object.entries(suma).map(([f, [s, n]]) => [f, Math.round(s / n)]).sort((a, b) => b[1] - a[1]) };
}

const sessio = async ({ request, env }) => { const c = request.headers.get('x-session'); return !!c && !!(await env.COMPTADORS.get('encerts:sessio:' + c)); };

export async function onRequestGet(ctx) {
  const kv = ctx.env.COMPTADORS, ara = new Date();
  if (!kv) return json({ disponible: false });
  if (new URL(ctx.request.url).searchParams.has('meu')) {
    if (!(await sessio(ctx))) return json({ error: 'Cal entrar amb GitHub.' }, 401);
    const n = nitOberta(ara), [v, s] = await Promise.all(['encerts:vist', 'encerts:sat'].map(k => kv.get(k, { type: 'json' })));
    return json({ ...n, v: v?.[n.dia] || [null, null], sat: (s?.[n.dia] || [null, null]).map(nivell) });
  }
  const h = madrid(ara).hora;
  ctx.waitUntil((h === 18 || h === 19 ? captura(ctx, ara) : mira(ctx, ara)).catch(e => console.error('encerts', e)));
  const [prev, vist, sat] = await Promise.all(['encerts:prev', 'encerts:vist', 'encerts:sat'].map(k => kv.get(k, { type: 'json' })));
  return json({ disponible: true, ...resultats(prev || {}, veritat(vist || {}, sat || {})) });
}

export async function onRequestPost(ctx) {
  const kv = ctx.env.COMPTADORS, cos = (await ctx.request.json().catch(() => null)) || {};
  if (!kv) return json({ error: 'Falta el magatzem de dades.' }, 503);
  if (cos.token) {
    const r = await fetch('https://api.github.com/user', { headers: { authorization: `Bearer ${cos.token}`, 'user-agent': 'mi-web-encerts', accept: 'application/vnd.github+json' } });
    if (!r.ok || String((await r.json()).login || '').toLowerCase() !== USUARI) return json({ error: 'Aquest compte no té permís.' }, 403);
    const clau = crypto.randomUUID();
    await kv.put('encerts:sessio:' + clau, '1', { expirationTtl: 180 * 86400 });
    return json({ session: clau });
  }
  if (!(await sessio(ctx))) return json({ error: 'Cal entrar amb GitHub.' }, 401);
  const n = nitOberta(new Date()), v = cos.v;
  if (cos.dia !== n.dia) return json({ error: 'Eixa nit ja està tancada. Torna a obrir la pàgina.' }, 409);
  if (!Array.isArray(v) || v.length !== 2 || !v.every(x => x === null || x === 0 || x === 1 || x === 2)) return json({ error: 'Dada no vàlida.' }, 400);
  if (!n.segona) v[1] = null;
  const tot = (await kv.get('encerts:vist', { type: 'json' })) || {};
  tot[n.dia] = v;
  await kv.put('encerts:vist', JSON.stringify(tot));
  const s = (await kv.get('encerts:sat', { type: 'json' }))?.[n.dia] || [null, null];
  return json({ ...n, v, sat: s.map(nivell) });
}
