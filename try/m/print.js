(() => {
  const H = document.documentElement, B = document.body, $ = i => document.getElementById(i), PC = B.classList.contains('pc');
  const PG = { l: [1062, 710], p: PC ? [718, 1030] : [688, 1030] };   // 휴대폰은 700px보다 좁게: 넓으면 인쇄하는 순간 컴퓨터 화면으로 바뀐다. 종이에서 글이 들어가는 폭과 높이(px, 여백 8~11mm를 뺀 것). l 가로, p 세로
  let U = null, M = null;
  const one = (c, W, h) => { c = c.trim().toLowerCase(); let m; if (/^(only )?(screen|all)$/.test(c)) return true; if (m = c.match(/^\((min|max)-(width|height):\s*([\d.]+)px\)$/)) { const v = m[2] === 'width' ? W : h; return m[1] === 'min' ? v >= +m[3] : v <= +m[3]; }
    if (/prefers-color-scheme/.test(c)) return /light/.test(c); if (/prefers-reduced-motion/.test(c)) return /reduce/.test(c); if (/hover|pointer|forced-colors/.test(c)) return false; return matchMedia(c).matches; };
  const freeze = (W, h) => {
    if (!M) { M = []; const go = L => { for (const r of L) { if (r.media && r.cssRules && !/print/.test(r.media.mediaText)) M.push([r.media, r.media.mediaText]); if (r.cssRules) go(r.cssRules); } }; for (const s of document.styleSheets) try { go(s.cssRules); } catch {} }
    for (const [m, t] of M) m.mediaText = t.split(',').some(q => q.split(/ and /i).every(c => one(c, W, h))) ? 'all' : 'not all'; };
  const thaw = () => { M?.forEach(([m, t]) => { m.mediaText = t; }); M = null; };
  const set = (k, v) => H.style.setProperty(k, v), esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const NAME = { req: '졸업요건', crs: '과목정보', rules: '공통이수규정', about: '소개' };
  const on = () => {
    if (U) return; const A = window.API, v = B.dataset.v, map = v === 'map' && !!A, F = window.CX6 && CX6.F6, y = scrollY; U = { y, map, A, det: [], cls: $('s-map')?.className, z0: F && [F.z, F.p, F.tz, F.tp] };
    const ed = (document.querySelector('.brand span')?.textContent.match(/\d{4}-\d/) || [''])[0], own = A && !['rules', 'about'].includes(v), mj = own ? $('mn')?.textContent || A.R().major : '', c = own ? A.R().cohort || '' : '';
    if (A) { U.st = { sel: A.st.sel, term: A.st.term, q: A.st.q }; if (map) Object.assign(A.st, { sel: null, term: 0, q: '' }); }
    H.classList.add('pt'); H.dataset.pt = v;
    const h = document.createElement('div'); h.id = 'pth'; h.innerHTML = (own ? `<b class="pmj">${esc(mj)}</b>${c ? `<span>${esc(c)}</span>` : ''}${NAME[v] ? `<span class="v">${NAME[v]}</span>` : ''}` : `<b>${NAME[v] || '전공 고르기'}</b>`) + `<i>농생대 전공로드맵${ed ? ' ' + ed : ''}</i>`; B.prepend(h);
    const f = document.createElement('p'); f.id = 'ptf'; f.textContent = '농생대 학생회가 만든 안내 자료입니다. 졸업과 수강신청에 필요한 내용은 학과 사무실과 수강신청 사이트에서 다시 확인하세요.'; B.append(f);
    const land = map && PC, [pw, ph] = PG[land ? 'l' : 'p'], s = document.createElement('style'); s.id = 'pts'; const mb = 'font:8px "Roadmap Body",sans-serif;color:#5a6664';
    s.textContent = `@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:${land ? '10mm 8mm 10mm' : PC ? '11mm 10mm 13mm' : '11mm 14mm 13mm'};@bottom-left{content:${JSON.stringify(map ? '' : [mj, c, NAME[v]].filter(Boolean).join(', '))};${mb}}@bottom-right{content:${map ? '""' : "counter(page) ' / ' counter(pages)"};${mb}}}`; document.head.append(s);
    document.querySelectorAll('#pane details').forEach(d => { if (!d.open) { U.det.push(d); d.open = true; } });
    document.querySelectorAll('#pane .who').forEach(e => { if (/고르세요/.test(e.textContent)) e.classList.add('ptx'); });   // 화면에서만 뜻이 있는 안내
    const put = W => { set('--ptw', W + 'px'); set('--ptz', pw / W); freeze(W, ph * W / pw); };
    if (map && PC) for (const W of [1062, 1120, 1190, 1260, 1340, 1430, 1530, 1640, 1760]) {   // 넓게 놓을수록 줄바꿈이 줄고 낮아진다. 한 쪽에 들어가는 가장 큰 글자를 고른다
      put(W); $('s-map').classList.toggle('tight', W < 1200); const hh = window.PTH = ph * W / pw - 26; A.render(); A.links(); if ($('cards').getBoundingClientRect().bottom + scrollY <= hh) break; }
    else if (map) { const W = U.w = $('cards').clientWidth || 402; put(innerWidth); if (F) { Object.assign(F, { z: 0, p: 0, tz: 0, tp: 0 }); CX6.setF(); CX6.layF(); CX6.headF(); } }
    else put(PC ? 860 : 690);
    if (map) set('--pth', Math.ceil(Math.max(...[...document.querySelectorAll(PC ? '#cards :is(.dc,.bx,.bz,.tw,.pk)' : '#cards .Fb,#s-map .rmn')].map(e => e.getBoundingClientRect().bottom)) - $('stage').getBoundingClientRect().top + (PC ? 6 : 0)) + 'px');
    if (map && !PC) set('--ptz', Math.min(pw / innerWidth, ph / (f.getBoundingClientRect().bottom + scrollY) * .96));   // 종이에서 아래에 빈 높이가 생겨 둘째 쪽으로 넘어가지 않게
    window.PTX = 1;   // 종이의 폭 때문에 화면을 다시 그리지 않게 (web_draft.py의 render)
  };
  const off = () => {
    if (!U) return; window.PTX = 0; const u = U, A = u.A, F = window.CX6 && CX6.F6; U = null; window.PTH = 0; thaw(); H.classList.remove('pt'); delete H.dataset.pt; ['--ptw', '--ptz', '--pth'].forEach(k => H.style.removeProperty(k)); ['pth', 'ptf', 'pts'].forEach(i => $(i)?.remove()); u.det.forEach(d => { d.open = false; });
    if ($('s-map') && u.cls != null) $('s-map').className = u.cls; if (u.map) { Object.assign(A.st, u.st); if (F && u.z0) [F.z, F.p, F.tz, F.tp] = u.z0; A.render(); if (PC) A.links(); else { const again = () => { if (H.classList.contains('pt') || B.dataset.v !== 'map') return; const t = document.querySelector('.tp6'); if (t) t.hidden = false; window.NUM?.(); CX6.setF(); CX6.layF(); CX6.headF(); }; again(); setTimeout(again, 150); } }   // 휴대폰은 종이에 맞추며 바뀐 높이가 늦게 돌아온다. 한 번 더 맞춘다
    scrollTo({ top: u.y, behavior: 'instant' });
  };
  addEventListener('beforeprint', on); addEventListener('afterprint', off); window.PT = { on, off };
})();
