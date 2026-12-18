/* ───────── 헬퍼 ───────── */
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function toast(msg){
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ───────── 저장 (이전 도트 버전의 도감 기록도 이어받는다) ───────── */
const SAVE_KEY = 'todayMenuV2';
let save = {got:{}, total:0};
try {
  const old = JSON.parse(localStorage.getItem('pixelGacha') || '{}');
  if (old.got) Object.keys(old.got).forEach(k => { if (DISHES.some(d => d.name === k)) save.got[k] = old.got[k]; });
  const cur = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (cur) save = Object.assign(save, cur);
} catch(e){}
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch(e){} };

/* ───────── 상태 ───────── */
const state = {mode:'meal', step:'idle', cat:null, dish:null, busy:false, shared:false};
// 탭(칸)마다 뽑는 대상이 다르다. 식사는 테마→메뉴 2단계, 디저트·안주는 한 번에 뽑는다.
const MODES = {
  meal:    {label:'메뉴',   steps:['테마','메뉴','맛집']},
  dessert: {label:'디저트', steps:['뽑기','결과','가게'], cat:'디저트', ask:'오늘의 디저트는?', btn:'🎲 디저트 뽑기'},
  snack:   {label:'안주',   steps:['뽑기','결과','안주집'], cat:'안주',   ask:'오늘의 안주는?',   btn:'🎲 안주 뽑기'}
};
const modeOf = d => d.cat === '디저트' ? 'dessert' : d.cat === '안주' ? 'snack' : 'meal';
const kind = d => MODES[modeOf(d)].label;

function setAccent(cat){
  const r = document.documentElement.style;
  r.setProperty('--accent', cat ? cat.color : '#ff6b35');
  r.setProperty('--accent-soft', cat ? cat.soft : '#fff0e8');
}
function setSteps(){
  const meal = state.mode === 'meal';
  const order = meal ? {idle:1, theme:2, dish:3, places:3} : {idle:1, dish:2, places:3};
  const cur = order[state.step];
  [1,2,3].forEach(n => {
    const li = $('st' + n);
    const done = n < cur || (n === 3 && state.step === 'places');
    li.className = done ? 'done' : n === cur ? 'on' : '';
    li.querySelector('b').textContent = done ? '✓' : n;
    li.lastChild.nodeValue = ' ' + MODES[state.mode].steps[n - 1];
  });
}
// 메뉴는 art.js 의 일러스트(SVG), 테마·기본 화면은 이모지를 보여준다.
const icon = d => Art.has(d.name) ? Art.svg(d.name) : d.emoji;
function face(emoji, name, sub, cls){
  const f = $('face'); f.className = 'face ' + (cls || '');
  const ic = $('fEmoji'); if (emoji.startsWith('<svg')) ic.innerHTML = emoji; else ic.textContent = emoji;
  $('fName').textContent = name;
  const s = $('fSub'); s.textContent = ''; if (sub instanceof Node) s.append(sub); else s.textContent = sub || '';
}
function setActions(items){
  const box = $('actions'); box.innerHTML = '';
  let row = null;
  items.forEach(i => {
    const b = el('button', 'btn ' + (i.cls || ''), i.text); b.disabled = !!i.disabled; b.onclick = i.fn;
    if (i.half){ if (!row || row.children.length >= 2){ row = el('div','row'); box.append(row); } row.append(b); }
    else { row = null; box.append(b); }
  });
}

/* ───────── 뽑기 ───────── */
// 모든 메뉴가 같은 확률이 되도록 테마는 메뉴 수에 비례해서 뽑는다.
const pickCat = () => catOf(pickOne(DISHES).cat);

async function roll(pool, render, finalItem){
  if (reduceMotion){ render(finalItem, false); return; }
  const steps = 16 + Math.floor(Math.random() * 6);
  let delay = 55;
  for (let i = 0; i < steps; i++){
    render(pickOne(pool), true);
    await sleep(delay);
    if (i > steps - 7) delay += 28;
  }
}

function idle(){
  state.step = 'idle'; state.cat = null; state.dish = null; state.busy = false; state.shared = false;
  const m = MODES[state.mode], xc = m.cat && catOf(m.cat);
  setAccent(xc || null); setSteps();
  face(xc ? xc.emoji : '🍽️', m.ask || '오늘의 메뉴는?', '버튼을 눌러 뽑아보세요');
  $('detail').style.display = 'none'; $('detail').innerHTML = '';
  $('placesBox').style.display = 'none';
  if (xc) setActions([{text:m.btn, fn:() => pullDish(xc)}]);
  else setActions([
    {text:'🎲 테마 뽑기', fn:pullCat},
    {text:'바로 메뉴 뽑기', cls:'alt', fn:pullAny}
  ]);
}

async function pullCat(){
  if (state.busy) return; state.busy = true;
  $('detail').style.display = 'none'; $('placesBox').style.display = 'none';
  setActions([{text:'뽑는 중…', disabled:true}]);
  const cat = pickCat();
  await roll(CATS, (c, spin) => { setAccent(c); face(c.emoji, c.id, '', spin ? 'spin' : ''); }, cat);
  state.busy = false; state.cat = cat; state.step = 'theme';
  setAccent(cat); setSteps();
  const n = DISHES.filter(d => d.cat === cat.id).length;
  face(cat.emoji, cat.id, `오늘의 테마! ${cat.id} 메뉴 ${n}가지 중에서 골라드릴게요`, 'land');
  setActions([
    {text:'🍴 메뉴 뽑기', fn:() => pullDish(cat)},
    {text:'테마 다시 뽑기', cls:'alt', fn:pullCat}
  ]);
}

function pullAny(){ return pullDish(pickCat(), true); }

async function pullDish(cat, anyTheme = false){
  if (state.busy) return; state.busy = true;
  $('detail').style.display = 'none'; $('placesBox').style.display = 'none';
  setActions([{text:'뽑는 중…', disabled:true}]);
  state.cat = cat; state.mode = modeOf({cat:cat.id}); syncTabs();
  const own = ALL.filter(d => d.cat === cat.id), dish = pickOne(own);
  const pool = anyTheme ? DISHES : own;   // 바로 뽑기는 전체 메뉴가 휙휙 지나가다 멈춘다
  await roll(pool, (d, spin) => { setAccent(spin ? catOf(d.cat) : cat); face(icon(d), d.name, '', spin ? 'spin' : ''); }, dish);
  state.busy = false;
  showDish(dish, {fresh:true});
}

function catTag(d){ const t = el('span','catTag', d.cat); return t; }

function showDish(d, opt = {}){
  state.mode = modeOf(d); syncTabs();
  state.step = 'dish'; state.dish = d; state.cat = catOf(d.cat); state.shared = !!opt.shared;
  setAccent(state.cat); setSteps();
  const sub = document.createElement('span'); sub.append(catTag(d), document.createElement('br'), document.createTextNode(d.desc));
  face(icon(d), d.name, sub, 'land');

  const det = $('detail'); det.innerHTML = ''; det.style.display = 'block';
  if (opt.shared) det.append(el('div','shared',`👋 친구가 뽑은 ${kind(d)}예요`));
  const meta = el('div','metaRow');
  meta.append(el('span','pill',`🔥 약 ${d.kcal}kcal`), el('span','pill',`💰 ${d.price}`));
  det.append(meta);
  const tags = el('div','metaRow'); d.tags.forEach(t => tags.append(el('span','pill tag','#' + t))); det.append(tags);

  if (opt.fresh){
    save.got[d.name] = (save.got[d.name] || 0) + 1; save.total = (save.total || 0) + 1; persist();
    renderHist(); record(d); confetti(state.cat.color);
  }

  const items = [{text:`📍 지도에서 ${placeWord(d)} 찾기`, cls:'go', fn:() => { state.step = 'places'; setSteps(); findPlaces(d); }}];
  if (opt.shared){
    items.push({text:'🎲 나도 뽑아보기', cls:'alt', fn:() => { history.replaceState(null, '', '/'); idle(); }});
  } else {
    items.push({text:'🔗 공유하기', cls:'alt', half:true, fn:() => shareDish(d)},
               {text:'🖼 카드 저장', cls:'alt', half:true, fn:() => shareCard(d)},
               {text:state.mode === 'meal' ? '같은 테마로 다시' : '다시 뽑기', cls:'alt', half:true, fn:() => pullDish(state.cat)},
               {text:'처음부터', cls:'alt', half:true, fn:idle});
  }
  setActions(items);
}

/* ───────── 공유 ───────── */
const shareUrl = d => location.origin + '/?m=' + encodeURIComponent(d.name);

async function shareDish(d){
  const data = {title:'오늘 뭐 먹지?', text:`오늘의 ${kind(d)}는 ${d.emoji} ${d.name}! ${d.desc}`, url:shareUrl(d)};
  if (navigator.share){
    try { await navigator.share(data); return; } catch(e){ if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(data.url); toast('링크를 복사했어요'); }
  catch(e){ prompt('이 링크를 복사해서 공유하세요', data.url); }
}

async function drawCard(d){
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), cat = catOf(d.cat);
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, cat.soft); g.addColorStop(1, '#ffffff');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = cat.color; x.fillRect(0, 0, 1080, 18);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const font = 'Pretendard Variable, Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  x.fillStyle = '#6b6258'; x.font = `600 44px ${font}`; x.fillText(`오늘의 ${kind(d)}는`, 540, 190);
  if (Art.has(d.name)) {
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Art.svg(d.name));
    try { await img.decode(); x.drawImage(img, 300, 210, 480, 480); } catch(e){}
  } else { x.font = '380px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillStyle = '#000'; x.fillText(d.emoji, 540, 600); }
  x.fillStyle = '#1f1b16'; x.font = `800 150px ${font}`; x.fillText(d.name, 540, 840);
  x.fillStyle = cat.color; x.font = `700 40px ${font}`; x.fillText(d.cat, 540, 910);
  x.fillStyle = '#6b6258'; x.font = `500 46px ${font}`; x.fillText(d.desc, 540, 990);
  x.font = `600 38px ${font}`; x.fillText(`약 ${d.kcal}kcal · ${d.price}`, 540, 1070);
  x.fillStyle = '#ff6b35'; x.font = `800 44px ${font}`; x.fillText('오늘 뭐 먹지?', 540, 1235);
  x.fillStyle = '#9a9082'; x.font = `500 32px ${font}`; x.fillText(location.host, 540, 1290);
  return c;
}

async function shareCard(d){
  try { if (document.fonts && document.fonts.load) await document.fonts.load('800 40px Pretendard'); } catch(e){}
  const cv = await drawCard(d);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) return toast('이미지를 만들지 못했어요');
  const file = new File([blob], `오늘의메뉴-${d.name}.png`, {type:'image/png'});
  if (navigator.canShare && navigator.canShare({files:[file]})){
    try { await navigator.share({files:[file], title:'오늘 뭐 먹지?'}); return; } catch(e){ if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('카드 이미지를 저장했어요');
}

/* ───────── 내 기록 ───────── */
function renderHist(){
  const got = Object.keys(save.got).length;
  $('histCnt').textContent = `${got}/${ALL.length}`;
  $('histSum').textContent = `지금까지 ${save.total || 0}번 뽑았고, 메뉴 ${got}가지를 만났어요.`;
  const box = $('dex'); box.innerHTML = '';
  [['🍽️ 식사', DISHES], ['🍰 디저트', EXTRAS.filter(d => d.cat === '디저트')], ['🍻 안주', EXTRAS.filter(d => d.cat === '안주')]].forEach(([title, list]) => {
    const n = list.filter(d => save.got[d.name]).length;
    box.append(el('div','dexH', `${title} ${n}/${list.length}`));
    list.forEach(d => {
      const has = save.got[d.name], c = el('div', 'cell' + (has ? '' : ' lock'));
      const e = el('span','e'); e.innerHTML = icon(d); c.append(e, document.createTextNode(has ? d.name : '???'));
      box.append(c);
    });
  });
}
$('histBtn').onclick = () => {
  const box = $('histBox'), on = box.style.display === 'none';
  box.style.display = on ? 'block' : 'none'; $('histBtn').setAttribute('aria-expanded', on);
  if (on) box.scrollIntoView({behavior:'smooth', block:'start'});
};

/* ───────── 효과 ───────── */
function confetti(color){
  if (reduceMotion) return;
  const cv = $('confetti'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const cols = [color, '#ffb703', '#ff6b35', '#3a86ff', '#06d6a0'];
  const ps = Array.from({length:70}, () => ({x:cv.width/2, y:cv.height*.4, vx:(Math.random()-.5)*14, vy:-Math.random()*12-3, s:5+Math.random()*6, c:pickOne(cols), r:Math.random()*6, l:70+Math.random()*30}));
  (function f(){
    c.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.r += .2; p.l--;
      if (p.l > 0){ c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.globalAlpha = Math.min(1, p.l/30); c.fillRect(-p.s/2, -p.s/2, p.s, p.s*.6); c.restore(); } });
    if (ps.some(p => p.l > 0)) requestAnimationFrame(f); else c.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* ───────── Supabase (선택: config.js 에 값이 있을 때만) ───────── */
const CFG = window.APP_CONFIG || {};
const sbHeaders = extra => Object.assign({apikey:CFG.SUPABASE_ANON_KEY, Authorization:'Bearer ' + CFG.SUPABASE_ANON_KEY, 'Content-Type':'application/json'}, extra);
async function record(d){
  if (!CFG.SUPABASE_URL) return;
  try {
    // rarity 컬럼은 이전 버전(등급제)의 흔적이다. 등급이 없어졌으므로 항상 'N' 으로 기록한다.
    await fetch(CFG.SUPABASE_URL + '/rest/v1/pulls', {method:'POST', headers:sbHeaders({Prefer:'return=minimal'}),
      body:JSON.stringify({category:d.cat, dish:d.name, rarity:'N'})});
    loadTop();
  } catch(e){}
}
async function loadTop(){
  if (!CFG.SUPABASE_URL) return;
  try {
    const rows = await (await fetch(CFG.SUPABASE_URL + '/rest/v1/dish_counts?select=category,dish,cnt&order=cnt.desc&limit=5', {headers:sbHeaders()})).json();
    if (!Array.isArray(rows) || !rows.length) return;
    const ol = $('topList'); ol.innerHTML = '';
    rows.forEach(r => { const li = el('li','', r.dish + ' '); li.append(el('small','', `${r.category} · ${r.cnt}회`)); ol.append(li); });
    $('top').style.display = 'block';
  } catch(e){}
}

/* ───────── 탭(식사 · 디저트 · 안주) ───────── */
function syncTabs(){
  document.querySelectorAll('.tab').forEach(t => { const on = t.dataset.mode === state.mode; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
}
document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
  if (state.busy || t.dataset.mode === state.mode) return;
  state.mode = t.dataset.mode; syncTabs(); idle();
});

/* ───────── 시작 ───────── */
$('menuCnt').textContent = ALL.length;
renderHist(); loadTop();
const shared = new URLSearchParams(location.search).get('m');
const sharedDish = shared && ALL.find(d => d.name === shared);
if (sharedDish) showDish(sharedDish, {shared:true}); else idle();
