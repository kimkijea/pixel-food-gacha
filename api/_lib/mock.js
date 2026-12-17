// KAKAO_REST_API_KEY 가 없을 때 쓰는 샘플 데이터. 실제 가게가 아니다. (카카오 응답과 같은 모양: 별점·리뷰·주차 정보 없음)
const TEMPLATES = [
  { suffix: '골목식당', cat: '음식점 > 한식', dx: 0.0030, dy: 0.0020 },
  { suffix: '본점',     cat: '음식점 > 한식', dx: -0.0045, dy: 0.0010 },
  { suffix: '뒷골목집', cat: '음식점 > 한식', dx: 0.0010, dy: -0.0050 },
  { suffix: '역전점',   cat: '음식점 > 분식', dx: -0.0020, dy: -0.0030 },
  { suffix: '맛집',     cat: '음식점 > 한식', dx: 0.0055, dy: 0.0040 }
];

function mockPlaces(query, lat, lng) {
  return TEMPLATES.map((t, i) => ({
    id: 'mock-' + i,
    name: `(샘플) ${query} ${t.suffix}`,
    address: '샘플 주소 · 실제 가게가 아닙니다',
    lat: lat + t.dy,
    lng: lng + t.dx,
    type: t.cat.split(' > ').pop(),
    phone: null,
    mapsUrl: 'https://map.kakao.com/?q=' + encodeURIComponent(query)
  }));
}

module.exports = { mockPlaces };
