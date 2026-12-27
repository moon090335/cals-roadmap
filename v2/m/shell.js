// 시안의 뼈대: 메뉴, 전공 머리, 탭, 옆 칸을 여닫는다. body.pc = 컴퓨터 시안, body.mo = 모바일 시안
(() => {
  const B = document.body, $ = i => document.getElementById(i), PC = B.classList.contains('pc'), home = B.dataset.page === 'home';
  const MV = ['map', 'req', 'crs'];            // 전공이수규정 안의 세 칸
  let api = null, C = null, last = home ? 'home' : 'map', side = 'req', seen = null, qC = '', pos = {}, mem = {};
  const wide = () => false;                     // 로드맵 옆에 늘 띄우는 칸은 없앴다 (2026-12-27 사용자). 과목을 누를 때만 옆에 뜬다
  const inside = v => MV.includes(v) || PC && !home && v === 'rules';   // 전공 이름과 탭이 보이는 화면

  // ---- 주소 끝의 이름(#req 등)이 보고 있는 화면이다 ----
  const parse = () => { const h = location.hash.slice(1); if (/^rules/.test(h)) return ['rules', h.slice(6)]; if (h === 'about') return ['about']; if (!home && MV.includes(h)) return [h]; return [home ? 'home' : 'map']; };
  const show = () => {
    const [v, k] = parse(), old = B.dataset.v, inM = MV.includes(v);
    if (old) pos[old + (B.dataset.k || '')] = scrollY;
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
    const y = pos[v + (k || '')]; scrollTo({ top: v === 'rules' && k ? 0 : MV.includes(old) && inM && wide() ? scrollY : y || 0, behavior: 'instant' });
    // 로드맵이 늦게 늘어나면 위치가 깎이므로(보던 높이를 잃음) 다 그려진 다음 한 번 더 맞춘다
    if (y && inM && !wide() && scrollY < y - 1) { const stop = () => { go = 0; }; let go = 1, n = 0; addEventListener('touchstart', stop, { once: true, passive: true }); addEventListener('wheel', stop, { once: true, passive: true }); const f = () => { if (!go || B.dataset.v !== v) return; scrollTo({ top: y, behavior: 'instant' }); if (scrollY < y - 1 && ++n < 20) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  };

  // 창 제목이 보고 있는 화면을 따라간다 (탭 목록, 방문 기록, 화면 읽기 도구)
  let T0 = null;
  const title = (v, k) => { if (T0 === null) T0 = document.title; const n = v === 'rules' ? (k && C && C.ruleOf(k) || {}).t || '공통이수규정' : { req: '졸업요건', crs: '과목정보', about: '소개' }[v]; document.title = n ? `${n} · ${T0}` : T0; };
  // 졸업요건이나 과목정보를 보러 왔으면 좁은 창에서도 옆 칸을 연다
  const openSide = v => { if (wide() && (v === 'req' || v === 'crs')) { side = v; B.classList.remove('full'); lab(); } };
  const lab = () => { const f = $('fullb'); if (f) f.textContent = B.classList.contains('full') ? '졸업요건·과목정보 함께 보기' : '로드맵만 보기'; };
  // 나란히 둘 때 로드맵이 좁아지면 글자를 줄인다
  const fit = () => { const m = $('s-map'); if (PC && m) m.classList.toggle('tight', m.clientWidth >= 940 && m.clientWidth < 1200); };
  // ---- 화면별 내용 ----
  const homeV = () => {
    $('pane').innerHTML = `<div class="page home"><h1 class="vh1">전공 고르기</h1><div class="dps">${C.majors()}</div></div>`;
  };
  const about = () => { $('pane').innerHTML = `<div class="page about"><h1${PC ? ' class="vh1"' : ''}>소개</h1><div class="abs">${C.about.map(([t, h], i) => `<section id="ab${i}"><h2>${C.esc(t)}</h2>${h}</section>`).join('')}</div></div>`; };
  const rules = k => {
    const index = `<div class="idx">${C.G.map(([g, l]) => `<section><h2>${C.esc(g)}</h2>${l.map(x => `<a href="#rules-${x[0]}"${x[0] === k ? ' aria-current="true"' : ''}>${C.esc(x[1])}</a>`).join('')}</section>`).join('')}</div>`;
    const two = PC && innerWidth > 900; if (two && !k) k = 'credit';
    const r = k && C.ruleOf(k), body = r && `<article class="ru"><p class="mute">${C.esc(r.g)}</p><h2>${C.esc(r.t)}</h2>${r.h()}</article>`;
    $('pane').innerHTML = two ? `<div class="page rules"><h1 class="vh1">공통이수규정</h1><div class="r2"><nav aria-label="공통이수규정 목록">${index}</nav>${body || ''}</div></div>`
      : r ? `<div class="page rules one"><h1><a class="hb" href="#rules"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8 2L4 6l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>공통이수규정</a></h1>${body}</div>` : `<div class="page rules"><h1>공통이수규정</h1>${index}</div>`;
    if (two) $('pane').querySelectorAll('.ru .fold').forEach(d => { d.open = true; });   // 컴퓨터는 자리가 넉넉하니 학칙 조문을 펼쳐 둔다
    if (two && k) document.querySelectorAll('.idx a').forEach(a => a.hash === '#rules-' + k && a.setAttribute('aria-current', 'true'));
  };
  const crsV = el => {
    const find = `<input class="q1" type="search" placeholder="과목명 또는 과목번호로 검색" aria-label="과목 검색" value="${C.esc(qC)}">`, fill = () => { const c = el.querySelector('.cr1'), s = el.querySelector('.cs1'); c.innerHTML = C.crs(qC); if (s) { s.querySelector('.jp')?.remove(); const j = c.querySelector('.jp'); if (j) s.append(j); } };
    el.innerHTML = PC ? `<div class="cs1">${find}</div><div class="cr1"></div>` : `${find}<div class="cr1"></div>`; fill();
    el.querySelector('.q1').oninput = e => { qC = e.target.value; fill(); };
  };
  const major = v => {
    const w = wide(), el = $('pane'); el.innerHTML = '';
    if (!w && v !== 'map') { el.innerHTML = `<div class="page p-${v}"></div>`; v === 'req' ? el.firstChild.innerHTML = C.req() : crsV(el.firstChild); }
    if (PC) sideV();
  };

  // ---- 컴퓨터: 로드맵 오른쪽 칸 ----
  const sideV = () => {
    const s = $('side'), sel = api.st.sel, t = api.st.term, one = sel || t; // 누른 상자의 실제 화면 위치를 재서 덜 가리는 쪽에 띄운다 (800 이하는 sizes.css가 아래에서 띄운다)
    const box = () => (B.dataset.v === 'map' && hit && $('cards').querySelector(hit)) || null;
    let r = box()?.getBoundingClientRect(); B.classList.toggle('lft', !!r && Math.max(0, 400 - r.left) < Math.max(0, r.right - (innerWidth - 400)));
   
    B.classList.toggle('wide', wide()); B.classList.toggle('float', !!one && (!wide() || B.classList.contains('full')));
    if (!wide() && !one || B.classList.contains('full') && !one) { s.hidden = true; return; }
    s.hidden = false; const key = one ? 'x' : side, ob = s.querySelector('.sb1');
    if (ob && seen && seen !== 'x') mem[seen] = { top: ob.scrollTop, op: [...ob.querySelectorAll('details')].map(d => d.open) };   // 읽던 자리와 펼친 것을 기억
    s.innerHTML = (one ? `<div class="sh1"><button data-shut>${wide() && !B.classList.contains('full') ? side === 'req' ? '졸업요건으로 돌아가기' : '과목정보로 돌아가기' : '닫기'}</button></div>` : `<div class="sh1 tabs2" role="group" aria-label="옆에 볼 내용"><button data-side="req" aria-pressed="${side === 'req'}">졸업요건</button><button data-side="crs" aria-pressed="${side === 'crs'}">과목정보</button></div>`) + '<div class="sb1"></div>';
    const b = s.querySelector('.sb1'); if (one) b.innerHTML = sel ? C.course(sel) : C.semester(t); else side === 'req' ? b.innerHTML = C.req() : crsV(b);
    const o = !one && mem[side]; if (o) { b.querySelectorAll('details').forEach((d, i) => { d.open = !!o.op[i]; }); b.scrollTop = o.top; } else b.scrollTop = 0;
    seen = key;
    if (one && innerWidth <= 800 && (r = box()?.getBoundingClientRect())) { const d = r.bottom - s.getBoundingClientRect().top + 16; if (d > 0) scrollBy({ top: d, behavior: 'instant' }); }   // 아래에서 뜬 칸에 누른 상자가 가리면 그만큼 올린다
  };
  let hit = null;
  addEventListener('click', e => { const b = e.target.closest?.('#cards [data-i], #cards [data-s]'); if (b) hit = b.dataset.i != null ? `[data-i="${b.dataset.i}"]` : `[data-s="${b.dataset.s}"]`; }, true);
  // 로드맵에서 과목이나 학기를 눌렀을 때 (major.js가 부른다)
  window.SEL = () => {
    if (!api) return;
    if (PC) return sideV();
    const d = $('d'), x = api.st.sel; if (!x) return;
    d.innerHTML = `<div class="w1"><button class="x" aria-label="과목 정보 닫기">닫기</button>${C.course(x)}</div>`;
  };

  // ---- 처음 그리기 ----
  const heads = () => {
    const st = api.st, l = api.D.cohorts;
    $('mj').innerHTML = C.options(api.D.id); $('mn').textContent = api.D.name;
    $('yr').innerHTML = l.map((c, i) => `<option value="${i}"${i === st.ci ? ' selected' : ''}>${C.esc(c.label)}</option>`).join('');
    $('yr').disabled = l.length < 2; document.querySelector('.yrl').hidden = !l[0].label;   // 학번 구분이 없는 전공
  };
  const legend = () => { $('lgd').innerHTML = C.legend(); };
  const start = () => {
    if (PC) {
      const dd = m => document.querySelector(`#menu .drop[data-d="${m}"]`);
      if (dd('rules')) dd('rules').innerHTML = `<div class="in6">${C.G.map(([g, l]) => `<section><h3>${C.esc(g)}</h3>${l.map(x => `<a href="#rules-${x[0]}">${C.esc(x[1])}</a>`).join('')}</section>`).join('')}</div>`;
      dd('major').innerHTML = `<div class="in6 mjd">${CM.common.depts.map(d => `<section><h3>${C.esc(d.name)}</h3>${d.majors.map(i => CM.live.includes(i) ? `<a href="${i}.html">${C.esc(C.by(i).name)}</a>` : `<span>${C.esc(C.by(i).name)}</span>`).join('')}</section>`).join('')}</div>`;
      document.querySelectorAll('#menu .mi').forEach(m => { let t; const d = m.querySelector('.drop'); if (!d) return; m.onmouseenter = () => { t = setTimeout(() => d.classList.add('open'), 120); }; m.onmouseleave = () => { clearTimeout(t); d.classList.remove('open'); }; m.onfocusout = e => { if (!m.contains(e.relatedTarget)) d.classList.remove('open'); }; m.onkeydown = e => { if (e.key === 'Escape') d.classList.remove('open'); if (e.key === 'ArrowDown' && e.target === m.firstElementChild) { e.preventDefault(); d.classList.add('open'); d.querySelector('a').focus(); } }; });
    }
    addEventListener('hashchange', show); show();
    let n0 = innerWidth > 900; if (PC) addEventListener('resize', () => { if (n0 !== innerWidth > 900) { n0 = !n0; if (B.dataset.v === 'rules') rules(B.dataset.k); } });
  };
  window.READY = a => {
    api = a; C = CONTENT(CM, a); heads(); legend();
    $('mj').onchange = e => { location.href = e.target.value + '.html' + (B.dataset.v === 'map' ? '' : '#' + B.dataset.v + (B.dataset.k ? '-' + B.dataset.k : '')); };
    $('yr').onchange = e => { mem = {}; seen = null; api.setC('ci', +e.target.value); legend(); major(B.dataset.v); };
    if (PC) { let w0 = wide(), rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const v = B.dataset.v; if (!MV.includes(v)) return; if (w0 !== wide()) { w0 = wide(); openSide(v); major(v); } fit(); api.render(); }, 120); }); }
    start();
    carry(a);
    if (location.hash === '#course') { const i = a.C().findIndex(x => x.k === 'req' && a.R().links.some(l => l.a === x) && a.R().links.some(l => l.b === x)); if (i >= 0) setTimeout(() => a.pick(i), 300); }
  };
  // 창 폭이 700을 넘나들면 다른 화면(m, d)으로 새로 열린다. 검색어, 열어 둔 과목, 확대 단계를 그 창에만 잠깐 적어 두었다가 되살린다
  let kept = null;
  let snap = null;
  const now = () => ({ pc: PC, page: B.dataset.page, t: Date.now(), q: qC, i: api.st.sel ? api.C().indexOf(api.st.sel) : -1, z: PC ? kept?.z || 0 : +B.dataset.z || 0 });
  // 경계를 넘는 순간 다른 코드가 창을 닫기 전에 잡아 둔다 (capture라 먼저 불린다)
  addEventListener('resize', () => { if (api && innerWidth > 700 !== PC) { if (!snap) snap = now(); } else snap = null; }, true);
  addEventListener('pagehide', () => { if (!api) return; try { sessionStorage.setItem('keep', JSON.stringify(snap ? { ...snap, t: Date.now() } : now())); } catch {} });
  const carry = a => {
    let k; try { k = JSON.parse(sessionStorage.getItem('keep')); sessionStorage.removeItem('keep'); } catch {}
    if (!k || k.pc === PC || k.page !== B.dataset.page || Date.now() - k.t > 8000) return;
    kept = k; if (k.q) { qC = k.q; if (B.dataset.v === 'crs') major('crs'); }
    setTimeout(() => {
      if (!PC && k.z && B.dataset.v === 'map') document.querySelector(`#seg [data-z="${k.z}"]`)?.click();
      if (k.i >= 0 && !a.st.sel) setTimeout(() => { hit = `[data-i="${k.i}"]`; a.pick(k.i); }, k.z && !PC ? 500 : 0);
    }, 300);
  };
  document.addEventListener('click', e => {
    const t = e.target, p = t.closest('[data-pick]'), a = t.closest('a');
    if (p) { const i = +p.dataset.pick, x = api.C()[i]; if (!MV.includes(B.dataset.v)) location.hash = 'map'; if (!PC && B.dataset.v !== 'map') { const d = $('d'); if (api.st.sel !== x) api.pick(i); return; } if (api.st.sel !== x) api.pick(i); return; }
    if (t.closest('[data-soon]')) return SAY('이 전공은 디자인을 확정한 뒤 추가합니다.');
    if (t.closest('[data-shut]')) return api.shut();
    if (t.closest('[data-side]')) { side = last = t.closest('[data-side]').dataset.side; try { history.replaceState(history.state, '', '#' + side); } catch {} B.dataset.v = side; title(side); sideV(); return $('side').querySelector(`[data-side=${side}]`).focus({ preventScroll: true }); }
    if (t.closest('[data-t]')) { location.hash = t.closest('[data-t]').dataset.t; return; }
    if (a && a.dataset.m === 'major') { e.preventDefault(); if (home) location.hash = 'home'; else if (MV.includes(B.dataset.v)) location.href = 'home.html'; else location.hash = last; return; }
    if (a) { const m = /^([a-z]+)\.html/.exec(a.getAttribute('href') || ''); if (m && m[1] !== 'home' && !CM.live.includes(m[1])) { e.preventDefault(); SAY('이 전공은 디자인을 확정한 뒤 추가합니다.'); } }
  });
  if (home) { C = CONTENT(CM, null); start(); }
})();
