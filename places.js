/* ───────── 근처 맛집 찾기 (카카오 로컬/길찾기 API) ─────────
   app.js 의 전역(el, $)을 사용한다. 외부 텍스트는 전부 textContent 로만 넣는다. */
const MODES = [
  {id:'walk',    label:'🚶 도보',     api:'walk',    speed:4.8, detour:1.25, add:0},
  {id:'transit', label:'🚌 대중교통', api:'transit', speed:22,  detour:1.3,  add:8},
  {id:'bike',    label:'🚲 자전거',   api:'bike',    speed:13,  detour:1.25, add:1},
  // 씽씽이는 경로 API가 없어서 자전거 경로의 거리에 평균 속도를 적용해 계산한다.
  {id:'scooter', label:'🛴 씽씽이',   api:'bike',    speed:17,  detour:1.2,  add:1, viaBike:true},
  {id:'car',     label:'🚗 자차',     api:'car',     speed:24,  detour:1.35, add:5}
];
const placeState = {data:null, mode:'walk', routes:{}, dish:null};

function distKm(a, b){
  const r = x => x*Math.PI/180, dLat = r(b.lat-a.lat), dLng = r(b.lng-a.lng);
  const h = Math.sin(dLat/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLng/2)**2;
  return 6371*2*Math.asin(Math.sqrt(h));
}
function estimate(m, km){ return Math.max(1, Math.round(km*m.detour/m.speed*60 + m.add)); }
function fmtMin(min){ return min < 60 ? min + '분' : Math.floor(min/60) + '시간' + (min%60 ? ' ' + (min%60) + '분' : ''); }
function fmtDist(km){ return km < 1 ? Math.round(km*100)*10 + 'm' : km.toFixed(1) + 'km'; }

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
  if (data.mock) box.append(el('p','mockNote','⚠️ 샘플 데이터예요. 카카오 API 키를 연결하면 입력한 동네의 실제 가게가 나옵니다.'));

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
  box.append(again, el('p','credit','장소 정보 © Kakao. 리뷰·메뉴·주차·영업시간은 카카오맵에서 확인해 주세요. 이동시간은 선택한 동네 중심에서 출발하는 기준이고, 경로를 못 구하면 거리 기반 추정값이 표시됩니다. 씽씽이는 자전거 경로 거리에 평균 속도를 적용한 값입니다.'));
}

/* 선택한 이동수단의 시간·거리. 실제 경로가 있으면 그걸, 없으면 직선거리 기반 추정값 */
function timeInfo(p){
  const m = MODES.find(x => x.id === placeState.mode);
  const real = placeState.routes[p.id + ':' + m.api];
  if (real && !real.unavailable){
    if (m.viaBike && real.meters) return {min:Math.max(1, Math.round(real.meters/1000/m.speed*60 + m.add)), km:real.meters/1000, tag:'경로 거리 기준'};
    if (!m.viaBike) return {min:real.minutes, km:real.meters ? real.meters/1000 : distKm(placeState.data.origin, p), tag:'경로 기준'};
  }
  const km = distKm(placeState.data.origin, p);
  return {min:estimate(m, km), km, tag:'추정'};
}

function fillTime(box, t){
  box.innerHTML = '';
  box.append(el('b','', fmtMin(t.min)), el('span','', ` · ${fmtDist(t.km)} · ${t.tag}`));
}

function placeCard(p, i){
  const card = el('article','place');
  card.dataset.id = p.id;

  const head = el('div','pHead');
  head.append(el('span','rank', '#' + (i+1)), el('strong','pName', p.name));
  card.append(head);
  if (p.type) card.append(el('p','pMeta', p.type));

  const time = el('div','pTime'); fillTime(time, timeInfo(p)); card.append(time);
  if (p.address) card.append(el('p','pAddr', p.address));

  const links = el('div','row');
  if (/^https:\/\/(place\.)?map\.kakao\.com\//.test(p.mapsUrl || '')){
    const a = el('a','btn alt linkBtn','🗺 카카오맵 (리뷰·메뉴·주차)'); a.href = p.mapsUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; links.append(a);
  }
  if (p.phone){ const a = el('a','btn alt linkBtn','📞 전화'); a.href = 'tel:' + p.phone.replace(/[^0-9+]/g,''); links.append(a); }
  if (links.children.length) card.append(links);
  return card;
}

/* 선택한 이동수단의 실제 경로를 가져와 카드의 시간만 갱신한다 */
async function loadRoutes(){
  const {data} = placeState, m = MODES.find(x => x.id === placeState.mode);
  if (!data || data.mock) return;
  await Promise.all(data.places.map(async p => {
    const k = p.id + ':' + m.api;
    if (!placeState.routes[k]){
      try {
        const u = `/api/route?mode=${m.api}&lat=${data.origin.lat}&lng=${data.origin.lng}&dlat=${p.lat}&dlng=${p.lng}`;
        placeState.routes[k] = await (await fetch(u)).json();
      } catch(e){ placeState.routes[k] = {unavailable:true}; }
    }
    if (placeState.mode !== m.id) return;
    const card = document.querySelector(`#placesBox .place[data-id="${CSS.escape(p.id)}"]`);
    if (card) fillTime(card.querySelector('.pTime'), timeInfo(p));
  }));
}
