(() => {
  const H = document.documentElement, B = document.body, $ = i => document.getElementById(i), PC = B.classList.contains('pc');
  const PG = { l: [1062, 570], p: PC ? [718, 1030] : [688, 1030] };   // 휴대폰은 700px보다 좁게: 넓으면 인쇄하는 순간 컴퓨터 화면으로 바뀐다. 종이에서 글이 들어가는 폭과 높이(px, 여백 8~11mm를 뺀 것). l 가로, p 세로
  let U = null, M = null;
  const one = (c, W, h) => { c = c.trim().toLowerCase(); let m; if (/^(only )?(screen|all)$/.test(c)) return true; if (m = c.match(/^\((min|max)-(width|height):\s*([\d.]+)px\)$/)) { const v = m[2] === 'width' ? W : h; return m[1] === 'min' ? v >= +m[3] : v <= +m[3]; }
    if (/prefers-color-scheme/.test(c)) return /light/.test(c); if (/prefers-reduced-motion/.test(c)) return /reduce/.test(c); if (/hover|pointer|forced-colors/.test(c)) return false; return matchMedia(c).matches; };
  const fits = (t, W, h) => t.split(',').some(q => q.split(/ and /i).every(c => one(c, W, h)));
  const freeze = (W, h) => {
    if (!M) { M = []; const go = L => { for (const r of L) { if (r.media && r.cssRules && !/print/.test(r.media.mediaText)) M.push([r.media, r.media.mediaText]); if (r.cssRules) go(r.cssRules); } }; for (const s of document.styleSheets) try { go(s.cssRules); } catch {} }
    for (const [m, t] of M) m.mediaText = fits(t, W, h) ? 'all' : 'not all'; };
  const thaw = () => { M?.forEach(([m, t]) => { m.mediaText = t; }); M = null; };
  const set = (k, v) => H.style.setProperty(k, v), esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const NAME = { req: '졸업요건', crs: '과목정보', rules: '공통이수규정', about: '소개' };
  const on = () => {
    if (U || H.classList.contains('ptb')) return; const A = window.API, v0 = B.dataset.v, map = !!A && ['map', 'req', 'crs'].includes(v0), v = map ? 'map' : v0, all = map && PC && window.PTK === 'all', F = window.CX6 && CX6.F6, y = scrollY; U = { y, map, A, v0, det: [], cls: $('s-map')?.className, z0: F && [F.z, F.p, F.tz, F.tp] };
    const ed = A?.R().semester || (document.querySelector('.brand span')?.textContent.match(/\d{4}-\d/) || [''])[0], own = A && !['rules', 'about'].includes(v), mj = own ? $('mn')?.textContent || A.R().major : '', c = own ? A.R().cohort || '' : '';
    U.tt = document.title; U.th = H.dataset.theme; delete H.dataset.theme;   // 해·달 단추로 어둡게 골랐어도 종이는 밝게
    if (own) document.title = [mj, c, NAME[v], '전공로드맵', ed].filter(Boolean).join(' ');   // PDF로 저장할 때의 파일 이름. 끝나면 되돌린다
    if (A) { U.st = { sel: A.st.sel, term: A.st.term, q: A.st.q }; if (map) Object.assign(A.st, { sel: null, term: 0, q: '' }); }
    if (map) B.dataset.v = 'map'; H.classList.add('pt'); H.dataset.pt = v; H.classList.toggle('pta', all);
    const top = n => (own ? `<b class="pmj">${esc(mj)}</b>${c ? `<span>${esc(c)}</span>` : ''}${n ? `<span class="v">${n}</span>` : ''}` : `<b>${n || '전공 고르기'}</b>`) + `<i>농생대 전공로드맵${ed ? ' ' + ed : ''}</i>`;
    const h = document.createElement('div'); h.id = 'pth'; h.className = 'pth'; h.innerHTML = top(NAME[v]); B.prepend(h);
    const f = document.createElement('p'); f.id = 'ptf'; f.textContent = '농업생명과학대학 학생회가 제작한 안내 자료입니다. 졸업 및 수강 신청에 관한 세부 사항은 학과 사무실이나 수강 신청 사이트에서 확인해 주세요.'; B.append(f);
    if (all) { const n = document.createElement('div'); n.id = 'bk'; f.after(n); }   // 나머지 장은 book.js가 채운다
    const land = map && PC, [pw, ph] = PG[land ? 'l' : 'p'], s = document.createElement('style'); s.id = 'pts'; const mb = 'font:10px "Roadmap Body",sans-serif;color:#5a6664;padding:0', no9 = '@top-left{content:""}@top-center{content:""}@top-right{content:""}@bottom-left{content:""}@bottom-center{content:""}';   // 크롬이 넣는 날짜와 주소를 비운다
    const T9 = !map || all, pg = (n, l, t) => `@page ${n}{size:${l ? '297mm 167.06mm' : 'A4 portrait'};margin:${l ? '8mm' : PC ? '11mm 10mm 13mm' : '11mm 14mm 13mm'};${no9}@bottom-right{content:${t ? 'counter(page)' : '""'};${mb}}}`;
    s.textContent = pg('', land, T9); document.head.append(s);
    document.querySelectorAll('#pane details').forEach(d => { if (!d.open) { U.det.push(d); d.open = true; } });
    document.querySelectorAll('#pane .who').forEach(e => { if (/고르세요/.test(e.textContent)) e.classList.add('ptx'); });   // 화면에서만 뜻이 있는 안내
    const put = W => { set('--ptw', W + 'px'); set('--ptz', pw / W); freeze(W, ph * W / pw); };
    if (map && PC) for (const W of [1062, 1120, 1190, 1260, 1340, 1430, 1530, 1640, 1760]) {   // 넓게 놓을수록 줄바꿈이 줄고 낮아진다. 한 쪽에 들어가는 가장 큰 글자를 고른다
      put(W); $('s-map').classList.toggle('tight', W < 1200); const hh = window.PTH = ph * W / pw - 36; A.render(); A.links(); if ($('cards').getBoundingClientRect().bottom + scrollY <= hh) break; }
    else if (map) { const W = U.w = $('cards').clientWidth || 402; put(innerWidth); if (F) { Object.assign(F, { z: 0, p: 0, tz: 0, tp: 0 }); CX6.setF(); CX6.layF(); CX6.headF(); } }
    else put(PC ? 860 : 690);
    if (map) set('--pth', Math.ceil(Math.max(...[...document.querySelectorAll(PC ? '#cards :is(.dc,.bx,.bz,.tw,.pk)' : '#cards .Fb,#s-map .rmn')].map(e => e.getBoundingClientRect().bottom)) - $('stage').getBoundingClientRect().top + (PC ? 6 : 0)) + 'px');
    if (map && !PC) set('--ptz', Math.min(pw / innerWidth, ph / (f.getBoundingClientRect().bottom + scrollY) * .96));   // 종이에서 아래에 빈 높이가 생겨 둘째 쪽으로 넘어가지 않게
    if (all) { set('--ptp', pw / 1272); window.BSH = Math.floor(ph * 1272 / pw); set('--bsh', BSH + 'px'); BOOK($('bk'), A); }
    window.PTX = 1;   // 종이의 폭 때문에 화면을 다시 그리지 않게 (web_draft.py의 render)
  };
  const off = () => {
    if (!U) return; window.PTX = 0; window.PTK = ''; const u = U, A = u.A, F = window.CX6 && CX6.F6; U = null; document.title = u.tt; if (u.th) H.dataset.theme = u.th; window.PTH = 0; thaw(); $('bk')?.remove(); B.dataset.v = u.v0; H.classList.remove('pt', 'pta'); delete H.dataset.pt; ['--ptw', '--ptz', '--pth', '--ptp', '--bsh'].forEach(k => H.style.removeProperty(k)); ['pth', 'ptf', 'pts'].forEach(i => $(i)?.remove()); u.det.forEach(d => { d.open = false; });
    if ($('s-map') && u.cls != null) $('s-map').className = u.cls; if (u.map) { Object.assign(A.st, u.st); if (F && u.z0) [F.z, F.p, F.tz, F.tp] = u.z0; A.render(); if (PC) A.links(); else { const again = () => { if (H.classList.contains('pt') || B.dataset.v !== 'map') return; const t = document.querySelector('.tp6'); if (t) t.hidden = false; window.NUM?.(); CX6.setF(); CX6.layF(); CX6.headF(); }; again(); setTimeout(again, 150); } }   // 휴대폰은 종이에 맞추며 바뀐 높이가 늦게 돌아온다. 한 번 더 맞춘다
    scrollTo({ top: u.y, behavior: 'instant' });
  };
  addEventListener('beforeprint', on); addEventListener('afterprint', off); window.PT = { on, off, freeze, fits };
  const T = PC && $('tabs'); if (!T || window !== top) return;
  let fr = null; const make9 = () => { fr?.remove(); fr = document.createElement('iframe'); fr.id = 'pfr'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true'); fr.title = '인쇄용'; const f = fr; f.ok = new Promise((res, rej) => { f.onload = async () => { try { const x = f.contentWindow; for (let i = 0; !(x.API && x.PT) && i < 100; i++) await new Promise(r => setTimeout(r, 30)); await x.document.fonts.ready; res(x); } catch (e) { rej(e); } }; f.onerror = rej; }); f.src = location.pathname + location.search + '#map'; document.body.append(f); return f; };
  const go9 = async k => { const back = () => { window.PTK = k; setTimeout(() => print(), 30); }; try { const f = fr || make9(), x = await Promise.race([f.ok, new Promise((r, j) => setTimeout(j, 4000))]); x.API.setC('ci', window.API.st.ci); if (x.API.R().major !== window.API.R().major) throw 0; x.PTK = k; const t = document.title; x.addEventListener('beforeprint', () => { document.title = x.document.title; }, { once: true }); x.addEventListener('afterprint', () => { document.title = t; setTimeout(() => { f.remove(); if (fr === f) fr = null; }, 200); }, { once: true }); setTimeout(() => { x.focus(); x.print(); }, 30); } catch { fr?.remove(); fr = null; back(); } };
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === 'KeyP' && ['map', 'req', 'crs'].includes(B.dataset.v)) { e.preventDefault(); go9('map'); } });
  const w = document.createElement('div'); w.className = 'ptm'; w.innerHTML = '<button type="button" aria-haspopup="true" aria-expanded="false">인쇄</button><div hidden><p></p><button type="button" data-k="map"><b>로드맵만</b><span>한 쪽</span></button><button type="button" data-k="all"><b>이 전공 모두</b><span>로드맵, 졸업요건, 표준이수형태, 과목 개요</span></button></div>'; T.append(w);
  const b = w.firstChild, d = w.lastChild, F0 = d.children[1], open = o => { if (o) { make9(); const R = window.API?.R(); d.firstChild.textContent = R ? [R.major, R.cohort].filter(Boolean).join(' ') : ''; } d.hidden = !o; b.setAttribute('aria-expanded', o); };
  b.onclick = e => { open(d.hidden); if (!d.hidden && !e.detail) F0.focus(); };
  d.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; open(false); go9(k); };
  addEventListener('pointerdown', e => { if (!w.contains(e.target)) open(false); }); w.addEventListener('keydown', e => { if (e.key === 'Escape' && !d.hidden) { e.stopPropagation(); open(false); b.focus(); } if (/^Arrow(Up|Down)$/.test(e.key) && !d.hidden) { e.preventDefault(); (document.activeElement === F0 ? d.lastChild : F0).focus(); } }); w.addEventListener('focusout', e => { if (!w.contains(e.relatedTarget)) open(false); });
})();
