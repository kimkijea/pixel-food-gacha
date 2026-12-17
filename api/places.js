// GET /api/places?q=김치찌개&lat=37.5&lng=127.0  (또는 area=강남역)
// GOOGLE_MAPS_API_KEY 환경변수가 없으면 샘플 데이터를 돌려준다.
const { mockPlaces } = require('./_lib/mock');
const { guard, cacheGet, cacheSet } = require('./_lib/guard');

const SEOUL = { lat: 37.5665, lng: 126.978 };
const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.location',
  'places.rating', 'places.userRatingCount', 'places.priceLevel', 'places.googleMapsUri',
  'places.editorialSummary', 'places.primaryTypeDisplayName', 'places.nationalPhoneNumber',
  'places.regularOpeningHours', 'places.reviews', 'places.parkingOptions',
  'places.takeout', 'places.delivery', 'places.dineIn', 'places.reservable',
  'places.goodForGroups', 'places.goodForChildren', 'places.restroom', 'places.accessibilityOptions'
].join(',');
const PRICE = { PRICE_LEVEL_FREE: 0, PRICE_LEVEL_INEXPENSIVE: 1, PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3, PRICE_LEVEL_VERY_EXPENSIVE: 4 };

const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const validCoord = (lat, lng) => lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

async function searchText(key, body, fieldMask) {
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': fieldMask },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error('places ' + r.status);
  return (await r.json()).places || [];
}

function normalize(p) {
  const po = p.parkingOptions || {};
  const parking = Object.keys(po).filter(k => po[k] === true);
  const acc = p.accessibilityOptions || {};
  return {
    id: p.id,
    name: p.displayName && p.displayName.text || '이름 없음',
    address: p.formattedAddress || '',
    lat: p.location && p.location.latitude,
    lng: p.location && p.location.longitude,
    rating: p.rating || null,
    ratingCount: p.userRatingCount || 0,
    price: p.priceLevel in PRICE ? PRICE[p.priceLevel] : null,
    summary: p.editorialSummary && p.editorialSummary.text || '',
    type: p.primaryTypeDisplayName && p.primaryTypeDisplayName.text || '',
    openNow: p.regularOpeningHours ? !!p.regularOpeningHours.openNow : null,
    hours: p.regularOpeningHours && p.regularOpeningHours.weekdayDescriptions || [],
    phone: p.nationalPhoneNumber || null,
    mapsUrl: p.googleMapsUri || '',
    reviews: (p.reviews || []).slice(0, 3).map(r => ({
      author: r.authorAttribution && r.authorAttribution.displayName || '',
      rating: r.rating,
      text: String(r.text && r.text.text || r.originalText && r.originalText.text || '').slice(0, 160),
      when: r.relativePublishTimeDescription || ''
    })).filter(r => r.text),
    convenience: {
      parking,
      parkingKnown: Object.keys(po).length > 0,
      takeout: p.takeout, delivery: p.delivery, dineIn: p.dineIn, reservable: p.reservable,
      goodForGroups: p.goodForGroups, goodForChildren: p.goodForChildren, restroom: p.restroom,
      wheelchair: acc.wheelchairAccessibleEntrance
    }
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!guard(req, res, 'places', 15)) return;
  const q = String(req.query.q || '').trim().slice(0, 30);
  const area = String(req.query.area || '').trim().slice(0, 40);
  let lat = num(req.query.lat), lng = num(req.query.lng);
  if (!q) return res.status(400).json({ error: 'q(메뉴 이름)가 필요합니다.' });

  const key = process.env.GOOGLE_MAPS_API_KEY;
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
      const found = await searchText(key, { textQuery: area, languageCode: 'ko', regionCode: 'KR', pageSize: 1 }, 'places.location');
      if (!found.length) return res.status(404).json({ error: '입력한 지역을 찾지 못했어요.' });
      lat = found[0].location.latitude; lng = found[0].location.longitude;
    }

    const raw = await searchText(key, {
      textQuery: q + ' 맛집',
      languageCode: 'ko', regionCode: 'KR', pageSize: 12,
      locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 2500 } }
    }, FIELDS);

    const places = raw.map(normalize)
      .filter(p => p.rating && p.lat != null)
      .sort((a, b) => b.rating * Math.log10(b.ratingCount + 10) - a.rating * Math.log10(a.ratingCount + 10))
      .slice(0, 5);
    const out = { mock: false, origin: { lat, lng }, query: q, places };
    cacheSet(ck, out, 10 * 60 * 1000);
    res.status(200).json(out);
  } catch (e) {
    res.status(502).json({ error: '맛집 정보를 불러오지 못했어요.' });
  }
};
