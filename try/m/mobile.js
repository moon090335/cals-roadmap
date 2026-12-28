(() => {
  const NB = '\u00a0', WJ = '\u2060', glue = s => s.replace(/ /g, NB).replace(/(\S)(?=[·\-/&])/g, '$1' + WJ).replace(/([·\-/&,])(?=\S)/g, '$1' + WJ);
  const LEN = innerWidth <= 350 ? 9 : 14;  // 좁은 화면에서 긴 이름까지 묶으면 줄이 너무 짧아진다
  const fix = t => t
    .replace(/[(『「‘“][^()『』「」‘’“”]{1,14}[)』」’”]/g, m => m.length - 2 <= LEN ? glue(m) : m)                 // 짧은 괄호와 이름은 통째로
    .replace(/([가-힣])(?=\([^()]{1,6}\))/g, '$1' + WJ)                                // 학과(부)
    .replace(/([)』」’”])(?=[가-힣,.])/g, '$1' + WJ)                                     // 닫는 괄호와 조사
    .replace(/([가-힣]) (?=[1-9ⅠⅡI]{1,2}(?:[ ,.)』」]|$))/g, '$1' + NB)                  // 조경설계 1
    .replace(/※ /g, '※' + NB)
    .replace(/([가-힣])(?=[·・][가-힣])/g, '$1' + WJ)                                     // 가운뎃점은 줄 앞에 오지 않는다
    .replace(/(^|[^가-힣])([가-힣]{1,3}\u2060[·・])(?=[가-힣])/g, '$1$2' + WJ)            // 실험·실습, 동·식물 (긴 이름은 점 뒤에서 나눈다)
    .replace(/(20\d\d\.) (\d{1,2}\.) (?=\d)/g, '$1' + NB + '$2' + NB);                 // 날짜
  const last = e => { // 마지막 줄에 짧은 낱말 하나만 남지 않게 앞 낱말과 붙인다
    const w = document.createTreeWalker(e, 4); let n, z; while (n = w.nextNode()) if (n.data.trim()) z = n;
    if (z && e.textContent.length > 30) z.data = z.data.replace(/ (\S{1,6}\s*)$/, NB + '$1');
  };
  const run = r => r.querySelectorAll('p, li, .desc').forEach(e => {
    if (e.dataset.br || e.querySelector('p, li, button') || e.closest('.ls, .bk1, .st1, .cl')) return; e.dataset.br = 1;
    const w = document.createTreeWalker(e, 4); let n; while (n = w.nextNode()) { const t = fix(n.data); if (t !== n.data) n.data = t; }
    last(e);
  });
  const cred = r => r.querySelectorAll('.info dd').forEach(e => {
    const t = e.firstChild; if (e.dataset.br || !t || t.nodeType !== 3 || e.children.length !== 1 || e.lastChild.className !== 'num') return; e.dataset.br = 1;
    t.data = t.data.trim().split(', ').map(glue).join(', ') + NB + WJ;
  });
  const go = i => { const r = document.getElementById(i); if (r) { const f = () => { run(r); cred(r); }; f(); new MutationObserver(f).observe(r, { childList: true, subtree: true }); } };
  addEventListener('DOMContentLoaded', () => { go('pane'); go('d'); });
})();
(() => {
  let p = null, eat = 0;
  const blank = t => { const d = document.getElementById('d'); return d && !d.hidden && t instanceof Element && !t.closest('#d, button, a, input, select, label, summary') ? d : null; };
  const near = e => p && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10;
  addEventListener('pointerdown', e => { eat = 0; p = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.target } : null; }, true);
  addEventListener('pointercancel', () => { p = null; }, true);
  addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' || !near(e)) return; const d = blank(p.t); if (!d) return;
    d.querySelector('.x')?.click(); eat = performance.now() + 500;
  }, true);
  addEventListener('click', e => {
    if (performance.now() < eat) { eat = 0; e.stopImmediatePropagation(); e.preventDefault(); return; }
    const d = blank(e.target); if (!d || (p && !near(e))) return;
    e.stopPropagation(); d.querySelector('.x')?.click();
  }, true);
})();
window.FK = 1;
window.FR6 = 1;
window.MF = 0;
(() => {
  const H = document.documentElement, e = document.createElement('span'); e.textContent = '가';
  e.style.position = 'absolute'; e.style.lineHeight = '1'; e.style.fontSize = '100px'; document.body.append(e); const k = e.offsetHeight / 100, w = e.getBoundingClientRect().width;
  e.style.fontSize = '5px'; const m = e.getBoundingClientRect().width / w * 100 * k; e.remove(); if (m > 5 * k + .3) window.MF = Math.round(m * 10) / 10;
  if (!(k > 1.02)) return;
  window.FK = 1 / k; H.classList.add('fs'); H.style.setProperty('--fk1', 1 / k); H.style.setProperty('--fk2', Math.min(k, 1.1) / k);
  const go = L => { for (const r of L) { if (r.cssRules && r.cssRules.length) go(r.cssRules); const s = r.style, v = s && s.getPropertyValue('font-size'); if (v && !/^[\d.]+(em|%)$|^0|inherit|--fk|--t[,)]/.test(v)) s.setProperty('font-size', `calc(${v}*var(--fk,1))`, s.getPropertyPriority('font-size'));
    const f = !v && s && s.getPropertyValue('font'); if (f && !/--fk|--t[,)]/.test(f)) s.setProperty('font', f.replace(/[\d.]+px/, m => `calc(${m}*var(--fk,1))`), s.getPropertyPriority('font')); } };
  for (const s of document.styleSheets) try { go(s.cssRules); } catch {}
})();
(() => {
  if (self !== top || !/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytime/i.test(navigator.userAgent)) return;
  addEventListener('click', e => { const a = e.target.closest?.('a[target=_blank]'); if (!a) return; a.removeAttribute('target');
    const y = scrollY; addEventListener('pageshow', () => { scrollTo({ top: y, behavior: 'instant' }); setTimeout(() => scrollTo({ top: y, behavior: 'instant' }), 60); }, { once: true }); }, true);   // 보던 높이로
})();
(() => {
  const B = document.body, S = B.style, KEEP = 90;  // KEEP: 사파리 주소창이 접히고 펴질 때의 높이 차이
  let p = 0, t0 = -1e9, rt = 0, hand = 0;
  const fit = () => { if (!p || window.KEEPING) return; const room = document.documentElement.scrollHeight - innerHeight - Math.max(0, scrollY) - KEEP; if (room <= 0) return; p = Math.max(0, p - room); S.paddingBottom = p ? p + 'px' : ''; };
  window.PADB = v => { if (v == null) return p; p = v; S.paddingBottom = v ? v + 'px' : ''; };   // 아래에 잠깐 붙잡아 둔 여백(px). 위로 올리면 fit이 조금씩 없앤다
  window.HOLDY = y => { if (!B.classList.contains('open')) PADB(Math.max(0, Math.ceil(y + innerHeight - (document.documentElement.scrollHeight - p)))); };   // 화면이 짧아져도 높이 y를 지킬 만큼만 붙잡는다
  window.HOLD = open => {
    if (open) { t0 = performance.now(); p = 0; S.paddingBottom = ''; return; }
    if (!B.classList.contains('open')) return;
    p = parseFloat(getComputedStyle(B).paddingBottom) || 0; S.paddingBottom = p + 'px'; requestAnimationFrame(fit);
  };
  addEventListener('scroll', fit, { passive: true });
  window.KEEPH = () => { const c = document.getElementById('cards').style; c.minHeight = document.getElementById('cards').offsetHeight + 'px'; return () => { c.minHeight = ''; }; };
  addEventListener('touchstart', () => { hand = 1; }, { passive: true }); for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { hand = e.touches.length; }, { passive: true });
  addEventListener('resize', () => { const F6 = window.CX6 && CX6.F6, h = F6 && F6.hit, big = h && F6.tz && performance.now() - h.t < 1500;
    if (!B.classList.contains('open')) { if (!big) return; clearTimeout(rt); rt = setTimeout(() => {   // 키우는 순간 아래 줄이 나타난 경우: 누른 과목이 가려졌을 때만
      const m = CX6.G7.by.get(h.x), n = m ? m.e.getBoundingClientRect().bottom + 12 - innerHeight : 0; if (!hand && !ZOOM.on() && n > 0) GLIDE(n); }, 330); return; }
    if (performance.now() - t0 > 1500) return; clearTimeout(rt); rt = setTimeout(() => {
    const e = document.querySelector('#cards .fc.me'), d = document.getElementById('d'); if (hand || !e || d.hidden) return;
    const n = e.getBoundingClientRect().bottom - d.getBoundingClientRect().top; if (n > 0) GLIDE(n + 24); }, 90); });
  addEventListener('hashchange', () => { p = 0; S.paddingBottom = ''; });
  addEventListener('pagehide', () => { try { history.scrollRestoration = 'auto'; } catch {} });
})();
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)'), GROUP = '#tabs, .tg2, .path, .seg, #rqs', T = { duration: DUR.t, easing: `cubic-bezier(${DUR.c})` };
  const on = g => g && g.querySelector(':scope > button[aria-pressed=true]');
  addEventListener('click', e => {
    const b = e.target instanceof Element && e.target.closest('button, #cards [data-i], #cards [data-s], #cards .Fb, a[href]:not([target]):not([href^="mailto:"]):not([href^="http"]), summary'); if (!b || b.disabled) return;
    if (e.isTrusted) navigator.vibrate?.(8);
    const g = b.parentElement.closest(GROUP), a = on(g); if (!a || a === b || b.parentElement !== g || still.matches) return;
    const key = g.id ? '#' + g.id : '.' + g.classList[0], nth = [...document.querySelectorAll(key)].indexOf(g);
    const at = [...g.children].indexOf(b), was = [...g.children].indexOf(a), r0 = a.getBoundingClientRect(), s0 = getComputedStyle(a);
    const fill = s0.backgroundColor, ink = s0.color, off = getComputedStyle(b).color, line = s0.borderBottomColor, thick = parseFloat(s0.borderBottomWidth);
    requestAnimationFrame(() => {
      const G = document.querySelectorAll(key)[nth], n = on(G); if (!n || [...G.children].indexOf(n) !== at) return;
      const r1 = n.getBoundingClientRect(), o = G.children[was];
      if (G.id === 'tabs') return;   // 탭의 밑줄은 shell.js의 bar가 옮긴다
      if (fill !== 'rgba(0, 0, 0, 0)') {   // 채운 색이 옛 칸에서 새 칸으로 밀려 들어간다
        const d = r0.left - r1.left, img = `linear-gradient(${fill},${fill})`, k = (x, c) => ({ backgroundImage: img, backgroundRepeat: 'no-repeat', backgroundPosition: `${x}px 0`, color: c });
        const rest = getComputedStyle(n).backgroundColor; if (rest !== fill) return;
        n.animate([{ ...k(d, off), backgroundColor: 'transparent' }, { ...k(0, ink), backgroundColor: 'transparent' }], T);
        o?.animate([k(0, off), k(-d, off)], T);
      }
    });
  }, true);
})();
(() => {
  let raf = 0, y = scrollY, t = 0, push = 0;
  const to = v => scrollTo({ top: v, behavior: 'instant' }), flush = () => { const p = push; push = 0; p && p(); }, stop = () => { cancelAnimationFrame(raf); raf = 0; flush(); };
  addEventListener('touchstart', stop, { passive: true });
  window.GLIDE = d => {
    stop(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { scrollBy({ top: d, behavior: 'instant' }); window.PEND && PEND(); return; }
    const a = scrollY; let t0 = 0;
    push = window.PEND; window.PEND = 0;
    const f = n => { t0 = t0 || n; const k = Math.min(1, (n - t0) / DUR.y); to(a + d * k * k * (3 - 2 * k)); if (k < 1) raf = requestAnimationFrame(f); else { raf = 0; flush(); } };
    raf = requestAnimationFrame(f);
  };
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { y = scrollY; }, 90); }, { passive: true });
  window.KEEPY = () => { clearTimeout(t); const k = y, pg = document.body.dataset.page; window.KEEPING = 1; const f = () => { if (document.body.dataset.page === pg && Math.abs(scrollY - k) > 2) to(k); }; queueMicrotask(f); requestAnimationFrame(f); setTimeout(f, 60); setTimeout(() => { f(); window.KEEPING = 0; }, 220); };
})();
(() => {
  for (const n of ['click', 'input', 'change']) addEventListener(n, e => { if (e.target.matches?.('.tap > input')) e.stopImmediatePropagation(); }, true);
  if (navigator.vibrate || !navigator.maxTouchPoints || !('switch' in HTMLInputElement.prototype)) return;
  const st = document.createElement('style');
  st.textContent = '.tap{position:absolute;inset:0;overflow:hidden;z-index:2;margin:0;padding:0;border-radius:inherit;-webkit-tap-highlight-color:transparent;-webkit-user-select:none}.tap input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}';
  document.head.append(st);
  const has = b => b.querySelector(':scope > .tap');
  const cover = b => {
    if (has(b)) return; const l = document.createElement('label'); l.className = 'tap'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    const keep = () => { if (l.isConnected) return; l.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px'; document.body.append(l); setTimeout(() => l.remove(), 400); };
    l.addEventListener('click', e => { if (e.target !== l) return; keep(); addEventListener('click', keep, { once: true });
      if (!b.matches('a, summary')) return;   // 링크와 접기는 덮개가 누름을 가로채므로 진동 뒤에 대신 눌러 준다
      e.stopPropagation(); const at = { bubbles: true, cancelable: true, view: window, detail: e.detail, clientX: e.clientX, clientY: e.clientY }; setTimeout(() => b.dispatchEvent(new MouseEvent('click', at))); });
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    if (b.matches('.Fb')) { l.style.zIndex = 'auto'; b.prepend(l); } else b.append(l);   // 로드맵의 빈 곳: 과목과 학기 이름 밑에 깐다
  };
  const io = new IntersectionObserver(L => L.forEach(x => x.isIntersecting ? cover(x.target) : has(x.target)?.remove()), { rootMargin: '150px' });
  const seen = new WeakSet(), scan = () => document.querySelectorAll('button, #cards .Fb, #cards .Fb > .fy, a[href]:not([target]):not([href^="mailto:"]):not([href^="http"]), summary').forEach(b => { if (!seen.has(b)) { seen.add(b); io.observe(b); } else if (!has(b) && b.getClientRects().length) { io.unobserve(b); io.observe(b); } });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('DOMContentLoaded', scan); scan();
})();
addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('d');
  d?.addEventListener('touchmove', e => { if (e.touches.length === 1 && e.cancelable && d.scrollHeight <= d.clientHeight + 1) e.preventDefault(); }, { passive: false });
});
window.TAGS = L => {
  for (const [e, w0, w1] of L) {
    const t = e.querySelector('.tgs'); if (!t || t.children.length < 2) continue;
    t.style.removeProperty('--tg'); const a = [...t.children], fs = parseFloat(getComputedStyle(a[0]).fontSize), t0 = parseFloat(getComputedStyle(t).getPropertyValue('--t')) || 8, em = a.reduce((s, i) => s + i.getBoundingClientRect().width, 0) / t0, n = a.reduce((s, i) => s + i.textContent.length, 0);
    const over = Math.max(em - (w0 + 6) / (7.4 * FK), em - (w1 + 6) / (9 * FK)) * t0 / fs; if (over > 0) t.style.setProperty('--tg', (over / n).toFixed(4) + 'em');
  }
};
window.DASH = (d, h) => {
  const m = d.match(/^M(-?[\d.]+)[ ,]-?[\d.]+[HL](-?[\d.]+)/); if (!m || /[LQ].*[LQ]/.test(d)) return '1.8 1.6';
  const v = m[2] - m[1] - 2 * h, n = Math.max(1, Math.floor((v - 1.5) / 3.3)), g = (v - n * 1.8) / (n + 1); if (g < .8) { const w = Math.max(.9, v / 3), e = (v - w) / 2; return v > 1.6 ? `0 ${(h + e).toFixed(2)} ${w.toFixed(2)} ${e.toFixed(2)} 0 99` : '1.2 1'; }
  return `0 ${(h + g).toFixed(2)} ` + Array(n).fill(`1.8 ${g.toFixed(2)}`).join(' ') + ' 0 99';
};
window.PAIRH = (a, b, k) => {
  const A = a.querySelectorAll(k + ' li'), B = b.querySelectorAll(k + ' li');
  A.forEach((x, i) => { const y = B[i]; if (!y || x.offsetHeight === y.offsetHeight) return;
    for (const e of [x, y]) e.style.setProperty('letter-spacing', '-.03em', 'important');
    if (x.offsetHeight !== y.offsetHeight) { const h = Math.max(x.offsetHeight, y.offsetHeight) + 'px'; x.style.minHeight = y.style.minHeight = h; x.style.boxSizing = y.style.boxSizing = 'border-box'; } });
};
const MV = {
  L: CSS.supports('-webkit-touch-callout', 'none') ? 32 : 0, w: (T, o) => (MV.L + o * T) / (MV.L + T),
  top: e => e.getBoundingClientRect().top,
  fade: (A, e, k, T) => A.push(e.animate([{ offset: 0, opacity: k[0][1] }, ...k.map(([o, opacity]) => ({ offset: MV.w(T, o), opacity }))], { duration: T + MV.L, fill: 'both' })),
  go: (A, e, a, b, T, easing) => A.push(e.animate([{ offset: 0, transform: a }, { offset: MV.w(T, 0), transform: a, easing }, { offset: 1, transform: b }], { duration: T + MV.L, fill: 'both' })),
  start: (q, end) => { for (const a of q.A) { a.pause(); if (a !== q.m) a.effect.target.style.willChange = 'transform,opacity'; }
    requestAnimationFrame(() => setTimeout(() => { if (q.off) return; q.on = true; if (q.back) end(); else for (const a of q.A) a.play(); }, 0)); },
  stop: q => { q.off = true; for (const a of q.A) { if (a !== q.m) a.effect.target.style.willChange = ''; a.cancel(); } },
  turn: q => { q.back = !q.back; if (q.on) for (const a of q.A) a.reverse(); },
  div: css => { const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = css; return d; },
  blocks: s => [...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => ({ e, y: MV.top(e) })),
  slide: (A, L, T, easing) => { for (const { e, y } of L) { const d = y - MV.top(e); if (Math.abs(d) > .4) MV.go(A, e, `translateY(${d}px)`, 'translateY(0px)', T, easing); } },
  tabs: (A, e, y, all, T, [x1, y1, x2, y2]) => { const d = y - MV.top(e); if (Math.abs(d) < .4) return; const B = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t, K = [], up = d > 0;
    for (let i = 0; i <= 24; i++) { const t = i / 24, p = B(t, y1, y2) * Math.abs(all), m = Math.abs(d), v = up ? Math.max(0, m - p) : -Math.min(m, Math.max(0, Math.abs(all) - p)); K.push({ offset: MV.w(T, B(t, x1, x2)), transform: `translateY(${v}px)` }); }
    A.push(e.animate([{ offset: 0, transform: K[0].transform }, ...K], { duration: T + MV.L, fill: 'both' })); }
};
window.FOLD = (() => {
  let Q = null; const T = DUR.y, C4 = DUR.c, E = `cubic-bezier(${C4})`, OUT = [[0, 1], [.45, 0], [1, 0]], IN = [[0, 0], [.5, 0], [1, 1]];
  const pts = d => { const t = d.match(/[MLHQ][^MLHQ]+/g), o = []; t.forEach((q, i) => { const v = q.slice(1).trim().split(/[ ,]+/).map(Number); if (q[0] === 'H') o.push([v[0], o[o.length - 1][1]]); else if (q[0] !== 'L' || !t[i + 1] || t[i + 1][0] !== 'Q') o.push([v[0], v[1]]); }); return o; };
  const read = s => new Map([...s.querySelectorAll('[data-l]')].map(e => [e.dataset.l, { e, p: e.tagName === 'path' ? pts(e.getAttribute('d')) : [e.getAttribute('transform').match(/-?[\d.]+/g).map(Number)] }]));
  const set = z => { const X = CX6, F6 = X.F6; F6.fold[z] = !F6.fold[z]; X.setF(); if (F6.tz) X.G7.u = -1; X.layF(); };
  const end = () => {
    const X = CX6, q = Q; Q = null; if (!q) return; MV.stop(q); for (const e of q.add) e.remove(); for (const [e, k, v] of q.st) e.style[k] = v;
    if (q.back && X.G7 === q.g) { set(q.z); scrollTo({ top: q.y0, behavior: 'instant' }); if (!document.body.classList.contains('open')) PADB(Math.max(0, Math.ceil(scrollY + innerHeight - document.documentElement.scrollHeight + PADB()))); } X.lgF(); X.headF();
    if (q.next) { const b = [...X.G7.box.querySelectorAll(`[data-fold="${q.next}"]`)].find(e => !e.closest('.bz').hidden); if (b) FOLD(q.next, b); }
  };
  return (z, b) => {
    const X = CX6, F6 = X.F6, n = F6.tz;
    if (Q) { if (Q.g !== X.G7) end(); else { if (Q.z === z) MV.turn(Q); else Q.next = z; return; } }
    if (F6.id) { cancelAnimationFrame(F6.id); X.endF(); F6.ty = null; X.layF(); }
    const box = X.G7.box, svg = () => box.querySelector(n ? '.s1' : '.s0'), vis = e => !e.hidden && e.style.visibility !== 'hidden', y0 = scrollY, lab = MV.top(b);
    const El = [...box.querySelectorAll('.fc,.bz,.duo,.fr7,.fy')].map(e => ({ e, on: vis(e), r: e.getBoundingClientRect() })), bl = MV.blocks('#top,#mh,#lgd,.tip6,#rmn,#foot'), tb = document.getElementById('tabs'), ty = MV.top(tb), f0 = read(svg()); for (const q of f0.values()) q.c = q.e.cloneNode(true); const top0 = MV.top(box);
    const op = document.body.classList.contains('open'), pb = op ? 0 : PADB() + 900; if (!op) PADB(pb); set(z); const d0 = MV.top(b) - lab; if (Math.abs(d0) > .5) scrollBy({ top: d0, behavior: 'instant' });
    if (!op) PADB(Math.max(0, Math.ceil(scrollY + innerHeight - document.documentElement.scrollHeight + pb)));   // 과목 창이 열려 있으면 이미 넉넉한 여백이 있다
    if (X.calm()) { X.lgF(); X.headF(); return; }
    const q = Q = { z, g: X.G7, A: [], add: [], st: [], y0, back: false, next: 0 }, A = q.A, s = svg(), t0 = read(s), top1 = MV.top(box), S = (e, k, v) => { q.st.push([e, k, e.style[k]]); e.style[k] = v; }, put = (e, zi) => { e.style.zIndex = zi; box.append(e); q.add.push(e); return e; };
    for (const { e } of bl) if (e.matches('.tip6,#rmn,#foot')) { S(e, 'position', 'relative'); S(e, 'zIndex', 4); }   // 아래 안내글이 덮개에 잘려 보이지 않게
    S(box, 'overflow', 'clip visible'); const page = getComputedStyle(document.body).backgroundColor;
    for (const { e, on, r } of El) {
      const now = vis(e); if (!on && !now) continue; const t = e.style.transform;
      if (e.matches('.fc') && on !== now) {
        if (on) { S(e, 'visibility', 'visible'); const d = r.top - MV.top(e); A.push(e.animate([{ transform: `translateY(${d}px) ${t}` }, { transform: `translateY(${d}px) ${t}` }], { duration: T + MV.L, fill: 'both' })); } S(e, 'zIndex', 1); MV.fade(A, e, on ? OUT : IN, T); continue; }
      if (on !== now) { MV.fade(A, e, now ? IN : OUT, T); continue; }
      const p = e.getBoundingClientRect(), d = r.top - p.top;
      if (Math.abs(d) > .3) { S(e, 'zIndex', 3); MV.go(A, e, `translateY(${d}px) ${t}`, `translateY(0px) ${t}`, T, E); } else if (e.matches('.fy')) S(e, 'zIndex', 3);   // 제자리에 있는 학기 이름도 접히는 띠의 덮개보다 위에
      if (e.matches('.bz') && Math.abs(r.height - p.height) > .5) {   // 접히는 띠: 큰 띠를 깔아 두고, 아래쪽을 바탕색 덮개가 따라 움직인다
        const H = Math.max(r.height, p.height), R = parseFloat(e.style.borderRadius) || 0, C = getComputedStyle(e).backgroundColor, x = p.left - box.getBoundingClientRect().left, y = p.top - top1, k = r.bottom - p.bottom;
        const big = put(MV.div(`left:${x}px;top:${y}px;width:${p.width}px;height:${H}px;background:${C};border-radius:${R}px`), 0), cov = put(MV.div(`left:${x}px;top:${y + p.height - R}px;width:${p.width}px;height:${H - Math.min(r.height, p.height) + R}px;background:linear-gradient(${page},${page}) 0 ${R}px no-repeat`), 2);
        if (R) { const c = MV.div(`position:absolute;inset:0 0 auto;height:${R}px;overflow:hidden;background:${page}`); c.append(MV.div(`position:absolute;left:0;right:0;bottom:0;height:${R * 3}px;background:${C};border-radius:${R}px`)); cov.append(c); }
        box.insertBefore(big, box.firstChild); S(e, 'background', 'none'); if (Math.abs(d) > .3) MV.go(A, big, `translateY(${d}px)`, 'translateY(0px)', T, E); MV.go(A, cov, `translateY(${k}px)`, 'translateY(0px)', T, E);
      }
    }
    MV.slide(A, bl, T, E); MV.tabs(A, tb, ty, scrollY - y0, T, C4);
    const hl = X.HL(n), sh = top0 - top1, near = (a, b) => Math.abs(a - b) < .3;
    const tight = (el, P) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x = Math.min(...xs) - 9, y = Math.min(...ys) - 9, w = Math.max(...xs) - x + 9, h = Math.max(...ys) - y + 9, v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('class', s.getAttribute('class')); v.setAttribute('aria-hidden', 'true'); v.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); v.style.cssText = `left:${x - (n ? F6.p * X.G7.L[n].S : 0)}px;top:${y}px;width:${w}px;height:${h}px;opacity:1`; el.style.visibility = ''; v.append(el); return put(v, 4); };
    const hide = o => S(o.e, 'visibility', 'hidden');
    for (const k of new Set([...f0.keys(), ...t0.keys()])) {
      const f = f0.get(k), t = t0.get(k), old = f && f.p.map(([x, y]) => [x, y + sh]);
      const swap = () => { if (f) MV.fade(A, tight(f.c, old), t ? [[0, 1], [.5, 0], [1, 0]] : OUT, T); if (t) { hide(t); MV.fade(A, tight(t.e.cloneNode(true), t.p), f ? [[0, 0], [.4, 0], [1, 1]] : IN, T); } };
      if (!f || !t) { swap(); continue; }
      const same = old.length === t.p.length, D = same ? t.p.map((p, i) => old[i][1] - p[1]) : [];
      if (same && D.every(d => near(d, 0)) && t.p.every((p, i) => near(p[0], old[i][0]))) continue;
      if (!same || !t.p.every((p, i) => near(p[0], old[i][0]))) { swap(); continue; }
      if (D.every(d => near(d, D[0]))) { hide(t); MV.go(A, tight(t.e.cloneNode(true), t.p), `translateY(${D[0]}px)`, 'translateY(0px)', T, E); continue; }
      const c = t.e.classList, r = n && !/^[ab]/.test(k) ? 6 : 4, x2 = 2 * r + .5, P = t.p, ok = !c.contains('thesis') && !c.contains('year') && P.every((p, i) => !i || near(D[i], D[i - 1]) || near(p[0], P[i - 1][0]) && Math.min(Math.abs(p[1] - P[i - 1][1]), Math.abs(p[1] + D[i] - P[i - 1][1] - D[i - 1])) > 2 * x2 + 2);
      if (!ok) { swap(); continue; }
      const cs = getComputedStyle(t.e), sw = parseFloat(cs.strokeWidth), col = cs.stroke; let cur = [P[0]], first = 1;
      const chunk = (pp, d, last) => { const e = t.e.cloneNode(true); e.setAttribute('d', pp.length === 2 ? `M${pp[0]}L${pp[1]}` : X.polyF(pp, r, last ? hl * (c.contains('on') ? 1.53 : 1) * .24 : 0)); if (!last) e.removeAttribute('marker-end'); const v = tight(e, pp); if (!near(d, 0)) MV.go(A, v, `translateY(${d}px)`, 'translateY(0px)', T, E); };
      hide(t);
      for (let i = 1; i < P.length; i++) {
        if (near(D[i], D[i - 1])) { cur.push(P[i]); continue; }
        const x = P[i][0], g = Math.sign(P[i][1] - P[i - 1][1]), a = P[i - 1][1] + g * x2, b = P[i][1] - g * x2; chunk([...cur, [x, a]], D[i - 1], 0);
        const lo = Math.min(a, b), h = Math.abs(b - a), a1 = a + D[i - 1], b1 = b + D[i], bar = put(MV.div(`left:${x - sw / 2 - (n ? F6.p * X.G7.L[n].S : 0)}px;top:${lo - .3}px;width:${sw}px;height:${h + .6}px;background:${col};transform-origin:0 0`), 4);
        MV.go(A, bar, `translateY(${Math.min(a1, b1) - lo}px) scaleY(${Math.abs(b1 - a1) / h})`, 'translateY(0px) scaleY(1)', T, E); cur = [[x, b], P[i]];
      }
      chunk(cur, D[D.length - 1], 1);
    }
    const m = q.m = box.animate([{ outlineOffset: '0px' }, { outlineOffset: '0px' }], T + MV.L); A.push(m); m.onfinish = end; MV.start(q, end);
  };
})();
window.ZOOM = (() => {
  let Z = null; const T = DUR.y, C4 = DUR.c, E = `cubic-bezier(${C4})`;
  document.addEventListener('click', e => { if (Z && e.target.closest?.('#cards')) { e.stopPropagation(); e.preventDefault(); } }, true);   // 움직이는 동안 로드맵은 눌리지 않는다
  const end = () => {
    const X = CX6, F6 = X.F6, q = Z; Z = null; if (!q) return; const same = X.G7 === q.g, to = q.back ? q.from : q.to; let nx = q.next;
    if (F6.tz !== to && !nx) nx = [F6.tz, F6.tp]; F6.tz = to;
    if (q.back) { F6.z = to; F6.p = q.pf; X.layF(); if (!document.body.classList.contains('open')) PADB(q.p0); scrollTo({ top: q.y0, behavior: 'instant' }); }
    F6.p = q.back ? q.pf : q.pt; MV.stop(q); q.ov.remove(); q.fo?.remove(); q.g.box.style.opacity = ''; for (const m of q.V) m.e.style.visibility = m.hid ? 'hidden' : ''; F6.id = 0;
    if (nx) X.goF(...nx); else { if (Math.abs(F6.p - F6.tp) > .01) X.runF(); else X.headF(); if (X.st.sel && same) X.seeF(); }
  };
  const go = (from, n, hit) => {   // hit = 누른 과목
    const X = CX6, F6 = X.F6, g = X.G7;
    if (Z) {
      if (Z.g !== g) end(); else {
        F6.ty = null; const to = Z.back ? Z.from : Z.to, at = (k, p) => n === k && (n === 0 || F6.tp === p); if (at(to, Z.back ? Z.pf : Z.pt)) { Z.next = null; return true; }
        if (at(Z.back ? Z.to : Z.from, Z.back ? Z.pt : Z.pf)) { Z.next = null; MV.turn(Z); return true; }
        Z.next = [n, F6.tp]; return true;
      }
    }
    if (X.calm() || from === n || Math.abs(F6.z - from) > .02) return false;
    cancelAnimationFrame(F6.id); F6.id = 0; const pf = from ? Math.round(F6.p) : 0, pt = F6.tp, big = Math.max(from, n), P = big === n ? pt : pf, N = big > 1 ? 2 : 4, ya = 'Y' + from, yb = 'Y' + n, y0 = scrollY, y1 = F6.ty ?? y0, box = g.box; F6.ty = null;
    let V = g.M.filter(m => !m.hid && m.c + m.w - 1 >= P && m.c < P + N);
    const clash = m => V.filter(q => q !== m && q.c < m.c + m.w && m.c < q.c + q.w && (q[ya] - m[ya]) * (q[yb] - m[yb]) < 0).length;
    for (;;) { const w = V.filter(m => m !== hit).map(m => [clash(m), m]).sort((a, b) => b[0] - a[0])[0]; if (!w || !w[0]) break; V = V.filter(m => m !== w[1]); }
    V.unshift(...g.fr.filter(f => f.c + f.w - 1 >= P && f.c < P + N));   // 묶음 테두리도 과목과 함께 간다
    const at = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, R0 = V.map(m => at(m.e)), rb = at(box), old = box.cloneNode(true), sh0 = box.cloneNode(false), bl = MV.blocks('#top,#mh,#lgd,.tip6,#rmn,#foot'), tb = document.getElementById('tabs'), ty = MV.top(tb), h = document.querySelector('#seg .th6'), ht = h && [h.style.transform, h.firstChild.style.transform], fh = document.querySelector('#seg .fh'), fo = fh && (F6.tz = from, X.headF(), F6.tz = n, !fh.hidden) ? fh.cloneNode(true) : null;   // fo: 탭 줄에 붙어 있던 옛 학기 이름. 첫 장면에 사라지지 않고 옅어지게
    const clean = e => { for (const q of [e, ...e.querySelectorAll('[data-i],[data-s],[data-fold],[data-z]')]) { q.removeAttribute('data-fold'); q.tabIndex = -1; } return e; }, k0 = V.map(m => { const e = old.querySelector(m.fr ? `[data-fr="${m.e.dataset.fr}"]` : `[data-i="${m.e.dataset.i}"]`); const c = clean(e.cloneNode(true)); e.style.visibility = 'hidden'; return c; });
    F6.z = n; F6.p = pt; F6.vz = F6.vp = F6.vy = 0; X.layF(); if (fh) fh.hidden = true;
    const p0 = PADB(); HOLDY(y1); scrollTo({ top: y1, behavior: 'instant' });
    const R1 = V.map(m => at(m.e)), sh1 = box.cloneNode(false), c0 = at(document.getElementById('cards')), ov = MV.div(`position:absolute;left:${-c0[0]}px;top:${-c0[1]}px;width:${innerWidth}px;height:${Math.min(innerHeight + 140, document.documentElement.scrollHeight - scrollY)}px;z-index:15;overflow:hidden;pointer-events:none`), A = []; ov.inert = true;
    for (const q of [sh0, sh1]) q.style.cssText += ';position:absolute;left:0;top:0;width:0;height:0;margin:0;overflow:visible';
    old.style.cssText += `;position:absolute;left:${rb[0]}px;top:${rb[1]}px;width:${rb[2]}px;height:${rb[3]}px;margin:0`; clean(old); ov.append(old, sh1, sh0); document.getElementById('cards').append(ov);
    { const o = ov.getBoundingClientRect(); ov.style.left = -c0[0] - o.left + 'px'; ov.style.top = -c0[1] - o.top + 'px'; }   // 화면 왼쪽 위에 맞춘다. 붙이기 전부터 그 자리에 두어야 한다: 잠깐이라도 오른쪽으로 넘치면 화면이 넓어지며 보던 높이가 깎여, 끝날 때 과목이 26px 튄다 (2026-12-28). position:fixed로 두면 사파리가 주소창 뒤를 단색으로 칠한다
    V.forEach((m, i) => {
      const [x, y, w, H] = R0[i], [X1, Y1, W1, H1] = R1[i], eg = m.fr || m.e.classList.contains('eg');
      const face = (sh, c, W, h) => { const d = MV.div(`width:${W}px;height:${h}px;transform-origin:0 0`); c.style.transform = 'none'; c.style.position = 'absolute'; c.style.left = c.style.top = 0; d.append(c); sh.append(d); return d; };
      const b = face(sh1, clean(m.e.cloneNode(true)), W1, H1), a = face(sh0, k0[i], w, H), s = `translate(${x}px,${y}px)`, t = `translate(${X1}px,${Y1}px)`;
      MV.go(A, a, `${s} scale(1,1)`, `${t} scale(${W1 / w},${H1 / H})`, T, E); MV.go(A, b, `${s} scale(${w / W1},${H / H1})`, `${t} scale(1,1)`, T, E);
      MV.fade(A, a, [[0, 1], [.2, 1], [.36, 0], [1, 0]], T); MV.fade(A, b, eg ? [[0, 0], [.2, 0], [.36, 1], [1, 1]] : [[0, 0], [.17, 0], [.2, 1], [1, 1]], T); m.e.style.visibility = 'hidden';
    });
    { const L = g.L, st = k => k ? L[k].S : L[0].CW + L[0].GP, nb = at(box), lo = (R, i) => Math.min(...R.map(r => r[i])), hi = R => Math.max(...R.map(r => r[1] + r[3])), nw = clean(box.cloneNode(true));
      const sx = V.length ? st(n) / st(from) : 1, sy = V.length ? (hi(R1) - lo(R1, 1)) / (hi(R0) - lo(R0, 1)) : 1, bx = V.length ? lo(R1, 0) - sx * lo(R0, 0) : 0, by = V.length ? lo(R1, 1) - sy * lo(R0, 1) : 0;
      const top = Math.max(Math.min(rb[1], nb[1]), X.stickF()), win = MV.div(`position:absolute;left:0;top:${top}px;width:100%;height:${Math.max(0, Math.max(rb[1] + rb[3], nb[1] + nb[3]) - top)}px;overflow:hidden`);   // 위쪽 기호 설명과 탭, 아래쪽 바닥글을 덮지 않게 로드맵 자리에서만 보인다
      const lay = (e, r) => { e.style.cssText += `;position:absolute;left:${r[0]}px;top:${r[1] - top}px;width:${r[2]}px;height:${r[3]}px;margin:0;transform-origin:0 0;visibility:visible;overflow:visible`; win.append(e); };
      const f = (r, a, c, u, v) => `translate(${(a - 1) * r[0] + u}px,${(c - 1) * r[1] + v}px) scale(${a},${c})`;
      lay(nw, nb); lay(old, rb); ov.prepend(win); box.style.opacity = '0';   /* visibility로 숨기면 복사한 선이 빌려 쓰는 화살촉(marker)까지 사라진다 */
      MV.go(A, old, f(rb, 1, 1, 0, 0), f(rb, sx, sy, bx, by), T, E); MV.go(A, nw, f(nb, 1 / sx, 1 / sy, -bx / sx, -by / sy), f(nb, 1, 1, 0, 0), T, E);
      MV.fade(A, old, [[0, 1], [.08, 1], [.24, 0], [1, 0]], T); MV.fade(A, nw, [[0, 0], [.04, 0], [.2, 1], [1, 1]], T); }
    X.headF(); if (fo) { fh.after(fo); MV.fade(A, fo, [[0, 1], [.1, 1], [.45, 0], [1, 0]], T); } if (fh && !fh.hidden) MV.fade(A, fh, [[0, 0], [.2, 0], [.55, 1], [1, 1]], T);   // 탭 줄에 붙는 학기 이름은 끝나고 갑자기 나타나지 않게 뒤 절반에 배어 나온다
    MV.slide(A, bl, T, E); MV.tabs(A, tb, ty, scrollY - y0, T, C4);   // 제목, 기호 설명, 탭 줄은 과목과 같은 움직임으로 밀린다 (설명글 뒤에 붙어 안 불리던 것, 2026-12-28)
    if (h) { MV.go(A, h, ht[0], h.style.transform, T, E); MV.go(A, h.firstChild, ht[1], h.firstChild.style.transform, T, E); }
    Z = { g, V, fo, p0, pf, pt, A, ov, from, to: n, y0, back: false, next: null }; const m = Z.m = ov.animate([{ outlineOffset: '0px' }, { outlineOffset: '0px' }], T + MV.L); A.push(m); m.onfinish = end; MV.start(Z, end); return true;
  };
  go.on = () => !!Z; return go;
})();
new MutationObserver(() => { if (window.CX6) CX6.F6.home = null; }).observe(document.body, { attributes: true, attributeFilter: ['data-v'] });
