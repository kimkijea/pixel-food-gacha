// GET /api/places?q=김치찌개&area=강남역   (좌표를 직접 줄 때는 lat, lng)
// 카카오 로컬 API(키워드 검색)로 주변 음식점을 찾는다. KAKAO_REST_API_KEY 가 없으면 샘플 데이터를 돌려준다.
const { mockPlaces } = require('./_lib/mock');
const { guard, cacheGet, cacheSet } = require('./_lib/guard');

const SEOUL = { lat: 37.5665, lng: 126.978 };
const SEARCH = 'https://dapi.kakao.com/v2/local/search/keyword.json';

const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const validCoord = (lat, lng) => lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

async function kakaoSearch(key, params) {
  const r = await fetch(SEARCH + '?' + new URLSearchParams(params), { headers: { Authorization: 'KakaoAK ' + key } });
  if (!r.ok) {
    console.error('kakao search failed', r.status);   // 키/쿼터 문제를 Vercel 로그에서 볼 수 있게 (키 값은 남기지 않는다)
    throw new Error('kakao ' + r.status);
  }
  return (await r.json()).documents || [];
}

function normalize(d) {
  const https = String(d.place_url || '').replace(/^http:\/\//, 'https://');
  return {
    id: String(d.id),
    name: d.place_name,
    address: d.road_address_name || d.address_name || '',
    lat: Number(d.y),
    lng: Number(d.x),
    type: String(d.category_name || '').split(' > ').pop(),
    phone: d.phone || null,
    mapsUrl: https,
    distanceM: d.distance ? Number(d.distance) : null
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!guard(req, res, 'places', 15)) return;
  const q = String(req.query.q || '').trim().slice(0, 30);
  const area = String(req.query.area || '').trim().slice(0, 40);
  let lat = num(req.query.lat), lng = num(req.query.lng);
  if (!q) return res.status(400).json({ error: 'q(메뉴 이름)가 필요합니다.' });

  const key = process.env.KAKAO_REST_API_KEY;
  try {
    if (!key) {
      if (!validCoord(lat, lng)) ({ lat, lng } = SEOUL);
      return res.status(200).json({ mock: true, origin: { lat, lng }, query: q, places: mockPlaces(q, lat, lng) });
    }

    const ck = 'p:' + q + '|' + area + '|' + (lat !== null ? lat.toFixed(3) + ',' + lng.toFixed(3) : '');
    const hit = cacheGet(ck);
    if (hit) return res.status(200).json(hit);

    if (!validCoord(lat, lng)) {
      if (!area) return res.status(400).json({ error: '위치(lat,lng) 또는 지역(area)이 필요합니다.' });
      const found = await kakaoSearch(key, { query: area, size: 1 });
      if (!found.length) return res.status(404).json({ error: '입력한 지역을 찾지 못했어요.' });
      lat = Number(found[0].y); lng = Number(found[0].x);
    }

    // FD6 = 음식점. 정확도순으로 가져온 뒤 가까운 순으로 5곳을 고른다.
    const docs = await kakaoSearch(key, {
      query: q, category_group_code: 'FD6', x: lng, y: lat, radius: 2500, sort: 'accuracy', size: 15
    });
    const places = docs.map(normalize)
      .filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng))
      .slice(0, 10)
      .sort((a, b) => (a.distanceM ?? 1e9) - (b.distanceM ?? 1e9))
      .slice(0, 5);

    const out = { mock: false, origin: { lat, lng }, query: q, places };
    cacheSet(ck, out, 10 * 60 * 1000);
    res.status(200).json(out);
  } catch (e) {
    res.status(502).json({ error: '맛집 정보를 불러오지 못했어요.' });
  }
};
