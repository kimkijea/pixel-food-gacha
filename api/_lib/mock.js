// API 키가 없을 때 쓰는 샘플 데이터. 실제 가게가 아닙니다.
const TEMPLATES = [
  { suffix: '골목식당', rating: 4.5, count: 812, price: 2, dx: 0.0030, dy: 0.0020,
    parking: ['paidStreetParking'], takeout: true, delivery: false, dineIn: true, reservable: false, groups: true, kids: true, restroom: true, wheelchair: true,
    summary: '현지인이 줄 서서 먹는 동네 맛집',
    reviews: [['김**', 5, '양이 넉넉하고 간이 딱 맞아요. 점심시간엔 웨이팅이 있어요.', '1주 전'], ['이**', 4, '직원분들이 친절하고 반찬이 깔끔합니다.', '1개월 전']] },
  { suffix: '본점', rating: 4.3, count: 1536, price: 2, dx: -0.0045, dy: 0.0010,
    parking: ['freeParkingLot', 'valetParking'], takeout: true, delivery: true, dineIn: true, reservable: true, groups: true, kids: true, restroom: true, wheelchair: true,
    summary: '넓은 주차장과 단체석이 있는 본점',
    reviews: [['박**', 5, '주차가 편해서 가족 모임으로 오기 좋아요.', '3일 전'], ['최**', 4, '맛은 무난하고 자리가 넓어서 편했어요.', '2주 전']] },
  { suffix: '뒷골목집', rating: 4.7, count: 268, price: 1, dx: 0.0010, dy: -0.0050,
    parking: [], takeout: false, delivery: false, dineIn: true, reservable: false, groups: false, kids: false, restroom: false, wheelchair: false,
    summary: '좁지만 맛으로 승부하는 숨은 맛집',
    reviews: [['정**', 5, '가격 대비 만족도가 최고예요. 다만 주차는 불가능해요.', '5일 전'], ['한**', 5, '혼밥하기 좋고 사장님이 푸근하세요.', '3주 전']] },
  { suffix: '역전점', rating: 4.0, count: 2140, price: 2, dx: -0.0020, dy: -0.0030,
    parking: ['paidGarageParking'], takeout: true, delivery: true, dineIn: true, reservable: false, groups: true, kids: true, restroom: true, wheelchair: true,
    summary: '역에서 가까워 접근성이 좋은 곳',
    reviews: [['오**', 4, '역에서 가까워서 퇴근길에 들르기 좋아요.', '2일 전'], ['신**', 3, '맛은 평범한데 회전이 빨라요.', '1개월 전']] },
  { suffix: '프리미엄', rating: 4.6, count: 497, price: 3, dx: 0.0055, dy: 0.0040,
    parking: ['valetParking', 'paidParkingLot'], takeout: false, delivery: false, dineIn: true, reservable: true, groups: true, kids: false, restroom: true, wheelchair: true,
    summary: '예약하고 가면 좋은 분위기 있는 가게',
    reviews: [['윤**', 5, '기념일에 갔는데 서비스가 훌륭했어요. 예약 필수입니다.', '1주 전'], ['장**', 4, '조금 비싸지만 값어치를 합니다.', '2개월 전']] }
];

function mockPlaces(query, lat, lng) {
  return TEMPLATES.map((t, i) => ({
    id: 'mock-' + i,
    name: `(샘플) ${query} ${t.suffix}`,
    address: '샘플 주소 · 실제 가게가 아닙니다',
    lat: lat + t.dy,
    lng: lng + t.dx,
    rating: t.rating,
    ratingCount: t.count,
    price: t.price,
    summary: t.summary,
    type: '음식점',
    openNow: i !== 3,
    hours: ['월~일 11:00 ~ 21:00'],
    phone: null,
    mapsUrl: 'https://www.google.com/maps/search/' + encodeURIComponent(query),
    reviews: t.reviews.map(([author, rating, text, when]) => ({ author, rating, text, when })),
    convenience: {
      parking: t.parking,
      parkingKnown: true,
      takeout: t.takeout, delivery: t.delivery, dineIn: t.dineIn, reservable: t.reservable,
      goodForGroups: t.groups, goodForChildren: t.kids, restroom: t.restroom, wheelchair: t.wheelchair
    }
  }));
}

module.exports = { mockPlaces };
