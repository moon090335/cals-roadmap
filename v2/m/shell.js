(() => {
  const B = document.body, $ = i => document.getElementById(i), PC = B.classList.contains('pc'), home = B.dataset.page === 'home';
  const MV = ['map', 'req', 'crs'];            // 전공이수규정 안의 세 칸
  let lastY = 0, fresh = '', op = {}, opener = null;   // 보던 높이, 방금 누른 규정 주소, 펼쳐 둔 조문, 과목 칸을 연 줄
  let api = null, C = null, last = home ? 'home' : 'map', side = 'req', seen = null, qC = '', pos = {}, mem = {};
  const wide = () => false;                     // 로드맵 옆에 늘 띄우는 칸은 없앴다 (2026-12-27 사용자). 과목을 누를 때만 옆에 뜬다
  const inside = v => MV.includes(v);   // 전공 이름과 탭이 보이는 화면

  const away = () => { const i = location.pathname.split('/').pop().replace('.html', ''); return !home && i !== B.dataset.page && CM.live.includes(i) ? i : ''; };   // 뒤로 가서 주소는 다른 전공인데 자료는 아직 앞 전공인 동안
  const parse = () => { const h = location.hash.slice(1); if (/^rules/.test(h)) return ['rules', h.slice(6)]; if (h === 'about') return ['about']; if (!home && MV.includes(h)) return [h]; return [home ? 'home' : 'map']; };
  const ORD = ['about', 'rules', 'home', 'map', 'req', 'crs'];   // 위 메뉴의 순서(소개, 공통이수규정, 전공이수규정). 화면이 넘어가는 방향이 메뉴와 같다 (2026-12-28 클라우드 세션 c09049b에서 옮김)
  let offY = null;   // 떠나는 화면의 높이. 그리는 것은 한 박자 뒤(View Transition)라, 그사이 브라우저가 갈 화면의 높이로 옮겨 놓은 값을 떠나는 화면의 것으로 적지 않게 먼저 잡아 둔다 (2026-12-28)
  let goal = '';   // 마지막으로 보이라고 한 화면
  const show = () => {
    goal = parse().join(); offY = lastY; const v = parse()[0], old = B.dataset.v; bar();
    if (!old || old === v || !document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) { draw(); return bar(); }
    const H = document.documentElement, c = ORD.indexOf(v) > ORD.indexOf(old) ? 'vt-r' : 'vt-l', L = MV.includes(v) && MV.includes(old) ? PC ? ['top', 'tabs'] : ['top', 'mh', 'tabs'] : ['top'], name = on => ['top', 'mh', 'tabs'].forEach(k => { const e = $(k); if (!e) return; if (!PC && k === 'tabs') { e.style.position = e.style.top = ''; } const r = e.getBoundingClientRect();
      if (!PC && k === 'tabs' && on && scrollY > 0) { e.style.position = 'relative'; e.style.top = '0px'; e.style.top = r.top - e.getBoundingClientRect().top + 'px'; } e.style.viewTransitionName = on && L.includes(k) && r.width && r.bottom > 0 ? k + 0 : ''; });
    const ty = () => $('tabs')?.getBoundingClientRect().top || 0;   // 내려 본 채 바꾸면 화면 밖에 있던 윗줄과 전공 이름이 탭 줄과 함께 밀려 들어온다(--vd: 탭 줄이 옮겨 간 거리). 그냥 두면 앞 화면의 글 위에 바로 나타나 겹친다 (2026-12-28)
    H.classList.remove('vt-r', 'vt-l', 'vtd'); H.classList.add(c); name(1); const y0 = ty(), s0 = scrollY, t = VT = document.startViewTransition(() => { name(0); draw(); bar(); name(1); H.style.setProperty('--vd', Math.abs(ty() - y0) + 'px');
      H.classList.toggle('vtd', IOS && Math.abs(scrollY - s0) > 1); });   // 사파리는 옮긴 높이를 한두 장면 늦게 그려서, 새 화면이 옛 높이로 보였다가 훅 움직인다. 그동안은 옛 그림을 세워 두고 0.07초 뒤에 넘긴다 (legend.css 끝의 vtd)
    t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (VT === t) { VT = null; name(0); H.classList.remove(c, 'vtd'); } });
  };
  let VT = null, vtAt = 0; const IOS = CSS.supports('-webkit-touch-callout', 'none');
  const cut = () => { if (VT) { vtAt = performance.now(); try { VT.skipTransition(); } catch {} } }; ['touchstart', 'pointerdown', 'mousedown'].forEach(k => addEventListener(k, cut, { capture: true, passive: true }));
  addEventListener('click', e => { if (e.target !== document.documentElement || !e.isTrusted || performance.now() - vtAt > 900) return; const t = document.elementFromPoint(e.clientX, e.clientY); if (t && t !== e.target) { e.stopImmediatePropagation(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, detail: 1 })); } }, true);
  const bar = now => {   // now: 탭 이름이 통째로 옮겨 갔으면 밑줄도 미끄러지지 않고 함께 옮긴다
    const T = $('tabs'), b = T && T.querySelector(':scope > [data-t][aria-pressed=true]'); if (!b || !b.offsetWidth) return; let l = T.querySelector(':scope > .ln'); const first = !l;
    if (first) { l = document.createElement('i'); l.className = 'ln'; l.setAttribute('aria-hidden', 'true'); l.style.transition = 'none'; T.append(l); new ResizeObserver(() => { l.style.transition = 'none'; bar(); l.offsetWidth; l.style.transition = ''; }).observe(T); }
    if (now === 1) l.style.transition = 'none'; l.style.left = b.offsetLeft + 'px'; l.style.width = b.offsetWidth + 'px'; l.style.top = b.offsetTop + b.offsetHeight - l.offsetHeight + 'px'; if (first || now === 1) { l.offsetWidth; l.style.transition = ''; }
  };
  const draw = () => {
    let [v, k] = parse(); if (k && !C.ruleOf(k)) { k = ''; try { history.replaceState(history.state, '', '#rules'); } catch {} }   // 없는 규정 주소면 규정 목록이나 첫 규정
    const old = B.dataset.v, k0 = B.dataset.k || '', inM = MV.includes(v), top = !!fresh && fresh === location.hash, y9 = offY ?? lastY; fresh = ''; offY = null;
    if (old === v && k0 === (k || '')) return scrollTo({ top: y9, behavior: 'instant' });   // 주소 끝만 바뀌고 보던 화면이 그대로면 보던 높이 그대로 (#map은 그림의 이름이기도 해서 브라우저가 그리로 옮긴다)
    if (old) { pos[old + k0] = y9; if (old === 'rules') op[k0] = [...document.querySelectorAll('#pane .ru details')].map(d => d.open); }
    if (api && (api.st.sel || api.st.term) && (!PC || MV.includes(old) && old !== v)) api.shut();   // 다른 탭으로 가면 과목 칸을 닫는다
    B.dataset.v = v; B.dataset.k = k || '';
    if (inM || v === 'home') last = v;
    document.querySelectorAll('#menu [data-m]').forEach(a => a.toggleAttribute('data-on', a.dataset.m === (inside(v) || v === 'home' ? 'major' : v)));
    document.querySelectorAll('#menu .drop').forEach(d => d.classList.remove('open'));
    if (!home) { $('mh').hidden = $('tabs').hidden = !inside(v); }
    document.querySelectorAll('#tabs [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === v));
    document.querySelectorAll('#menu [data-m]').forEach(a => a.hasAttribute('data-on') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    openSide(v); title(v, k);
    if (v === 'rules') rules(k); else if (v === 'about') about(); else if (v === 'home') homeV(); else major(v);
    fit(); if (api && inM && (PC ? v === 'map' && old !== 'map' : !MV.includes(old))) api.render();   // 가려져 있던 동안 창 크기나 전공이 바뀌었을 수 있다
    const y = top ? 0 : pos[v + (k || '')]; if (v === 'rules' && !top && op[k || '']) document.querySelectorAll('#pane .ru details').forEach((d, i) => { d.open = !!op[k || ''][i]; });   // 규정에서 뒤로 오면 읽던 자리로
    scrollTo({ top: MV.includes(old) && inM && wide() ? scrollY : y || 0, behavior: 'instant' });
    if (!PC && v === 'map') window.CX6?.headF?.();   // 떠 있는 학기 이름 줄을 지금 자리에 맞춘다 (숨어 있던 동안에는 자리를 잴 수 없다)
    if (y && inM && !wide() && scrollY < y - 1) { const stop = () => { go = 0; }; let go = 1, n = 0; const pg = B.dataset.page; addEventListener('touchstart', stop, { once: true, passive: true }); addEventListener('wheel', stop, { once: true, passive: true }); const f = () => { if (!go || B.dataset.v !== v || B.dataset.page !== pg) return; scrollTo({ top: y, behavior: 'instant' }); if (scrollY < y - 1 && ++n < 20) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    lastY = scrollY;
  };
  const own6 = v => { try { if (history.scrollRestoration !== v) history.scrollRestoration = v; } catch {} };
  ['pointerdown', 'touchstart', 'keydown'].forEach(k => addEventListener(k, () => own6('manual'), { capture: true, passive: true })); addEventListener('pagehide', () => own6('auto'));
  let popT = -1e9; addEventListener('popstate', () => { popT = performance.now(); }, true);
  addEventListener('scroll', () => { const [v, k] = parse(), other = v !== B.dataset.v || (k || '') !== (B.dataset.k || ''); if (B.dataset.v && (other || away())) { if (other && performance.now() - popT < 300 && Math.abs(scrollY - lastY) > 1) scrollTo({ top: lastY, behavior: 'instant' }); return; } lastY = scrollY; }, { passive: true });

  document.fonts?.load('400 16px "Roadmap Air"', '가').catch(() => {});   // 과목 이름 글꼴은 로드맵이 보일 때에야 받기 시작한다. 졸업요건 등으로 들어온 사람이 로드맵을 처음 열 때 글자가 바뀌며 상자가 움찔하지 않게 미리 받는다 (2026-12-28)
  let T0 = null, ANC = null;   // ANC: 내려 볼 때 맨 위에 보이던 과목 (창 크기가 바뀌면 그 자리에 둔다)
  const title = (v, k) => { if (T0 === null) T0 = document.title; const n = v === 'rules' ? (k && C && C.ruleOf(k) || {}).t || '공통이수규정' : { req: '졸업요건', crs: '과목정보', about: '소개' }[v]; document.title = n ? `${n} · ${T0}` : T0; };
  const openSide = v => { if (wide() && (v === 'req' || v === 'crs')) { side = v; B.classList.remove('full'); lab(); } };
  const lab = () => { const f = $('fullb'); if (f) f.textContent = B.classList.contains('full') ? '졸업요건·과목정보 함께 보기' : '로드맵만 보기'; };
  const EZ = `cubic-bezier(${DUR.c})`, calm = matchMedia('(prefers-reduced-motion:reduce)'); let FL = [];
  let rk = '', low = {};
  const row = e => e.closest('.dc,.tw').style.gridRowStart, sink = L => { for (const g of $('cards').querySelectorAll('.grid')) for (const e of g.querySelectorAll('.dc,.tw')) { const v = L[[...g.parentElement.querySelectorAll('.grid')].indexOf(g) + '/' + row(e)]; e.style.marginTop = ''; if (v) e.style.marginTop = parseFloat(getComputedStyle(e).marginTop) + v + 'px'; } $('cards').firstElementChild.dataset.low = 1; };
  const at0 = e => { const r = e.getBoundingClientRect(), y = $('cards').getBoundingClientRect().top; return { left: r.left, right: r.right, width: r.width, top: r.top - y, bottom: r.bottom - y }; };
  const tight = () => { $('cards').classList.add('mz'); try { return tight1(); } finally { $('cards').classList.remove('mz'); } };   // 내려 보는 중이면 학기 이름이 화면 위에 붙어 있다. 재는 동안만 제자리로 돌린다 (legend.css 끝)
  const tight1 = () => { const L = {}; [...$('cards').querySelectorAll('.grid')].forEach((g, n) => {
    const T = [...g.querySelectorAll('.tgs,.tw>i')].map(e => { const k = [...(e.matches('i') ? [e] : e.children)].map(at0).filter(r => r.width); return k.length && { r: row(e), t: Math.min(...k.map(x => x.top)), l: Math.min(...k.map(x => x.left)), x: Math.max(...k.map(x => x.right)) }; }).filter(Boolean);
    const B = [...g.querySelectorAll('.dc,.sm')].map(e => [at0(e), e.matches('.sm') ? 0 : +e.style.gridRowStart]);
    for (const e of g.querySelectorAll('.bzt')) if (e.offsetHeight) { const q = document.createRange(); q.selectNodeContents(e); B.push([at0(q), +e.style.gridRowStart]); }   // 트랙 제목도 꼬리표가 덮지 않게 (바이오시스템 2017학번 「트랙 2」)
    for (const t of T) for (const [b, r] of B) if (r < +t.r && b.left < t.x && b.right > t.l) { const d = Math.ceil(b.bottom + 6 - t.t); if (d > (L[n + '/' + t.r] || 0)) L[n + '/' + t.r] = Math.min(d, 24); } }); return L; };
  const note = () => {
    const N = [...$('lgd').querySelectorAll('.rmn')]; if (!N.length) return; const k = [innerWidth, innerHeight, [...document.fonts].filter(f => f.status === 'loaded').length].join(); if (N[0]._k === k) return; N[0]._k = k;
    const box = e => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect(); }; N[0].style.marginTop = ''; const L = [...$('lgd').querySelectorAll('li')].map(box);
    if (L.some(a => { const b = box(N[0]); return a.width && a.right > b.left - 12 && a.bottom > b.top + 3; })) N[0].style.marginTop = '2px'; };
  const still = fn => { const L = [...FL, ...$('map').getAnimations()].filter(a => a.playState === 'running').map(a => [a, a.currentTime]); L.forEach(([a]) => { a.currentTime = 1e6; }); try { fn(); } finally { L.forEach(([a, t]) => { a.currentTime = t; }); } };
  if (PC) { window.STILL6 = still; window.ROOM6 = () => { note(); still(room); }; }   // 화살표 계산(linkD)도 같은 까닭으로 STILL6 안에서 한다
  const room = () => {
    const IH = window.PTH || innerHeight, R = document.documentElement, box = $('cards'), one = $('s-map').clientWidth >= 940, k = [innerWidth, IH, $('s-map').clientWidth, api?.st.ci, one, $('s-map').classList.contains('tight'), [...document.fonts].filter(f => f.status === 'loaded').length, $('lgd').offsetHeight, box.firstElementChild?.childElementCount].join(); if (R.classList.contains('pr') || !box.firstElementChild) return;
    if (k === rk) { if (!box.firstElementChild.dataset.low) sink(low); return; } rk = k;
    const put = (g, p) => { R.style.setProperty('--fitg', g + 'px'); R.style.setProperty('--fitp', p + 'px'); sink({}); low = tight(); sink(low); }; box.querySelectorAll('.dc,.bx').forEach(e => { e.style.top = ''; }); box.querySelectorAll('.tw,.pk').forEach(e => { e.style.height = ''; }); if (!one) return put(16, 1.5);   // 앞서 화살표를 맞추며 옮긴 자리를 지우고 재야 늘 같은 값이 나온다
    const x1 = box.getBoundingClientRect().left + box.clientWidth / 4 - 5, A = [...box.querySelectorAll('.dc,.bx,.bz')], end = () => {
      let m = 0; const Y = [], G = parseFloat(getComputedStyle(box.querySelector('.grid')).rowGap);
      for (const e of A) { const r = at0(e); if (r.left > x1 || e.matches('.bz')) { m = Math.max(m, r.bottom); continue; } const l = e.matches('.bx') ? [...e.querySelectorAll('li')].map(at0) : null; Y.push(l ? [Math.min(...l.map(q => q.top)) - 12, Math.max(...l.map(q => q.bottom)) + 6, 1] : [r.top, r.bottom, 0]); }
      Y.sort((a, b) => a[0] - b[0]); const S = []; for (const q of Y) { const z = S.at(-1); if (z && q[0] < z[1] - 1) { z[1] = Math.max(z[1], q[1]); z[2] ||= q[2]; } else S.push([...q]); }
      let d = 0, on = 0; S.forEach((q, n) => { if (on) d += Math.max(0, q[0] - S[n - 1][1] - G); if (q[2]) on = 1; }); if (S.length) m = Math.max(m, S.at(-1)[1] - d); return m + box.getBoundingClientRect().top + scrollY; };
    for (const [g, p] of [[22, 3], [20, 2.5], [18, 2], [16, 1.5], [14, 1], [13, .5], [12, 0], [11, 0]]) { if (g < 14 && box.querySelector('.bz')) break; put(g, p); if (end() <= IH - (window.PTH ? 0 : 12)) break; }   // 트랙이 있는 전공(바이오시스템)은 조금 넘치더라도 14px보다 좁히지 않는다 (2026-12-28 사용자)
  };
  const settle = () => api.links();
  const flip = (fn, T = DUR.y) => {
    if (B.dataset.v !== 'map') return fn();
    if (!PC) return turn(fn);
    if (calm.matches || document.hidden) { fn(); return settle(); }
    const at = () => new Map([...$('cards').querySelectorAll('[data-i]')].map(e => { const x = api.C()[e.dataset.i]; return [x.n + '|' + x.s, [e, e.getBoundingClientRect()]]; })), old = at(), seen = r => r.bottom > -80 && r.top < innerHeight + 80, go = (e, k, o) => FL.push(e.animate(k, { duration: T, easing: EZ, ...o }));
    FL.forEach(a => a.cancel()); FL = []; fn(); settle(); window.FL6 = performance.now() + T + 120;
    for (const [k, [e, r]] of at()) { const o = old.get(k)?.[1]; if (!o || Math.hypot(o.left - r.left, o.top - r.top) > 240) {}   // 새로 생긴 과목과 멀리 가는 과목은 바로 새 자리에 (숨겼다 나타내면 반쯤 빈 순간이 생긴다)
      else if ((seen(r) || seen(o)) && Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) go(e, [{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px)` }, { transform: 'none' }]); }
    if (FL.length) go($('svg'), [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { easing: 'linear' });
    const me = FL; Promise.allSettled(me.map(a => a.finished)).then(() => { if (me === FL) { window.FL6 = 0; if (B.dataset.v === 'map') settle(); } });   // 자리를 다 잡은 뒤 한 번 더 맞춘다
  };
  const fit = () => { const m = $('s-map'); if (PC && m) m.classList.toggle('tight', m.clientWidth >= 940 && m.clientWidth < 1200); };
  const homeV = () => {
    $('pane').innerHTML = `<div class="page home"><h1 class="vh1">전공 고르기</h1><div class="dps">${C.majors()}</div></div>`;
  };
  const about = () => { $('pane').innerHTML = `<div class="page about"><h1${PC ? ' class="vh1"' : ''}>소개</h1><div class="abs">${C.about.map(([t, h], i) => `<section id="ab${i}"><h2>${C.esc(t)}</h2>${h}</section>`).join('')}</div></div>`; };
  let kk = '';   // 바로 앞에 읽던 규정
  const rules = k => {
    const pane = $('pane'), f = pane.contains(document.activeElement) && document.activeElement, k0 = '#rules-' + kk, say = e => { if (!e) return; if (!e.matches('a')) { e.tabIndex = -1; e.style.outline = 'none'; } e.focus({ preventScroll: true }); };
    const two = PC && innerWidth > 900; if (two && !k) k = 'credit';
    const index = two ? `<div class="idx fo">${G6(k)}</div>` : `<div class="idx">${C.G.map(([g, l]) => `<section><h2>${C.esc(g)}</h2>${l.map(x => `<a href="#rules-${x[0]}"${x[0] === k ? ' aria-current="true"' : ''}>${C.esc(x[1])}</a>`).join('')}</section>`).join('')}</div>`;
    const r = k && C.ruleOf(k), body = r && `<article class="ru"><p class="mute">${C.esc(r.g)}</p><h2>${C.esc(r.t)}</h2>${r.h()}</article>`;
    const lv = home ? '' : ' aria-level="2"';   // 전공 화면에는 전공 이름이 가장 큰 제목이다 (평가 143번)
    if (two && pane.querySelector('.r2 .ru')) { pane.querySelector('.r2 .ru').outerHTML = body; pane.querySelectorAll('.idx a').forEach(a => a.removeAttribute('aria-current')); }   // 목록은 그대로 두고 글만 바꾼다 (고른 자리와 목록의 높이가 남는다)
    else pane.innerHTML = two ? `<div class="page rules"><h1${lv} class="vh1">공통이수규정</h1><div class="r2"><nav aria-label="공통이수규정 목록">${index}</nav>${body || ''}</div></div>`
      : r ? `<div class="page rules one"><h1${lv}><a class="hb" href="#rules"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8 2L4 6l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>공통이수규정</a></h1>${body}</div>` : `<div class="page rules"><h1${lv}>공통이수규정</h1>${index}</div>`;
    if (two) $('pane').querySelectorAll('.ru .fold').forEach(d => { d.open = true; });   // 컴퓨터는 자리가 넉넉하니 학칙 조문을 펼쳐 둔다
    if (k === 'areas' && pane.querySelector('.ru')) areas9(pane.querySelector('.ru'));
    if (k === 'liberal' && pane.querySelector('.ru')) lib9(pane.querySelector('.ru'));
    if (two && PAIR.includes(k)) split2(pane.querySelector('.r2 .ru'));
    if (r) pane.querySelector('.ru').insertAdjacentHTML('beforeend', `<p class="mute law9">학생회가 정리한 안내입니다. ${C.law}</p>`);   // 제목 바로 밑에 있던 안내. 20개 화면에 되풀이되어 글 끝, 출처 다음으로 내림. 졸업요건에는 위에 한 줄만 둔다 (2026-12-29 사용자)
    if (two && k) document.querySelectorAll('.idx a').forEach(a => { if (a.hash !== '#rules-' + k) return; a.setAttribute('aria-current', 'true'); const d = a.closest('details'); if (d) d.open = true; });
    if (f && !f.isConnected) say(r ? pane.querySelector('.ru h2') : [...pane.querySelectorAll('.idx a')].find(a => a.hash === k0));   // 자판으로 골라도 처음으로 돌아가지 않게
    kk = k || '';
  };
  const one6 = ([g, l], k) => `<a class="g1" href="#rules-${l[0][0]}"${l[0][0] === k ? ' aria-current="true"' : ''}>${C.esc(g.replace('농업생명과학대학 ', ''))}</a>`;
  const G6 = k => { const at = C.G.findIndex(g => g[1].some(x => x[0] === k)); return C.G.map((g, i) => g[1].length < 2 ? one6(g, k) : `<details name="idx6"${i === (at < 0 ? 0 : at) ? ' open' : ''}><summary>${C.esc(g[0])}</summary>${g[1].map(x => `<a href="#rules-${x[0]}"${x[0] === k ? ' aria-current="true"' : ''}>${C.esc(x[1])}</a>`).join('')}</details>`).join(''); };
  let ay = '이후';
  const areas9 = R => {
    const H = [...R.querySelectorAll(':scope>h5')]; if (H.length < 2) return;
    const G = H.map(h => { const l = h.nextElementSibling, d = l.nextElementSibling; return { h, l, d }; }).sort((a, b) => /이전/.test(b.h.textContent) - /이전/.test(a.h.textContent)), mk = (t, c, ...x) => { const e = document.createElement(t); if (c) e.className = c; e.append(...x); return e; };
    const lead = H[0].previousElementSibling, T = mk('div', 'ay9'); T.setAttribute('role', 'group'); T.setAttribute('aria-label', '학번'); H[0].before(T);
    const S = G.map(g => { const s = mk('section', 'ys9'); g.h.classList.add('vh1'); s.append(g.h, g.l);
      [...g.d.children].filter(e => e.matches('dt')).forEach((t, i) => { const dd = t.nextElementSibling, old = dd.querySelector('details'), sub = old.querySelector('dl'); old.remove();
        const D = mk('details', 'ar9', mk('summary', '', mk('b', '', t.textContent), mk('span', 'ch9', ...[...sub.querySelectorAll('dt')].map(x => mk('i', '', x.textContent)))), mk('div', 'bd9', mk('p', '', ...dd.childNodes), sub)); s.append(D); });   // 처음에는 모두 접혀 있다 (2026-12-29 사용자)
      g.d.remove(); return s; });
    T.after(...S); if (lead?.matches('p:not(.mute)')) { lead.classList.add('mute'); S.at(-1).after(lead); }
    const pick = k => { ay = k; S.forEach((s, i) => s.hidden = !G[i].h.textContent.includes(k)); [...T.children].forEach((b, i) => b.setAttribute('aria-pressed', !S[i].hidden)); };
    G.forEach(g => { const b = mk('button', '', g.h.textContent); b.type = 'button'; b.onclick = () => pick(/이전/.test(g.h.textContent) ? '이전' : '이후'); T.append(b); }); pick(ay);
  };
  let ly = '이후', lk = 0;
  const lib9 = R => {
    const mk = (t, c, ...x) => { const e = document.createElement(t); if (c) e.className = c; e.append(...x); return e; }, H = [...R.querySelectorAll(':scope>h5')], T = [], lead = H[0]?.previousElementSibling; if (!H.length) return;
    H.forEach((h, i) => { const who = h.nextElementSibling; for (let d = who.nextElementSibling; d?.matches('details'); d = who.nextElementSibling) { const t = d.querySelector('summary').textContent, yr = /이전/.test(t) ? '이전' : '이후', s = mk('section', 'ys9 ly9', mk('h5', 'vh1', `${h.textContent}, ${t}`), mk('p', 'lh9', mk('b', '', t.split(', ')[1]), ' ', mk('span', '', ...[...who.childNodes].map(n => n.cloneNode(true)))), ...[...d.children].slice(1)); s.querySelectorAll('.pk9').forEach(e => e.open = PC); T.push({ i, yr, s }); d.remove(); } h.nextElementSibling.remove(); });
    const row = (label, L, on) => { const g = mk('div', 'ay9', ...L.map(([t, v]) => { const b = mk('button', '', t); b.type = 'button'; b.dataset.v = v; b.onclick = () => { on(v); show(); }; return b; })); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); return g; };
    const Y = row('학번', [['2024학번 이전', '이전'], ['2025학번 이후', '이후']], v => { ly = v; }), K9 = row('계열', H.map((h, i) => [h.textContent.replace(/^.*\((.*)\)$/, '$1'), i]), v => { lk = +v; if (!T.some(x => x.i === lk && x.yr === ly)) ly = '이후'; });
    const show = () => { T.forEach(x => x.s.hidden = !(x.i === lk && x.yr === ly)); [...Y.children].forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === ly); b.disabled = !T.some(x => x.i === lk && x.yr === b.dataset.v); }); [...K9.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === lk)); };
    H[0].before(mk('div', 'lk9', Y, K9), ...T.map(x => x.s)); H.forEach(h => h.remove()); lead?.matches('p:not(.mute)') && lead.remove(); show();
  };
  const crsV = el => {
    const find = `<input class="q1" type="search" placeholder="과목명 또는 과목번호로 검색" aria-label="과목 검색" value="${C.esc(qC)}">`, fill = () => { const c = el.querySelector('.cr1'), s = el.querySelector('.cs1'); c.innerHTML = C.crs(qC); if (s) { s.querySelector('.jp')?.remove(); const j = c.querySelector('.jp'); if (j) s.append(j); } };
    el.innerHTML = PC ? `<div class="cs1">${find}</div><div class="cr1"></div>` : `${find}<div class="cr1"></div>`; fill();
    el.querySelector('.q1').oninput = e => { qC = e.target.value; fill(); };
  };
  const PAIR = [];   // 견주어 보는 화면만 두 칸. 줄글은 한 단 (sizes.css 11번)
  const split2 = R => {
    const K = [...R.children], at = K.findIndex(e => e.matches('h2')) + (K[K.findIndex(e => e.matches('h2')) + 1]?.matches('.mute') ? 2 : 1), end = (e => { while (e > at && K[e - 1].matches('.src,.mute')) e--; return e; })(K.length) /* 출처와 모두에게 해당하는 끝 글은 두 칸 아래에 */; let L = K.slice(at, end); if (L[0]?.matches('p') && (/^Q\. /.test(L[0].textContent) || L[1]?.matches('h3,h4,h5'))) L.shift(); /* 물음과 첫 안내 한 줄은 두 칸 위에 둔다: 두 칸이 같은 높이에서 시작하게 */ if (!L.length) return;
    const hs = l => l.map(e => e.offsetHeight + 12), best = l => { const h = hs(l), sum = h.reduce((a, b) => a + b, 0); let k = 0, d = 1e9, a = 0; for (let i = 1; i < l.length; i++) { a += h[i - 1]; if (/^H\d$/.test(l[i - 1].tagName)) continue; const x = Math.abs(sum - 2 * a) - (l[i].matches('h5') ? sum * .12 : 0); if (x < d) { d = x; k = i; } } return [k, k ? Math.abs(sum - 2 * hs(l.slice(0, k)).reduce((a, b) => a + b, 0)) / sum : 1]; };
    let [k, d] = best(L); const big = L.find(e => e.matches('dl') && e.children.length > 5);
    if (d > .5 && big) { const T = [...big.children].filter(e => e.matches('dt')), n = document.createElement('dl'), all = [...big.children], y = big.getBoundingClientRect().top + big.offsetHeight / 2, m = T.find(t => t.getBoundingClientRect().top >= y) || T[Math.ceil(T.length / 2)]; n.append(...all.slice(all.indexOf(m))); n.className = big.className; big.after(n); L.splice(L.indexOf(big) + 1, 0, n); [k] = best(L); }
    if (!k) return; const w = document.createElement('div'), x = document.createElement('div'), y = document.createElement('div'); w.className = 'ru2'; L[0].before(w); x.append(...L.slice(0, k)); y.append(...L.slice(k)); w.append(x, y);
    const wide9 = e => { const r = e.getBoundingClientRect().right + 1; return [...e.querySelectorAll('table,dl,dd,td,p,li')].some(k => k.offsetHeight && k.getBoundingClientRect().right > r || k.scrollWidth > k.clientWidth + 1 && k.clientWidth); }, fit = () => { w.classList.remove('one'); if (wide9(x) || wide9(y)) w.classList.add('one'); };
    fit(); let W0 = R.clientWidth; new ResizeObserver(() => { if (R.clientWidth !== W0) { W0 = R.clientWidth; fit(); } }).observe(R);
  };
  const NAV = [[/졸업 이수학점/, '졸업 이수학점'], [/복수·부전공/, '복수·부전공'], [/외국어진행강좌/, '외국어진행강좌'], [/달라지는 점/, '학번별로 다른 점']];
  const reqNav = P => {
    const on = () => [...P.querySelectorAll('.rq')].filter(e => e.offsetHeight && e.querySelector('h3')); if (on().length < 3) return;
    const n = document.createElement('nav'); n.className = 'rqn'; n.setAttribute('aria-label', '졸업요건 바로 가기'); let L = [], tx = '', pin = null;
    const fill = () => { L = on(); const N = L.map(e => { const t = e.querySelector('h3').textContent.trim(); return (NAV.find(([r]) => r.test(t)) || [, t])[1]; }); if (N.join() !== tx) { tx = N.join(); n.innerHTML = N.map((t, i) => `<button type="button" data-rn="${i}">${C.esc(t)}</button>`).join(''); } mark6(); };
    const mark6 = () => { if (!P.isConnected) return removeEventListener('scroll', mark6); let k = 0; const Y = L.map(e => e.getBoundingClientRect().top); Y.forEach((y, i) => { if (y < 150 && y > Y[k] + 12) k = i; }); if (pin != null && Math.abs(Y[pin] - Y[k]) < 12) k = pin;   /* 두 칸이면 나란한 구역의 높이가 같다. 누른 쪽, 누른 것이 없으면 왼쪽 */ if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) k = L.length - 1; [...n.children].forEach((b, i) => i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
    n.addEventListener('click', e => { const b = e.target.closest('[data-rn]'), s = b && L[+b.dataset.rn]; if (!s) return; pin = +b.dataset.rn; mark6(); s.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' }); if (!e.detail) { const h = s.querySelector('h3'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } });
    P.addEventListener('click', e => { if (e.target.closest('[data-rq]')) requestAnimationFrame(fill); });
    if (!P.querySelector(':scope>[data-rv]')) { const X = [...P.querySelectorAll(':scope>.rq:not(.stdsec)')], d = document.createElement('div'); d.dataset.rv = 0; X[0].before(d); d.append(...X); }
    P.prepend(n); fill(); addEventListener('scroll', mark6, { passive: true });
  };
  const major = v => {
    const w = wide(), el = $('pane'); el.innerHTML = '';
    if (!w && v !== 'map') { el.innerHTML = `<div class="page p-${v}"></div>`; if (v === 'req') { el.firstChild.innerHTML = C.req(); if (PC) reqNav(el.firstChild); } else crsV(el.firstChild); }
    if (PC) sideV();
  };

  const LOW6 = () => { const m = $('s-map'), w = m && m.clientWidth || document.documentElement.clientWidth - 48, l = PC && w < 940; B.classList.toggle('low', l); return l; };
  let stood = null;   // [과목, 왼쪽인가]: 창 크기가 바뀌는 동안에는 띄운 쪽을 지키고, 누른 과목이 가려질 때만 옮긴다
  const sideV = () => {
    const s = $('side'); if (!s.hasAttribute('aria-label')) s.setAttribute('aria-label', '과목 정보'); const sel = api.st.sel, t = api.st.term, one = sel || t; // 누른 상자의 실제 화면 위치를 재서 덜 가리는 쪽에 띄운다 (800 이하는 sizes.css가 아래에서 띄운다)
    const box = () => (B.dataset.v === 'map' && (hit || sel) && $('cards').querySelector(hit || `[data-i="${api.C().indexOf(sel)}"]`)) || (B.dataset.v === 'crs' && $('pane').querySelector('.cr1 button[data-on]')) || null;
    let r = box()?.getBoundingClientRect(); const low = LOW6(), cl = r ? Math.max(0, 400 - r.left) : 0, cr = r ? Math.max(0, r.right - (document.documentElement.clientWidth - 400)) : 0, keep = !low && stood && stood[0] === one && !(stood[1] ? cl : cr), lft = keep ? stood[1] : !!r && cl < cr; B.classList.toggle('lft', lft); stood = one && !low ? [one, lft] : null; if (!one) document.documentElement.classList.remove('held6');
    crsSide(one); mark(!!one);
    B.classList.toggle('wide', wide()); B.classList.toggle('float', !!one && (!wide() || B.classList.contains('full')));
    if (!wide() && !one || B.classList.contains('full') && !one) { if (!s.hidden && B.dataset.v === 'crs') back(); s.hidden = true; return; }
    s.hidden = false; const key = one ? 'x' : side, ob = s.querySelector('.sb1');
    if (ob && seen && seen !== 'x') mem[seen] = { top: ob.scrollTop, op: [...ob.querySelectorAll('details')].map(d => d.open) };   // 읽던 자리와 펼친 것을 기억
    s.innerHTML = (one ? `<div class="sh1"><button data-shut>${wide() && !B.classList.contains('full') ? side === 'req' ? '졸업요건으로 돌아가기' : '과목정보로 돌아가기' : '닫기'}</button></div>` : `<div class="sh1 tabs2" role="group" aria-label="옆에 볼 내용"><button data-side="req" aria-pressed="${side === 'req'}">졸업요건</button><button data-side="crs" aria-pressed="${side === 'crs'}">과목정보</button></div>`) + '<div class="sb1"></div>';
    const b = s.querySelector('.sb1'); if (one) b.innerHTML = sel ? C.course(sel) : C.semester(t); else side === 'req' ? b.innerHTML = C.req() : crsV(b);
    const inf = one && sel && b.querySelector(':scope>.info'); if (inf && inf.nextElementSibling) { const K = [...b.children], n = K.indexOf(inf) + 1; for (const L of [K.slice(0, n), K.slice(n)]) { const w = document.createElement('div'); w.className = 'sp9'; w.append(...L); b.append(w); } }   // 표와 설명을 두 묶음으로: 아래에 뜬 창에서 나란히 놓인다
    const o = !one && mem[side]; if (o) { b.querySelectorAll('details').forEach((d, i) => { d.open = !!o.op[i]; }); b.scrollTop = o.top; } else b.scrollTop = 0;
    seen = key;
    if (one && low && (r = box()?.getBoundingClientRect())) { const d = r.bottom - (innerHeight - s.offsetHeight) + 16;   /* 올라오는 중이라 지금 자리로 재면 덜 올린다 */ if (d > 0) scrollBy({ top: d, behavior: 'instant' }); }   // 아래에서 뜬 칸에 누른 상자가 가리면 그만큼 올린다
  };
  let crsAt = null;   // [누른 줄, 창 폭, 왼쪽인가, 민 폭]. 칸 안에서 다른 과목으로 넘어갈 때는 띄운 쪽을 바꾸지 않는다
  const crsSide = one => {
    const l = B.dataset.v === 'crs' && $('pane').querySelector('.cr1'); if (!l) { crsAt = null; return; }
    const i = one && api.st.sel ? api.C().indexOf(api.st.sel) : -1, q = l.querySelector('.rq'), row = l.querySelector(`[data-pick="${i}"]`) || l.querySelector('button[data-on]'), y0 = row && row.getBoundingClientRect().top;
    l.querySelectorAll('button[data-on]').forEach(e => e.removeAttribute('data-on'));
    if (!one) crsAt = null;
    else {
      if (!crsAt || crsAt[0] !== opener || crsAt[1] !== innerWidth) { q.style.paddingLeft = ''; const r = row && row.getBoundingClientRect(), left = !!r && r.right > innerWidth - 400; crsAt = [opener, innerWidth, left, left && r.left < 408 && !LOW6() ? 416 - r.left : 0]; }
      B.classList.toggle('lft', crsAt[2]); if (i >= 0 && row && row.dataset.pick === '' + i) row.setAttribute('data-on', '');   // 창의 과목이 지금 목록(검색 결과)에 없으면 아무 줄도 표시하지 않는다
    }
    if (q) q.style.paddingLeft = crsAt && crsAt[3] ? crsAt[3] + 'px' : '';
    if (row && row.isConnected) scrollBy({ top: row.getBoundingClientRect().top - y0, behavior: 'instant' });
  };
  let mouse = false, esc = 0; const COURSE = '#cards [data-i],[data-pick]', loose = () => { const x = document.activeElement; if (x && x.matches(COURSE)) x.blur(); };
  const ptr = () => document.documentElement.classList.toggle('ptr', mouse);   // 마지막에 쓴 것이 손이나 마우스면 자판용 테두리를 그리지 않는다 (legend.css 끝)
  addEventListener('pointerdown', () => { mouse = true; esc = 0; ptr(); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (mouse) { esc = performance.now() + 1500; setTimeout(loose, 0); } } else if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { mouse = false; esc = 0; ptr(); } }, true);
  addEventListener('focusin', e => { if (performance.now() < esc && e.target.matches(COURSE)) e.target.blur(); }, true);
  let tabY = null;
  addEventListener('keydown', e => { tabY = e.key === 'Tab' ? scrollY : null; }, true); addEventListener('pointerdown', () => { tabY = null; }, true);
  addEventListener('focusin', e => {
    const y0 = tabY, t = e.target; if (y0 === null || !t.getBoundingClientRect) return; tabY = null;
    requestAnimationFrame(() => {
      let q = t, pin = false; for (; q && q !== B; q = q.parentElement) { const p = getComputedStyle(q).position; if (p === 'fixed' || p === 'sticky') { pin = true; break; } }
      let y = y0; if (!pin) { const r = t.getBoundingClientRect(), d = scrollY - y0, a = r.top + d, b = r.bottom + d, top = Math.max(0, ...['#top', '#tabs'].map(i => { const x = document.querySelector(i); return x && getComputedStyle(x).position === 'sticky' ? (parseFloat(getComputedStyle(x).top) || 0) + x.offsetHeight : 0; }), ...(t.closest('#cards') ? ['.yr', '.sm'].map(i => { const x = $('cards').querySelector(i), c = x && getComputedStyle(x); return c && c.position === 'sticky' ? (parseFloat(c.top) || 0) + x.offsetHeight : 0; }) : [])) + 12, end = innerHeight - 12;
        if (a < top) y = y0 + a - top; else if (b > end) y = y0 + Math.min(b - end, a - top); }
      if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' });
      const s = PC && $('side'); if (s && !s.hidden && !LOW6() && !s.contains(t) && B.dataset.v === 'map') { const r = t.getBoundingClientRect(), q = s.getBoundingClientRect(); if (r.width && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) { const L = B.classList.contains('lft'); if (L ? r.right < innerWidth - q.width : r.left > q.width) B.classList.toggle('lft'); } }
    });
  }, true);
  const back = () => { const e = opener && (opener.isConnected ? opener : $('pane').querySelector(`[data-pick="${opener.dataset.pick}"]`)); opener = null; if (e) e.focus({ preventScroll: true }); };
  const hp = () => { try { return history.state && history.state.p || ''; } catch { return ''; } };
  let was = '', hs = location.hash, qs = location.search;
  const mark = on => {
    if (document.documentElement.classList.contains('pr')) return; const p = hp();
    try { if (on && p !== 'o') { if (p === 'c') history.replaceState({ p: 'o' }, ''); else { history.scrollRestoration = 'manual'; history.pushState({ p: 'o' }, ''); } } else if (!on && p === 'o') history.replaceState({ p: 'c' }, ''); } catch {}
    was = hp(); hs = location.hash;
  };
  const url6 = () => { if (location.search !== qs) try { history.replaceState(history.state, '', (qs || location.pathname) + location.hash); } catch {} };   // 그사이 고른 학번을 주소에도 맞춘다
  const wire = () => {
    if (hp() === 'o') try { history.replaceState({ p: 'c' }, ''); } catch {}   // 칸을 연 채 새로고침하면 닫힌 채로 시작한다
    was = hp(); qs = location.search;
    addEventListener('popstate', () => {
      const w = was, same = hs === location.hash, on = !!(api.st.sel || api.st.term); was = hp(); hs = location.hash;
      if (!same) { if (was === 'o') { try { history.replaceState({ p: 'c' }, ''); } catch {} was = 'c'; } return; }
      if (on && was !== 'o') api.shut(); else if (!on && was === 'o') mark(false); else if (w === 'c' && !was) { url6(); return history.back(); }
      if (!was) try { history.scrollRestoration = 'auto'; } catch {}
      url6();
    });
  };
  let hit = null;
  addEventListener('click', e => { const b = e.target.closest?.('#cards [data-i], #cards [data-s]'); if (b) hit = b.dataset.i != null ? `[data-i="${b.dataset.i}"]` : `[data-s="${b.dataset.s}"]`; }, true);
  window.SEL = () => {
    if (!api) return;
    if (PC) return sideV();
    const d = $('d'), x = api.st.sel; if (!x) { if (opener && B.dataset.v === 'crs') back(); return; }   // 과목정보에서 자판으로 열었으면 누른 줄로 돌려준다
    d.setAttribute('aria-label', '과목 정보');
    d.innerHTML = `<div class="w1"><button class="x" aria-label="과목 정보 닫기">닫기</button>${C.course(x)}</div>`;
  };

  const heads = () => {
    const st = api.st, l = api.D.cohorts;
    $('mj').innerHTML = C.options(api.D.id); $('mn').textContent = api.D.name;
    $('yr').innerHTML = l.map((c, i) => `<option value="${i}"${i === st.ci ? ' selected' : ''}>${C.esc(c.label)}</option>`).join('');
    $('yr').disabled = l.length < 2; document.querySelector('.yrl').hidden = !l[0].label; pkSync?.();   // 학번 구분이 없는 전공
  };
  const legend = () => { $('lgd').innerHTML = C.legend(); };
  const start = () => {
    if (PC) {
      const dd = m => document.querySelector(`#menu .drop[data-d="${m}"]`);
      if (dd('rules')) dd('rules').innerHTML = `<div class="in6 ru6">${C.G.filter(g => g[1].length > 1).map(([g, l]) => `<section><h3>${C.esc(g)}</h3><div>${l.map(x => `<a href="#rules-${x[0]}">${C.esc(x[1])}</a>`).join('')}</div></section>`).join('')}<section>${C.G.filter(g => g[1].length < 2).map(one6).join('')}</section></div>`;
      dd('major').innerHTML = `<div class="in6 mjd">${CM.common.depts.map(d => `<section><h3>${C.esc(d.name)}</h3>${d.majors.map(i => CM.live.includes(i) ? `<a href="${i}.html">${C.esc(C.by(i).name)}</a>` : `<span>${C.esc(C.by(i).name)}</span>`).join('')}</section>`).join('')}</div>`;
      document.querySelectorAll('#menu .mi').forEach(m => { let t; const d = m.querySelector('.drop'); if (!d) return; const off = () => d.dataset.d === 'rules' ? B.dataset.v === 'rules' && innerWidth > 900 : !['rules', 'about'].includes(B.dataset.v);   // 왼쪽에 같은 목차가 있을 때, 전공 이름에서 고를 수 있을 때 (pick.css 끝)
        m.onmouseenter = () => { if (!off()) t = setTimeout(() => d.classList.add('open'), 60); }; m.onmouseleave = () => { clearTimeout(t); d.classList.remove('open'); }; const a0 = m.firstElementChild, vis = () => a0.setAttribute('aria-expanded', d.classList.contains('open')); vis(); new MutationObserver(vis).observe(d, { attributes: true, attributeFilter: ['class'] });
        m.addEventListener('click', e => { clearTimeout(t); d.classList.remove('open'); if (!e.detail && d.contains(e.target)) stay(m.firstElementChild); }); m.onfocusout = e => { if (!m.contains(e.relatedTarget)) d.classList.remove('open'); }; m.onkeydown = e => { if (e.key === 'Escape' && d.classList.contains('open')) { if (d.contains(document.activeElement)) m.firstElementChild.focus({ preventScroll: true }); d.classList.remove('open'); } if (e.key === 'ArrowDown' && e.target === m.firstElementChild && !off()) { e.preventDefault(); d.classList.add('open'); d.querySelector('a').focus(); } }; });
    }
    addEventListener('hashchange', () => { if (away()) return; turnN++; show(); }); show(); if (PC && api) wire();
    let n0 = innerWidth > 900; if (PC) addEventListener('resize', () => { if (n0 !== innerWidth > 900) { n0 = !n0; if (B.dataset.v === 'rules') rules(B.dataset.k); } });
  };
  let pkSync = null;
  const picker = () => {
    if (!window.HTMLDialogElement?.prototype.showModal) return;
    let P = null, by = null, kb = 0; const btn = [], unf = b => { if (kb) return b.focus({ preventScroll: true }); const a = document.activeElement; if (a && a !== B) a.blur(); };   // 손이나 마우스로 열었으면 초점을 돌려주지 않는다. 사파리는 돌려준 단추에 두꺼운 테두리를 그린다 (2026-12-28)
    const close = () => { if (!P) return; const p = P, b = by; P = by = null;  p.close(); p.remove(); b.setAttribute('aria-expanded', 'false'); unf(b); };
    let hit6 = null; const got = (x, y) => { if (x || y) hit6 = [x, y, performance.now()]; };
    addEventListener('click', e => { if (!hit6 || !e.isTrusted || P) return; const [x, y, t] = hit6; if (performance.now() - t > 500) return void (hit6 = null); if (Math.hypot(e.clientX - x, e.clientY - y) < 28) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    const quit = () => { turnN++; close(); };   // 고르고 기다리는 동안 그만두면 전공도 바꾸지 않는다
    const suffix = () => B.dataset.v === 'map' ? '' : '#' + B.dataset.v + (B.dataset.k ? '-' + B.dataset.k : '');
    const open = (k, b, key) => {
      close(); kb = key; if (api.st.sel || api.st.term) api.shut();   // 창은 하나만: 과목 창이 열려 있으면 닫는다
      const y = k === 'yr', id = api.D.id, d = document.createElement('dialog'); d.className = 'pkr' + (y ? ' y' : ''); d.setAttribute('aria-label', y ? '학번 고르기' : '전공 고르기');
      d.innerHTML = (PC ? '' : `<div class="pkt">${y ? '학번' : '전공'} 고르기<button type="button" data-pkx>닫기</button></div>`) + (y ? `<div class="pky">${[...$('yr').options].map(o => `<button type="button" data-y="${o.value}"${o.selected ? ' aria-current="true"' : ''}>${C.esc(o.textContent)}</button>`).join('')}</div>`
        : `<div class="pkg">${(PC ? [[0, 2], [2, 5], [5, 99]] : [[0, 4], [4, 99]]).map(([f, t]) => `<div>${CM.common.depts.slice(f, t).map(q => `<section><h3>${C.esc(q.name)}</h3>${q.majors.map(i => `<a href="${i}.html${suffix()}"${i === id ? ' aria-current="page"' : ''}>${C.esc(C.by(i).name)}</a>`).join('')}</section>`).join('')}</div>`).join('')}</div>`);
      d.tabIndex = -1; B.append(d); d.showModal(); P = d; by = b; b.setAttribute('aria-expanded', 'true');
      if (PC) { const a = b.getBoundingClientRect(), t = $('tabs').getBoundingClientRect().bottom + 6; if (!y) d.style.width = Math.min(640, innerWidth - 32) + 'px'; d.style.top = t + 'px'; d.style.maxHeight = innerHeight - t - 12 + 'px'; d.style.left = Math.max(16, Math.min(a.left - (y ? 0 : 14), innerWidth - d.offsetWidth - 16)) + 'px'; }
      const c = d.querySelector('[aria-current]'); (key ? c : d).focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest' });   // 자판으로 열었을 때만 고른 줄에 테두리를 보인다
      d.addEventListener('close', () => { if (P === d) close(); }); d.addEventListener('cancel', e => { e.preventDefault(); quit(); });
      let tp = null; d.addEventListener('touchstart', e => { const t = e.touches[0]; tp = e.touches.length === 1 && e.target.closest('.pkg a') ? [t.clientX, t.clientY] : null; }, { passive: true });
      d.addEventListener('touchend', e => { const t = e.changedTouches[0], a = e.target.closest('.pkg a'); if (tp && a && !a.querySelector(':scope > .tap') && Math.hypot(t.clientX - tp[0], t.clientY - tp[1]) < 10 && e.cancelable) { e.preventDefault(); got(t.clientX, t.clientY); navigator.vibrate?.(8); a.click(); } tp = null; });
      d.addEventListener('touchmove', e => { if (e.target === d || d.scrollHeight <= d.clientHeight + 1) e.preventDefault(); }, { passive: false });
      d.addEventListener('click', e => {
        if (d.dataset.out) return e.preventDefault();   // 이미 걷히는 중
        if (e.target.closest('[data-pkx]')) return quit(); const q = e.target.closest('a, .pky button');
        if (!q) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) quit(); return; }   // 창 바깥
        got(e.clientX, e.clientY); const on = q.dataset.y != null ? +q.dataset.y === api.st.ci : q.getAttribute('href').split('.')[0] === api.D.id;
        const mark = () => { d.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current')); q.setAttribute('aria-current', 'true'); };
        const loose6 = () => { const b = by; P = by = null; d.close(); d.setAttribute('aria-hidden', 'true'); d.style.cssText += ';z-index:90;animation:none';   /* 아직 덮고 있는 자리를 또 누른 것(빠르게 두 번 누름)은 뒤의 과목으로 넘기지 않는다 */ d.show(); b.setAttribute('aria-expanded', 'false'); unf(b); };
        const leave = ok => { if (P !== d || !ok || d.dataset.out) return; d.dataset.out = 1; if (calm.matches) return close(); requestAnimationFrame(() => requestAnimationFrame(() => { if (P !== d) return; loose6(); const end = () => { d.remove(); q6?.remove(); }; let q6 = null;
          if (PC) return d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DUR.u, fill: 'forwards' }).finished.then(end, end);
          q6 = document.createElement('div'); q6.className = 'pkd'; q6.style.pointerEvents = 'none'; B.append(q6); d.classList.add('go'); q6.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-out', fill: 'forwards' });
          d.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 340, easing: 'cubic-bezier(.3,.3,.2,1)', fill: 'forwards' }).finished.then(end, end); })); };
        if (q.dataset.y != null) { const s = $('yr'); if (on) return close(); if (PC) close(); else mark(); s.value = q.dataset.y; s.dispatchEvent(new Event('change', { bubbles: true })); if (!PC) leave(1); return; }
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (on) return quit(); if (q.hasAttribute('aria-current')) return; mark(); swap(q.getAttribute('href').split('.')[0], q.href).then(leave); });
      d.addEventListener('keydown', e => { const L = [...d.querySelectorAll('a, .pky button')], j = L.indexOf(document.activeElement), i = j < 0 ? L.findIndex(x => x.hasAttribute('aria-current')) : j, n = { ArrowDown: i + 1, ArrowUp: i < 0 ? L.length - 1 : i - 1, Home: 0, End: L.length - 1 }[e.key]; if (n != null) { e.preventDefault(); document.documentElement.classList.remove('ptr'); L[(n + L.length) % L.length].focus(); } });
    };
    for (const [k, t] of [['mj', '전공'], ['yr', '학번']]) {
      const s = $(k);
      const b = document.createElement('button'), name = () => b.setAttribute('aria-label', `${t} 바꾸기, 지금 ${s.selectedOptions[0]?.textContent || ''}`); b.type = 'button'; b.className = 'pkb'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); name(); s.addEventListener('change', name);
      s.parentElement.append(b); btn.push([b, s, name]);
      b.addEventListener('click', e => { e.preventDefault(); try { open(k, b, !e.detail); } catch (x) { console.error(x); document.querySelectorAll('.pkr').forEach(d => d.remove()); P = by = null; btn.splice(0).forEach(([b, s]) => { b.remove(); s.removeAttribute('tabindex'); s.removeAttribute('aria-hidden'); }); } });
    }
    pkSync = () => btn.forEach(([b, s, name]) => { b.hidden = s.disabled || s.options.length < 2; name(); if (b.hidden) { s.removeAttribute('aria-hidden'); s.removeAttribute('tabindex'); } else { s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); } }); pkSync();
    addEventListener('resize', () => { if (PC) close(); }); addEventListener('hashchange', close); addEventListener('pageshow', close); window.PKX = close; window.PKO = () => !!P;
  };
  const PGS = new Map(), YS = {}, yk = () => [B.dataset.page, B.dataset.v, B.dataset.k || ''], ZS = {}, zk = () => { const F = !PC && window.CX6 && CX6.F6, i = B.dataset.page; if (F) ZS[i] = { ...(B.dataset.v === 'map' ? { z: +B.dataset.z || 0, p: F.tp, home: F.home } : ZS[i] || { z: 0, p: 0, home: null }), fold: { ...F.fold }, ci: api.st.ci }; };   // 접은 트랙은 어느 탭에서 떠나든 지금 것으로 적는다
  let turnN = 0;   // YS: 전공과 화면마다 보던 높이
  const text = i => { if (!PGS.has(i)) PGS.set(i, fetch(i + '.html').then(r => r.ok ? r.text() : Promise.reject(r.status)).catch(e => { PGS.delete(i); throw e; })); return PGS.get(i); };
  const again6 = () => { if (PC) settle(); else if (window.CX6) { const t = document.querySelector('.tp6'); if (t) t.hidden = false; window.NUM?.(); CX6.setF(); CX6.layF(); CX6.headF(); } };
  const DK = matchMedia('(prefers-color-scheme:dark)'), dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : DK.matches; }, TB = PC && document.querySelector('.thm');
  const tone = () => { TB?.setAttribute('aria-checked', dark()); requestAnimationFrame(() => { if (!api) return; rk = ''; if (B.dataset.v === 'map') { api.render(); again6(); } }); };
  DK.addEventListener?.('change', tone);
  if (TB) { TB.setAttribute('aria-checked', dark()); const put = v => { const D = document.documentElement; if (v) D.dataset.theme = v; else delete D.dataset.theme; tone(); };
    TB.onclick = () => { const v = dark() ? 'light' : 'dark', same = (v === 'dark') === DK.matches; try { same ? localStorage.removeItem('roadmap:theme') : localStorage.setItem('roadmap:theme', v); } catch {} put(same ? '' : v); };
    addEventListener('storage', e => { if (e.key === 'roadmap:theme') put(e.newValue || ''); }); }
  const swap = async (id, url, y = 0) => {
    const me = ++turnN; let o;
    try {
      const t = await Promise.race([text(id), new Promise((_, no) => setTimeout(no, 2500))]), g = k => { const m = t.match(new RegExp(`<script type="application/json" id="${k}">([\\s\\S]*?)</script>`)); return m && JSON.parse(m[1]); };
      o = { data: g('data'), offer: g('offer'), ord: g('ord'), tune: g('tune') || {}, css: t.match(/html\{--mjl:[^}]*\}/)[0] }; if (o.data.id !== id) throw 0;
    } catch { if (me === turnN) url ? location.href = url : location.reload(); return new Promise(() => {}); }
    if (me !== turnN) return false;
    if (api.st.sel || api.st.term) api.shut();
    const m = $('map'), y0 = B.dataset.v === 'map' && PC && scrollY < 120 ? m.getBoundingClientRect().top : null; if (url) { YS[yk()] = scrollY; zk(); } if (url) history.pushState(null, '', url);
    for (const s of document.querySelectorAll('style')) if (/^\s*html\{--mjl:/.test(s.textContent)) s.textContent = o.css;
    FL.forEach(a => a.cancel()); FL = []; rk = ''; low = {}; crsAt = null; opener = null; pos = Object.fromEntries(Object.entries(pos).filter(([k]) => /^rules/.test(k))); mem = {}; seen = null; qC = ''; kept = null; window.CRT = 0; B.dataset.page = id; scrollTo({ top: 0, behavior: 'instant' });
    window.NOLK = 1; try { api.swap(o); window.HRESET?.(); ANC = null; T0 = null; C = window.PTC = CONTENT(CM, api); heads(); legend(); api.render(); } finally { window.NOLK = 0; } api.keep(); was = hp(); hs = location.hash; qs = location.search;
    goal = parse().join(); const [v, k] = parse(); if (v !== B.dataset.v || (k || '') !== (B.dataset.k || '')) draw(); else { v === 'rules' ? rules(k) : v === 'about' ? about() : major(v); title(v, k); } bar(1); if (v === 'map') again6(); if (!url && ZS[id]) { foldTo(ZS[id]); if (v === 'map' && ZS[id].z) zoomTo(ZS[id]); }
    if (y) scrollTo({ top: y, behavior: 'instant' });
    if (y0 !== null && v === 'map' && !calm.matches) { const d = Math.round(y0 - m.getBoundingClientRect().top); if (Math.abs(d) > 2 && Math.abs(d) < 160) { const O = { duration: DUR.y, easing: EZ }; m.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], O); if (d < 0) $('lgd').animate([{ clipPath: `inset(0 0 ${-d}px 0)` }, { clipPath: 'inset(0 0 0 0)' }], O); } }
    return true;
  };
  if (!home) addEventListener('popstate', e => { const i = away(); turnN++; if (!api) return; window.PKX?.(); if (!i) return void setTimeout(() => { if (away()) return; url6(); if (goal !== parse().join()) show(); });   // 주소의 학번(?c=)까지 다르면 브라우저가 hashchange를 보내지 않는다 (졸업요건에서 학번을 바꾼 뒤 뒤로 가기, 2026-12-28)
    e.stopImmediatePropagation(); YS[yk()] = lastY; zk(); if (history.state?.x) { try { history.replaceState(null, ''); } catch {} return history.back(); } const [v, k] = parse(); swap(i, '', YS[[i, v, k || '']] || 0); }, true);   // x: 앞 칸과 똑같아 보이는 칸 (mobile_patch.json)
  window.READY = a => {
    api = a; window.API = a; C = window.PTC = CONTENT(CM, a); heads(); legend(); picker(); const rk = again(); if (rk) { qC = rk.q || ''; if (rk.op) op = rk.op; }
    $('mj').onchange = e => { location.href = e.target.value + '.html' + (B.dataset.v === 'map' ? '' : '#' + B.dataset.v + (B.dataset.k ? '-' + B.dataset.k : '')); };
    $('yr').onchange = e => { ANC = null; mem = {}; seen = null; const n = +e.target.value; flip(() => { api.setC('ci', n); qs = location.search; legend(); major(B.dataset.v); title(B.dataset.v, B.dataset.k); }); try { localStorage.setItem('roadmap:pick', api.D.cohorts[n].label); } catch {} };
    if (PC) { const mode = () => { const w = $('s-map').clientWidth; return w < 940 ? 0 : w < 1200 ? 1 : 2; };   /* 두 단, 좁은 한 줄(tight), 한 줄: 경계를 지나면 바로 바꾼다. 늦게 바꾸면 배치가 두 번 뛴다 (2026-12-28) */ let m0 = null, rt, w1 = 0;
      let hold = 0; addEventListener('scroll', () => { if (B.dataset.v !== 'map' || performance.now() < hold) return; ANC = null; if (scrollY < 40) return; for (const e of $('cards').querySelectorAll('.dc')) { const y = e.getBoundingClientRect().top; if (y > 150 && (!ANC || y < ANC.y)) ANC = { i: e.dataset.i, y }; } }, { passive: true });
      const back = () => { if (B.dataset.v !== 'map') return; hold = performance.now() + 400; const s = api.st.sel, e = $('cards').querySelector(s ? `[data-i="${api.C().indexOf(s)}"]` : ANC ? `[data-i="${ANC.i}"]` : 'none'), r = e && e.getBoundingClientRect(); if (!r) return;
        const low6 = innerHeight - (LOW6() && !$('side').hidden ? $('side').offsetHeight : 0) - 8;   // 좁은 창에서는 과목 창이 아래를 덮는다
        if (s ? r.top < 150 || r.bottom > low6 : Math.abs(r.top - ANC.y) > 2) scrollTo({ top: scrollY + r.top - (s ? Math.min(innerHeight / 2, Math.max(150, low6 - r.height - 16)) : ANC.y), behavior: 'instant' }); };
      const last = () => { const w = (window.FL6 || 0) - performance.now(); if (w > 0) return void (rt = setTimeout(last, w)); if (MV.includes(B.dataset.v)) { if (w1 !== innerWidth + 'x' + innerHeight) { w1 = innerWidth + 'x' + innerHeight; fit(); api.render(); } if (B.dataset.v === 'map') { settle(); back(); } } };   // 방금 같은 폭으로 그렸으면 자리만 다시 맞춘다
      window.SEE6 = back; addEventListener('resize', () => { hold = performance.now() + 1500; if (B.dataset.v === 'map') { const m = mode(); if (m0 !== null && m !== m0) { w1 = innerWidth + 'x' + innerHeight; flip(() => { fit(); api.render(); back(); }); } else { w1 = 0; if (api.st.sel) back(); } m0 = m; } clearTimeout(rt); rt = setTimeout(last, 80); }); requestAnimationFrame(() => { m0 = mode(); }); }
    if (!PC) { let h = 0; new ResizeObserver(() => { const n = $('lgd').offsetHeight, X = window.CX6; if (!n || n === h) return; h = n; if (B.dataset.v === 'map' && X?.G7 && !X.F6.z && !X.F6.tz) { X.setF(); X.layF(); X.headF(); } else if (window.AV6) AV6.w = 1; }).observe($('lgd')); }
    qs = location.search; start();
    if (rk) redo(a, rk); else { carry(a); seat(); }
    if (location.hash === '#course') { const i = a.C().findIndex(x => x.k === 'req' && a.R().links.some(l => l.a === x) && a.R().links.some(l => l.b === x)); if (i >= 0) setTimeout(() => a.pick(i), 300); }
  };
  const spots = () => [...document.querySelectorAll('#pane :is(h2,h3,h4)')].filter(e => e.offsetWidth && !e.matches('.vh1')).map(e => [e.textContent.trim(), e.getBoundingClientRect().top + scrollY]);
  const spot = () => { if (B.dataset.v === 'map' || scrollY < 60) return null; const H = spots(), y = scrollY + 130, i = H.findLastIndex(h => h[1] <= y); if (i < 0) return null; const e = H[i + 1]?.[1] ?? document.documentElement.scrollHeight; return [H[i][0], H.slice(0, i).filter(h => h[0] === H[i][0]).length, (y - H[i][1]) / Math.max(1, e - H[i][1])]; };
  const spotY = ([t, n, f]) => { const H = spots(), i = H.findIndex(h => h[0] === t && !n--); if (i < 0) return null; const e = H[i + 1]?.[1] ?? document.documentElement.scrollHeight; return Math.max(0, H[i][1] + f * (e - H[i][1]) - 130); };
  const settled = f => queueMicrotask(() => { f(); requestAnimationFrame(f); if (document.readyState !== 'complete') addEventListener('load', f, { once: true }); });   // 새로 연 화면은 맨 위로 올리는 일을 세 번(바로, 다음 그림, load) 한다. 그때마다 바로 뒤에 한다
  const here = () => location.pathname.split('/').pop() + location.hash;
  let seen0 = null;
  addEventListener('resize', () => { if (W7.matches !== PC) seen0 ||= spot(); else seen0 = null; }, true);
  addEventListener('pagehide', () => { if (seen0) try { sessionStorage.setItem('spot6', JSON.stringify({ pc: PC, u: here(), t: Date.now(), at: seen0 })); } catch {} });
  const seat = () => { let k; try { k = JSON.parse(sessionStorage.getItem('spot6')); sessionStorage.removeItem('spot6'); } catch {} if (k && k.pc !== PC && k.u === here() && Date.now() - k.t < 8000) settled(() => { const y = spotY(k.at); if (y !== null && Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); }); };
  const W7 = matchMedia('(min-width:701px)');
  let kept = null;
  let snap = null;
  const now = () => { const F = !PC && window.CX6 && CX6.F6; if (B.dataset.v === 'rules') op[B.dataset.k || ''] = [...document.querySelectorAll('#pane .ru details')].map(d => d.open);
    return { pc: PC, page: B.dataset.page, t: Date.now(), q: qC, i: api.st.sel ? api.C().indexOf(api.st.sel) : -1, z: PC ? kept?.z || 0 : +B.dataset.z || 0, p: PC ? kept?.p || 0 : F ? F.tp : 0, home: PC ? kept?.home ?? null : F ? F.home : null, fold: F ? { ...F.fold } : null, h: location.hash, op, y: scrollY, on: [...document.querySelectorAll('#pane button[aria-pressed]')].map(b => b.getAttribute('aria-pressed') === 'true') }; };
  const again = () => { try { const k = JSON.parse(sessionStorage.getItem('keep')); return performance.getEntriesByType('navigation')[0]?.type === 'reload' && k && k.pc === PC && k.page === B.dataset.page && k.h === location.hash && Date.now() - k.t < 20000 ? k : null; } catch { return null; } };
  const zoomTo = k => { if (!window.CX6 || !CX6.G7) return; const Z = window.ZOOM, F = CX6.F6; window.ZOOM = Object.assign(() => true, { on: () => true }); try { CX6.goF(k.z, k.p); } finally { window.ZOOM = Z; } F.ty = null; F.home = k.home; CX6.endF(); CX6.layF(); CX6.headF(); };
  const quick = fn => { if (PC || !window.CX6 || !CX6.G7) return fn(); const Z = window.ZOOM, F = CX6.F6, z0 = F.tz; window.ZOOM = Object.assign(() => true, { on: () => false }); try { fn(); } finally { window.ZOOM = Z; } if (F.tz !== z0) { F.ty = null; CX6.endF(); CX6.layF(); CX6.headF(); } };
  const foldTo = k => { if (PC || !k.fold || !(k.fold[1] || k.fold[2]) || !window.CX6 || k.ci != null && k.ci !== api.st.ci) return; Object.assign(CX6.F6, { fold: { ...k.fold }, ci: api.st.ci }); if (B.dataset.v === 'map' && CX6.G7) { CX6.setF(); CX6.layF(); } };   // 접어 둔 트랙
  const redo = (a, k) => {
    try { sessionStorage.removeItem('keep'); } catch {}
    const L = () => document.querySelectorAll('#pane button[aria-pressed]'); (k.on || []).forEach((v, i) => { const b = L()[i]; if (v && b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
    foldTo(k); if (!PC && k.z) zoomTo(k);
    const at = () => { if (Math.abs(scrollY - k.y) > 1) scrollTo({ top: k.y, behavior: 'instant' }); }; at(); requestAnimationFrame(at);
    if (k.i >= 0 && !a.st.sel) requestAnimationFrame(() => requestAnimationFrame(() => { hit = `[data-i="${k.i}"]`; a.pick(k.i); if (PC) { at(); requestAnimationFrame(at); } }));
  };
  addEventListener('resize', () => { if (api && W7.matches !== PC) { if (!snap) snap = now(); } else snap = null; }, true);
  addEventListener('pagehide', () => { if (!api) return; try { sessionStorage.setItem('keep', JSON.stringify(snap ? { ...snap, t: Date.now() } : now())); } catch {} });
  const carry = a => {
    let k; try { k = JSON.parse(sessionStorage.getItem('keep')); sessionStorage.removeItem('keep'); } catch {}
    if (!k || k.pc === PC || k.page !== B.dataset.page || Date.now() - k.t > 8000) return;
    kept = k; if (k.q) { qC = k.q; if (B.dataset.v === 'crs') major('crs'); }
    const E = document.documentElement; E.classList.add('now6', 'held6'); setTimeout(() => E.classList.remove('now6'), 400);   // 되살리는 동안은 움직임 없이. 전에는 0.3~0.8초 동안 과목이 닫힌 화면이 보였다 (2026-12-29 사용자 영상)
    {
      if (!PC && k.z && B.dataset.v === 'map') zoomTo(k);
      if (PC && k.z && B.dataset.v === 'map' && k.i < 0) { const g = $('cards').querySelectorAll('.grid'), n = k.p >= 4; if (n && g[1]) settled(() => scrollTo({ top: scrollY + g[1].getBoundingClientRect().top - 50, behavior: 'instant' })); }   // 눕히면 보던 학년이 있는 단으로
      if (k.i >= 0 && !a.st.sel) { hit = `[data-i="${k.i}"]`; quick(() => a.pick(k.i)); if (PC) settled(SEE6); }
    }
  };
  const stay = b => { const f = () => { const x = document.activeElement; if (b.isConnected && (!x || x === B)) b.focus({ preventScroll: true }); }; setTimeout(f, 0); setTimeout(f, 60); };
  document.addEventListener('click', e => {
    const t = e.target, p = t.closest('[data-pick]'), a = t.closest('a'), key = !e.detail;   // key: 자판으로 눌렀다
    if (a && /^#rules-/.test(a.getAttribute('href') || '')) fresh = a.hash;
    const jp = key && t.closest('[data-jp]'); if (jp) { const h = (document.querySelector(`.cr1 [data-sec="${jp.dataset.jp}"]`) || document.querySelectorAll('.cr1 .rq')[+jp.dataset.jp])?.querySelector('h3'); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } }   // 바로 가기를 자판으로 누르면 자판 위치도 그리로 간다
    if (PC && p) { const i = +p.dataset.pick, inS = p.closest('#side'); if (!inS) opener = p; if (!MV.includes(B.dataset.v)) location.hash = 'map'; if (api.st.sel !== api.C()[i]) api.pick(i); if (key || inS) $('side').querySelector('[data-shut]')?.focus({ preventScroll: true }); return; }
    if (p) { const i = +p.dataset.pick, x = api.C()[i]; if (!MV.includes(B.dataset.v)) location.hash = 'map'; if (!PC && B.dataset.v !== 'map') { const d = $('d'), inD = d.contains(p); if (!inD) opener = key ? p : null; if (api.st.sel !== x) api.pick(i); if (key) d.querySelector('.x')?.focus({ preventScroll: true }); return; } if (api.st.sel !== x) api.pick(i); return; }
    if (t.closest('[data-soon]')) return SAY('이 전공은 디자인을 확정한 뒤 추가합니다.');
    if (t.closest('[data-shut]')) return api.shut();
    if (t.closest('[data-side]')) { side = last = t.closest('[data-side]').dataset.side; try { history.replaceState(history.state, '', '#' + side); } catch {} B.dataset.v = side; title(side); sideV(); return $('side').querySelector(`[data-side=${side}]`).focus({ preventScroll: true }); }
    if (t.closest('#tabs [data-t]')) { const g = t.closest('[data-t]').dataset.t; const b = t.closest('[data-t]'); if (g !== B.dataset.v) location.hash = g; if (key) stay(b); return; }   // 로드맵 구역에도 data-t가 있어서 탭 줄 안만 본다 (빈 곳을 누르면 화면이 내려가던 까닭, 평가 68번)
    if (a && a.dataset.m === 'major') { e.preventDefault(); if (key) stay(a); if (home) location.hash = 'home'; else if (MV.includes(B.dataset.v)) location.href = 'home.html'; else location.hash = last; return; }
    if (a && !home && api && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey) { const m = /^([a-z]+)\.html/.exec(a.getAttribute('href') || ''); if (m && CM.live.includes(m[1]) && m[1] !== B.dataset.page) { e.preventDefault(); return void swap(m[1], a.href); } }
    if (a) { const m = /^([a-z]+)\.html/.exec(a.getAttribute('href') || ''); if (m && m[1] !== 'home' && !CM.live.includes(m[1])) { e.preventDefault(); SAY('이 전공은 디자인을 확정한 뒤 추가합니다.'); } }
  });
  if (!PC && !home) document.addEventListener('click', e => { const h = !e.detail && !e.clientX && e.target.closest?.('#cards .fy'); if (!h) return; const s = +h.dataset.s; setTimeout(() => { const x = document.activeElement; if (x && x !== B && !x.closest('.fy')) return; const G = window.CX6 && CX6.G7, m = G && CX6.F6.tz && G.M.filter(m => !m.hid && m.c === s - G.s0).sort((a, b) => a.q1.r - b.q1.r)[0]; if (m) { const b = m.e.matches('button,[tabindex]') ? m.e : m.e.querySelector('button') || m.e; b.focus({ preventScroll: true }); } }, 420); }, true);
  if (!PC && !home) document.addEventListener('click', e => { const h = !e.detail && !e.clientX && e.target.closest?.('#cards [data-i]'); if (!h) return; const i = h.dataset.i; const f = n => { const x = document.activeElement; if (B.dataset.v !== 'map' || x && x !== B) return; const g = h.isConnected ? h : document.querySelector(`#cards [data-i="${i}"]`); if (g) g.focus({ preventScroll: true }); if (document.activeElement === B && n < 6) setTimeout(f, 80, n + 1); }; setTimeout(f, 300, 0); }, true);
  if (home) { C = CONTENT(CM, null); start(); seat(); }

  let mt = 0; const halt = () => { cancelAnimationFrame(mt); mt = 0; }; ['touchstart', 'wheel'].forEach(k => addEventListener(k, halt, { passive: true }));
  window.MT = y => { halt(); const a = scrollY, go = v => scrollTo({ top: v, behavior: 'instant' }); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return go(y); let t0 = 0; const f = t => { t0 = t0 || t - 16; const k = Math.min(1, (t - t0) / DUR.y); go(a + (y - a) * k * k * (3 - 2 * k)); mt = k < 1 ? requestAnimationFrame(f) : 0; }; mt = requestAnimationFrame(f); };

  const morph = on => { const pk = !PC && document.querySelector('.pkr'); if (on && scrollY > 120 && !pk) on = 0;   // 내려 본 상태에서는 먼 거리를 미끄러지지 않게 그냥 바꾼다
    const n = [['#top', 'top'], ['#tabs', 'tabs'], ...(PC ? [] : [['#mh', 'mh']]),   // 컴퓨터의 전공 이름은 탭 줄 안에 있다. 따로 떼면 학번 칸이 있는 전공과 없는 전공의 폭이 달라 이름이 커졌다 작아진다 (2026-12-28 사용자 「잔상 남는데 불편해」)
      ['#lgd', 'lgd'], ['#map', 'map'], ['.pkd', 'dim'], ['.pkr', 'pick']];   // 학기 이름에 따로 이름을 붙이면 사파리에서 바뀌는 동안 일부가 사라진다. 로드맵과 한 덩어리로 옮긴다
    for (const [q, k] of n) if (!(pk && /lgd|map/.test(k))) document.querySelectorAll(q).forEach((e, i) => { const r = on && e.getBoundingClientRect(); e.style.viewTransitionName = r && r.width && r.bottom > 0 && r.top < innerHeight ? k + i : ''; }); };
  const only = () => { const t = $('top'), r = t.getBoundingClientRect(); if (r.bottom > 0) t.style.viewTransitionName = 'top0'; };
  addEventListener('pageswap', e => { try { sessionStorage.setItem('from', B.dataset.page); } catch {} if (!e.viewTransition) return; if (home || /home\.html/.test(e.activation?.entry?.url || '')) only(); else morph(1); });
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return; let f = ''; try { f = sessionStorage.getItem('from') || ''; } catch {} const H = document.documentElement, c = home && f !== 'home' ? 'vt-out' : !home && f === 'home' ? 'vt-in' : '';
    if (c) { H.classList.add(c); only(); } else if (!home) morph(1);
    e.viewTransition.finished.finally(() => { morph(0); if (c) H.classList.remove(c); });
  });
  addEventListener('pageshow', e => { if (e.persisted) { morph(0); document.querySelectorAll('.dps a.go').forEach(a => a.classList.remove('go')); } });
  if (home) document.addEventListener('click', e => { const a = e.target.closest('.dps a'); if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) a.classList.add('go'); });   // 누른 줄은 넘어갈 때까지 눌린 채로 둔다

  const turn = fn => {
    if (window.PKO?.()) return fn();   // 선택 창 뒤에서 바꿀 때는 창이 걷히는 것으로 충분하다
    if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return fn();
    let ran = 0; const run = () => { if (!ran) { ran = 1; fn(); } }; morph(1); document.documentElement.classList.add('vty');
    const t = document.startViewTransition(() => { morph(0); window.PKX?.(); run(); morph(1); }); t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {}); t.finished.catch(() => {}).finally(() => { run(); morph(0); document.documentElement.classList.remove('vty'); });
  };

  let warmT = 0;
  const warm = () => {
    if (navigator.connection?.saveData || !/^http/.test(location.protocol) || warmT && Date.now() - warmT < 54e4) return; warmT = Date.now();
    if (!home) return CM.live.forEach(i => { text(i).catch(() => {}); });   // 갈아 끼울 자료
    const get = u => fetch(u, { priority: 'low' }).then(r => r.ok ? r.text() : '').catch(() => ''), frame = u => new Promise(ok => { const f = document.createElement('iframe'), end = () => { f.remove(); ok(); }; f.hidden = true; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.setAttribute('sandbox', ''); f.onload = f.onerror = end; setTimeout(end, 8000); f.src = u; B.append(f); }), own = t => [...t.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css)\?v=\w+)"/g)].map(m => m[1]);
    const l = CM.live.filter(i => i !== B.dataset.page).map(i => i + '.html');
    if (window.GestureEvent) { const q = [...l], run = () => q.length && frame(q.shift()).then(run); if (home) get(l[0]).then(t => own(t).forEach(get)); run(); run(); run(); }
    else { get(l[0]).then(t => own(t).forEach(get)); l.slice(1).forEach(get); }
  };
  if (home) { const go = () => setTimeout(warm, 300); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); }
  else { const w = e => { if (e.target.closest?.('.mjl, #mj, #menu .mi:last-child')) warm(); }; ['pointerdown', 'focusin', 'mouseover'].forEach(k => document.addEventListener(k, w, { passive: true })); }
})();
