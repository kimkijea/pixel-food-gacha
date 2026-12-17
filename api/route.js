// GET /api/route?mode=walk|bike|transit|car&lat=..&lng=..&dlat=..&dlng=..
// 카카오맵 REST API(도보·자전거·대중교통)와 카카오모빌리티(자차)로 실제 경로 시간을 가져온다.
// 실패하거나 키가 없으면 unavailable 을 돌려주고, 화면은 거리 기반 추정값을 쓴다.
const { guard, cacheGet, cacheSet } = require('./_lib/guard');

const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const ok = (lat, lng) => lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

const MODES = {
  walk:    { url: 'https://dapi.kakao.com/v2/routing/walk',          pick: j => j.route && j.route.properties && [j.route.properties.totalTime, j.route.properties.totalDistance] },
  bike:    { url: 'https://dapi.kakao.com/v2/routing/bicycle',       pick: j => j.route && j.route.properties && [j.route.properties.totalTime, j.route.properties.totalDistance] },
  transit: { url: 'https://dapi.kakao.com/v2/routing/publictraffic', pick: j => j.routes && j.routes[0] && j.routes[0].properties && [j.routes[0].properties.totalTime, j.routes[0].properties.totalDistance] }
};

async function callKakao(key, mode, lat, lng, dlat, dlng) {
  const headers = { Authorization: 'KakaoAK ' + key };
  let url, pick;
  if (mode === 'car') {
    url = 'https://apis-navi.kakaomobility.com/v1/directions?' + new URLSearchParams({ origin: `${lng},${lat}`, destination: `${dlng},${dlat}`, priority: 'RECOMMEND' });
    pick = j => j.routes && j.routes[0] && j.routes[0].result_code === 0 && j.routes[0].summary && [j.routes[0].summary.duration, j.routes[0].summary.distance];
  } else {
    url = MODES[mode].url + '?' + new URLSearchParams({ start_x: lng, start_y: lat, end_x: dlng, end_y: dlat });
    pick = MODES[mode].pick;
  }
  const r = await fetch(url, { headers });
  if (!r.ok) { console.error('kakao route failed', mode, r.status); return null; }
  const got = pick(await r.json());
  return got && Number.isFinite(got[0]) ? { sec: got[0], meters: got[1] || null } : null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!guard(req, res, 'route', 60)) return;
  const mode = String(req.query.mode || '');
  const [lat, lng, dlat, dlng] = ['lat', 'lng', 'dlat', 'dlng'].map(k => num(req.query[k]));
  if (!(mode in MODES) && mode !== 'car') return res.status(400).json({ error: '잘못된 요청입니다.' });
  if (!ok(lat, lng) || !ok(dlat, dlng)) return res.status(400).json({ error: '잘못된 요청입니다.' });

  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) return res.status(200).json({ unavailable: true });

  const ck = ['r', mode, lat, lng, dlat, dlng].map(v => typeof v === 'number' ? v.toFixed(4) : v).join('|');
  const hit = cacheGet(ck);
  if (hit) return res.status(200).json(hit);

  let out = { unavailable: true }, ttl = 30 * 60 * 1000;
  try {
    const g = await callKakao(key, mode, lat, lng, dlat, dlng);
    if (g) { out = { minutes: Math.max(1, Math.round(g.sec / 60)), meters: g.meters }; ttl = 10 * 60 * 1000; }
  } catch (e) { console.error('kakao route error', mode); }
  cacheSet(ck, out, ttl);
  res.status(200).json(out);
};
