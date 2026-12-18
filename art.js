/* ───────── 메뉴 일러스트 (SVG, 코드로 그림) ─────────
   그릇 + 재료 부품을 조합해서 메뉴마다 실제 음식과 비슷한 색·모양으로 그린다. 위에서 본 시점이 기본.
   Art.svg(메뉴이름) → <svg> 문자열, Art.has(메뉴이름) → 그림이 있는지 */
const Art = (() => {
  /* ── 도구 ── */
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const f = n => +n.toFixed(1);
  const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16); const g = v => Math.max(0, Math.min(255, Math.round(v + a * (a < 0 ? v : 255 - v)))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(g).map(v => v.toString(16).padStart(2, '0')).join(''); };
  const C = (x, y, r, fill, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const E = (x, y, rx, ry, fill, rot = 0, ex = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" ${ex}/>`;
  const R = (x, y, w, h, r, fill, rot = 0, ex = '') => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const S = (d, stroke, w, ex = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  const shadow = (y = 168, rx = 72) => E(100, y, rx, 10, 'rgba(60,40,20,.16)');

  function scatter(r, n, R0, minD = 9, cx = 100, cy = 100) {
    const pts = []; let tries = 0;
    while (pts.length < n && tries++ < n * 60) {
      const a = r() * 6.2832, d = Math.sqrt(r()) * R0, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= minD * minD)) pts.push([x, y]);
    }
    return pts;
  }

  /* ── 그릇 ── */
  function vessel(kind, rim, inner) {
    let s = shadow();
    if (kind === 'plate') return s + C(100, 100, 88, '#ffffff') + C(100, 100, 88, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(100, 100, 72, inner || '#f7f3ea');
    if (kind === 'pot') s += R(16, 100, 28, 14, 6, shade(rim, -.15)) + R(184, 100, 28, 14, 6, shade(rim, -.15));
    s += C(100, 100, 84, rim) + C(100, 100, 77, shade(rim, .14)) + C(100, 100, 70, inner);
    return s;
  }

  /* ── 재료 조각 ── */
  function piece(k, c, x, y, r) {
    const rot = r() * 180;
    switch (k) {
      case 'dots': return C(x, y, 2 + r() * 1.8, c);
      case 'rings': return C(x, y, 3.3, 'none', `stroke="${c}" stroke-width="1.9"`);
      case 'chunks': return R(x, y, 13, 9, 3, c, rot) + R(x - 1, y - 1.5, 7, 3, 1.5, shade(c, .28), rot);
      case 'leaf': return E(x, y, 9, 4, c, rot) + E(x, y, 7, .9, shade(c, -.22), rot);
      case 'slice': return R(x, y, 20, 11, 4, c, rot) + R(x, y, 14, 5, 2, shade(c, .28), rot);
      case 'tofu': return R(x, y, 13, 13, 3, c, rot) + R(x - 1, y - 1, 8, 8, 2, shade(c, .35), rot);
      case 'egg': return E(x, y, 11, 8.5, '#fffaf0', rot) + C(x + 1, y, 4.4, '#f2a826');
      case 'round': return C(x, y, 6.5, c) + C(x - 1, y - 1, 3.6, shade(c, .3));
      case 'bone': { const dx = Math.cos(rot * .01745) * 11, dy = Math.sin(rot * .01745) * 11; return E(x, y, 12, 4.6, '#eddcb8', rot) + C(x + dx, y + dy, 4.2, '#f7ecd0') + C(x - dx, y - dy, 4.2, '#f7ecd0'); }
      case 'fishcake': return C(x, y, 7.5, '#fff1e4') + S(`M${f(x - 4.5)} ${f(y)} A4.5 4.5 0 1 1 ${f(x + 4.5)} ${f(y)}`, '#ee7e9a', 2.4);
      case 'tentacle': return S(`M${f(x - 11)} ${f(y + 5)} Q${f(x - 3)} ${f(y - 11)} ${f(x + 4)} ${f(y)} T${f(x + 13)} ${f(y - 3)}`, c, 4.6) + S(`M${f(x - 11)} ${f(y + 5)} Q${f(x - 3)} ${f(y - 11)} ${f(x + 4)} ${f(y)}`, shade(c, .35), 1.4);
      case 'mush': return E(x, y, 7, 5.5, c, rot) + C(x, y, 2.6, shade(c, -.15));
      case 'shrimp': return S(`M${f(x - 9)} ${f(y + 4)} Q${f(x - 8)} ${f(y - 10)} ${f(x + 3)} ${f(y - 7)} Q${f(x + 10)} ${f(y - 3)} ${f(x + 6)} ${f(y + 4)}`, c, 6) + S(`M${f(x - 7)} ${f(y + 1)} Q${f(x - 5)} ${f(y - 8)} ${f(x + 3)} ${f(y - 5)}`, shade(c, .35), 1.8);
      case 'strip': return S(`M${f(x - 8)} ${f(y)} Q${f(x)} ${f(y - 5)} ${f(x + 8)} ${f(y)}`, c, 2.6, `transform="rotate(${f(rot)} ${f(x)} ${f(y)})"`);
      case 'ice': return R(x, y, 10, 10, 2, 'rgba(255,255,255,.75)', rot, 'stroke="#cfe6ee" stroke-width="1"');
      case 'sausage': return C(x, y, 6.5, c) + C(x, y, 4, shade(c, .22)) + C(x - 1.4, y - 1.4, 1.2, shade(c, .5));
      case 'clam': return E(x, y, 8, 6.5, c, rot) + S(`M${f(x - 5)} ${f(y)} Q${f(x)} ${f(y - 4)} ${f(x + 5)} ${f(y)}`, shade(c, .3), 1.2);
      case 'potato': return E(x, y, 8, 6.5, c, rot) + E(x - 1.5, y - 1.5, 4.5, 3, shade(c, .3), rot);
      default: return C(x, y, 3, c);
    }
  }
  function tops(list, r, R0 = 56, cx = 100, cy = 100) {
    let out = '';
    (list || []).forEach(([k, c, n]) => { scatter(r, n, R0, k === 'bone' || k === 'tentacle' ? 19 : 10, cx, cy).forEach(([x, y]) => { out += piece(k, c, x, y, r); }); });
    return out;
  }
  function swirl(cx, cy, R0, color, w, r) {
    let s = '';
    for (let i = 0; i < 7; i++) {
      const rad = R0 - i * (R0 / 8), ox = (r() - .5) * 5, oy = (r() - .5) * 5;
      s += S(`M${f(cx - rad + ox)} ${f(cy + oy)} A${f(rad)} ${f(rad)} 0 1 1 ${f(cx + rad + ox)} ${f(cy + oy)} A${f(rad)} ${f(rad)} 0 1 1 ${f(cx - rad + ox)} ${f(cy + oy)}`, i % 2 ? shade(color, -.1) : color, w);
    }
    for (let i = 0; i < 4; i++) s += S(`M${f(cx - R0 * .8)} ${f(cy + (i - 1.5) * 12)} Q${f(cx)} ${f(cy + (i - 1.5) * 12 - 10 + r() * 8)} ${f(cx + R0 * .8)} ${f(cy + (i - 1.5) * 12)}`, shade(color, .12), w * .7);
    return s;
  }
  const gloss = () => S('M42 78 A60 60 0 0 1 82 44', 'rgba(255,255,255,.4)', 5);

  /* ── 템플릿 ── */
  const T = {};

  // 국·찌개·탕: 그릇 + 국물 + 건더기
  T.soup = (p, r) => vessel(p.v || 'pot', p.rim || '#3a3a44', p.broth) + (p.noodle ? swirl(100, 100, 40, p.noodle, 4, r) : '') + tops(p.top, r, p.R || 54) + gloss();

  // 면 요리
  T.noodle = (p, r) => {
    let s = vessel('bowl', p.rim || '#f5f1e8', p.broth || p.sauceBase || '#f5ecd5');
    s += swirl(100, 100, p.dry ? 46 : 44, p.noodle, p.w || 4.4, r);
    if (p.dollop) s += E(100, 98, 27, 20, p.dollop) + E(96, 91, 13, 6, shade(p.dollop, .3));
    const n = (p.ring || []).length;
    (p.ring || []).forEach(([k, c], i) => { const a = (i / n) * 6.2832 + .4, x = 100 + Math.cos(a) * 49, y = 100 + Math.sin(a) * 49; s += piece(k, c, x, y, r); });
    s += tops(p.top, r, 56);
    return s + gloss();
  };

  // 밥 요리
  T.rice = (p, r) => {
    const mode = p.mode || 'donburi';
    if (mode === 'bibim') {
      let s = vessel('pot', '#4a3328', '#fffaf0') + C(100, 100, 62, '#fffaf0');
      ['#6aa84f', '#f08a2a', '#f2e6c0', '#7a4a2a', '#e8d85a', '#4a3a2a'].forEach((c, i) => {
        const a = (i / 6) * 6.2832 - 1.2, x = 100 + Math.cos(a) * 40, y = 100 + Math.sin(a) * 40;
        s += E(x, y, 15, 11, c, a * 57.3);
        for (let k = 0; k < 4; k++) s += S(`M${f(x - 9 + k * 5)} ${f(y - 5)} l2 10`, shade(c, k % 2 ? .25 : -.18), 1.5);
      });
      return s + C(100, 100, 15, '#fffaf0') + C(100, 100, 8, '#f2a826') + C(113, 112, 6.5, '#d9382b') + gloss();
    }
    if (mode === 'curry') {
      let s = vessel('plate') + C(100, 100, 64, p.curry);
      s += P('M100 36 A64 64 0 0 0 100 164 Q112 134 100 100 Q88 70 100 36Z', '#fffaf0');
      s += S('M100 36 Q112 70 100 100 Q88 134 100 164', shade(p.curry, -.15), 2);
      scatter(r, 40, 26, 3, 74, 100).forEach(([x, y]) => { s += E(x, y, 1.5, 1, '#e7dcc0'); });
      scatter(r, p.n || 5, 26, 14, 134, 100).forEach(([x, y], i) => { s += piece(i % 3 === 0 ? 'chunks' : i % 3 === 1 ? 'potato' : 'round', i % 3 === 0 ? p.meat : i % 3 === 1 ? '#e2c27a' : '#f08a2a', x, y, r); });
      return s + (p.extra || '');
    }
    if (mode === 'fried') {
      let s = vessel('bowl', p.rim || '#f5f1e8', p.color || '#f2d27a') + C(100, 100, 60, p.color || '#f2d27a');
      scatter(r, 70, 56, 3).forEach(([x, y], i) => { s += C(x, y, 2.2, p.speck[i % p.speck.length]); });
      if (p.egg) s += E(112, 92, 20, 15, '#fffaf0', 20) + C(113, 92, 8, '#f2a826') + C(110, 89, 2.4, '#fff3c0');
      s += tops(p.top, r, 52);
      return s + gloss();
    }
    if (mode === 'creamy') {
      let s = vessel('plate') + C(100, 100, 62, p.color || '#f4e2b0');
      scatter(r, 90, 58, 3).forEach(([x, y]) => { s += E(x, y, 3, 1.5, '#fff7dc', r() * 180); });
      return s + tops(p.top, r, 50) + C(100, 100, 62, 'none', 'stroke="#e6cf94" stroke-width="2"');
    }
    // 덮밥
    let s = vessel('bowl', p.rim || '#2f4a6e', '#f3efe6') + C(100, 100, 62, '#fffaf0');
    const piecesRing = (n, rad, off, sz) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + off, x = 100 + Math.cos(a) * rad, y = 100 + Math.sin(a) * rad, c = p.pieces[i % p.pieces.length];
        if (p.shape === 'fry') s += E(x, y, sz * .62, sz * .42, c, a * 57.3 + 90) + E(x - 1, y - 1.5, sz * .35, sz * .2, shade(c, .3), a * 57.3 + 90);
        else s += R(x, y, sz, sz * .56, 5, c, a * 57.3 + 90) + R(x, y, sz * .7, sz * .22, 2, shade(c, .3), a * 57.3 + 90);
      }
    };
    piecesRing(p.n || 8, 40, .3, 25); piecesRing(Math.max(4, (p.n || 8) - 3), 20, 1, 22);
    if (p.center === 'egg') s += C(100, 100, 11, '#fffaf0') + C(100, 100, 6.5, '#f2a826');
    if (p.center === 'ikura') scatter(r, 9, 12, 5).forEach(([x, y]) => { s += C(x, y, 3.4, '#e8402a') + C(x - 1, y - 1, 1, '#ffb59a'); });
    if (p.center === 'ginger') s += S('M92 100 q8 -8 16 0 M94 106 q6 -6 12 0', '#d9382b', 3);
    if (p.dots) scatter(r, 14, 50, 6).forEach(([x, y]) => { s += C(x, y, 1.8, p.dots); });
    return s + gloss();
  };

  // 접시 위 고기류 (구이·볶음·조림)
  T.grill = (p, r) => {
    let s = vessel('plate');
    [[64, 56, -20], [100, 48, 5], [136, 56, 25]].forEach(([x, y, a]) => { s += E(x, y, 22, 11, p.leaf || '#7cc24a', a) + E(x, y, 18, 8, shade(p.leaf || '#7cc24a', .2), a); });
    const pos = [[66, 96], [100, 90], [134, 96], [78, 122], [112, 118], [144, 124], [92, 146], [124, 146]];
    pos.slice(0, p.n || 7).forEach(([x, y], i) => {
      const a = (r() - .5) * 40, c = p.meat;
      if (p.shape === 'blob') s += E(x, y, 15, 11, c, a) + E(x - 2, y - 3, 9, 5, shade(c, .22), a) + (p.dotsOn ? C(x + 3, y + 2, 1.6, p.dotsOn) : '');
      else if (p.shape === 'curl') s += C(x, y, 10, p.meat) + C(x, y, 5.5, shade(p.meat, .25)) + C(x, y, 2.2, shade(p.meat, -.12));
      else {
        s += R(x, y, 30, 16, 5, c, a);
        if (p.stripes) s += R(x, y - 3, 26, 3, 1.5, p.stripes, a) + R(x, y + 3, 26, 3, 1.5, p.stripes, a);
        else s += R(x - 2, y - 2, 20, 5, 2.5, shade(c, .25), a);
      }
    });
    s += tops(p.top, r, 62);
    return s;
  };

  // 튀김 조각 모양 (치킨=닭다리, 윙, 너겟, 링, 새우, 치즈볼 …)
  const fshape = (k, x, y, a, c, p) => {
    const d = shade(c, -.25), l = shade(c, .3), bone = '#f3e6c8', g = t => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">${t}</g>`, st = `stroke="${d}" stroke-width="1.4"`;
    switch (k) {
      case 'drum': return g(P(`M${f(x - 20)} ${f(y)} Q${f(x - 20)} ${f(y - 15)} ${f(x)} ${f(y - 14)} Q${f(x + 14)} ${f(y - 12)} ${f(x + 22)} ${f(y - 3)} L${f(x + 22)} ${f(y + 3)} Q${f(x + 14)} ${f(y + 12)} ${f(x)} ${f(y + 14)} Q${f(x - 20)} ${f(y + 15)} ${f(x - 20)} ${f(y)}Z`, c, st) + R(x + 25, y, 10, 5, 2.5, bone) + C(x + 31, y - 3, 3.6, bone) + C(x + 31, y + 3, 3.6, bone) + E(x - 6, y - 6, 11, 4, l) + S(`M${f(x - 12)} ${f(y + 6)} q6 5 14 3`, d, 1.8));
      case 'wing': return g(P(`M${f(x - 16)} ${f(y + 6)} Q${f(x - 18)} ${f(y - 12)} ${f(x)} ${f(y - 12)} Q${f(x + 10)} ${f(y - 12)} ${f(x + 16)} ${f(y - 4)} L${f(x + 22)} ${f(y - 4)} L${f(x + 22)} ${f(y + 1)} L${f(x + 14)} ${f(y + 4)} Q${f(x + 6)} ${f(y + 14)} ${f(x - 6)} ${f(y + 12)} Q${f(x - 14)} ${f(y + 12)} ${f(x - 16)} ${f(y + 6)}Z`, c, st) + C(x + 25, y - 2, 3.4, bone) + E(x - 4, y - 5, 9, 3.4, l));
      case 'nugget': return g(R(x, y, 28, 22, 9, c, 0, st) + R(x - 3, y - 4, 16, 5, 2.5, l) + C(x + 6, y + 4, 1.4, d) + C(x - 6, y + 5, 1.2, d));
      case 'ring': return C(x, y, 13, 'none', `stroke="${d}" stroke-width="11"`) + C(x, y, 13, 'none', `stroke="${c}" stroke-width="9"`) + C(x - 1, y - 2, 13, 'none', `stroke="${l}" stroke-width="2.4" stroke-dasharray="14 70" opacity=".8"`);
      case 'shrimp': { const pth = `M${f(x - 16)} ${f(y + 8)} Q${f(x - 18)} ${f(y - 12)} ${f(x)} ${f(y - 12)} Q${f(x + 14)} ${f(y - 10)} ${f(x + 12)} ${f(y + 4)}`;
        return g(S(pth, d, 15) + S(pth, c, 12) + S(pth, l, 3) + P(`M${f(x + 12)} ${f(y + 4)} L${f(x + 22)} ${f(y + 14)} L${f(x + 8)} ${f(y + 14)}Z`, '#e8603a') + [-10, -4, 2].map(o => S(`M${f(x + o)} ${f(y - 12)} l2 8`, d, 1.4)).join('')); }
      case 'ball': return C(x, y, 13, c, st) + C(x - 4, y - 4, 6, l) + S(`M${f(x + 8)} ${f(y + 9)} q7 7 -2 15`, '#f6d24a', 3.4);
      case 'slab': return g(R(x, y, 36, 16, 6, c, 0, st) + R(x, y - 3, 28, 5, 2, l) + (p.glaze ? S(`M${f(x - 12)} ${f(y + 3)} q6 -4 12 0 t12 0`, p.glaze, 2) : ''));
      case 'fillet': return g(R(x, y, 48, 22, 10, c, 0, st) + R(x - 4, y - 5, 30, 6, 3, l) + C(x + 12, y + 4, 1.6, d) + C(x - 12, y + 5, 1.4, d));
      case 'wedge': return g(P(`M${f(x - 19)} ${f(y + 4)} Q${f(x)} ${f(y - 20)} ${f(x + 19)} ${f(y + 4)} Z`, c, st) + S(`M${f(x - 19)} ${f(y + 4)} Q${f(x)} ${f(y - 20)} ${f(x + 19)} ${f(y + 4)}`, '#a8662a', 3) + E(x, y - 2, 10, 3, l));
      case 'cube': return g(R(x, y, 20, 20, 5, c, 0, st) + R(x - 2, y - 3, 10, 6, 2, l));
      case 'bar': return g(R(x, y, 32, 13, 6, c, 0, st) + [-8, 0, 8].map(o => S(`M${f(x + o)} ${f(y - 5)} l3 10`, d, 1.6)).join(''));
      case 'feet': return g(E(x, y + 4, 12, 9, c) + [-1, 0, 1].map(k => S(`M${f(x + k * 5)} ${f(y - 2)} L${f(x + k * 10)} ${f(y - 15)}`, c, 4.6) + C(x + k * 10, y - 16, 2, bone)).join('') + E(x - 3, y + 1, 6, 3, l));
      default: return E(x, y, 15, 11, c, a) + E(x - 2, y - 3, 9, 5, l, a) + C(x + 5, y + 3, 4.5, shade(c, -.1)) + C(x - 6, y + 3, 3.6, shade(c, .08)) + (p.glaze ? S(`M${f(x - 8)} ${f(y + 2)} q6 -8 14 -2`, p.glaze, 2.2) : '');
    }
  };

  // 튀김류 (치킨·탕수육·튀김)
  T.fried = (p, r) => {
    let s = vessel('plate');
    if (p.sauce) s += E(100, 104, 62, 50, p.sauce, 0, 'opacity=".75"');
    scatter(r, p.n || 9, 54, p.minD || 20).forEach(([x, y], i) => {
      const a = r() * 180, c = p.colors ? p.colors[i % p.colors.length] : p.color;
      s += fshape(p.shape === 'mix' ? ['bar', 'ring', 'blob', 'bar', 'cube'][i % 5] : (p.shape || 'blob'), x, y, a, c, p);
    });
    if (p.dip) s += C(152, 152, 15, '#fff') + C(152, 152, 15, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(152, 152, 10.5, p.dip) + C(149, 149, 3.2, 'rgba(255,255,255,.4)');
    if (p.sesame) scatter(r, 22, 56, 3).forEach(([x, y]) => { s += E(x, y, 1.8, 1.1, p.sesame, r() * 180); });
    s += tops(p.top, r, 60);
    return s;
  };

  // 돈카츠·보쌈·족발처럼 썰어 부채꼴로 놓는 요리
  T.fan = (p, r) => {
    let s = vessel('plate');
    s += E(100, 142, 50, 14, p.bed || '#cde9a8');
    for (let i = 0; i < 18; i++) s += S(`M${f(60 + i * 5)} ${f(138 + (i % 3) * 3)} q4 -10 8 2`, i % 2 ? '#a8d77c' : '#d9f0b8', 2);
    for (let i = 0; i < (p.n || 5); i++) {
      const x = 52 + i * 24, a = (i - 2) * 6;
      s += R(x, 96, 26, 58, 7, p.crust, a) + R(x, 96, 19, 50, 5, p.inner, a);
      if (p.crumb) s += S(`M${x - 8} 74 l16 0 M${x - 8} 118 l16 0`, shade(p.crust, .2), 2, `transform="rotate(${a} ${x} 96)"`);
    }
    if (p.lemon !== false) s += C(40, 152, 10, '#f6d24a') + C(40, 152, 7, '#fbe88a') + S('M40 145 v14 M33 152 h14', '#f6d24a', 1.2);
    s += tops(p.top, r, 62);
    return s;
  };

  T.steak = (p, r) => {
    let s = vessel('plate') + E(100, 104, 54, 40, 'rgba(90,40,20,.35)');
    for (let i = 0; i < 3; i++) s += R(66 + i * 24, 92, 26, 54, 7, '#5a2c18', (i - 1) * 8) + R(66 + i * 24, 92, 19, 47, 5, '#d9798a', (i - 1) * 8) + R(66 + i * 24, 92, 11, 36, 4, '#e8a0ac', (i - 1) * 8);
    for (let i = 0; i < 3; i++) s += R(56 + i * 8, 140 + i * 4, 52, 7, 3.5, '#4f9a3a', -10);
    [[132, 138], [150, 128], [146, 150]].forEach(([x, y], i) => { s += R(x, y, 24, 12, 6, '#e8c070', 25 + i * 20) + R(x, y, 18, 5, 3, '#f6dc9a', 25 + i * 20); });
    s += C(160, 80, 5, '#d9382b') + C(168, 88, 4, '#d9382b');
    return s + S('M146 70 q8 -10 18 -6 M150 62 l12 -4', '#4a8a3a', 2.4);
  };

  T.salad = (p, r) => {
    let s = vessel('bowl', '#e8efe4', '#a9d46f');
    scatter(r, 9, 52, 14).forEach(([x, y], i) => { const c = ['#5fae45', '#7cc24a', '#4a9a3a', '#9ccc65'][i % 4]; s += E(x, y, 14, 8, c, r() * 180) + E(x, y, 11, 1.2, shade(c, -.2), r() * 180); });
    s += tops(p.top || [['round', '#d9382b', 6], ['dots', '#f6d24a', 14], ['rings', '#8ac45a', 5], ['chunks', '#e6c07a', 5]], r, 52);
    return s + gloss();
  };

  T.pasta = (p, r) => {
    let s = vessel('plate') + swirl(100, 100, 48, p.noodle, p.w || 4.4, r);
    if (p.sauce) s += E(100, 94, 28, 20, p.sauce, 0, `opacity="${p.opacity || .95}"`) + E(94, 88, 14, 6, shade(p.sauce, .3));
    s += tops(p.top, r, 54);
    return s + gloss();
  };

  T.pizza = (p, r) => {
    let s = shadow() + C(100, 100, 86, '#e3b56a') + C(100, 100, 78, p.cheese || '#f6cb55') + C(100, 100, 78, 'none', 'stroke="#d9382b" stroke-width="3"');
    scatter(r, 18, 70, 3).forEach(([x, y]) => { s += C(x, y, 3, shade(p.cheese || '#f6cb55', .25)); });
    scatter(r, p.n || 7, 60, 22).forEach(([x, y]) => { s += C(x, y, 10, p.top || '#c0392b') + C(x - 2, y - 2, 6, shade(p.top || '#c0392b', .15)) + C(x + 3, y + 2, 1.4, shade(p.top || '#c0392b', -.3)) + C(x - 3, y + 3, 1.4, shade(p.top || '#c0392b', -.3)); });
    scatter(r, 5, 62, 20).forEach(([x, y]) => { s += C(x, y, 5, 'none', 'stroke="#4f9a3a" stroke-width="2.4"'); });
    scatter(r, 4, 60, 22).forEach(([x, y]) => { s += C(x, y, 4, '#2a2a2a') + C(x, y, 1.8, '#f6cb55'); });
    for (let i = 0; i < 4; i++) { const a = i * 45 * .01745; s += S(`M${f(100 - Math.cos(a) * 80)} ${f(100 - Math.sin(a) * 80)} L${f(100 + Math.cos(a) * 80)} ${f(100 + Math.sin(a) * 80)}`, '#c9973f', 1.6, 'opacity=".7"'); }
    return s;
  };

  T.burger = () => shadow(172, 76)
    + R(100, 152, 128, 24, 11, '#d99a45') + R(100, 148, 118, 8, 4, '#e8b868')
    + R(100, 134, 134, 20, 10, '#5a3320') + R(100, 130, 120, 6, 3, '#7a4a2e')
    + P('M34 124 H166 L152 142 L132 128 L112 144 L92 128 L72 142 L56 128 Z', '#ffc62e')
    + R(100, 112, 128, 11, 5.5, '#d9382b')
    + P('M32 108 q11 -11 22 0 t22 0 t22 0 t22 0 t22 0 t22 0 v9 H32 Z', '#6cc04a')
    + P('M32 100 Q32 46 100 46 Q168 46 168 100 Z', '#e2a24a') + P('M44 90 Q48 56 100 54 Q80 62 70 90 Z', '#f0c070', 'opacity=".55"')
    + [[78, 64, 20], [100, 58, 0], [122, 64, -20], [90, 78, 10], [114, 78, -10], [68, 82, 30], [132, 82, -30]].map(([x, y, a]) => E(x, y, 4.6, 2.2, '#fff3d0', a)).join('');

  T.sandwich = () => shadow(170, 74)
    + R(100, 148, 132, 20, 9, '#e8c98a') + R(100, 146, 120, 6, 3, '#f4e0b0')
    + P('M34 136 H166 L156 126 H44 Z', '#f08a9a') + R(100, 124, 128, 9, 4, '#ffc62e')
    + P('M32 118 q11 -10 22 0 t22 0 t22 0 t22 0 t22 0 t22 0 v8 H32 Z', '#6cc04a') + R(100, 106, 124, 10, 5, '#d9382b')
    + R(100, 94, 132, 22, 10, '#e8c98a') + R(100, 90, 120, 6, 3, '#f4e0b0')
    + R(150, 62, 3, 56, 1.5, '#c9a46a', 20) + C(160, 36, 6, '#d9382b');

  T.corndog = (p, r) => shadow(170, 70) + R(100, 100, 150, 5, 2.5, '#caa46a', -38)
    + R(104, 94, 96, 50, 25, '#d9902c', -38) + R(100, 86, 84, 18, 9, '#ecb558', -38)
    + scatter(r, 22, 36, 6, 104, 94).map(([x, y]) => C(x, y, 1.8, '#fff3d0')).join('')
    + S('M76 108 l10 -10 l8 12 l10 -12 l8 12 l10 -12', '#d9382b', 3.6) + S('M84 118 l10 -10 l8 12 l10 -12 l8 12', '#f2c230', 3);

  T.taco = (p, r) => {
    let s = shadow(168, 76) + P('M22 140 A78 78 0 0 1 178 140 Z', '#f0c96b') + S('M30 132 A72 72 0 0 1 170 132', '#d9a840', 2);
    scatter(r, 7, 46, 13, 100, 86).forEach(([x, y]) => { s += E(x, y - 6, 12, 6, '#5fae45', r() * 60 - 30); });
    scatter(r, 5, 40, 14, 100, 96).forEach(([x, y]) => { s += R(x, y, 9, 9, 2, '#d9382b', r() * 90); });
    scatter(r, 12, 44, 8, 100, 100).forEach(([x, y]) => { s += C(x, y, 3, '#7a4a2a'); });
    scatter(r, 14, 44, 5, 100, 100).forEach(([x, y]) => { s += S(`M${f(x)} ${f(y)} l5 2`, '#ffc62e', 1.6); });
    return s + P('M24 140 Q100 100 176 140 L176 152 Q100 166 24 152 Z', '#e8b955') + S('M36 148 Q100 160 164 148', '#c99a3f', 2);
  };

  T.sushi = (p, r) => {
    let s = shadow() + R(100, 104, 176, 104, 12, '#b88a54') + R(100, 104, 164, 92, 9, '#d2a66e');
    const tops2 = p.colors, pos = [[52, 78], [100, 78], [148, 78], [52, 118], [100, 118], [148, 118]];
    pos.slice(0, p.n || 6).forEach(([x, y], i) => {
      const c = tops2[i % tops2.length];
      s += E(x, y + 3, 20, 10, '#fffaf0') + E(x, y - 3, 22, 10, c) + E(x - 3, y - 6, 12, 3.5, shade(c, .3));
      if (p.nori && i % 3 === 1) s += R(x, y, 7, 26, 2, '#1f2a22', 0);
      if (p.stripe) s += S(`M${f(x - 12)} ${f(y - 3)} q12 -6 24 0`, shade(c, .45), 1.6);
    });
    s += E(170, 144, 8, 5, '#8ac45a') + E(26, 146, 12, 6, '#f2a0b0') + E(26, 146, 8, 3, '#f8c4cc');
    return s;
  };

  T.kimbap = (p, r) => {
    let s = vessel('plate');
    [[64, 74], [100, 74], [136, 74], [64, 118], [100, 118], [136, 118]].forEach(([x, y]) => {
      s += C(x, y, 20, '#1f2a22') + C(x, y, 16.5, '#fffaf0');
      [['#f6d24a', -6, -4], ['#f08a2a', 5, -6], ['#6aa84f', 6, 4], ['#f08a9a', -5, 5], ['#d9c28a', 0, 0]].forEach(([c, dx, dy]) => { s += R(x + dx, y + dy, 6, 6, 1.5, c, r() * 40); });
    });
    return s;
  };

  T.dumpling = (p, r) => {
    const dump = (x, y, a, fill, edge) => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">` + P(`M${f(x - 15)} ${f(y + 5)} Q${f(x)} ${f(y - 22)} ${f(x + 15)} ${f(y + 5)} Q${f(x)} ${f(y + 11)} ${f(x - 15)} ${f(y + 5)}Z`, fill, `stroke="${edge}" stroke-width="1.6"`) + [-8, -2.5, 3, 8.5].map(d => S(`M${f(x + d)} ${f(y - 9 + Math.abs(d) * .5)} l0 6`, edge, 1.4)).join('') + `</g>`;
    if (p.steamed) {
      let s = shadow() + C(100, 100, 86, '#c99a5b') + C(100, 100, 86, 'none', 'stroke="#a87a3f" stroke-width="3"') + C(100, 100, 74, '#e5c58e') + C(100, 100, 74, 'none', 'stroke="#c9a468" stroke-width="2"') + C(100, 100, 64, '#d9b878');
      [[74, 76, -20], [126, 76, 20], [74, 124, 15], [126, 124, -15]].forEach(([x, y, a]) => { s += dump(x, y, a, p.fill || '#fff6f0', '#c98a6a'); s += C(x, y - 2, 4, p.dot || '#f08a9a', 'opacity=".35"'); });
      return s;
    }
    let s = vessel('plate') + R(100, 152, 56, 14, 7, '#2a2a2a') + E(100, 150, 22, 4, '#6a3a1c');
    [[56, 80, -25], [100, 66, 0], [144, 80, 25], [72, 112, 15], [128, 112, -15]].forEach(([x, y, a]) => { s += dump(x, y, a, '#f0d08a', '#c9923f'); s += E(x, y + 6, 14, 3, '#c9742a', a, 'opacity=".6"'); });
    return s;
  };

  T.skewer = (p, r) => {
    let s = shadow() + R(100, 104, 176, 100, 12, p.board || '#b88a54') + R(100, 104, 164, 88, 9, shade(p.board || '#b88a54', .2));
    for (let row = 0; row < (p.rows || 3); row++) {
      const y = 66 + row * 30; s += S(`M20 ${y} L182 ${y}`, '#8a5a2a', 2.6);
      for (let i = 0; i < 5; i++) {
        const c = p.colors[(i + row) % p.colors.length], x = 50 + i * 24;
        s += R(x, y, p.pw || 20, p.ph || 18, 7, c) + R(x - 2, y - 3, (p.pw || 20) - 8, 5, 2.5, shade(c, .3));
        if (p.glaze) s += S(`M${f(x - 7)} ${f(y + 3)} q7 5 14 0`, p.glaze, 1.8);
        if (p.spice) s += C(x + 3, y + 2, 1.2, p.spice) + C(x - 4, y - 3, 1.2, p.spice);
      }
    }
    return s;
  };

  T.pancake = (p, r) => {
    if (p.kind === 'banh') {   // 반쎄오: 반으로 접은 부침개 속에 숙주와 새우
      let s = vessel('plate') + P('M34 100 A66 66 0 0 0 166 100Z', '#f6cf5a') + C(100, 100, 66, 'none', 'stroke="#c98f3a" stroke-width="2.4"');
      scatter(r, 22, 56, 7, 100, 128).forEach(([x, y]) => { if (y > 104) s += S(`M${f(x - 5)} ${f(y)} q5 -7 10 1`, '#fffaf0', 2.2); });
      scatter(r, 3, 40, 22, 100, 130).forEach(([x, y]) => { if (y > 106) s += piece('shrimp', '#f08a6a', x, y, r); });
      scatter(r, 5, 50, 14, 100, 130).forEach(([x, y]) => { if (y > 104) s += E(x, y, 9, 4, '#5fae45', r() * 60); });
      s += P('M34 100 A66 66 0 0 1 166 100 Q100 112 34 100Z', '#efb53a') + P('M44 96 A58 58 0 0 1 156 96', 'none', 'stroke="#fbd870" stroke-width="3"');
      scatter(r, 14, 50, 9, 100, 78).forEach(([x, y]) => { if (y < 98) s += C(x, y, 2.6, '#c98a2a', 'opacity=".7"'); });
      return s + S('M34 100 Q100 114 166 100', '#c98f3a', 2.4);
    }
    let s = vessel('plate') + C(100, 100, 66, p.base || '#e3b25a') + C(100, 100, 66, 'none', 'stroke="#c98f3a" stroke-width="3"');
    scatter(r, 12, 58, 12).forEach(([x, y]) => { s += E(x, y, 8, 5, shade(p.base || '#e3b25a', .2), r() * 180); });
    if (p.kind === 'potato') {
      scatter(r, 90, 60, 4).forEach(([x, y], i) => { const a = r() * 6.28; s += S(`M${f(x)} ${f(y)} l${f(Math.cos(a) * 11)} ${f(Math.sin(a) * 11)}`, i % 3 ? '#f6dc8a' : '#b8741f', 2); });
      scatter(r, 10, 56, 14).forEach(([x, y]) => { s += E(x, y, 7, 2.4, '#4f9a3a', r() * 180); });
    } else if (p.kind === 'chive') {
      scatter(r, 80, 60, 4).forEach(([x, y]) => { s += S(`M${f(x - 5)} ${f(y)} l10 ${f((r() - .5) * 6)}`, r() > .3 ? '#4f9a3a' : '#8ac45a', 2.4); });
    } else if (p.kind === 'kimchi') {
      scatter(r, 18, 58, 9).forEach(([x, y]) => { s += E(x, y, 9, 4, '#c4321e', r() * 180) + E(x, y + 1, 7, 1.8, '#f2d8bc', r() * 180); });
      scatter(r, 14, 58, 8).forEach(([x, y]) => { s += C(x, y, 2.6, 'none', 'stroke="#4f9a3a" stroke-width="2"'); });
    } else if (p.okonomi) {
      for (let i = 0; i < 6; i++) s += S(`M${f(48 + i * 3)} ${f(60 + i * 14)} q26 -8 52 0 t52 0`, '#3a1f12', 4.6);
      for (let i = 0; i < 5; i++) s += S(`M${f(54 + i * 4)} ${f(68 + i * 14)} q22 8 46 0 t46 0`, '#fff7e6', 2.2);
      scatter(r, 16, 50, 8).forEach(([x, y]) => { s += S(`M${f(x)} ${f(y)} q3 -6 6 0`, '#e0b48a', 1.6); });
      scatter(r, 18, 52, 5).forEach(([x, y]) => { s += C(x, y, 1.4, '#3f7a3a'); });
    } else {
      scatter(r, 26, 58, 7).forEach(([x, y]) => { s += S(`M${f(x - 4)} ${f(y)} l8 ${f((r() - .5) * 6)}`, '#4f9a3a', 2.4); });
      scatter(r, 5, 50, 18).forEach(([x, y]) => { s += piece('shrimp', '#f08a6a', x, y, r); });
      scatter(r, 5, 52, 16).forEach(([x, y]) => { s += E(x, y, 8, 3.5, '#fff1d8', r() * 180); });
    }
    return s;
  };

  T.omurice = (p, r) => {
    let s = vessel('plate') + E(100, 104, 62, 44, '#e8a33a') + E(100, 100, 60, 42, '#f7c844') + E(88, 88, 36, 14, '#fde58a', -10, 'opacity=".7"');
    s += S('M54 92 l14 -14 l14 18 l14 -20 l14 20 l14 -20 l14 20 l14 -18', '#d9382b', 4.4);
    s += S('M62 112 l12 -10 l12 14 l12 -14 l12 14 l12 -14 l12 14 l10 -10', '#d9382b', 3.6, 'opacity=".9"');
    return s + C(150, 150, 5, '#4f9a3a') + C(156, 144, 4, '#4f9a3a');
  };

  T.gratin = (p, r) => {
    const rect = p.rect;
    let s = shadow();
    s += rect ? R(100, 104, 168, 112, 14, '#efe7da') + R(100, 104, 156, 100, 10, '#e2d5bf') : E(100, 104, 90, 66, '#efe7da') + E(100, 104, 80, 56, '#e2d5bf');
    s += rect ? R(100, 104, 142, 86, 8, p.top || '#e8b94e') : E(100, 104, 70, 46, p.top || '#e8b94e');
    scatter(r, 9, 50, 12).forEach(([x, y]) => { s += E(x, y, 9, 5, '#c9822a', r() * 180, 'opacity=".75"'); });
    scatter(r, 14, 56, 8).forEach(([x, y]) => { s += C(x, y, 3.2, '#f8dc86', 'opacity=".85"'); });
    if (rect) { s += R(62, 100, 8, 82, 3, '#c0392b', 0, 'opacity=".85"'); s += E(140, 90, 9, 4, '#4f9a3a', 30) + E(128, 116, 9, 4, '#4f9a3a', -20); }
    else s += E(150, 84, 7, 3.5, '#4f9a3a', 30) + E(64, 120, 7, 3.5, '#4f9a3a', -30);
    return s;
  };

  T.hotpot = (p, r) => {
    let s = vessel('pot', '#4a4a54', '#f1ead2');
    if (p.split) {
      s += C(100, 100, 68, '#c4281c') + P('M100 32 A68 68 0 0 1 100 168 A34 34 0 0 0 100 100 A34 34 0 0 1 100 32Z', '#f1ead2') + C(100, 66, 6, '#c4281c') + C(100, 134, 6, '#f1ead2');
      scatter(r, 8, 56, 12, 130, 100).forEach(([x, y]) => { s += C(x, y, 3, 'none', 'stroke="#7a1208" stroke-width="2"'); });
    }
    s += tops(p.top, r, 54);
    return s + gloss();
  };

  T.tako = (p, r) => {
    let s = vessel('plate') + R(100, 100, 150, 62, 12, '#c8a36a', 0, 'opacity=".6"');
    [[52, 94], [86, 84], [122, 90], [150, 104], [70, 122], [108, 124]].forEach(([x, y]) => { s += C(x, y, 17, '#b87a2c') + C(x, y, 17, 'none', 'stroke="#8a5a1c" stroke-width="2"') + C(x - 4, y - 5, 7, '#d9a24a', 'opacity=".7"'); });
    for (let i = 0; i < 5; i++) s += S(`M${f(34 + i * 4)} ${f(80 + i * 10)} q28 -8 56 0 t56 0`, '#3a1f12', 3.4);
    for (let i = 0; i < 4; i++) s += S(`M${f(40 + i * 4)} ${f(86 + i * 10)} q24 8 52 0 t52 0`, '#fff7e6', 2);
    scatter(r, 22, 62, 6).forEach(([x, y]) => { s += S(`M${f(x)} ${f(y)} q3 -6 7 0`, '#e0b48a', 1.6); });
    scatter(r, 20, 60, 5).forEach(([x, y]) => { s += C(x, y, 1.3, '#3f7a3a'); });
    return s;
  };

  T.fish = (p, r) => {
    let s = vessel('plate') + E(100, 108, 64, 34, 'rgba(60,40,20,.12)');
    s += P('M34 100 Q64 62 124 74 Q150 80 158 100 Q150 120 124 126 Q64 138 34 100Z', p.color || '#d99a50');
    s += P('M158 100 L186 82 Q180 100 186 118 Z', shade(p.color || '#d99a50', -.12));
    s += P('M78 66 Q100 52 118 74 Z', shade(p.color || '#d99a50', -.1));
    for (let i = 0; i < 4; i++) s += S(`M${68 + i * 18} 80 l8 38`, '#8a5a1c', 2.6, 'opacity=".6"');
    s += P('M34 100 Q46 84 64 80 Q56 100 64 120 Q46 116 34 100Z', shade(p.color || '#d99a50', .1));
    s += C(54, 96, 5, '#fff') + C(53, 96, 2.6, '#2a2a2a');
    return s + C(150, 150, 12, '#f6d24a') + C(150, 150, 8.5, '#fbe88a') + E(40, 152, 12, 4, '#6aa84f', 20) + E(50, 156, 10, 3.6, '#7cc24a', -10);
  };

  T.wrap = (p, r) => {
    let s = shadow() + R(100, 106, 150, 62, 28, '#c9ccd4', -18) + R(100, 98, 150, 58, 28, p.wrap || '#e8c98a', -18) + R(100, 92, 130, 14, 7, shade(p.wrap || '#e8c98a', .22), -18);
    if (p.banhmi) {
      s = shadow() + R(100, 102, 160, 50, 24, '#d9a45a', -14) + S('M34 98 Q100 78 166 92', '#f4dca2', 7, 'opacity=".9"') + R(100, 98, 140, 12, 6, '#7a4a2a', -14, 'opacity=".5"');
      [[52, 92], [74, 88], [96, 86], [118, 88], [140, 90]].forEach(([x, y], i) => { s += E(x, y - 6, 9, 4, ['#5fae45', '#f08a2a', '#7a4a2a', '#5fae45', '#d9382b'][i], r() * 40 - 20); });
      return s;
    }
    scatter(r, 6, 14, 6, 32, 128).forEach(([x, y], i) => { s += C(x, y, 7, ['#5fae45', '#d9382b', '#7a4a2a', '#f08a2a', '#fff3d0', '#5fae45'][i]); });
    s += S('M66 112 l22 -12 M92 98 l22 -12 M118 84 l22 -12', '#ffffff', 3.4, 'opacity=".85"');
    return s + S('M44 132 L156 74', '#d6b46a', 2, 'opacity=".5"');
  };

  T.gamba = (p, r) => {
    let s = shadow() + R(186, 100, 30, 10, 5, '#2a2a30') + C(100, 100, 84, '#3a3a42') + C(100, 100, 74, '#2a2a30') + C(100, 100, 66, '#e8b33a', 'opacity=".9"');
    scatter(r, 30, 62, 5).forEach(([x, y]) => { s += C(x, y, 2, '#f6d96a', 'opacity=".8"'); });
    [[70, 84, 0], [124, 76, 20], [134, 118, 5], [80, 124, -10]].forEach(([x, y]) => { s += piece('shrimp', '#f08a4a', x, y, r); });
    scatter(r, 6, 54, 14).forEach(([x, y]) => { s += C(x, y, 5, '#fff3d0') + C(x, y, 2.6, '#f7e6b4'); });
    scatter(r, 4, 56, 18).forEach(([x, y]) => { s += E(x, y, 6, 2.4, '#d9382b', r() * 180); });
    scatter(r, 10, 56, 8).forEach(([x, y]) => { s += E(x, y, 3.5, 1.8, '#4f9a3a', r() * 180); });
    return s;
  };

  T.brunch = (p, r) => {
    let s = shadow(172, 78) + E(100, 150, 84, 16, '#ffffff') + E(100, 150, 84, 16, 'none', 0, 'stroke="#e4ddcf" stroke-width="2"');
    [[134, 20], [118, 20], [102, 20]].forEach(([y, h], i) => { s += R(100, y, 112 - i * 4, h, 9, i === 0 ? '#e6b56a' : '#dba756') + R(100, y - 4, 98 - i * 4, 5, 3, '#f4d494'); });
    s += R(100, 92, 36, 16, 4, '#ffe27a') + R(96, 88, 18, 5, 2, '#fff4b4');
    s += P('M56 98 Q100 76 144 98 Q148 112 136 108 Q132 126 120 112 Q112 132 100 114 Q90 134 80 112 Q68 126 64 108 Q52 112 56 98Z', '#8a3a12', 'opacity=".9"');
    s += C(150, 86, 6, '#c0392b') + C(158, 94, 5.5, '#7a3a8a') + C(44, 92, 6, '#7a3a8a') + C(52, 84, 5, '#c0392b');
    s += S('M20 146 q10 -8 20 0 t20 0 t20 0', '#c0392b', 5) + S('M30 156 q10 -8 20 0 t20 0', '#d9644a', 4);
    return s;
  };

  T.ribs = (p, r) => {
    let s = vessel('plate');
    [[98, 70, -4], [100, 114, 3]].forEach(([x, y, a], i) => {
      s += R(x, y, 120, 36, 10, '#8a3a1c', a) + R(x - 4, y - 8, 104, 8, 4, '#b5522a', a);
      for (let k = 0; k < 5; k++) s += S(`M${f(x - 42 + k * 22)} ${f(y - 12)} l0 24`, '#5a2410', 2, `transform="rotate(${a} ${x} ${y})"`);
      for (let k = 0; k < 3; k++) s += C(x - 66, y - 12 + k * 12, 4.6, '#f0e2c4');
      s += S(`M${f(x - 50)} ${f(y + 16)} q8 10 4 18`, '#7a2c10', 3);
    });
    return s + R(162, 148, 18, 10, 5, '#f2d27a', 20) + C(40, 152, 9, '#6aa84f');
  };

  T.soba = (p, r) => {
    let s = shadow() + R(100, 104, 156, 112, 8, '#d8c08a') + R(100, 104, 148, 104, 5, '#e8d4a0');
    for (let i = 0; i < 14; i++) s += S(`M${f(32 + i * 10.8)} 54 V154`, '#bfa468', 1.4);
    for (let i = 0; i < 8; i++) s += S(`M52 ${f(70 + i * 7)} Q100 ${f(62 + i * 7 - (i % 2) * 6)} 148 ${f(70 + i * 7)}`, i % 2 ? '#a89a82' : '#bcae94', 5);
    s += R(100, 92, 70, 6, 2, '#1f2a22') + R(100, 100, 54, 5, 2, '#1f2a22');
    s += C(160, 150, 18, '#2a2a2a') + C(160, 150, 14, '#6a3a1c') + C(160, 150, 14, 'none', 'stroke="#8a5a3a" stroke-width="2"');
    s += C(48, 146, 6, '#8ac45a') + C(60, 150, 3, '#fff3d0') + [0, 1, 2, 3].map(i => C(36 + i * 4, 156, 2.6, 'none', 'stroke="#4f9a3a" stroke-width="1.6"')).join('');
    return s;
  };

  T.rolls = (p, r) => {
    let s = vessel('plate');
    [[100, 62, -4, '#f2a0a0'], [100, 90, 3, '#7cc24a'], [100, 118, -2, '#f08a2a'], [100, 146, 4, '#f2a0a0']].forEach(([x, y, a, c], i) => {
      s += R(x - 14, y, 104, 22, 11, 'rgba(250,246,236,.96)', a, 'stroke="#e6dfcd" stroke-width="1.5"');
      s += R(x - 14, y, 88, 12, 6, c, a, 'opacity=".75"') + R(x - 26, y - 2, 50, 6, 3, '#5fae45', a, 'opacity=".7"') + R(x - 2, y + 2, 34, 5, 2.5, '#f6d24a', a, 'opacity=".7"');
    });
    return s + C(166, 128, 20, '#a87a4a') + C(166, 128, 15, '#c89a66') + scatter(r, 8, 12, 4, 166, 128).map(([x, y]) => C(x, y, 1.3, '#6a4020')).join('');
  };

  T.toast = (p, r) => {
    let s = vessel('plate') + R(100, 100, 108, 104, 16, '#d9a04a') + R(100, 100, 94, 90, 12, '#f0c06a');
    s += R(100, 98, 80, 60, 8, '#f9e9a0', 0, 'opacity=".95"') + E(100, 96, 30, 20, '#f7c844');
    s += S('M62 78 l12 -10 l12 12 l12 -12 l12 12 l12 -12 l12 12', '#d9382b', 4) + S('M64 118 l12 -8 l12 10 l12 -10 l12 10 l12 -10 l12 10', '#ffc62e', 3);
    scatter(r, 26, 44, 5).forEach(([x, y]) => { s += C(x, y, 1.3, '#fff7e0'); });
    return s;
  };

  /* ── 디저트·안주 부품과 템플릿 ── */
  const berry = (x, y, s = 1) => P(`M${f(x - 8 * s)} ${f(y - 4 * s)} Q${f(x)} ${f(y - 12 * s)} ${f(x + 8 * s)} ${f(y - 4 * s)} Q${f(x + 6 * s)} ${f(y + 9 * s)} ${f(x)} ${f(y + 12 * s)} Q${f(x - 6 * s)} ${f(y + 9 * s)} ${f(x - 8 * s)} ${f(y - 4 * s)}Z`, '#e8372b')
    + E(x, y - 9 * s, 6 * s, 2.6 * s, '#4f9a3a') + [[-3, -2], [3, -2], [0, 3], [-3, 5], [3, 5]].map(([dx, dy]) => C(x + dx * s, y + dy * s, .9 * s, '#ffe9a8')).join('');

  // 조각케이크·티라미수: 단면 + 윗면
  T.cake = (p, r) => {
    let s = vessel('plate'), y = 150;
    p.layers.forEach(([c, h]) => { y -= h; s += R(100, y + h / 2, 100, h, 2, c) + R(100, y + 1.5, 100, 2, 1, shade(c, .3)); });
    s += p.rect ? P(`M50 ${y} L150 ${y} L136 ${y - 24} L64 ${y - 24}Z`, p.cap) : P(`M50 ${y} L150 ${y} L100 ${y - 36}Z`, p.cap);
    if (p.drip) { s += R(100, y + 2, 100, 6, 3, p.drip); for (let i = 0; i < 6; i++) s += E(58 + i * 17, y + 6 + (i % 2) * 4, 5.5, 8 + (i % 2) * 5, p.drip); }
    const ty = p.rect ? y - 12 : y - 14;
    if (p.topper === 'berry') s += berry(100, ty - 4, 1.2) + E(72, ty + 12, 8, 4, '#fffaf4') ;
    if (p.topper === 'cocoa') scatter(r, 40, 30, 4, 100, ty).forEach(([x, yy]) => { s += C(x, yy, 1.3, '#7a4a2a'); });
    if (p.topper === 'blue') { s += C(96, ty, 6, '#3a4a9a') + C(110, ty - 2, 6, '#3a4a9a') + C(103, ty + 8, 6, '#4a5aaa') + berry(86, ty + 6, .9); }
    if (p.topper === 'carrot') s += P(`M90 ${ty - 6} L110 ${ty - 6} L100 ${ty + 16}Z`, '#f08a2a') + S(`M96 ${ty - 6} l-4 -8 M100 ${ty - 6} l0 -10 M104 ${ty - 6} l4 -8`, '#4f9a3a', 2.4) + [[76, 8], [124, 8], [86, -6]].map(([dx, dy]) => E(dx + 8, ty + dy, 6, 4, '#a8662a', 20)).join('');
    if (p.topper === 'mont') { for (let i = 0; i < 11; i++) s += S(`M${f(70 + i * 6)} ${f(ty + 8)} Q${f(76 + i * 5)} ${f(ty - 16)} ${f(88 + i * 2.4)} ${f(ty - 24)}`, i % 2 ? '#8a5a32' : '#6a3a1c', 3.4); s += C(100, ty - 26, 3, '#fff'); }
    if (p.topper === 'crumb') scatter(r, 18, 34, 6, 100, ty).forEach(([x, yy]) => { s += C(x, yy, 2, '#b8283a'); });
    if (p.topper === 'choco') s += S(`M70 ${ty + 4} q10 -12 20 0 t20 0 t20 0`, '#fff1d8', 3.4) + R(116, ty - 4, 16, 8, 2, '#4a2a18', 20);
    return s;
  };

  T.macaron = (p, r) => {
    let s = vessel('plate');
    const mac = (x, y, c) => E(x, y + 10, 24, 7, shade(c, -.1)) + R(x, y + 2, 46, 9, 4.5, '#fff1de')
      + P(`M${f(x - 24)} ${f(y - 2)} Q${f(x - 24)} ${f(y - 24)} ${f(x)} ${f(y - 24)} Q${f(x + 24)} ${f(y - 24)} ${f(x + 24)} ${f(y - 2)} Q${f(x)} ${f(y + 4)} ${f(x - 24)} ${f(y - 2)}Z`, c)
      + S(`M${f(x - 22)} ${f(y - 1)} Q${f(x)} ${f(y + 5)} ${f(x + 22)} ${f(y - 1)}`, shade(c, -.2), 2) + S(`M${f(x - 14)} ${f(y - 14)} Q${f(x - 8)} ${f(y - 20)} ${f(x - 2)} ${f(y - 21)}`, 'rgba(255,255,255,.55)', 2.4);
    [[58, 76], [102, 72], [146, 78], [80, 122], [124, 124]].forEach(([x, y], i) => { s += mac(x, y, p.colors[i % p.colors.length]); });
    return s;
  };

  T.donut = (p, r) => {
    const dough = p.dough || '#e3ad5c';
    let s = vessel('plate') + C(100, 103, 58, shade(dough, -.2)) + C(100, 100, 58, dough) + C(100, 100, 52, p.icing) + E(82, 78, 26, 8, shade(p.icing, .4), -30, 'opacity=".7"');
    if (p.sprinkles) scatter(r, 30, 50, 8).forEach(([x, y]) => { if (Math.hypot(x - 100, y - 100) > 24) s += R(x, y, 7, 2.4, 1.2, p.sprinkles[Math.floor(r() * p.sprinkles.length)], r() * 180); });
    return s + C(100, 100, 19, '#f7f3ea') + C(100, 100, 19, 'none', `stroke="${shade(dough, -.1)}" stroke-width="4"`);
  };

  T.waffle = (p, r) => {
    if (p.round) {   // 크로플: 둥근 크루아상 반죽 + 아이스크림
      let s = vessel('plate') + C(100, 103, 62, '#a8661a') + C(100, 100, 62, '#d99a42') + C(100, 100, 56, '#efc069');
      for (let i = 0; i < 10; i++) { const a = i * .6283; s += S(`M${f(100 + Math.cos(a) * 14)} ${f(100 + Math.sin(a) * 14)} L${f(100 + Math.cos(a) * 56)} ${f(100 + Math.sin(a) * 56)}`, '#c8862a', 2.6); }
      s += C(100, 100, 24, 'none', 'stroke="#c8862a" stroke-width="2.6"') + C(100, 100, 40, 'none', 'stroke="#c8862a" stroke-width="2.6"');
      s += C(100, 94, 24, p.cream || '#fffaf0') + C(92, 86, 9, 'rgba(255,255,255,.55)') + S('M70 100 q8 12 14 2 q4 10 12 2', '#7a3a14', 3);
      return s + berry(100, 66, 1) + C(122, 98, 4.6, '#3a4a9a') + C(78, 70, 4.6, '#3a4a9a');
    }
    let s = vessel('plate') + R(100, 100, 118, 118, 24, '#d99a42') + R(100, 100, 110, 110, 20, '#efc069');
    for (let i = 1; i < 6; i++) { const v = 46 + i * 18; s += S(`M${v} 46 V154`, '#c8862a', 3) + S(`M46 ${v} H154`, '#c8862a', 3); }
    s += S('M54 70 q30 -14 60 0 t40 6', '#7a3a14', 3.2, 'opacity=".85"') + E(100, 100, 28, 20, p.cream || '#fffaf0') + E(94, 93, 13, 6, '#fff', -10, 'opacity=".9"');
    s += berry(72, 76, 1.1) + berry(128, 80, 1.1) + berry(124, 126, 1.1) + C(76, 126, 5.5, '#3a4a9a') + C(86, 134, 5.5, '#4a5aaa') + C(66, 116, 5, '#3a4a9a');
    scatter(r, 26, 54, 8).forEach(([x, y]) => { s += C(x, y, 1.2, 'rgba(255,255,255,.9)'); });
    return s;
  };

  T.icecream = (p, r) => {
    let s = shadow(174, 50) + P('M68 112 L132 112 L100 178Z', '#e0a860') + S('M76 120 L108 162 M88 114 L116 150 M72 134 L96 166 M124 120 L92 162 M112 114 L84 150 M128 134 L104 166', '#c0883a', 1.6) + S('M68 112 L132 112 L100 178Z', '#b8803a', 2.6);
    s += E(100, 112, 40, 11, shade(p.c1, -.1)) + C(100, 98, 34, p.c1) + E(100, 110, 36, 9, p.c1) + C(100, 66, 28, p.c2) + E(100, 80, 30, 8, shade(p.c2, -.08));
    s += C(86, 56, 7, 'rgba(255,255,255,.5)') + C(88, 90, 8, 'rgba(255,255,255,.4)');
    scatter(r, 16, 30, 7, 100, 66).forEach(([x, y]) => { s += R(x, y, 5, 2, 1, ['#fff', '#ffd23a', '#3a86ff', '#e0568a'][Math.floor(r() * 4)], r() * 180); });
    return s + C(100, 36, 8, '#d9382b') + C(97, 33, 2.6, 'rgba(255,255,255,.6)') + S('M100 29 q4 -10 12 -10', '#4f9a3a', 2.2);
  };

  T.bingsu = (p, r) => {
    let s = vessel('bowl', '#e6f1f5', '#fbfeff') + C(100, 100, 62, '#ffffff') + C(100, 100, 62, 'none', 'stroke="#d4e6ee" stroke-width="2"');
    scatter(r, 34, 56, 9).forEach(([x, y]) => { s += S(`M${f(x - 5)} ${f(y)} q5 -5 10 0`, '#dcecf3', 2.2); });
    s += E(100, 96, 29, 23, p.beans) + E(100, 96, 29, 23, 'none', 0, `stroke="${shade(p.beans, -.2)}" stroke-width="1.5"`);
    scatter(r, 12, 20, 6, 100, 94).forEach(([x, y]) => { s += C(x, y, 3, shade(p.beans, .25)); });
    s += tops(p.top, r, 50) + S('M52 82 q24 -16 48 0 t48 0', '#fff6e0', 4.6, 'opacity=".95"') + S('M58 112 q20 12 42 0 t42 0', '#fff6e0', 4, 'opacity=".9"');
    return s + gloss();
  };

  T.bungeo = (p, r) => {
    let s = shadow() + R(100, 106, 150, 108, 8, '#f3e4c0', -6) + R(100, 106, 140, 98, 5, '#fbf1d8', -6);
    s += P('M156 100 L188 78 Q180 100 188 122 Z', '#c47a24') + P('M30 100 Q60 58 118 68 Q148 74 158 100 Q148 126 118 132 Q60 142 30 100Z', '#e0a040') + P('M80 70 Q100 56 120 70 Z', '#c47a24');
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - (row % 2); i++) s += S(`M${f(70 + i * 14 + (row % 2) * 7)} ${f(80 + row * 13)} q5 7 10 0`, '#a8641a', 1.8);
    s += P('M30 100 Q40 82 62 78 Q54 100 62 122 Q40 118 30 100Z', '#c47a24') + S('M62 78 Q54 100 62 122', '#a8641a', 2) + C(48, 94, 5.5, '#fff') + C(47, 94, 3, '#2a2a2a');
    return s + E(120, 90, 22, 8, 'rgba(255,255,255,.28)', -10) + S('M46 108 q6 5 12 0', '#a8641a', 2);
  };

  T.hotteok = (p, r) => {
    let s = vessel('plate');
    s += C(66, 108, 38, '#a86a1c') + C(66, 105, 38, '#d99a42') + C(66, 105, 38, 'none', 'stroke="#b87a28" stroke-width="2"');
    scatter(r, 14, 32, 8, 66, 105).forEach(([x, y]) => { s += C(x, y, 3.4, '#b5701e', 'opacity=".7"'); });
    s += E(56, 90, 18, 6, 'rgba(255,255,255,.28)', -25);
    s += C(138, 100, 38, '#a86a1c') + C(138, 97, 38, '#d99a42') + P('M100 97 A38 38 0 0 1 176 97 Z', '#6a2a10') + P('M104 96 A34 34 0 0 1 172 96 Q155 88 138 96 Q120 104 104 96Z', '#a8521a');
    s += S('M104 98 A34 34 0 0 1 172 98', '#c8862a', 3);
    scatter(r, 9, 24, 7, 138, 82).forEach(([x, y]) => { if (y < 96) s += E(x, y, 4, 2.4, '#e8c060', r() * 180); });
    return s + S('M118 96 q4 14 0 24', '#7a3a10', 3.4, 'opacity=".8"');
  };

  T.pudding = (p, r) => {
    let s = shadow(170, 72) + E(100, 150, 76, 14, '#ffffff') + E(100, 150, 76, 14, 'none', 0, 'stroke="#e4ddcf" stroke-width="2"');
    s += P('M58 144 L70 76 Q100 62 130 76 L142 144 Q100 158 58 144Z', p.body || '#f7d160') + E(100, 78, 32, 10, p.sauce || '#7a3a10') + E(76, 94, 5.5, 18, p.sauce || '#7a3a10') + E(102, 98, 5.5, 22, p.sauce || '#7a3a10') + E(126, 92, 5.5, 16, p.sauce || '#7a3a10');
    s += E(100, 78, 32, 10, 'none', 0, 'stroke="#a8561a" stroke-width="2"') + S('M70 118 Q74 130 80 138', 'rgba(255,255,255,.55)', 3.4);
    return s + E(100, 62, 17, 10, '#fffaf4') + E(100, 56, 10, 6, '#fffaf4') + C(100, 48, 7, '#d9382b') + C(97, 45, 2.4, 'rgba(255,255,255,.6)') + S('M100 42 q4 -8 11 -8', '#4f9a3a', 2);
  };

  T.cookie = (p, r) => {
    const dough = p.dough || '#d9a05a', chip = p.chip || '#4a2a18';
    let s = vessel('plate');
    [[66, 78, 34], [136, 84, 32], [98, 132, 36]].forEach(([x, y, rad]) => {
      s += C(x, y + 3, rad, shade(dough, -.3)) + C(x, y, rad, dough) + C(x, y, rad, 'none', `stroke="${shade(dough, -.15)}" stroke-width="2"`);
      scatter(r, 7, rad - 8, 10, x, y).forEach(([cx, cy]) => { s += E(cx, cy, 5.5, 4.2, chip, r() * 180) + E(cx - 1.4, cy - 1.4, 2, 1.4, shade(chip, .4), 0, 'opacity=".7"'); });
      scatter(r, 6, rad - 6, 8, x, y).forEach(([cx, cy]) => { s += C(cx, cy, 1.4, shade(dough, .25)); });
    });
    return s;
  };

  T.tanghulu = (p, r) => {
    let s = shadow() + R(100, 104, 176, 104, 12, '#efe2c2') + R(100, 104, 164, 92, 9, '#f8f0da');
    p.rows.forEach((c, row) => {
      const y = 66 + row * 34; s += S(`M16 ${y} L186 ${y}`, '#b88a54', 3.2);
      for (let i = 0; i < 4; i++) { const x = 54 + i * 32; s += C(x, y, 15, c) + C(x, y, 15, 'none', `stroke="${shade(c, -.25)}" stroke-width="1.6"`) + C(x, y, 16.5, 'none', 'stroke="rgba(255,255,255,.55)" stroke-width="2"') + C(x - 5, y - 5, 5.5, 'rgba(255,255,255,.7)') + C(x + 6, y + 6, 2, 'rgba(255,255,255,.45)'); }
    });
    return s;
  };

  T.yakgwa = (p, r) => {
    let s = vessel('plate');
    const oct = (x, y, rad, c, st) => P('M' + [...Array(8)].map((_, i) => { const a = (i * 45 + 22.5) * .01745; return `${f(x + Math.cos(a) * rad)} ${f(y + Math.sin(a) * rad)}`; }).join(' L') + 'Z', c, st ? `stroke="${st}" stroke-width="2" stroke-linejoin="round"` : '');
    [[66, 76], [134, 80], [100, 132]].forEach(([x, y]) => {
      s += oct(x, y + 3, 33, '#5a2c10') + oct(x, y, 33, '#9a5420', '#6a3414') + oct(x, y, 24, '#b8702c');
      s += S(`M${f(x - 14)} ${f(y)} L${f(x + 14)} ${f(y)} M${f(x)} ${f(y - 14)} L${f(x)} ${f(y + 14)}`, '#7a3e14', 2) + E(x - 10, y - 14, 10, 4, 'rgba(255,255,255,.35)', -30) + E(x, y, 4, 2.6, '#f6e8c0');
    });
    return s;
  };

  T.crepe = (p, r) => {
    let s = vessel('plate') + P('M52 152 Q100 180 148 152 L112 64 Q100 56 88 64Z', '#f3d79a') + S('M52 152 Q100 180 148 152', '#d9b370', 2.4);
    s += P('M52 152 Q100 180 148 152 L140 134 Q100 152 60 134Z', '#ffffff') + P('M60 134 Q100 152 140 134 L136 126 Q100 142 64 126Z', '#e8503a', 'opacity=".85"');
    s += S('M78 94 L122 108 M72 110 L130 124 M86 82 L116 92', '#5a2e14', 3.4) + E(100, 62, 28, 15, '#fffaf4') + E(92, 56, 13, 6, '#fff', 0, 'opacity=".9"');
    return s + berry(88, 54, 1.1) + berry(116, 56, 1.1) + C(102, 46, 5.5, '#3a4a9a');
  };

  // 감자튀김·치즈스틱: 컵에 담긴 스틱류 (옆모습)
  T.sticks = (p, r) => {
    let s = shadow(174, 62);
    if (p.dip) s += C(160, 152, 17, '#fff') + C(160, 152, 17, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(160, 152, 12, p.dip) + C(156, 148, 3.6, 'rgba(255,255,255,.4)');
    for (let i = 0; i < 15; i++) {
      const x = 56 + i * 6.2, h = 50 + r() * 28, a = (i - 7) * 3 + (r() - .5) * 4;
      const c = p.mix ? p.mix[i % p.mix.length] : p.c;
      s += R(x, 116 - h / 2, 9, h, 3.4, c, a) + R(x - 1.8, 116 - h / 2, 2.6, h - 8, 1.3, shade(c, .32), a) + R(x + 2.6, 116 - h / 2 + 3, 2, h - 12, 1, shade(c, -.15), a);
      if (p.ridge) for (let k = 0; k < h; k += 6) s += S(`M${f(x - 3.4)} ${f(116 - k)} l6.8 0`, shade(c, -.28), 1.1, `transform="rotate(${f(a)} ${f(x)} ${f(116 - h / 2)})"`);
    }
    if (p.sugar) scatter(r, 40, 34, 3, 100, 88).forEach(([x, y]) => { s += C(x, y, 1.1, '#fff'); });
    if (p.cheese) s += S('M92 62 Q104 84 98 112', '#f6d24a', 4.4) + S('M120 56 Q132 80 124 108', '#f6d24a', 4) + S('M76 76 q8 18 2 34', '#f6d24a', 3.4);
    s += P('M58 110 L142 110 L132 172 L68 172Z', p.cup) + P('M63 134 L137 134 L135 150 L65 150Z', '#fffaf0', 'opacity=".92"') + R(100, 110, 88, 8, 3, shade(p.cup, -.18));
    return s + S('M72 118 L76 168', 'rgba(255,255,255,.35)', 3);
  };

  T.nachos = (p, r) => {
    let s = vessel('plate');
    const chip = (x, y, a, c) => `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">` + P(`M${f(x - 15)} ${f(y + 12)} L${f(x)} ${f(y - 17)} L${f(x + 15)} ${f(y + 12)}Z`, c, `stroke="${c}" stroke-width="6" stroke-linejoin="round"`) + P(`M${f(x - 8)} ${f(y + 6)} L${f(x)} ${f(y - 8)} L${f(x + 8)} ${f(y + 6)}Z`, shade(c, .22), `stroke="${shade(c, .22)}" stroke-width="3" stroke-linejoin="round"`) + `</g>`;
    scatter(r, 12, 54, 24).forEach(([x, y], i) => { s += chip(x, y, r() * 360, i % 3 ? '#e8b84a' : '#f0c862'); });
    s += S('M48 84 q18 -14 36 0 t36 0 t30 -4', '#f2a52a', 7, 'opacity=".9"') + S('M54 116 q18 -12 36 0 t36 0 t24 -2', '#f2a52a', 6, 'opacity=".9"');
    s += C(100, 100, 17, '#8ac45a') + C(100, 100, 17, 'none', 'stroke="#6aa84f" stroke-width="2"') + C(94, 95, 3.4, '#a8d77c') + C(106, 104, 3, '#a8d77c');
    [[70, 70], [132, 130], [64, 132]].forEach(([x, y]) => { s += C(x, y, 7.5, '#d9382b') + C(x - 2, y - 2, 3, '#f06a5a'); });
    [[128, 70], [76, 100], [118, 138]].forEach(([x, y]) => { s += C(x, y, 5.5, 'none', 'stroke="#4f9a3a" stroke-width="2.6"'); });
    return s;
  };

  T.dubukimchi = (p, r) => {
    let s = vessel('plate') + E(100, 84, 56, 34, '#b02818') + E(100, 80, 54, 31, '#d9482a');
    scatter(r, 16, 46, 11, 100, 80).forEach(([x, y]) => { s += E(x, y, 11, 4.6, '#f2d8bc', r() * 180) + E(x, y + 1, 11, 2.2, '#c4321e', r() * 180); });
    scatter(r, 3, 34, 20, 100, 80).forEach(([x, y]) => { s += piece('slice', '#e8a0a0', x, y, r); });
    scatter(r, 6, 42, 12, 100, 80).forEach(([x, y]) => { s += C(x, y, 3.2, 'none', 'stroke="#4f9a3a" stroke-width="2"'); });
    scatter(r, 14, 46, 6, 100, 80).forEach(([x, y]) => { s += C(x, y, 1.3, '#fff3d0'); });
    for (let i = 0; i < 6; i++) { const x = 46 + i * 21.6, y = 140 + (i % 2) * 5, a = -8 + i * 3; s += R(x, y + 2, 20, 24, 3, '#e8dcc0', a) + R(x, y, 20, 24, 3, '#fff8e4', a) + R(x, y - 6, 13, 7, 2, '#ffffff', a, 'opacity=".8"'); }
    return s;
  };

  T.eggroll = (p, r) => {
    let s = vessel('plate');
    [[56, 78], [100, 74], [144, 78], [78, 122], [122, 124]].forEach(([x, y]) => {
      s += R(x, y + 2, 36, 34, 8, '#d9a21c') + R(x, y, 36, 34, 8, '#f2c230') + R(x, y, 31, 29, 6, '#f9dd5a');
      s += S(`M${f(x - 10)} ${f(y - 1)} Q${f(x - 10)} ${f(y - 10)} ${f(x)} ${f(y - 10)} Q${f(x + 11)} ${f(y - 10)} ${f(x + 11)} ${f(y)} Q${f(x + 11)} ${f(y + 10)} ${f(x)} ${f(y + 10)} Q${f(x - 8)} ${f(y + 10)} ${f(x - 8)} ${f(y + 2)} Q${f(x - 8)} ${f(y - 6)} ${f(x)} ${f(y - 6)} Q${f(x + 6)} ${f(y - 6)} ${f(x + 6)} ${f(y)}`, '#e0a82a', 2.2);
      scatter(r, 4, 11, 4, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 1.7, '#4f9a3a'); });
      scatter(r, 2, 11, 5, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 1.5, '#f08a2a'); });
    });
    return s + S('M130 150 q8 -8 16 0 t16 0', '#d9382b', 4.4) + E(40, 150, 9, 4, '#4f9a3a', 20);
  };

  T.jeon = (p, r) => {
    let s = vessel('plate');
    [[66, 76, '#e0a83a'], [132, 74, '#d9bf4a'], [72, 128, '#c47a2a'], [132, 128, '#8ab04a']].forEach(([x, y, c], i) => {
      s += C(x, y + 3, 28, shade(c, -.3)) + C(x, y, 28, c) + C(x - 4, y - 5, 17, shade(c, .22), 'opacity=".7"') + C(x, y, 28, 'none', `stroke="${shade(c, -.2)}" stroke-width="2"`);
      scatter(r, 5, 19, 8, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 2.6, i === 3 ? '#fff3b0' : '#4f9a3a'); });
    });
    return s;
  };

  T.dry = (p, r) => {
    let s = shadow() + R(100, 104, 170, 116, 14, '#a8793e') + R(100, 104, 158, 104, 10, '#c79a5c');
    scatter(r, 9, 22, 11, 62, 78).forEach(([x, y]) => { s += E(x, y, 9.5, 5.6, '#a8662a', r() * 180) + E(x - 1.6, y - 1.6, 5, 2, '#d09254', 0, 'opacity=".7"'); });
    scatter(r, 8, 22, 12, 140, 78).forEach(([x, y]) => { const a = r() * 180, dx = Math.cos(a * .01745) * 4.6, dy = Math.sin(a * .01745) * 4.6; s += C(x + dx, y + dy, 5.4, '#e6c690') + C(x - dx, y - dy, 5.4, '#e6c690') + C(x + dx - 1, y + dy - 1, 1, '#b8884a') + C(x - dx + 1, y - dy + 1, 1, '#b8884a'); });
    scatter(r, 8, 22, 12, 62, 130).forEach(([x, y]) => { s += S(`M${f(x - 7)} ${f(y + 3)} Q${f(x)} ${f(y - 10)} ${f(x + 7)} ${f(y + 3)}`, '#f1dca0', 6.4, `transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"`); });
    scatter(r, 6, 22, 14, 140, 130).forEach(([x, y]) => { s += S(`M${f(x - 14)} ${f(y)} q7 -8 14 0 t14 0`, '#e8a860', 3.6, `transform="rotate(${f(r() * 120 - 60)} ${f(x)} ${f(y)})"`); });
    return s;
  };

  T.sashimi = (p, r) => {
    let s = shadow() + E(100, 106, 92, 66, '#f6f2ea') + E(100, 106, 92, 66, 'none', 0, 'stroke="#d9d0c0" stroke-width="3"') + E(100, 106, 80, 54, '#fffdf8');
    s += E(150, 76, 24, 15, '#f1efe4') + [0, 1, 2, 3, 4, 5, 6].map(i => S(`M${f(132 + i * 5)} ${f(68 + (i % 2) * 5)} q4 8 ${f((i % 3) - 1)} 14`, '#ffffff', 1.8)).join('') + E(130, 92, 14, 7, '#4f9a3a', -25) + E(146, 94, 12, 6, '#5fae45', 20);
    [['#ff8a65', 62], ['#fbe6dc', 88], ['#d4382f', 114]].forEach(([c, y], row) => {
      for (let i = 0; i < 5; i++) { const x = 42 + i * 17; s += R(x, y, 24, 22, 6, c, -14) + R(x - 2, y - 4, 16, 4, 2, shade(c, .32), -14); if (row === 0) s += S(`M${f(x - 6)} ${f(y + 2)} l10 -4`, '#fff3e6', 1.6); }
    });
    return s + C(152, 130, 8, '#8ac45a') + C(148, 127, 3, '#b6dc80') + C(124, 134, 11, '#fff') + C(124, 134, 7.5, '#3a1f12');
  };

  T.fruit = (p, r) => {
    let s = vessel('plate');
    [[58, 64, -12], [98, 56, 8]].forEach(([x, y, a]) => {
      s += `<g transform="rotate(${a} ${x} ${y})">` + P(`M${x - 22} ${y - 10} L${x + 22} ${y - 10} Q${x} ${y + 30} ${x - 22} ${y - 10}Z`, '#e8453c') + S(`M${x - 22} ${y - 10} Q${x} ${y + 30} ${x + 22} ${y - 10}`, '#4f9a3a', 4.4) + S(`M${x - 22} ${y - 10} L${x + 22} ${y - 10}`, '#f4a0a0', 2);
      [[-9, 0], [0, 6], [9, 0]].forEach(([dx, dy]) => { s += E(x + dx, y + dy, 1.6, 2.6, '#2a1a1a'); });
      s += `</g>`;
    });
    s += C(144, 68, 18, '#f6a02a') + C(144, 68, 14, '#ffc662') + [0, 1, 2, 3, 4, 5].map(i => S(`M144 68 L${f(144 + Math.cos(i * 1.0472) * 14)} ${f(68 + Math.sin(i * 1.0472) * 14)}`, '#f6a02a', 1.4)).join('');
    s += C(148, 128, 17, '#7a5a2a') + C(148, 128, 15, '#8ac45a') + C(148, 128, 6, '#f4f6c8') + [...Array(10)].map((_, i) => C(148 + Math.cos(i * .6283) * 10, 128 + Math.sin(i * .6283) * 10, 1.1, '#2a2a2a')).join('');
    [[-12, -10], [0, -10], [12, -10], [-6, 1], [6, 1], [0, 12]].forEach(([dx, dy]) => { s += C(58 + dx, 126 + dy, 7.4, '#7a3a8a') + C(56 + dx, 124 + dy, 2.2, 'rgba(255,255,255,.4)'); });
    s += S('M58 112 q0 -8 6 -10', '#4f9a3a', 2.4) + berry(100, 132, 1.3) + berry(104, 100, 1);
    scatter(r, 4, 20, 10, 112, 140).forEach(([x, y]) => { s += C(x, y, 4.4, '#3a4a9a'); });
    return s;
  };

  T.octo = (p, r) => {
    let s = vessel('plate');
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 - 1.2, x = 100 + Math.cos(a) * 54, y = 100 + Math.sin(a) * 54; s += C(x, y, 14, p.edge || '#b06a8a') + C(x, y, 14, 'none', 'stroke="#8a4a6a" stroke-width="1.5"') + C(x, y, 9.5, p.inner || '#f5e2e6') + C(x, y, 3.2, '#d9a8b8'); }
    s += C(100, 100, 27, '#fff') + C(100, 100, 27, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(100, 100, 21, '#d9382b') + C(93, 93, 6, 'rgba(255,255,255,.3)');
    scatter(r, 9, 16, 5, 100, 100).forEach(([x, y]) => { s += C(x, y, 1.4, '#fff3d6'); });
    scatter(r, 3, 14, 8, 100, 100).forEach(([x, y]) => { s += C(x, y, 3, 'none', 'stroke="#4f9a3a" stroke-width="1.8"'); });
    return s;
  };

  T.tart = (p, r) => {
    let s = vessel('plate');
    [[66, 78], [134, 82], [100, 134]].forEach(([x, y]) => {
      s += C(x, y + 3, 33, '#a8661a');
      for (let i = 0; i < 16; i++) { const a = i * .3927; s += C(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 5.2, '#d9983a'); }
      s += C(x, y, 30, '#d9983a') + C(x, y, 25, p.fill || '#f7d34a') + C(x, y, 25, 'none', 'stroke="#c8862a" stroke-width="2"');
      if (p.fruit) { s += berry(x - 8, y - 4, .8) + berry(x + 8, y - 6, .8) + C(x + 2, y + 9, 5, '#3a4a9a') + C(x - 10, y + 8, 4.4, '#3a4a9a') + E(x + 12, y + 6, 6, 2.6, '#4f9a3a', 30); }
      else if (p.lemon) { s += C(x, y, 12, '#fff3a0') + C(x, y, 12, 'none', 'stroke="#e8c830" stroke-width="1.4"') + S(`M${x} ${y - 12} V${y + 12} M${x - 12} ${y} H${x + 12}`, '#e8c830', 1.2); }
      else if (!p.plain) scatter(r, 3, 14, 10, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 3.6, '#b8601a', 'opacity=".85"'); });
      s += E(x - 8, y - 9, 8, 3, 'rgba(255,255,255,.5)', -25);
    });
    return s;
  };

  T.scone = (p, r) => {
    let s = vessel('plate');
    [[66, 82, -14, '#d9a560'], [128, 92, 14, '#d09a54']].forEach(([x, y, a, c]) => {
      s += `<g transform="rotate(${a} ${x} ${y})">` + P(`M${x - 26} ${y + 18} L${x + 26} ${y + 18} L${x} ${y - 28}Z`, shade(c, -.2), `stroke="${shade(c, -.2)}" stroke-width="10" stroke-linejoin="round"`) + P(`M${x - 26} ${y + 14} L${x + 26} ${y + 14} L${x} ${y - 30}Z`, c, `stroke="${c}" stroke-width="10" stroke-linejoin="round"`) + P(`M${x - 14} ${y + 4} L${x + 14} ${y + 4} L${x} ${y - 20}Z`, shade(c, .22), `stroke="${shade(c, .22)}" stroke-width="5" stroke-linejoin="round"`);
      scatter(r, 7, 14, 6, x, y + 2).forEach(([sx, sy]) => { s += C(sx, sy, 1.4, shade(c, -.3)); });
      s += '</g>';
    });
    return s + C(66, 148, 17, '#fff') + C(66, 148, 17, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(66, 148, 12, '#a8182a') + C(62, 144, 3.4, 'rgba(255,255,255,.4)') + E(140, 148, 17, 9, '#fffaf4') + E(135, 145, 8, 3.6, '#fff');
  };

  T.madeleine = (p, r) => {
    let s = vessel('plate');
    [[64, 78, -20], [136, 80, 18], [100, 132, 4]].forEach(([x, y, a]) => {
      s += `<g transform="rotate(${a} ${x} ${y})">` + P(`M${x - 24} ${y + 4} Q${x - 28} ${y - 22} ${x} ${y - 24} Q${x + 28} ${y - 22} ${x + 24} ${y + 4} Q${x} ${y + 30} ${x - 24} ${y + 4}Z`, '#c8902a') + P(`M${x - 22} ${y + 2} Q${x - 25} ${y - 20} ${x} ${y - 22} Q${x + 25} ${y - 20} ${x + 22} ${y + 2} Q${x} ${y + 24} ${x - 22} ${y + 2}Z`, '#e8b64a');
      for (let i = -3; i <= 3; i++) s += S(`M${f(x + i * 3)} ${f(y + 19 - Math.abs(i))} L${f(x + i * 7)} ${f(y - 18)}`, '#c8902a', 1.6);
      s += E(x, y - 14, 14, 5, '#f4d27a') + '</g>';
    });
    scatter(r, 30, 70, 5).forEach(([x, y]) => { s += C(x, y, 1, 'rgba(255,255,255,.8)'); });
    return s;
  };

  T.rings = (p, r) => {
    let s = vessel('plate');
    [[68, 80, 25], [124, 90, 27], [86, 130, 22]].forEach(([x, y, rad]) => {
      s += C(x, y + 2, rad, 'none', `stroke="${shade(p.c, -.3)}" stroke-width="16"`) + C(x, y, rad, 'none', `stroke="${p.c}" stroke-width="14"`) + C(x, y, rad, 'none', `stroke="${shade(p.c, .3)}" stroke-width="3" stroke-dasharray="22 120" opacity=".9"`);
      for (let i = 0; i < 9; i++) { const a = i * .698 + 1; s += C(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 1.6, shade(p.c, -.3)); }
    });
    return s + C(150, 148, 17, '#fff') + C(150, 148, 17, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(150, 148, 12, p.dip || '#d9382b') + C(146, 144, 3.4, 'rgba(255,255,255,.4)');
  };

  T.jerky = (p, r) => {
    let s = vessel('plate');
    for (let i = 0; i < 3; i++) {
      const y = 66 + i * 30, a = -3 + i * 3;
      s += R(92, y + 2, 126, 24, 8, shade(p.c, -.3), a) + R(92, y, 126, 24, 8, p.c, a) + R(92, y - 5, 112, 6, 3, shade(p.c, .3), a);
      for (let k = 0; k < 9; k++) s += S(`M${f(40 + k * 12)} ${f(y - 9)} l0 18`, shade(p.c, -.22), 1.2, `transform="rotate(${a} 92 ${y})"`);
      s += C(60 + i * 24, y + 3, 3, '#6a3a12', 'opacity=".6"') + C(120 - i * 18, y - 2, 2.4, '#6a3a12', 'opacity=".6"');
    }
    return s + C(160, 152, 14, '#fff') + C(160, 152, 14, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(160, 152, 10, '#fff3d0') + S('M154 152 q6 -6 12 0', '#d9382b', 2.4);
  };

  T.gelato = (p, r) => {
    let s = shadow(174, 54) + R(138, 96, 7, 76, 3, '#e8503a', 28) + E(150, 56, 11, 7, '#e8503a', 28);
    s += P('M60 106 L140 106 L128 170 L72 170Z', '#fffaf0') + P('M62 120 L138 120 L136 134 L64 134Z', '#e8689a') + S('M60 106 L72 170 M140 106 L128 170', '#e4ddcf', 2);
    s += E(100, 104, 46, 14, p.c1) + E(100, 94, 44, 22, p.c1) + E(100, 76, 36, 17, p.c2) + E(100, 70, 30, 11, shade(p.c2, .12));
    for (let i = 0; i < 4; i++) s += S(`M${f(62 + i * 3)} ${f(94 + i * 4)} q38 ${f(-8 - i * 2)} ${f(76 - i * 6)} 0`, shade(p.c1, .25), 2.2, 'opacity=".8"') + S(`M${f(72 + i * 3)} ${f(78 + i * 3)} q28 ${f(-6 - i)} ${f(56 - i * 6)} 0`, shade(p.c2, .25), 2, 'opacity=".8"');
    return s + E(92, 60, 10, 4, 'rgba(255,255,255,.6)', -15);
  };

  T.sundae = (p, r) => {
    let s = vessel('plate');
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 - 1.2, x = 100 + Math.cos(a) * 50, y = 100 + Math.sin(a) * 50; s += C(x, y + 2, 14, '#1f1018') + C(x, y, 14, '#3a2030') + C(x, y, 9, '#5a3a48'); scatter(r, 4, 8, 4, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 1.5, '#f0e0d0'); }); }
    [[0, 0], [-12, 8], [10, 10], [4, -12]].forEach(([dx, dy], i) => { s += E(100 + dx, 100 + dy, 11, 8, i % 2 ? '#7a3a2a' : '#a8503a', i * 40) + E(99 + dx, 98 + dy, 6, 3, 'rgba(255,255,255,.25)', i * 40); });
    return s + C(150, 152, 13, '#fff') + C(150, 152, 13, 'none', 'stroke="#e4ddcf" stroke-width="2"') + scatter(r, 14, 8, 2, 150, 152).map(([x, y]) => C(x, y, 1.2, '#d9d3c6')).join('');
  };

  T.bun = (p, r) => {
    let s = vessel('plate');
    [[66, 80], [134, 84], [100, 134]].forEach(([x, y]) => {
      const bc = p.c || '#fbf3e4';
      s += C(x, y + 3, 32, shade(bc, -.2)) + C(x, y, 32, bc) + C(x - 6, y - 8, 18, '#ffffff', 'opacity=".4"');
      if (p.plain) { if (p.sugar) scatter(r, 26, 26, 4, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 1.2, 'rgba(255,255,255,.9)'); }); if (p.crumb) scatter(r, 22, 26, 4, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 2.4, shade(bc, -.25)); }); if (p.seed) s += C(x, y, 9, shade(bc, -.25)) + C(x, y, 5, '#f6e8c0'); return; }
      for (let i = 0; i < 9; i++) { const a = i * .698; s += S(`M${f(x + Math.cos(a) * 5)} ${f(y + Math.sin(a) * 5)} Q${f(x + Math.cos(a + .4) * 16)} ${f(y + Math.sin(a + .4) * 16)} ${f(x + Math.cos(a + .2) * 25)} ${f(y + Math.sin(a + .2) * 25)}`, '#d8ccb2', 1.6); }
      s += C(x, y, 4, '#efe4cc');
    });
    return s;
  };

  T.soft = (p, r) => {
    let s = shadow(174, 50) + P('M68 112 L132 112 L100 178Z', '#e0a860') + S('M76 120 L108 162 M88 114 L116 150 M124 120 L92 162 M112 114 L84 150', '#c0883a', 1.6) + S('M68 112 L132 112 L100 178Z', '#b8803a', 2.6);
    [[112, 38, 13], [96, 31, 12], [81, 23, 11], [68, 14, 9]].forEach(([y, w, h], i) => { s += E(100, y, w, h, shade(p.c, -.08 - i * .02)) + E(100, y - 3, w - 3, h - 3, p.c); });
    s += P('M96 62 Q104 50 100 44 Q112 52 106 64Z', p.c) + E(86, 92, 10, 3.6, 'rgba(255,255,255,.7)', -20) + E(90, 76, 8, 3, 'rgba(255,255,255,.7)', -20);
    return s;
  };

  T.affogato = (p, r) => {
    let s = vessel('bowl', '#f5f1e8', '#3a2012') + C(100, 100, 60, '#5a3018');
    for (let i = 0; i < 5; i++) s += S(`M${f(60 + i * 3)} ${f(80 + i * 10)} q${f(40 - i * 4)} ${f(-8 + i * 2)} ${f(80 - i * 6)} 0`, '#7a4a28', 2.4, 'opacity=".8"');
    s += R(152, 62, 9, 56, 3, '#d9a560', 38) + R(152, 62, 9, 56, 3, 'none', 38, 'stroke="#b8803a" stroke-width="1.4"');
    s += C(100, 102, 31, '#e8dcc4') + C(100, 98, 31, '#fffaf0') + C(90, 88, 9, 'rgba(255,255,255,.8)') + S('M72 108 q14 14 30 6 q14 -4 26 -14', '#5a3018', 3.6, 'opacity=".85"');
    scatter(r, 16, 26, 5, 100, 98).forEach(([x, y]) => { s += C(x, y, 1.3, '#6a3a1c'); });
    return s + gloss();
  };

  T.pancakes = (p, r) => {
    let s = shadow(172, 76) + E(100, 152, 80, 14, '#fff') + E(100, 152, 80, 14, 'none', 0, 'stroke="#e4ddcf" stroke-width="2"');
    for (let i = 0; i < 4; i++) { const y = 138 - i * 14; s += R(100, y, 108 - i * 2, 15, 7, '#d99a42') + R(100, y - 2, 102 - i * 2, 9, 4, '#f0c068'); }
    s += E(100, 86, 52, 12, '#f0c068') + E(100, 86, 46, 9, '#a8501a') + E(66, 100, 5, 14, '#a8501a') + E(104, 104, 5, 20, '#a8501a') + E(134, 98, 5, 12, '#a8501a');
    s += R(100, 78, 22, 11, 2, '#fff2a8', -6) + R(96, 74, 12, 4, 1.5, '#fffbd0', -6) + berry(130, 74, .9) + C(72, 78, 5.5, '#3a4a9a') + C(82, 82, 5, '#4a5aaa');
    return s;
  };

  T.walnut = (p, r) => {
    let s = vessel('plate');
    [[58, 80], [102, 68], [146, 82], [68, 124], [114, 122], [152, 128]].forEach(([x, y], i) => {
      const a = i * 33 - 20;
      s += `<g transform="rotate(${a} ${x} ${y})">` + E(x, y + 3, 24, 15, '#7a4a1a') + C(x - 9, y, 14, '#a8662a') + C(x + 9, y, 14, '#a8662a') + C(x - 11, y - 3, 6, '#c8863a') + C(x + 7, y - 3, 6, '#c8863a') + S(`M${x} ${y - 14} Q${x - 3} ${y} ${x} ${y + 14}`, '#6a3a12', 2) + '</g>';
    });
    return s;
  };

  T.tteok = (p, r) => {
    let s = vessel('plate');
    if (p.kind === 'half') {
      [[56, 76, '#fffaf0'], [104, 70, '#9bc66b'], [150, 80, '#f6b8c8'], [70, 122, '#e8d49a'], [118, 122, '#fffaf0'], [152, 130, '#9bc66b']].forEach(([x, y, c], i) => {
        s += `<g transform="rotate(${i * 25 - 30} ${x} ${y})">` + P(`M${x - 22} ${y + 8} A22 22 0 0 1 ${x + 22} ${y + 8} Q${x} ${y + 18} ${x - 22} ${y + 8}Z`, shade(c, -.15)) + P(`M${x - 21} ${y + 6} A21 21 0 0 1 ${x + 21} ${y + 6} Q${x} ${y + 15} ${x - 21} ${y + 6}Z`, c) + E(x - 6, y - 6, 8, 3, 'rgba(255,255,255,.6)', -20) + '</g>';
      });
      return s;
    }
    [[62, 70, -8], [124, 66, 10], [66, 112, 6], [128, 110, -6], [96, 148, 3]].forEach(([x, y, a]) => {
      s += R(x, y + 2, 54, 28, 9, '#c8a85a', a) + R(x, y, 54, 28, 9, p.c || '#e8d49a', a);
      scatter(r, 14, 22, 5, x, y).forEach(([sx, sy]) => { s += C(sx, sy, 1.4, '#b8903a', 'opacity=".8"'); });
      s += R(x - 4, y - 6, 30, 6, 3, 'rgba(255,255,255,.4)', a);
    });
    return s;
  };

  T.hwachae = (p, r) => {
    let s = vessel('bowl', '#e4e8f0', '#f8b4bc') + C(100, 100, 62, '#fbc4ca');
    scatter(r, 5, 54, 14).forEach(([x, y]) => { s += R(x, y, 11, 11, 2, 'rgba(255,255,255,.75)', r() * 90, 'stroke="#d8e8f0" stroke-width="1"'); });
    scatter(r, 7, 50, 16).forEach(([x, y]) => { s += C(x, y, 9, '#e8453c') + C(x - 2, y - 2, 4, '#f06a5a') + C(x + 3, y + 2, 1, '#2a1a1a') + C(x - 3, y + 4, 1, '#2a1a1a'); });
    scatter(r, 5, 52, 16).forEach(([x, y]) => { s += C(x, y, 8, '#9ccc65') + C(x - 2, y - 2, 3.4, '#bfe08a'); });
    scatter(r, 4, 50, 16).forEach(([x, y]) => { s += C(x, y, 7.5, '#f6a02a') + C(x - 2, y - 2, 3, '#ffc662'); });
    scatter(r, 3, 48, 18).forEach(([x, y]) => { s += C(x, y, 7, '#fff3a0') + C(x - 2, y - 2, 3, '#fff'); });
    return s + gloss();
  };

  T.choco = (p, r) => {
    let s = shadow() + R(100, 104, 170, 112, 10, '#3a2012') + R(100, 104, 160, 102, 7, '#5a3a22');
    [[52, 76, '#3a2012'], [100, 76, '#8a5a38'], [148, 76, '#f3e6c8'], [52, 130, '#8a5a38'], [100, 130, '#f3e6c8'], [148, 130, '#3a2012']].forEach(([x, y, c], i) => {
      s += C(x, y, 22, '#efe6d6') + C(x, y, 22, 'none', 'stroke="#d8ccb2" stroke-width="2"');
      s += i % 2 ? R(x, y, 28, 28, 7, c, 45) + R(x - 4, y - 5, 14, 5, 2.5, shade(c, .3), 45) : C(x, y, 15, c) + C(x - 4, y - 5, 5.5, shade(c, .3));
      if (i === 1) s += S(`M${x - 7} ${y} q7 -7 14 0`, '#f3e6c8', 2.4);
      if (i === 4) s += C(x, y, 4, '#d9382b');
    });
    return s;
  };

  T.cupcake = (p, r) => {
    let s = shadow(172, 62) + P('M58 112 L142 112 L130 172 L70 172Z', '#e8689a');
    for (let i = 0; i < 6; i++) s += S(`M${f(70 + i * 12)} 114 L${f(74 + i * 10)} 170`, '#f6a0c0', 2);
    s += E(100, 112, 46, 12, p.c) + E(100, 98, 38, 15, shade(p.c, -.05)) + E(100, 84, 28, 13, p.c) + E(100, 70, 17, 11, shade(p.c, -.05)) + P('M94 62 Q100 48 106 62Z', p.c) + E(88, 90, 8, 3, 'rgba(255,255,255,.6)', -20);
    scatter(r, 14, 30, 6, 100, 88).forEach(([x, y]) => { s += R(x, y, 6, 2.2, 1, ['#3a86ff', '#ffd23a', '#e0568a', '#6aa84f'][Math.floor(r() * 4)], r() * 180); });
    return s + C(100, 54, 7, '#d9382b') + C(97, 51, 2.4, 'rgba(255,255,255,.6)');
  };

  T.pie = (p, r) => {
    let s = vessel('plate') + C(100, 103, 72, '#a8661a') + C(100, 100, 72, '#d9983a');
    for (let i = 0; i < 24; i++) { const a = i * .2618; s += C(100 + Math.cos(a) * 67, 100 + Math.sin(a) * 67, 4.6, '#c8862a'); }
    s += C(100, 100, 60, '#a8502a');
    [Math.PI / 4, -Math.PI / 4].forEach(th => { const u = [Math.cos(th), Math.sin(th)], n = [-Math.sin(th), Math.cos(th)]; for (let d = -48; d <= 48; d += 16) { const L = Math.sqrt(58 * 58 - d * d), cx = 100 + n[0] * d, cy = 100 + n[1] * d; s += S(`M${f(cx - u[0] * L)} ${f(cy - u[1] * L)} L${f(cx + u[0] * L)} ${f(cy + u[1] * L)}`, '#e8b04a', 7) + S(`M${f(cx - u[0] * L)} ${f(cy - u[1] * L)} L${f(cx + u[0] * L)} ${f(cy + u[1] * L)}`, '#f6d078', 2.4); } });
    return s + C(100, 100, 60, 'none', 'stroke="#d9983a" stroke-width="3"') + E(80, 72, 22, 6, 'rgba(255,255,255,.3)', -30);
  };

  T.twist = (p, r) => {
    let s = vessel('plate');
    [[100, 68, -5], [100, 102, 4], [100, 136, -3]].forEach(([x, y, a]) => {
      const w = sg => `M${x - 40} ${y} q10 ${12 * sg} 20 0 t20 0 t20 0 t20 0`, t = `transform="rotate(${a} ${x} ${y})"`;
      s += S(w(-1), shade(p.c, -.25), 14, t) + S(w(1), shade(p.c, -.25), 14, t) + S(w(-1), p.c, 11, t) + S(w(1), shade(p.c, .1), 11, t);
    });
    scatter(r, 60, 60, 3, 100, 102).forEach(([x, y]) => { s += C(x, y, 1.1, 'rgba(255,255,255,.9)'); });
    return s;
  };

  T.roll = (p, r) => {
    let s = vessel('plate');
    [[66, 84], [134, 88], [100, 138]].forEach(([x, y]) => {
      s += C(x, y + 3, 30, shade(p.c, -.3)) + C(x, y, 30, p.c);
      for (let i = 0; i < 4; i++) s += C(x, y, 24 - i * 6, 'none', `stroke="${i % 2 ? p.c : '#fffaf4'}" stroke-width="3.4"`);
      s += C(x, y, 3, '#fffaf4') + E(x - 8, y - 12, 8, 3, 'rgba(255,255,255,.5)', -25);
    });
    return s;
  };

  T.brulee = (p, r) => {
    let s = vessel('plate') + C(100, 103, 66, '#d8d0c0') + C(100, 100, 66, '#faf6ee') + C(100, 100, 52, '#e0a840') + C(100, 100, 52, 'none', 'stroke="#c8862a" stroke-width="2.4"');
    for (let i = 0; i < 9; i++) s += S(`M${f(70 + r() * 60)} ${f(70 + r() * 60)} l${f((r() - .5) * 26)} ${f((r() - .5) * 26)}`, '#8a4a14', 1.4);
    s += E(82, 82, 20, 6, 'rgba(255,255,255,.5)', -30) + C(126, 84, 7, '#c0283a') + C(138, 94, 7, '#c0283a') + C(130, 104, 6, '#a8182a') + E(112, 78, 9, 4, '#4f9a3a', -30);
    return s;
  };

  T.cheese = (p, r) => {
    let s = shadow() + R(100, 104, 178, 114, 12, '#a8793e') + R(100, 104, 168, 104, 9, '#c79a5c');
    s += P('M34 124 L100 124 L100 84Z', '#f6d24a') + R(67, 130, 66, 12, 2, '#e8b830') + C(80, 114, 3, '#e8b830') + C(66, 120, 2.4, '#e8b830');
    s += E(140, 84, 26, 17, '#e8dcb8') + E(140, 82, 24, 15, '#faf3d8') + P('M140 82 L164 76 L164 88Z', '#f6e8a0');
    s += R(124, 132, 34, 20, 3, '#f2efe0') + [[114, 130], [124, 136], [134, 128], [128, 126]].map(([x, y]) => C(x, y, 2.2, '#6a8aa8')).join('');
    [[52, 64], [78, 56], [104, 62]].forEach(([x, y], i) => { s += R(x, y, 20, 20, 3, '#e8c880', i * 10 - 10) + [[-4, -4], [4, -4], [-4, 4], [4, 4]].map(([dx, dy]) => C(x + dx, y + dy, 1, '#c8a050')).join(''); });
    [[-12, -10], [0, -10], [12, -10], [-6, 1], [6, 1], [0, 12]].forEach(([dx, dy]) => { s += C(160 + dx * .8, 134 + dy * .8, 6.4, '#7a3a8a') + C(158 + dx * .8, 132 + dy * .8, 1.8, 'rgba(255,255,255,.4)'); });
    return s + E(58, 90, 7, 5, '#a8662a', 20) + E(70, 98, 7, 5, '#a8662a', -20);
  };

  T.sausage = (p, r) => {
    let s = vessel('plate');
    [[100, 66, -4, '#c4442a'], [100, 100, 3, '#b8381e'], [100, 134, -2, '#c4442a']].forEach(([x, y, a, c]) => {
      s += R(x, y + 2, 128, 24, 12, shade(c, -.3), a) + R(x, y, 128, 24, 12, c, a) + R(x - 6, y - 6, 100, 6, 3, shade(c, .3), a);
      for (let k = 0; k < 7; k++) s += S(`M${f(52 + k * 15)} ${f(y - 10)} l8 20`, '#5a1a10', 2.4, `transform="rotate(${a} ${x} ${y})"`);
    });
    return s + S('M40 84 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0', '#f2c230', 3.4) + S('M44 118 q10 -8 20 0 t20 0 t20 0 t20 0', '#d9382b', 3) + E(160, 152, 9, 4, '#4f9a3a', 20);
  };

  T.popcorn = (p, r) => {
    let s = shadow(174, 56);
    scatter(r, 34, 52, 8, 100, 70).forEach(([x, y]) => { if (y < 104) s += C(x - 3, y, 8, '#fff3c8') + C(x + 4, y - 2, 7, '#fff3c8') + C(x, y + 4, 6.5, '#fff') + C(x + 5, y + 3, 4, p.c || '#f6e08a'); });
    s += P('M54 100 L146 100 L134 174 L66 174Z', '#fffaf0');
    [[54, 66], [76, 88], [98, 110], [120, 132], [142, 146]].forEach(([a], i) => { s += P(`M${a} 100 L${a + 11} 100 L${f(66 + i * 15.5)} 174 L${f(66 + i * 15.5 - 11)} 174Z`, '#d9382b'); });
    return s + R(100, 101, 94, 7, 3, '#c8302a') + S('M70 108 L76 168', 'rgba(255,255,255,.3)', 3);
  };

  T.shellfish = (p, r) => {
    let s = shadow() + C(100, 100, 86, '#2a2a30') + C(100, 100, 78, '#3a3a42');
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.2832, x = 100 + Math.cos(a) * 46, y = 100 + Math.sin(a) * 46;
      s += `<g transform="rotate(${f(a * 57.3 + 90)} ${f(x)} ${f(y)})">` + P(`M${f(x)} ${f(y + 14)} Q${f(x - 20)} ${f(y)} ${f(x - 17)} ${f(y - 10)} Q${f(x)} ${f(y - 22)} ${f(x + 17)} ${f(y - 10)} Q${f(x + 20)} ${f(y)} ${f(x)} ${f(y + 14)}Z`, p.shell, `stroke="${shade(p.shell, -.3)}" stroke-width="1.6"`)
        + [-9, -3, 3, 9].map(d => S(`M${f(x)} ${f(y + 12)} L${f(x + d * 1.6)} ${f(y - 15)}`, shade(p.shell, -.18), 1.2)).join('') + E(x, y - 1, 8, 6, p.meat || '#fffaf0') + (p.cheese ? E(x, y - 2, 7, 4.5, p.cheese) : '') + '</g>';
    }
    return s + C(100, 100, 18, 'none', 'stroke="#4a4a52" stroke-width="2"') + scatter(r, 6, 14, 6, 100, 100).map(([x, y]) => C(x, y, 2.4, '#7cc24a')).join('');
  };

  T.corn = (p, r) => {
    let s = vessel('plate') + E(100, 102, 62, 50, '#f6c64a') + E(100, 99, 60, 47, '#fbd860');
    scatter(r, 70, 54, 5, 100, 100).forEach(([x, y]) => { s += C(x, y, 3, '#f8e24a') + C(x - .8, y - .8, 1.2, '#fff3a0'); });
    scatter(r, 10, 50, 12, 100, 100).forEach(([x, y]) => { s += C(x, y, 6, '#d9902c', 'opacity=".55"'); });
    scatter(r, 12, 54, 8, 100, 100).forEach(([x, y]) => { s += C(x, y, 1.6, '#4f9a3a'); });
    return s + S('M60 90 q14 -10 28 0 t28 0 t28 0', '#fffaf0', 3.2, 'opacity=".9"');
  };

  T.bruschetta = (p, r) => {
    let s = vessel('plate');
    [[58, 82, -15], [104, 72, 8], [148, 88, 20], [76, 128, 5], [126, 130, -10]].forEach(([x, y, a]) => {
      s += `<g transform="rotate(${a} ${x} ${y})">` + E(x, y + 3, 25, 17, '#a8702a') + E(x, y, 25, 17, '#e0b070') + E(x, y, 21, 13, '#f3d9a0');
      scatter(r, 5, 14, 6, x, y).forEach(([sx, sy]) => { s += R(sx, sy, 5.5, 5.5, 1.2, '#d9382b', r() * 90); });
      s += E(x + 5, y - 3, 7, 3.4, '#4f9a3a', 30) + '</g>';
    });
    return s;
  };

  T.caprese = (p, r) => {
    let s = vessel('plate');
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.2832, x = 100 + Math.cos(a) * 46, y = 100 + Math.sin(a) * 46, a2 = a + .38, x2 = 100 + Math.cos(a2) * 46, y2 = 100 + Math.sin(a2) * 46;
      s += C(x2, y2, 15, '#d8d0c0') + C(x2, y2, 14, '#fffaf0') + E(x2 - 3, y2 - 4, 7, 3, '#fff') + C(x, y, 15, '#c0282a') + C(x, y, 14, '#e8372b') + C(x, y, 7, '#f06a5a') + E(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 7, 3.4, '#4f9a3a', a * 57.3);
    }
    return s + C(100, 100, 17, '#fff') + C(100, 100, 17, 'none', 'stroke="#e4ddcf" stroke-width="2"') + C(100, 100, 12, '#d9c050') + C(96, 96, 3.4, 'rgba(255,255,255,.4)');
  };

  /* ── 메뉴별 설정 ── */
  const rd = '#d9382b', gr = '#5fae45', br = '#7a4a2a', cr = '#fff3d6';
  const SPEC = {
    // 한식
    '김치찌개': ['soup', {v:'pot', broth:'#c4281c', top:[['chunks','#ea7a56',7],['tofu','#fff3d6',3],['rings','#6aa84f',7],['slice','#e8a0a0',3]]}],
    '된장찌개': ['soup', {v:'pot', rim:'#4a3328', broth:'#a8763a', top:[['tofu','#fff3d6',4],['chunks','#9bc66b',5],['potato','#e2c27a',3],['rings','#4f9a3a',6],['dots','#d9382b',3]]}],
    '순두부찌개': ['soup', {v:'pot', rim:'#4a3328', broth:'#d9482a', top:[['tofu','#fffaf0',3],['egg','',1],['clam','#e9d9b8',3],['rings','#4f9a3a',6],['dots','#8a1c10',8]]}],
    '비빔밥': ['rice', {mode:'bibim'}],
    '불고기': ['grill', {meat:'#8a4a2a', n:7, top:[['strip','#f3e3b8',8],['mush','#c9a06a',3],['dots','#f08a2a',4]]}],
    '냉면': ['noodle', {rim:'#8fb4c8', broth:'#d6ebf3', noodle:'#9a8a6a', w:3.8, ring:[['egg',''],['chunks','#f0e4b8'],['rings','#6aa84f'],['chunks','#e86a4a'],['ice',''],['chunks','#9bc66b']]}],
    '삼겹살': ['grill', {meat:'#f2cdb8', stripes:'#c0553a', n:7, top:[['round','#f6e6a0',2],['dots','#fffaf0',4],['strip','#f2d27a',3]]}],
    '갈비찜': ['grill', {meat:'#6a3418', shape:'blob', n:7, dotsOn:'#a8642e', top:[['potato','#f08a2a',3],['round','#e2c27a',3],['round','#c0392b',2],['strip','#4f9a3a',2]]}],
    '국밥': ['soup', {v:'pot', rim:'#4a3328', broth:'#efe3cf', top:[['slice','#e0c49a',5],['rings','#4f9a3a',8],['dots','#d9382b',4],['dots','#8a6a4a',5]]}],
    '칼국수': ['noodle', {rim:'#d9c6a2', broth:'#e8d4a0', noodle:'#f6e6bc', w:5, ring:[['clam','#e0cfae'],['chunks','#9bc66b'],['egg',''],['chunks','#f0e4b8']], top:[['rings','#4f9a3a',5]]}],
    '제육볶음': ['grill', {meat:'#c4442a', n:7, top:[['strip','#f3e3b8',7],['rings','#6aa84f',7],['dots','#fff3d6',5]]}],
    '닭갈비': ['soup', {v:'pot', rim:'#2a2a30', broth:'#d9552a', top:[['chunks','#d98a58',6],['leaf','#9bd070',6],['chunks','#fff0cc',4],['potato','#f2c230',3],['rings','#4f9a3a',5]]}],
    '죽': ['soup', {v:'bowl', rim:'#b5693c', broth:'#f1e6c8', top:[['dots','#f08a2a',9],['rings','#6aa84f',6],['dots','#5a4a3a',10],['slice','#e8c8a0',2]]}],
    '보쌈': ['fan', {crust:'#e0b49a', inner:'#f6e3d3', n:5, lemon:false, bed:'#a8d77c', top:[['leaf','#7cc24a',3],['chunks','#d9382b',3],['round','#fffaf0',2]]}],
    '감자탕': ['soup', {v:'pot', rim:'#4a3328', broth:'#b4401f', top:[['bone','',4],['potato','#e8c36a',4],['leaf','#4f9a3a',5],['rings','#6aa84f',5],['dots','#8a1c10',6]]}],
    '부대찌개': ['soup', {v:'pot', rim:'#4a4a54', broth:'#d4401f', top:[['sausage','#f08a8a',5],['slice','#f0a0a0',3],['tofu','#ffc62e',2],['dots','#c98a3a',5],['rings','#4f9a3a',5]], noodle:'#f0d890'}],
    '설렁탕': ['soup', {v:'bowl', rim:'#e8e0d0', broth:'#f3eee3', top:[['slice','#d9bc94',3],['rings','#4f9a3a',9],['dots','#8a6a4a',6]], noodle:'#f7f0dc'}],
    '삼계탕': ['soup', {v:'pot', rim:'#4a3328', broth:'#efe0b8', top:[['round','#d9a06a',3],['dots','#d9382b',3],['rings','#4f9a3a',5]], bigChicken:true}],
    '찜닭': ['soup', {v:'pot', rim:'#2a2a30', broth:'#6a3418', top:[['chunks','#a8642e',6],['potato','#f2c230',3],['round','#f08a2a',3],['strip','#c9c3b8',8],['rings','#d9382b',3]]}],
    '김치볶음밥': ['rice', {mode:'fried', color:'#e8985a', speck:['#d9382b','#fff3b0','#f2d27a','#b5523a'], egg:true}],
    '곱창': ['grill', {meat:'#e8b894', shape:'curl', n:8, leaf:'#6aa84f', top:[['round','#fff3d0',3],['rings','#4f9a3a',4],['dots','#d9382b',3]]}],
    '잔치국수': ['noodle', {rim:'#f5f1e8', broth:'#e9d9b0', noodle:'#f7f2e2', w:3.6, ring:[['strip','#9bc66b'],['strip','#f7d44a'],['strip','#9bc66b'],['strip','#f7d44a']], top:[['dots','#1f2a22',3],['dots','#d9382b',2]]}],
    '낙지볶음': ['soup', {v:'pot', rim:'#2a2a30', broth:'#c92f1a', top:[['tentacle','#f4c6c6',4],['strip','#f3e3b8',6],['leaf','#9bd070',4],['dots','#fff3d6',5]]}],
    '생선구이': ['fish', {color:'#d99a50'}],
    '해물파전': ['pancake', {}],
    '수제비': ['soup', {v:'bowl', rim:'#b5693c', broth:'#e8d9b4', top:[['clam','#f6ead0',8],['potato','#e2c27a',3],['chunks','#9bc66b',3],['rings','#4f9a3a',5]]}],
    // 일식
    '우동': ['noodle', {rim:'#2f4a6e', broth:'#e6c68a', noodle:'#fbf3df', w:6, ring:[['fishcake',''],['chunks','#a8642e'],['shrimp','#f08a4a'],['leaf','#6aa84f']], top:[['rings','#4f9a3a',5]]}],
    '규동': ['rice', {rim:'#2f4a6e', pieces:['#8a4a24','#a8642e'], n:8, center:'egg', dots:'#f3e0b0'}],
    '라멘': ['noodle', {rim:'#b5321f', broth:'#e0c9a0', noodle:'#f2d27a', w:3.8, ring:[['round','#e0a07a'],['egg',''],['round','#e0a07a'],['chunks','#1f2a22'],['egg','']], top:[['dots','#f6d24a',6],['rings','#4f9a3a',5]]}],
    '돈카츠': ['fan', {crust:'#d9902c', inner:'#f2c260', n:5, crumb:true}],
    '초밥': ['sushi', {colors:['#ff8a65','#d9382b','#fff3e6','#f7d44a','#ff8a65','#f08a9a'], nori:true, stripe:true}],
    '오마카세': ['sushi', {colors:['#f4a090','#c0392b','#fff3e6','#f7d44a','#d9b47a','#f08a9a'], nori:true, stripe:true}],
    '소바': ['soba', {}],
    '연어덮밥': ['rice', {rim:'#2f4a6e', pieces:['#ff8a65','#ffa88a'], n:8, center:'ikura'}],
    '텐동': ['rice', {rim:'#2f4a6e', pieces:['#e6a838','#d9902c','#f2c260'], n:7, shape:'fry', dots:'#6a3a12'}],
    '타코야끼': ['tako', {}],
    '오코노미야끼': ['pancake', {okonomi:true, base:'#d9a04a'}],
    '샤브샤브': ['hotpot', {top:[['slice','#f4b8b0',6],['leaf','#9bd070',6],['tofu','#fffaf0',3],['mush','#c9a06a',4],['rings','#4f9a3a',4]]}],
    '야키토리': ['skewer', {colors:['#b5693c','#e0a86a','#6aa84f'], glaze:'#6a3418', board:'#9a7a54'}],
    '장어덮밥': ['rice', {rim:'#b5321f', pieces:['#4a2410','#5a2e18'], n:6, dots:'#6aa84f'}],
    // 양식
    '햄버거': ['burger', {}],
    '피자': ['pizza', {}],
    '샐러드': ['salad', {}],
    '파스타': ['pasta', {noodle:'#f2d27a', sauce:'#d9382b', top:[['leaf','#5fae45',5],['round','#d9382b',3],['dots','#fff3d6',5]]}],
    '리조또': ['rice', {mode:'creamy', color:'#f4e2b0', top:[['mush','#c9a06a',5],['leaf','#5fae45',4],['dots','#6aa84f',8]]}],
    '스테이크': ['steak', {}],
    '오므라이스': ['omurice', {}],
    '샌드위치': ['sandwich', {}],
    '그라탕': ['gratin', {}],
    '감바스': ['gamba', {}],
    '브런치': ['brunch', {}],
    '라자냐': ['gratin', {rect:true, top:'#e8b43e'}],
    '폭립': ['ribs', {}],
    '타코': ['taco', {}],
    // 중식
    '짜장면': ['noodle', {rim:'#f5f1e8', sauceBase:'#f5ecd5', noodle:'#ecd9a8', w:4.6, dry:true, dollop:'#2b1a12', ring:[['strip','#7cc24a'],['strip','#9bd070'],['strip','#7cc24a']]}],
    '짬뽕': ['noodle', {rim:'#b5321f', broth:'#d9361f', noodle:'#f2dfa6', w:4, ring:[['clam','#5a5a66'],['shrimp','#f08a4a'],['clam','#5a5a66'],['chunks','#fff0cc'],['leaf','#7cc24a']], top:[['rings','#f6d24a',4],['dots','#8a1c10',6]]}],
    '볶음밥': ['rice', {mode:'fried', color:'#f2d27a', speck:['#fff3b0','#6aa84f','#f08a2a','#d9382b'], top:[['shrimp','#f08a4a',2],['rings','#4f9a3a',4]]}],
    '군만두': ['dumpling', {}],
    '탕수육': ['fried', {shape:'cube', color:'#e8a83a', sauce:'#f08a3a', n:9, top:[['strip','#f08a2a',4],['strip','#7cc24a',3],['round','#f6d24a',2]]}],
    '마라탕': ['soup', {v:'pot', rim:'#2a2a30', broth:'#b01a10', top:[['rings','#f08a6a',6],['dots','#1f1410',10],['leaf','#5fae45',5],['tofu','#f3e3b8',3],['slice','#e8b4a8',3]]}],
    '북경오리': ['grill', {meat:'#9a4a1c', n:6, leaf:'#a8d77c', top:[['round','#fffaf0',3],['strip','#6aa84f',6],['dots','#3a1f12',3]]}],
    '마파두부': ['soup', {v:'bowl', rim:'#b5693c', broth:'#b8321a', top:[['tofu','#fff3d6',6],['dots','#1f1410',8],['rings','#4f9a3a',6],['dots','#d9382b',5]]}],
    '깐풍기': ['fried', {color:'#9a4a1c', glaze:'#e8a060', sesame:'#fff3d6', n:8, top:[['rings','#d9382b',5],['strip','#4f9a3a',4]]}],
    '꿔바로우': ['fried', {shape:'slab', color:'#f2b84a', sauce:'#f6c860', glaze:'#fff0b0', n:7, minD:26, top:[['strip','#f08a2a',3]]}],
    '훠궈': ['hotpot', {split:true, top:[['slice','#f4b8b0',5],['leaf','#5fae45',4],['mush','#c9a06a',3],['tofu','#fffaf0',2]]}],
    '양꼬치': ['skewer', {colors:['#8a3a1c','#a8522a'], glaze:'#5a2410', spice:'#e8c060', rows:3, board:'#9a7a54'}],
    // 분식·야식
    '떡볶이': ['soup', {v:'bowl', rim:'#f08a2a', broth:'#d9382b', top:[['chunks','#fff0dc',7],['fishcake',''],['fishcake',''],['egg','',2],['rings','#4f9a3a',6]]}],
    '김밥': ['kimbap', {}],
    '라면': ['soup', {v:'pot', rim:'#c9c9d1', broth:'#d9482a', noodle:'#f2d27a', top:[['egg','',1],['rings','#4f9a3a',5],['dots','#f6d24a',4]]}],
    '튀김': ['fried', {shape:'mix', colors:['#7a4a1a','#e8b04a','#e8b04a','#6a3a12','#e0a040'], n:8, minD:26, top:[['strip','#f08a2a',3],['round','#7cc24a',2]]}],
    '순대': ['sundae', {}],
    '치킨': ['fried', {shape:'drum', color:'#d9902c', n:5, minD:36, top:[['round','#fffaf0',3]]}],
    '라볶이': ['soup', {v:'bowl', rim:'#f08a2a', broth:'#d9382b', noodle:'#f2d27a', top:[['chunks','#fff0dc',5],['fishcake',''],['egg','',1],['rings','#4f9a3a',5]]}],
    '족발': ['fan', {crust:'#8a4a2a', inner:'#d9a37a', n:5, lemon:false, top:[['dots','#d9382b',3]]}],
    '핫도그': ['corndog', {}],
    '어묵': ['soup', {v:'bowl', rim:'#b5693c', broth:'#d9b36a', top:[['fishcake','',4],['chunks','#fffaf0',3],['rings','#4f9a3a',6],['dots','#d9382b',3]]}],
    '쫄면': ['noodle', {rim:'#f5f1e8', sauceBase:'#f5ecd5', noodle:'#f1e2b8', w:4, dry:true, dollop:'#d6341f', ring:[['strip','#9bd070'],['egg',''],['strip','#7a3a8a'],['strip','#f08a2a']]}],
    '토스트': ['toast', {}],
    '닭강정': ['fried', {color:'#c8581e', glaze:'#f4a060', sesame:'#fff3d6', n:9, top:[['dots','#e8c060',8]]}],
    '닭발': ['fried', {shape:'feet', color:'#b8240f', n:6, minD:28, top:[['dots','#7a1208',10],['rings','#4f9a3a',4]]}],
    // 아시안
    '카레': ['rice', {mode:'curry', curry:'#d99a2a', meat:'#8a4a24', n:5}],
    '쌀국수': ['noodle', {rim:'#f5f1e8', broth:'#e9d6a8', noodle:'#f8f4e6', w:3.6, ring:[['slice','#c07a5a'],['leaf','#5fae45'],['slice','#c07a5a'],['round','#9bd070'],['ice','']], top:[['rings','#e8d0e8',4],['dots','#d9382b',3]]}],
    '팟타이': ['pasta', {noodle:'#e8903a', w:4.2, top:[['shrimp','#f08a6a',3],['dots','#c9a06a',12],['leaf','#7cc24a',4],['egg','',1]]}],
    '나시고렝': ['rice', {mode:'fried', color:'#c8742a', speck:['#6a3a12','#f6d24a','#d9382b','#fff3b0'], egg:true, top:[['rings','#4f9a3a',5],['round','#d9382b',2]]}],
    '딤섬': ['dumpling', {steamed:true}],
    '똠얌꿍': ['soup', {v:'bowl', rim:'#b5693c', broth:'#e8602a', top:[['shrimp','#f6a070',3],['mush','#d9c28a',4],['leaf','#5fae45',4],['rings','#d9382b',5],['chunks','#fff3d6',3]]}],
    '분짜': ['soup', {v:'bowl', rim:'#f5f1e8', broth:'#d9a64a', top:[['round','#7a4a2a',4],['strip','#f08a2a',6],['leaf','#5fae45',5],['rings','#d9382b',3],['chunks','#fffaf0',2]]}],
    '월남쌈': ['rolls', {}],
    '반미': ['wrap', {banhmi:true}],
    '푸팟퐁커리': ['soup', {v:'bowl', rim:'#b5693c', broth:'#f2c230', top:[['chunks','#e8542a',4],['egg','',1],['strip','#fff3d6',6],['rings','#4f9a3a',5],['rings','#d9382b',4]]}],
    '버터치킨커리': ['soup', {v:'bowl', rim:'#b5693c', broth:'#e8762a', top:[['chunks','#b5521f',5],['leaf','#5fae45',4],['dots','#fff3d6',6]], cream:true}],
    '케밥': ['wrap', {wrap:'#ead0a0'}],
    '락사': ['noodle', {rim:'#b5693c', broth:'#e8932a', noodle:'#f8f4e6', w:3.6, ring:[['shrimp','#f08a6a'],['tofu','#c98a3a'],['egg',''],['leaf','#5fae45'],['tofu','#c98a3a']], top:[['dots','#d9382b',5],['rings','#4f9a3a',3]]}],
    // 디저트
    '딸기케이크': ['cake', {layers:[['#f3d49a',14],['#fff6ee',8],['#f3d49a',14],['#fff6ee',8]], cap:'#fffaf4', drip:'#fffaf4', topper:'berry'}],
    '치즈케이크': ['cake', {layers:[['#c99a5a',9],['#fbe9a8',34]], cap:'#fdf0b8', rect:true, topper:'blue'}],
    '티라미수': ['cake', {layers:[['#f6e6c4',10],['#6a4328',7],['#f6e6c4',10],['#6a4328',7],['#f6e6c4',12]], cap:'#8a5a38', rect:true, topper:'cocoa'}],
    '초코케이크': ['cake', {layers:[['#5a3320',14],['#8a5a38',6],['#5a3320',14],['#8a5a38',6]], cap:'#3a2012', drip:'#3a2012', topper:'choco'}],
    '마카롱': ['macaron', {colors:['#f6a0b8','#a8d8a0','#f6d46a','#b8a0e0','#f6b890']}],
    '도넛': ['donut', {icing:'#f08ab0', sprinkles:['#fff','#ffd23a','#3a86ff','#6aa84f']}],
    '와플': ['waffle', {}],
    '아이스크림': ['icecream', {c1:'#ffb7c9', c2:'#f6efe0'}],
    '팥빙수': ['bingsu', {beans:'#6a2a2a', top:[['chunks','#f2dcc0',5],['leaf','#f0d8a0',4],['dots','#fff6e0',6]]}],
    '붕어빵': ['bungeo', {}],
    '호떡': ['hotteok', {}],
    '푸딩': ['pudding', {}],
    '쿠키': ['cookie', {}],
    '탕후루': ['tanghulu', {rows:['#d9382b','#8ac45a','#f08a2a']}],
    '약과': ['yakgwa', {}],
    '크레페': ['crepe', {}],
    // 안주
    '감자튀김': ['sticks', {c:'#f2c94a', cup:'#d9382b', dip:'#d9382b'}],
    '치즈스틱': ['sticks', {c:'#e0a040', cup:'#3a86ff', cheese:true, dip:'#d9382b'}],
    '나초': ['nachos', {}],
    '골뱅이무침': ['soup', {v:'bowl', rim:'#f5f1e8', broth:'#d9382b', noodle:'#f7f2e2', top:[['clam','#efe2c4',6],['strip','#9bc66b',8],['rings','#d9382b',4],['dots','#fff3d6',6]]}],
    '먹태구이': ['fish', {color:'#dcc690'}],
    '두부김치': ['dubukimchi', {}],
    '계란말이': ['eggroll', {}],
    '모둠전': ['jeon', {}],
    '닭꼬치': ['skewer', {colors:['#d9902c','#f0b858','#6aa84f','#d9902c'], glaze:'#8a4a1c', rows:3, board:'#f3e6c8'}],
    '오징어튀김': ['fried', {shape:'ring', color:'#e8b04a', n:8, minD:28, dip:'#f6efd8', top:[['strip','#4f9a3a',3]]}],
    '소시지야채볶음': ['soup', {v:'plate', broth:'#f5d9b8', top:[['sausage','#e8806a',7],['round','#f2c230',4],['strip','#6aa84f',6],['rings','#d9382b',4],['dots','#f08a2a',5]]}],
    '견과류 마른안주': ['dry', {}],
    '모듬회': ['sashimi', {}],
    '과일 플래터': ['fruit', {}],
    '닭똥집볶음': ['soup', {v:'pot', rim:'#2a2a30', broth:'#a8441e', top:[['potato','#8a5a3a',7],['dots','#fffaf0',5],['rings','#4f9a3a',5],['rings','#d9382b',4],['strip','#f3e3b8',4]]}],
    '문어숙회': ['octo', {}],
    // 식사 추가
    '육개장': ['soup', {v:'pot', rim:'#4a3328', broth:'#b8321a', top:[['strip','#8a2a1a',10],['rings','#4f9a3a',7],['dots','#f3e3b8',5]]}],
    '순대국': ['soup', {v:'pot', rim:'#4a3328', broth:'#efe3cf', top:[['sausage','#4a2a30',5],['slice','#e0c49a',4],['rings','#4f9a3a',7],['dots','#d9382b',4]]}],
    '비빔냉면': ['noodle', {rim:'#f5f1e8', sauceBase:'#f5ecd5', noodle:'#c8a46a', w:3.8, dry:true, dollop:'#d6341f', ring:[['egg',''],['chunks','#f0e4b8'],['strip','#9bd070'],['ice','']]}],
    '청국장': ['soup', {v:'pot', rim:'#4a3328', broth:'#8a5a2a', top:[['tofu','#fff3d6',5],['chunks','#9bc66b',4],['rings','#4f9a3a',6],['dots','#d9382b',3]]}],
    '알탕': ['soup', {v:'pot', rim:'#2a2a30', broth:'#d9482a', top:[['round','#f08a6a',4],['tofu','#fff3d6',3],['leaf','#7cc24a',5],['rings','#4f9a3a',5],['dots','#8a1c10',6]]}],
    '떡국': ['soup', {v:'bowl', rim:'#e8e0d0', broth:'#f3eee3', top:[['slice','#ece0c8',8],['strip','#f7d44a',5],['dots','#1f2a22',6],['rings','#4f9a3a',4]]}],
    '만둣국': ['soup', {v:'bowl', rim:'#e8e0d0', broth:'#efe6d0', top:[['clam','#f6ead0',5],['strip','#f7d44a',4],['dots','#1f2a22',5],['rings','#4f9a3a',5]]}],
    '막국수': ['noodle', {rim:'#f5f1e8', sauceBase:'#f5ecd5', noodle:'#8a7a5a', w:4, dry:true, dollop:'#c8341f', ring:[['strip','#1f2a22'],['egg',''],['strip','#9bd070'],['chunks','#f0e4b8']]}],
    '김치전': ['pancake', {base:'#d9824a', kind:'kimchi'}],
    '가라아게': ['fried', {color:'#d9902c', glaze:'#f4c260', n:8, top:[['round','#f6d24a',2],['leaf','#7cc24a',2]]}],
    '오야코동': ['rice', {rim:'#b5321f', pieces:['#f2c230','#e8a838'], n:8, center:'egg', dots:'#6aa84f'}],
    '카츠카레': ['rice', {mode:'curry', curry:'#b8741f', meat:'#8a4a24', n:4, extra:R(70, 100, 38, 62, 8, '#d9902c', -8) + R(70, 100, 30, 54, 6, '#f2c260', -8)}],
    '나베': ['hotpot', {top:[['slice','#f4b8b0',4],['leaf','#9bd070',5],['tofu','#fffaf0',3],['mush','#c9a06a',4],['round','#f2c230',2]]}],
    '카르보나라': ['pasta', {noodle:'#f6e2a8', sauce:'#fff3d0', opacity:.9, top:[['dots','#6a3a1c',8],['strip','#c4442a',5],['dots','#1f1b16',8]]}],
    '알리오올리오': ['pasta', {noodle:'#f2d27a', w:4, top:[['dots','#fff3d6',9],['rings','#d9382b',5],['leaf','#5fae45',4],['shrimp','#f08a6a',2]]}],
    '클램차우더': ['soup', {v:'bowl', rim:'#b5693c', broth:'#f1e3c0', top:[['clam','#e0cfae',5],['potato','#e8c36a',5],['dots','#8a6a4a',6],['dots','#4f9a3a',5]]}],
    '치킨윙': ['fried', {shape:'wing', color:'#c8441a', n:6, minD:32, sesame:'#fff3d6', top:[['strip','#4f9a3a',3]]}],
    '피시앤칩스': ['fried', {shape:'fillet', color:'#e0a840', n:3, minD:44, top:[['strip','#f2c94a',9],['round','#f6d24a',2]]}],
    '짜장밥': ['rice', {mode:'curry', curry:'#2b1a12', meat:'#8a5a3a', n:5}],
    '울면': ['noodle', {rim:'#f5f1e8', broth:'#e8d8a8', noodle:'#f6e6bc', w:3.8, ring:[['egg',''],['shrimp','#f08a4a'],['clam','#5a5a66'],['chunks','#9bc66b']], top:[['dots','#f6d24a',6]]}],
    '깐쇼새우': ['fried', {shape:'shrimp', color:'#f4b068', sauce:'#f2a060', n:5, minD:34, top:[['rings','#4f9a3a',4]]}],
    '팔보채': ['soup', {v:'plate', broth:'#f3e3b8', top:[['shrimp','#f08a6a',3],['clam','#5a5a66',3],['chunks','#fff0cc',4],['leaf','#7cc24a',4],['mush','#c9a06a',3],['round','#f08a2a',3]]}],
    '유산슬': ['soup', {v:'plate', broth:'#efe0b0', top:[['tentacle','#f4c6c6',3],['shrimp','#f08a6a',2],['strip','#2a2a2a',6],['leaf','#7cc24a',4],['mush','#c9a06a',3]]}],
    '떡꼬치': ['skewer', {colors:['#e8d4b0','#e8c898'], glaze:'#c8321a', rows:3, pw:26, ph:14, board:'#f3e6c8'}],
    '찐만두': ['bun', {}],
    '불닭볶음면': ['noodle', {rim:'#f5f1e8', sauceBase:'#f5ecd5', noodle:'#c8481e', w:4.4, dry:true, dollop:'#8a1c10', ring:[['egg',''],['strip','#f6d24a'],['strip','#d9382b']]}],
    '치즈볼': ['fried', {shape:'ball', color:'#e0a840', n:7, minD:26}],
    '로제떡볶이': ['soup', {v:'bowl', rim:'#f08a2a', broth:'#e8704a', cream:true, top:[['chunks','#fff0dc',7],['fishcake',''],['egg','',2],['rings','#4f9a3a',5]]}],
    '미고렝': ['noodle', {rim:'#b5693c', sauceBase:'#f5ecd5', noodle:'#8a4a1c', w:4.2, dry:true, ring:[['egg',''],['shrimp','#f08a6a'],['strip','#9bd070'],['round','#d9382b']]}],
    '카오팟': ['rice', {mode:'fried', color:'#f2d27a', speck:['#6aa84f','#d9382b','#fff3b0'], top:[['shrimp','#f08a4a',3],['rings','#4f9a3a',3]]}],
    '그린커리': ['soup', {v:'bowl', rim:'#b5693c', broth:'#9bc66b', cream:true, top:[['chunks','#fff0cc',4],['round','#4f9a3a',5],['dots','#d9382b',5],['leaf','#2f7a2a',4]]}],
    '반쎄오': ['pancake', {kind:'banh'}],
    '탄탄멘': ['noodle', {rim:'#b5321f', broth:'#e8903a', noodle:'#f2d27a', w:3.8, ring:[['round','#8a4a2a'],['egg',''],['leaf','#5fae45'],['strip','#9bd070']], top:[['dots','#8a1c10',6]]}],
    // 디저트 추가
    '크로플': ['waffle', {round:true, cream:'#f2d2dc'}],
    '츄러스': ['sticks', {c:'#e8a840', cup:'#f6d24a', dip:'#5a2e14', ridge:true, sugar:true}],
    '에그타르트': ['tart', {}],
    '스콘': ['scone', {}],
    '마들렌': ['madeleine', {}],
    '브라우니': ['cake', {layers:[['#4a2a18',16],['#5a3320',16],['#4a2a18',10]], cap:'#3a2012', rect:true, topper:'choco'}],
    '레드벨벳케이크': ['cake', {layers:[['#b8283a',14],['#fff6ee',7],['#b8283a',14],['#fff6ee',7]], cap:'#fffaf4', drip:'#fffaf4', topper:'crumb'}],
    '당근케이크': ['cake', {layers:[['#d9772a',14],['#fff0d0',7],['#d9772a',14],['#fff0d0',7]], cap:'#fff0d0', drip:'#fff0d0', topper:'carrot'}],
    '망고빙수': ['bingsu', {beans:'#f6c84a', top:[['chunks','#f6b82a',6],['dots','#fff6e0',6],['round','#f6d24a',3]]}],
    '딸기빙수': ['bingsu', {beans:'#e8506a', top:[['round','#e8372b',6],['chunks','#fff0f0',4]]}],
    '젤라또': ['gelato', {c1:'#9bd6a8', c2:'#f6b8c8'}],
    '초코도넛': ['donut', {dough:'#d99a4a', icing:'#4a2a18', sprinkles:['#ffffff','#f6a0b8']}],
    // 안주 추가
    '감자전': ['pancake', {base:'#e8c470', kind:'potato'}],
    '순대볶음': ['soup', {v:'plate', broth:'#d9704a', top:[['sausage','#4a2a30',6],['leaf','#9bd070',5],['strip','#d9382b',6],['rings','#4f9a3a',4]]}],
    '육회': ['soup', {v:'plate', broth:'#f5ecd5', top:[['strip','#b5321f',16],['dots','#fff3d6',8],['strip','#f2e6b0',6],['egg','',1]]}],
    '꼬막무침': ['soup', {v:'bowl', rim:'#f5f1e8', broth:'#d9482a', top:[['clam','#5a3a3a',9],['rings','#4f9a3a',6],['dots','#fff3d6',6]]}],
    '쥐포구이': ['jerky', {c:'#cfa05a'}],
    '오돌뼈볶음': ['soup', {v:'pot', rim:'#2a2a30', broth:'#c4401e', top:[['chunks','#f0d8b8',8],['rings','#4f9a3a',5],['dots','#8a1c10',6],['strip','#f08a2a',4]]}],
    '치킨너겟': ['fried', {shape:'nugget', color:'#e0a040', n:7, minD:28, dip:'#d9382b'}],
    '어니언링': ['rings', {c:'#e0b050', dip:'#d9382b'}],
    '새우튀김': ['fried', {shape:'shrimp', color:'#e8a040', n:5, minD:34, dip:'#d9382b'}],
    '편육': ['fan', {crust:'#d9a98a', inner:'#f3dccb', n:6, lemon:false, bed:'#e8dcc0', top:[['dots','#d9382b',3]]}],
    '조개탕': ['soup', {v:'bowl', rim:'#b5693c', broth:'#efe3cf', top:[['clam','#d9c8a8',10],['rings','#4f9a3a',6],['dots','#d9382b',4]]}],
    '야채스틱': ['sticks', {c:'#f08a2a', mix:['#f08a2a','#7cc24a','#f2d86a','#f08a2a','#d9382b','#9bd070'], cup:'#6aa84f', dip:'#f2c230'}],
    // 디저트 2차
    '몽블랑': ['cake', {layers:[['#e8c98a',16],['#fffaf4',10],['#e8c98a',14]], cap:'#b08a5a', topper:'mont'}],
    '슈크림': ['bun', {c:'#e8b868', plain:true, sugar:true}],
    '단팥빵': ['bun', {c:'#d9902c', plain:true, seed:true}],
    '소보로빵': ['bun', {c:'#d9a560', plain:true, crumb:true}],
    '꽈배기': ['twist', {c:'#e0a040'}],
    '롤케이크': ['roll', {c:'#e8c070'}],
    '파운드케이크': ['cake', {layers:[['#c8862a',6],['#f2d278',28]], cap:'#e8b84a', rect:true}],
    '과일타르트': ['tart', {fill:'#fff3d0', fruit:true}],
    '레몬타르트': ['tart', {fill:'#f6e04a', lemon:true}],
    '초코타르트': ['tart', {fill:'#4a2a18', plain:true}],
    '크렘브륄레': ['brulee', {}],
    '판나코타': ['pudding', {body:'#fffaf0', sauce:'#c0283a'}],
    '초코푸딩': ['pudding', {body:'#6a3a20', sauce:'#fffaf4'}],
    '소프트아이스크림': ['soft', {c:'#fffaf0'}],
    '아포가토': ['affogato', {}],
    '인절미빙수': ['bingsu', {beans:'#e8d49a', top:[['chunks','#fffaf0',5],['dots','#c8a860',12],['leaf','#f0d8a0',3]]}],
    '녹차빙수': ['bingsu', {beans:'#7a9a4a', top:[['chunks','#fffaf0',4],['dots','#4f7a2a',10],['round','#6a3a2a',3]]}],
    '팬케이크': ['pancakes', {}],
    '프렌치토스트': ['cake', {layers:[['#d99a42',12],['#e8b35a',12],['#d99a42',12]], cap:'#f0c068', rect:true, drip:'#a8501a', topper:'berry'}],
    '호두과자': ['walnut', {}],
    '모찌': ['bun', {c:'#f8d0dc', plain:true, sugar:true}],
    '인절미': ['tteok', {c:'#e8d49a'}],
    '송편': ['tteok', {kind:'half'}],
    '수박화채': ['hwachae', {}],
    '초콜릿': ['choco', {}],
    '밀크레이프': ['cake', {layers:[['#f3d79a',5],['#fffaf4',3],['#f3d79a',5],['#fffaf4',3],['#f3d79a',5],['#fffaf4',3],['#f3d79a',5],['#fffaf4',3],['#f3d79a',5],['#fffaf4',3],['#f3d79a',5]], cap:'#fffaf4', topper:'berry'}],
    '컵케이크': ['cupcake', {c:'#fff0f4'}],
    '애플파이': ['pie', {}],
    // 안주 2차
    '치즈플래터': ['cheese', {}],
    '소시지구이': ['sausage', {}],
    '막창구이': ['grill', {meat:'#e0a878', shape:'curl', n:8, leaf:'#6aa84f', top:[['round','#fff3d0',3],['dots','#d9382b',3]]}],
    '훈제오리': ['fan', {crust:'#7a4a2a', inner:'#e0a8a0', n:5, lemon:false, bed:'#e8dcc0', top:[['rings','#4f9a3a',4],['dots','#d9382b',3]]}],
    '오징어숙회': ['octo', {edge:'#e8c8c0', inner:'#fffaf4'}],
    '고등어구이': ['fish', {color:'#a8946a'}],
    '육포': ['jerky', {c:'#7a3a22'}],
    '팝콘': ['popcorn', {}],
    '부추전': ['pancake', {base:'#d9d070', kind:'chive'}],
    '계란찜': ['soup', {v:'pot', rim:'#4a3328', broth:'#f9dd5a', top:[['rings','#4f9a3a',5],['dots','#d9382b',3],['dots','#fff3b0',8]]}],
    '쭈꾸미볶음': ['soup', {v:'plate', broth:'#d9482a', top:[['tentacle','#f4c6c6',4],['strip','#fffaf0',8],['leaf','#9bd070',4],['dots','#8a1c10',6]]}],
    '조개구이': ['shellfish', {shell:'#e8d4c0', cheese:'#f6d24a'}],
    '홍합탕': ['soup', {v:'pot', rim:'#4a4a54', broth:'#efe3cf', top:[['clam','#2a2a3a',10],['rings','#4f9a3a',6],['dots','#d9382b',4]]}],
    '웨지감자': ['fried', {shape:'wedge', color:'#e8c060', n:8, minD:26, dip:'#d9382b', top:[['dots','#4f9a3a',5]]}],
    '해시브라운': ['fried', {shape:'slab', color:'#d9a040', n:4, minD:40, dip:'#d9382b'}],
    '콘치즈': ['corn', {}],
    '치킨텐더': ['fried', {shape:'fillet', color:'#d9902c', n:4, minD:34, dip:'#f2c230'}],
    '두부조림': ['soup', {v:'plate', broth:'#c4401e', top:[['tofu','#e8a070',6],['rings','#4f9a3a',5],['dots','#d9382b',4]]}],
    '연어샐러드': ['salad', {top:[['slice','#ff8a65',4],['round','#d9382b',4],['dots','#f6d24a',8],['rings','#8ac45a',4]]}],
    '브루스케타': ['bruschetta', {}],
    '새우구이': ['fried', {shape:'shrimp', color:'#f08a4a', n:5, minD:34, top:[['dots','#fffaf0',10]]}],
    '가리비구이': ['shellfish', {shell:'#f3d6c8', meat:'#fff3e6', cheese:'#f6c860'}],
    '어묵꼬치': ['skewer', {colors:['#f3e3c8','#f6d8b0'], glaze:'#d9b070', rows:3, pw:24, ph:14, board:'#e8d4a0'}],
    '소떡소떡': ['skewer', {colors:['#e8c898','#c8602a'], glaze:'#d9382b', rows:3, pw:22, ph:15, board:'#f3e6c8'}],
    '번데기탕': ['soup', {v:'bowl', rim:'#b5693c', broth:'#d9b36a', top:[['clam','#7a4a2a',10],['rings','#4f9a3a',5],['dots','#d9382b',3]]}],
    '해파리냉채': ['salad', {top:[['strip','#f3e6c8',18],['strip','#7cc24a',6],['round','#d9382b',2],['dots','#f6d24a',6]]}],
    '팝콘치킨': ['fried', {color:'#d9902c', n:14, minD:16, dip:'#d9382b', top:[['round','#fffaf0',2]]}],
    '카프레제': ['caprese', {}]
  };


  function render(name) {
    const spec = SPEC[name]; if (!spec) return '';
    const r = rng(hash(name)); let body = T[spec[0]](spec[1], r);
    if (spec[1].bigChicken) body += E(100, 100, 40, 30, '#f2d8a6', -10) + E(92, 94, 26, 16, '#fbeac4', -10) + E(134, 124, 8, 5, '#f2d8a6', 30) + E(70, 124, 8, 5, '#f2d8a6', -30) + C(98, 98, 4, '#d9382b');
    if (spec[1].cream) body += S('M72 90 q14 -14 28 0 q14 14 28 0', '#fffaf0', 4.5);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="${name}">${body}</svg>`;
  }
  const cache = {};
  return {
    has: name => name in SPEC,
    svg: name => cache[name] || (cache[name] = render(name)),
    names: () => Object.keys(SPEC)
  };
})();
