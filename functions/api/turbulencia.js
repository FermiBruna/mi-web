// Pas intermedi per a llegir 7Timer (no permet la lectura directa des d'altres webs).
// No guarda cap ubicació associada a ningú; la resposta es reutilitza durant una hora.
export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const lat = q.get('lat') ? Number(q.get('lat')) : NaN, lon = q.get('lon') ? Number(q.get('lon')) : NaN;
  const resp = (cos, status, cau) => new Response(cos, { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cau } });
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return resp('{"error":"coordenades"}', 400, 'no-store');
  try {
    const r = await fetch(`https://www.7timer.info/bin/astro.php?lon=${lon.toFixed(2)}&lat=${lat.toFixed(2)}&ac=0&unit=metric&output=json&tzshift=0`,
      { signal: AbortSignal.timeout(12000), cf: { cacheTtl: 3600, cacheEverything: true } });
    const d = await r.json();
    if (!r.ok || !Array.isArray(d.dataseries)) throw new Error('resposta');
    return resp(JSON.stringify({ init: d.init, dataseries: d.dataseries }), 200, 'public, max-age=1800');
  } catch {
    return resp('{"error":"7timer"}', 502, 'no-store');
  }
}
