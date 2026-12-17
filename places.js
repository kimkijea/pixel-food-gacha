/* ───────── 근처 맛집 찾기 ─────────
   index.html 의 전역(el, $, lastDish)을 그대로 사용한다. 외부 텍스트는 전부 textContent 로만 넣는다. */
const MODES = [
  {id:'walk',    label:'🚶 도보',     speed:4.8, detour:1.25, add:0},
  {id:'transit', label:'🚌 대중교통', speed:22,  detour:1.3,  add:8},
  {id:'bike',    label:'🚲 자전거',   speed:13,  detour:1.25, add:1},
  {id:'scooter', label:'🛴 씽씽이',   speed:17,  detour:1.2,  add:1, estOnly:true},
  {id:'car',     label:'🚗 자차',     speed:24,  detour:1.35, add:5}
];
const PARKING_LABEL = {
  freeParkingLot:'무료 주차장', paidParkingLot:'유료 주차장', freeStreetParking:'무료 노상주차',
  paidStreetParking:'유료 노상주차', valetParking:'발렛파킹', freeGarageParking:'무료 주차타워', paidGarageParking:'유료 주차타워'
};
const placeState = {data:null, mode:'walk', routes:{}, dish:null};

function distKm(a, b){
  const r = x => x*Math.PI/180, dLat = r(b.lat-a.lat), dLng = r(b.lng-a.lng);
  const h = Math.sin(dLat/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLng/2)**2;
  return 6371*2*Math.asin(Math.sqrt(h));
}
function estimate(mode, km){
  const m = MODES.find(x => x.id === mode);
  return Math.max(1, Math.round(km*m.detour/m.speed*60 + m.add));
}
function fmtMin(min){ return min < 60 ? min + '분' : Math.floor(min/60) + '시간' + (min%60 ? ' ' + (min%60) + '분' : ''); }
function fmtDist(km){ return km < 1 ? Math.round(km*100)*10 + 'm' : km.toFixed(1) + 'km'; }
function won(n){ return n == null ? '' : n === 0 ? '무료' : '₩'.repeat(n); }
function stars(r){ return '★'.repeat(Math.round(r)) + '☆'.repeat(5-Math.round(r)); }

const AREA_KEY = 'pixelFoodArea';
const QUICK_AREAS = ['강남역','홍대입구','서울역','잠실','판교역','수원역','해운대','서면','동성로','대전역'];
const savedArea = () => { try { return localStorage.getItem(AREA_KEY) || ''; } catch(e){ return ''; } };

async function findPlaces(dish, opt={}){
  placeState.dish = dish; placeState.routes = {};
  const area = (opt.area || '').trim();
  if (!area) return askArea(dish, '어느 동네에서 먹을까요? 역 이름이나 동네를 골라 주세요.');
  try { localStorage.setItem(AREA_KEY, area); } catch(e){}

  const box = $('placesBox');
  box.style.display = 'block'; box.innerHTML = '';
  box.append(el('h2','',`📍 ${area} 근처 ${dish.name} 맛집 찾는 중…`));
  box.scrollIntoView({behavior:'smooth', block:'start'});
  try {
    const r = await fetch('/api/places?q=' + encodeURIComponent(dish.name) + '&area=' + encodeURIComponent(area)), data = await r.json();
    if (!r.ok) return askArea(dish, data.error || '맛집을 찾지 못했어요.');
    data.area = area; placeState.data = data; renderPlaces(); loadRoutes();
  } catch(e){ askArea(dish, '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
}

function askArea(dish, msg){
  const box = $('placesBox'); box.style.display = 'block'; box.innerHTML = '';
  const input = el('input','areaInput'); input.placeholder = '예: 강남역, 홍대입구, 해운대'; input.maxLength = 40; input.value = savedArea();
  const go = el('button','btn go','🔍 이 동네에서 찾기'); go.onclick = () => findPlaces(dish, {area:input.value});
  input.onkeydown = e => { if (e.key === 'Enter') go.click(); };
  const quick = el('div','modes');
  QUICK_AREAS.forEach(a => { const b = el('button','modeBtn', a); b.onclick = () => findPlaces(dish, {area:a}); quick.appendChild(b); });
  box.append(el('h2','','📍 ' + dish.name + ' 맛집'), el('p','lead',msg), quick, input, go);
  box.scrollIntoView({behavior:'smooth', block:'start'});
}

function renderPlaces(){
  const {data} = placeState, box = $('placesBox'); box.innerHTML = '';
  box.append(el('h2','',`📍 ${data.area || ''} 근처 ${data.query} 맛집`));
  if (data.mock) box.append(el('p','mockNote','⚠️ 샘플 데이터예요. 지도 API 키를 연결하면 입력한 동네의 실제 가게가 나옵니다.'));

  const tabs = el('div','modes');
  MODES.forEach(m => {
    const b = el('button','modeBtn' + (m.id === placeState.mode ? ' on' : ''), m.label);
    b.onclick = () => { placeState.mode = m.id; renderPlaces(); loadRoutes(); };
    tabs.appendChild(b);
  });
  box.append(tabs);

  if (!data.places.length) box.append(el('p','lead','근처에서 찾지 못했어요. 다른 동네로 찾아볼까요?'));
  data.places.forEach((p, i) => box.append(placeCard(p, i)));

  const again = el('button','btn alt','🔄 다른 동네에서 찾기'); again.onclick = () => askArea(placeState.dish, '다른 동네를 골라 주세요.');
  box.append(again, el('p','credit','리뷰·별점·편의 정보 © Google Maps. 영업 정보는 방문 전에 확인해 주세요. 이동시간은 선택한 동네 중심에서 출발 기준이며, 도보·자전거·대중교통은 경로 기준(불가 시 추정), 씽씽이·자차는 대부분 추정입니다.'));
}

function timeInfo(p){
  const mode = placeState.mode, km = distKm(placeState.data.origin, p);
  const real = placeState.routes[p.id + ':' + mode];
  if (real && !real.unavailable) return {min:real.minutes, tag:'경로 기준', km};
  return {min:estimate(mode, km), tag:'추정', km};
}

function placeCard(p, i){
  const card = el('article','place'), t = timeInfo(p);
  card.dataset.id = p.id;

  const head = el('div','pHead');
  head.append(el('span','rank', '#' + (i+1)), el('strong','pName', p.name));
  card.append(head);

  const meta = el('p','pMeta');
  meta.textContent = [p.type, won(p.price), p.openNow === true ? '영업 중' : p.openNow === false ? '영업 종료' : ''].filter(Boolean).join(' · ');
  card.append(meta);
  if (p.rating) card.append(el('p','pRate', `${p.rating.toFixed(1)} ${stars(p.rating)} (${p.ratingCount.toLocaleString()}개 리뷰)`));

  const time = el('div','pTime');
  time.append(el('b','', fmtMin(t.min)), el('span','', ` · ${fmtDist(t.km)} · ${t.tag}`));
  card.append(time);

  if (p.summary) card.append(el('p','pSum', p.summary));
  if (p.address) card.append(el('p','pAddr', p.address));

  const c = p.convenience, chips = el('div','chips');
  const chip = (txt, on) => chips.append(el('span','chip' + (on ? ' on' : ' off'), txt));
  if (!c.parkingKnown) chip('🅿️ 주차 정보 없음', false);
  else if (c.parking.length) chip('🅿️ ' + c.parking.map(k => PARKING_LABEL[k] || k).join(' · '), true);
  else chip('🅿️ 주차 불가', false);
  [['takeout','포장'],['delivery','배달'],['dineIn','매장 식사'],['reservable','예약 가능'],
   ['goodForGroups','단체 가능'],['goodForChildren','아이 동반'],['restroom','화장실'],['wheelchair','휠체어 출입']]
    .forEach(([k,l]) => { if (c[k] === true) chip(l, true); });
  card.append(chips);

  if (p.reviews.length){
    const d = el('details','rev'); d.append(el('summary','', `💬 리뷰 ${p.reviews.length}개 보기`));
    p.reviews.forEach(r => {
      const li = el('p','revItem');
      li.append(el('b','', `${r.author || '익명'} ${'★'.repeat(r.rating||0)}`), el('span','rwhen', r.when ? ' · ' + r.when : ''), document.createElement('br'), document.createTextNode(r.text));
      d.append(li);
    });
    card.append(d);
  }
  if (p.hours && p.hours.length){
    const d = el('details','rev'); d.append(el('summary','','🕘 영업시간'));
    p.hours.forEach(h => d.append(el('p','revItem', h)));
    card.append(d);
  }

  const links = el('div','row');
  if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps|^https:\/\/maps\.google/.test(p.mapsUrl)){
    const a = el('a','btn alt linkBtn','🗺 지도 · 메뉴 · 사진'); a.href = p.mapsUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; links.append(a);
  }
  if (p.phone){ const a = el('a','btn alt linkBtn','📞 전화'); a.href = 'tel:' + p.phone.replace(/[^0-9+]/g,''); links.append(a); }
  if (links.children.length) card.append(links);
  return card;
}

/* 선택한 이동수단의 실제 경로 시간을 가져와 카드의 시간만 갱신한다 */
async function loadRoutes(){
  const {data, mode} = placeState, m = MODES.find(x => x.id === mode);
  if (!data || data.mock || m.estOnly) return;
  await Promise.all(data.places.map(async p => {
    const k = p.id + ':' + mode;
    if (placeState.routes[k]) return;
    try {
      const u = `/api/route?mode=${mode}&lat=${data.origin.lat}&lng=${data.origin.lng}&dlat=${p.lat}&dlng=${p.lng}`;
      placeState.routes[k] = await (await fetch(u)).json();
    } catch(e){ placeState.routes[k] = {unavailable:true}; }
    if (placeState.mode !== mode) return;
    const card = document.querySelector(`#placesBox .place[data-id="${CSS.escape(p.id)}"]`);
    if (!card) return;
    const t = timeInfo(p), box = card.querySelector('.pTime'); box.innerHTML = '';
    box.append(el('b','', fmtMin(t.min)), el('span','', ` · ${fmtDist(t.km)} · ${t.tag}`));
  }));
}
