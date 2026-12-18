/* ───────── 근처 맛집 찾기: 지도앱 검색 링크 ─────────
   API 키 없이, 네이버 지도 · 카카오맵 · 구글 지도의 검색 주소를 열어 준다. app.js 의 전역(el, $)을 사용한다. */
const MAPS = [
  {id:'naver',  label:'네이버 지도', cls:'mNaver',  url: q => 'https://map.naver.com/p/search/' + encodeURIComponent(q)},
  {id:'kakao',  label:'카카오맵',    cls:'mKakao',  url: q => 'https://map.kakao.com/link/search/' + encodeURIComponent(q)},
  {id:'google', label:'구글 지도',   cls:'mGoogle', url: q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)}
];
const AREA_KEY = 'pixelFoodArea';
const QUICK_AREAS = ['강남역','홍대입구','서울역','잠실','판교역','수원역','해운대','서면','동성로','대전역'];
const savedArea = () => { try { return localStorage.getItem(AREA_KEY) || ''; } catch(e){ return ''; } };
const saveArea = a => { try { localStorage.setItem(AREA_KEY, a); } catch(e){} };

// 동네가 없으면 메뉴 이름만으로 검색해서 지도앱이 현재 위치 기준으로 보여주게 한다.
const mapQuery = (dish, area) => (area ? area + ' ' : '') + dish.name + ' 맛집';
const placeWord = dish => dish.cat === '디저트' ? '가게' : '맛집';

function findPlaces(dish){
  const box = $('placesBox');
  box.style.display = 'block'; box.innerHTML = '';
  let area = savedArea();

  const quick = el('div','modes');
  const chips = [['내 주변', '']].concat(QUICK_AREAS.map(a => [a, a]));
  const input = el('input','areaInput'); input.placeholder = '다른 동네 직접 입력 (예: 성수동)'; input.maxLength = 40;

  const links = el('div','mapLinks');
  const anchors = MAPS.map(m => {
    const a = el('a','btn mapBtn ' + m.cls, m.label + '에서 보기 ↗'); a.target = '_blank'; a.rel = 'noopener noreferrer';
    links.append(a); return a;
  });
  const summary = el('p','mapQuery');

  const btns = chips.map(([label, value]) => {
    const b = el('button','modeBtn', label); b.onclick = () => { input.value = ''; apply(value); }; quick.append(b); return [b, value];
  });

  function apply(value){
    area = value.trim(); saveArea(area);
    const q = mapQuery(dish, area);
    anchors.forEach((a, i) => { a.href = MAPS[i].url(q); });
    summary.textContent = `🔎 “${q}” 로 검색해요`;
    btns.forEach(([b, v]) => b.classList.toggle('on', !input.value && v === area));
  }
  input.oninput = () => apply(input.value);
  // 저장된 동네가 목록에 없으면 입력창에 채워 둔다.
  if (area && !QUICK_AREAS.includes(area)) input.value = area;

  box.append(
    el('h2','',`📍 ${dish.name} ${placeWord(dish)} 찾기`),
    el('p','lead','동네를 고르고 쓰는 지도앱을 눌러 보세요. 리뷰·메뉴·주차·영업시간·길찾기는 지도앱에서 바로 볼 수 있어요.'),
    quick, input, summary, links,
    el('p','credit','‘내 주변’은 메뉴 이름만으로 검색해서 지도앱의 현재 위치를 써요. 위치 권한은 지도앱에서 허용해 주세요. 이 사이트는 위치 정보를 받지 않아요.')
  );
  apply(area);
  box.scrollIntoView({behavior:'smooth', block:'start'});
}
