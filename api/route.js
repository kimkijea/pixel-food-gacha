// GET /api/route?mode=walk|transit|bike|car&lat=..&lng=..&dlat=..&dlng=..
// 구글 Routes API로 실제 경로 시간을 가져온다. 실패하면 unavailable 을 돌려주고 화면은 추정값을 쓴다.
// (구글은 한국에서 자차 길찾기를 지원하지 않아 car 는 대부분 unavailable 이다.)
const { guard, cacheGet, cacheSet } = require('./_lib/guard');
const MODES = { walk: 'WALK', transit: 'TRANSIT', bike: 'BICYCLE', car: 'DRIVE' };
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const ok = (lat, lng) => lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!guard(req, res, 'route', 60)) return;
  const mode = MODES[req.query.mode];
  const [lat, lng, dlat, dlng] = ['lat', 'lng', 'dlat', 'dlng'].map(k => num(req.query[k]));
  if (!mode || !ok(lat, lng) || !ok(dlat, dlng)) return res.status(400).json({ error: '잘못된 요청입니다.' });

  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return res.status(200).json({ unavailable: true });

  const ck = ['r', mode, lat, lng, dlat, dlng].map(v => typeof v === 'number' ? v.toFixed(4) : v).join('|');
  const hit = cacheGet(ck);
  if (hit) return res.status(200).json(hit);

  try {
    const body = {
      origin: { location: { latLng: { latitude: lat, longitude: lng } } },
      destination: { location: { latLng: { latitude: dlat, longitude: dlng } } },
      travelMode: mode, languageCode: 'ko', units: 'METRIC'
    };
    if (mode === 'DRIVE') body.routingPreference = 'TRAFFIC_AWARE';
    const r = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters' },
      body: JSON.stringify(body)
    });
    const data = r.ok ? await r.json() : null;
    const route = data && data.routes && data.routes[0];
    if (!route || !route.duration) { const u = { unavailable: true }; cacheSet(ck, u, 30 * 60 * 1000); return res.status(200).json(u); }
    const out = { minutes: Math.max(1, Math.round(parseInt(route.duration, 10) / 60)), meters: route.distanceMeters || null };
    cacheSet(ck, out, 10 * 60 * 1000);
    res.status(200).json(out);
  } catch (e) {
    res.status(200).json({ unavailable: true });
  }
};
