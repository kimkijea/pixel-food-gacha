// 비용 보호용 가벼운 장치. 서버리스 인스턴스 메모리 기반이라 "완벽한 차단"이 아니라 남용을 줄이는 용도다.
// 진짜 상한은 Google Cloud 의 일일 쿼터·예산 알림으로 반드시 따로 걸어야 한다.
const buckets = new Map();
const cache = new Map();

function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || 'unknown';
}

// 같은 사이트의 화면에서 온 호출만 허용 (브라우저는 Sec-Fetch-Site / Referer 를 자동으로 보낸다)
function sameSite(req) {
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin';
  const ref = req.headers.referer || req.headers.origin;
  if (!ref) return false;
  try { return new URL(ref).host === req.headers.host; } catch (e) { return false; }
}

// 분당 호출 제한. 넘으면 true
function limited(req, name, max, windowMs = 60000) {
  const k = name + ':' + clientIp(req), now = Date.now();
  let b = buckets.get(k);
  if (!b || now - b.t > windowMs) { b = { t: now, n: 0 }; buckets.set(k, b); }
  if (buckets.size > 5000) for (const [key, v] of buckets) if (now - v.t > windowMs) buckets.delete(key);
  return ++b.n > max;
}

function cacheGet(k) {
  const e = cache.get(k);
  if (!e) return null;
  if (e.exp < Date.now()) { cache.delete(k); return null; }
  return e.v;
}
function cacheSet(k, v, ttlMs) {
  if (cache.size >= 500) cache.delete(cache.keys().next().value);
  cache.set(k, { v, exp: Date.now() + ttlMs });
}

// 통과하면 true, 막았으면 응답까지 끝내고 false
function guard(req, res, name, max) {
  if (!sameSite(req)) { res.status(403).json({ error: '허용되지 않은 요청입니다.' }); return false; }
  if (limited(req, name, max)) { res.setHeader('Retry-After', '60'); res.status(429).json({ error: '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.' }); return false; }
  return true;
}

module.exports = { guard, cacheGet, cacheSet };
