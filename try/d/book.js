let HAS;
const FAST = f => {
  if (!HAS) { HAS = []; const go = L => { for (const r of L) { if (r.selectorText && /:has\(/.test(r.selectorText) && !/#bk/.test(r.selectorText)) HAS.push([r, r.selectorText]); if (r.cssRules) go(r.cssRules); } }; for (const s of document.styleSheets) try { go(s.cssRules); } catch {} }
  HAS.forEach(x => { x[0].selectorText = 'x-off'; }); try { return f(); } finally { HAS.forEach(([r, t]) => { r.selectorText = t; }); } };
window.BKIT = (box, M) => {
  const SH = (window.BSH || 682) - 4, esc = t => String(t ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; }, hg = e => e.getBoundingClientRect().height, q = (e, s) => [...e.querySelectorAll(s)], html = h => el('div', '', h);
  const secs = [];
  const slide = (t, sub) => {
    if (!secs.includes(t)) secs.push(t); const s = el('section', 'bs', `<aside><b>${esc(M.name)}</b><ol></ol></aside><div class="bm"><header><h2>${esc(t)}</h2>${M.cohort ? `<em>${esc(M.cohort)}</em>` : ''}${sub ? `<em>${esc(sub)}</em>` : ''}<i>농생대 전공로드맵 ${esc(M.ed)}</i></header><div class="bb"></div></div>`);
    s.dataset.t = t; box.append(s); const b = s.querySelector('.bb'); b.H = SH - (b.getBoundingClientRect().top - s.getBoundingClientRect().top); return b; };
  const block = (t, ...kids) => { const b = el('div', 'pb'); if (t) b.append(el('h3', '', t)); b.append(...kids.filter(Boolean)); return b; };
  const table = (head, rows, c = '', cols) => el('table', 'bt ' + c, (cols ? `<colgroup>${cols.map(w => `<col${w ? ` style="width:${w}px"` : ''}>`).join('')}</colgroup>` : '') + (head ? `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>` : '') + `<tbody>${rows.map(r => `<tr>${r.map((x, i) => typeof x === 'object' ? `<td colspan="${x.span}">${x.h}</td>` : i || !/\bk1\b/.test(c) ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</tbody>`);
  const notes = L => { L = L.map(t => t.trim()).filter(Boolean); return L.length ? el('ul', 'nt', L.map(t => `<li>${t}</li>`).join('')) : null; };
  const clean = e => { const c = e.cloneNode(true); q(c, 'wbr').forEach(x => x.remove()); q(c, 'a').forEach(a => a.replaceWith(...a.childNodes)); return c.innerHTML; };
  const two = (b, L, X) => { const g = el('div', 'g2'), a = el('div'), c = el('div'); a.append(...L); c.append(...X); g.append(a, c); b.append(g); return [hg(a), hg(c)]; };

  const dress = (e, it) => { if (it.h4) { e.prepend(el('h4', '', it.h4)); e.classList.add('hp'); } if (it.T) e.prepend(el('h3', '', it.T)); if (it.s) e.classList.add('sb'); };   // 규정: 큰 제목(T), 작은 제목(h4), 앞 글에 이어지는 문단(s)
  function cut(t, x, cols) { const H = [...(x.tHead?.rows[0]?.cells || [])].map(clean), o = []; let g = null; for (const r of [...x.tBodies].flatMap(b => [...b.rows])) { if (r.cells.length === 1) { o.push(g = [clean(r.cells[0]), []]); continue; } if (!g) o.push(g = [t, []]); g[1].push([...r.cells].map(clean)); } return o.map(([n, rows]) => ({ t: n, H, rows, cols })); }
  const glue = t => t.replace(/([<〈《「『\[(])(?=[^\s\u2060])/g, '$1\u2060').replace(/ (?=[:;,.])/g, '\u00a0');   // 여는 괄호가 줄 끝에, 문장부호가 줄 머리에 남지 않게
  function flow(title, n, L) { L.forEach(it => { if (it.p) it.p = glue(it.p); }); const G = [[]]; for (const it of L) { if ((it.np || it.pg || G.at(-1)[0]?.pg) && G.at(-1).length) G.push([]); G.at(-1).push(it); } G.forEach(g => { if (g[0]?.pg) { const b = slide(title); b.append(g[0].pg); for (const c of ['', 'd1', 'd2', 'd3']) { b.classList.remove('d1', 'd2', 'd3'); if (c) b.classList.add(c); if (hg(g[0].pg) <= b.H) break; } } else flow1(title, n, g); }); }   // pg 한 장을 통째로 쓰는 것
  function flow1(title, n, L) {
    const a = flow2(title, n, [...L], ''), z = a.at(-1)?.querySelector('.gf'); r9 = z ? [...z.children].reduce((s, c) => s + hg(c), 0) / n / z.parentNode.H : 1; if (a.length < 2 || r9 > .35) return;
    a.forEach(s => s.remove()); for (const c of r9 < .2 ? ['sq9', 'sq9 sq8'] : ['sq9']) { const b = flow2(title, n, [...L], c); if (b.length < a.length) return; b.forEach(s => s.remove()); } flow2(title, n, [...L], ''); }
  function flow2(title, n, L, tight) { const made = [];
    const whole = it => { if (it.e) return it.e.cloneNode(true); let e; if (it.rows) e = block(it.t || '', table(it.H, it.rows, it.c || 'lst', it.cols)); else { e = el('div', 'pb ' + (it.on ? 'cp' : 'hp')); if (!it.on) e.append(el('h4', '', it.h)); const p = el('p', it.on ? 'cont' : ''); if (it.li) p.classList.add(it.li > 1 ? 'li2' : 'li'); if (it.src) p.classList.add('src'); p.textContent = it.p; e.append(p); } dress(e, it); return e; };
    const fill = (b, items, lim) => {
      b.replaceChildren(); const g = el('div', 'gf g' + n); b.append(g); let k = 0, col = el('div'); g.append(col); const full = () => hg(col) > lim, next = () => { if (++k >= n) return false; col = el('div'); g.append(col); return true; }; items = [...items];
      while (items.length) {
        const it = items[0], empty = !col.children.length;
        if (it.nc && !it.on9 && !empty) { it.on9 = 1; if (!next()) { it.on9 = 0; return items; } it.on9 = 0; continue; }
        if (it.kw || it.whole) { const g9 = [it]; while (g9.at(-1).kw && items[g9.length]) g9.push(items[g9.length]); const t9 = g9.map(whole), h0 = hg(col); col.append(...t9); const over = full(), h9 = hg(col) - h0; t9.forEach(e => e.remove()); if (over && h9 <= b.H) { if (empty || !next()) return items; continue; } }
        if (it.rows) {
          let m = it.rows.length, e; const mk = j => { e?.remove(); e = block(it.t ? it.t + (it.on ? ' <small>이어짐</small>' : '') : '', table(it.H, it.rows.slice(0, j), it.c || 'lst', it.cols)); dress(e, it); col.append(e); }; mk(m); if (full() && m > 1) { const y = col.getBoundingClientRect().top + lim, R = [...e.querySelector('tbody').rows]; m = Math.max(1, R.filter(r => r.getBoundingClientRect().bottom <= y).length); mk(m); while (full() && m > 1) mk(--m); }
          if (it.rows.length - m === 1 && m > 3) mk(--m);   // 한 줄만 넘어가지 않게
          if (!empty && (full() || m < it.rows.length && m < 3)) { e.remove(); if (!next()) return items; continue; }
          if (m < it.rows.length) { items[0] = { ...it, rows: it.rows.slice(m), on: 1, T: '', h4: '' }; if (!next()) return items; } else items.shift(); continue; }
        if (it.p != null) {
          const e = el('div', 'pb ' + (it.on ? 'cp' : 'hp')), p = el('p', it.on ? 'cont' : ''); if (!it.on) e.append(el('h4', '', it.h)); e.append(p); dress(e, it); if (it.li) p.classList.add(it.li > 1 ? 'li2' : 'li'); if (it.src || /https?:/.test(it.p)) p.classList.add(it.src ? 'src' : 'url'); p.textContent = it.p; col.append(e); if (!full()) { items.shift(); continue; }
          let a = 0, z = it.p.length; const y = col.getBoundingClientRect().top + lim - 2, rg = document.createRange(), tn = p.firstChild; while (a < z) { const m = (a + z + 1) >> 1; rg.setStart(tn, m - 1); rg.setEnd(tn, m); rg.getBoundingClientRect().bottom > y ? z = m - 1 : a = m; }   // 글을 바꿔 넣지 않고 글자의 자리만 읽는다 (빠르다)
          a = Math.max(it.p.lastIndexOf(' ', a), 0); p.textContent = it.p.slice(0, a);
          if (!empty && (hg(p) < parseFloat(getComputedStyle(p).lineHeight) * 1.8 || it.p.length - a < 45)) { e.remove(); if (!next()) return items; continue; }
          if (!a) { p.textContent = it.p; items.shift(); continue; } items[0] = { p: it.p.slice(a).trim(), on: 1, li: it.li ? 2 : 0 }; if (!next()) return items; continue; }
        col.append(it.e); if (full() && !empty) { it.e.remove(); if (!next()) return items; continue; } items.shift(); }
      return items; };
    while (L.length) { const b = slide(title); if (tight) b.classList.add(...tight.split(' ')); made.push(b.closest('.bs')); const rest = fill(b, L, b.H); if (!rest.length) { const s9 = [...b.querySelector('.gf').children].reduce((a, c) => a + hg(c), 0); let lo = Math.max(40, s9 / n - 30), hi = Math.min(b.H, s9 / n + 260); if (fill(b, L, hi).length) hi = b.H; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; fill(b, L, m).length ? lo = m : hi = m; } fill(b, L, hi); } L = rest; } return made; }

  const end = () => q(box, '.bs').forEach(s => { s.querySelector('ol').innerHTML = [...(M.pre || []), ...secs].map(t => `<li${t === s.dataset.t ? ' class="on"' : ''}>${esc(t).replace(/, (?=[Ⅰ-Ⅹ]\.)/g, '<br>')}</li>`).join(''); });
  return { esc, el, hg, q, html, slide, block, table, notes, clean, two, cut, flow, end };
};
window.PROSE = (box, name, ed) => {
  box.classList.add('pz'); const K = BKIT(box, { name, ed }), { esc, el, clean, flow } = K, first = [];
  const text = e => { const c = e.cloneNode(true); c.querySelectorAll('wbr').forEach(x => x.remove()); c.querySelectorAll('br').forEach(x => x.replaceWith(' ')); c.querySelectorAll('a.go').forEach(a => a.append(' (' + a.href + ')')); c.querySelectorAll('.ls a, a + a').forEach(a => { if (a.previousElementSibling?.matches('a')) a.prepend(', '); }); c.querySelectorAll('.nw1').forEach(x => x.remove()); c.querySelectorAll('small,em').forEach(x => x.prepend(' ')); return c.textContent.replace(/\s+/g, ' ').replace('각 전공 화면에 있습니다', '3부의 각 전공에 있습니다').trim(); };
  const pour = (T, h, o) => {
    let T0 = T, h0 = ''; if (T[0] === '=') { const g = el('div', 'pb gt', `<h3>${esc(T.slice(1))}</h3>`); g.dataset.t = T.slice(1); o.push({ e: g }); T0 = ''; }
    const add = it => { if (T0) { it.T = esc(T0); T0 = ''; } else if (!h0) it.s = 1; if (h0) { if (it.rows) it.h4 = esc(h0); else it.h = esc(h0); h0 = ''; } else if (it.p != null) it.on = 1; o.push(it); };
    const sub = t => { if (h0) { if (!T0) T0 = h0; else t = h0 + ', ' + t; } h0 = t; };
    const go = n => { for (const e of n.children) { const g = e.tagName;
      if (e.matches('.ph') && e.querySelector('img')) { const m = el('div', 'pb', `<img class="fg" alt="" src="../d/${e.querySelector('img').getAttribute('src')}">`); o.push({ e: m }); continue; }
      if (e.matches('.ls') && e.querySelector('a')) { const d = el('div', 'pb hp'), p = el('p', 'ls9'); e.querySelectorAll('a').forEach(a => { const x = el('a', '', esc(a.textContent.trim())); x.href = a.href; p.append(x); }); d.append(p); o.push({ e: d }); continue; }   // 바깥 주소 모음: 글로 풀지 않고 누르면 열리게 (2026-12-29 사용자가 짚은 8쪽)
      if (e.matches('.hold,script,svg') || e.matches('p.mute') && /효력은/.test(e.textContent)) continue;
      if (/^H[1-4]$/.test(g)) { if (T0) sub(text(e)); else T0 = text(e); } else if (g === 'H5') { if (T0 || h0) sub(text(e)); else T0 = text(e); }
      else if (g === 'DD' && e.querySelector('details')) { const c = e.cloneNode(true); c.querySelectorAll('details').forEach(x => x.remove()); const t = text(c); if (t) add({ p: t }); e.querySelectorAll(':scope > details').forEach(d => go({ children: [...d.children].filter(x => x.tagName !== 'SUMMARY') })); }   // 교양 영역처럼 설명 안에 세부 영역이 또 있는 것
      else if (g === 'P' || g === 'DD') { const t = text(e); if (t) add({ p: t, src: e.matches('.src') }); } else if (g === 'DT' || g === 'SUMMARY') sub(text(e));
      else if (/^[UO]L$/.test(g)) [...e.children].forEach((l, i) => add({ p: (g === 'OL' ? i + 1 + '. ' : '') + text(l), li: 1 }));
      else if (g === 'TABLE') { const H = e.tHead ? [...e.tHead.rows[0].cells].map(clean) : null, R = [...e.tBodies].flatMap(b => [...b.rows]), rows = R.map(r => [...r.cells].map(clean)), n = R[0] ? R[0].cells.length : 0, num = R[0] && [...R[0].cells].filter(c => c.matches('.n')).length > 1; add({ rows, H, c: num ? 'lst' + (/번호/.test(H?.[0] || '') ? ' l2' : '') : n === 2 ? 'gen k1 t2' : 'gen lib k1', cols: num ? (/번호/.test(H?.[0] || '') ? [92, 0, 48, 92, 84] : null) : n === 2 ? [104] : [128, 64] }); }
      else if (e.children.length) go(e); else { const t = text(e); if (t) add({ p: t }); } } };
    go(K.html(h)); };
  const tie = o => o.forEach((it, i) => { const n = o[i + 1]; if (it.rows && it.rows.length <= 14) { it.whole = 1; if (n?.src) it.kw = 1; } if (n?.rows && n.rows.length <= 14 && it.p != null && (it.T || it.h) && it.p.length < 160) it.kw = 1; if (it.e && it.e.matches('.gt')) it.kw = 1; });
  return { first, end: K.end, add(title, L, brk) { const o = [], n = box.children.length; L.forEach(([T, h]) => pour(L.length > 1 || T && T !== title ? T : '', h, o)); if (!o.length) return; tie(o); brk?.(o); FAST(() => flow(title, 2, o)); const G = [...box.querySelectorAll('.gt')]; if (G.length) G.forEach(g => first.push([g.dataset.t, g.closest('.bs')])); else first.push([title, box.children[n]]); },
    K };
};
window.BOOK = (box, A, O = {}) => FAST(() => {
  const R = A.R(), C = window.PTC, D = A.D, M = { name: R.major, cohort: R.cohort, ed: R.semester || '', pre: ['로드맵'] }, { esc, el, hg, q, html, slide, block, table, notes, clean, two, cut, flow, end } = BKIT(box, M);

  const T = html(C.req()), std = T.querySelector('.stdsec'), panels = q(T, '[data-rv]'), lib = new Map();
  const chs = T.querySelector(':scope > .chs'), law = q(T, '.ask').filter(e => /효력/.test(e.textContent)).map(clean).slice(0, 1), who = q(T, ':scope > .who').filter(e => !/고르세요/.test(e.textContent)).map(clean); std?.remove();
  const LB = window.CM.common.liberal, NOTE = LB.note, plain = x => html(x).textContent.replace(/[\s※]/g, ''), REF = `교양 ${(o => o ? o.total + '학점' : '과목')(LB.tables[LB.major[D.id] || 'sci'].new)}의 영역별 이수 기준: 2부. 공통이수규정<a class="lbp" data-k="${LB.major[D.id] || 'sci'}" data-q="${[['new', /25학번부터/], ['old', /24학번까지/]].filter(([, r]) => q(T, 'summary').some(e => r.test(e.textContent))).map(x => x[0]).join(' ')}"></a>`;
  const requirement = (P, label) => {
    const S = [...P.querySelectorAll('section.rq')].filter(s => s !== std), h = s => s.querySelector('h3')?.textContent || '', g = S.find(s => /졸업/.test(h(s))), m = S.find(s => /복수|부전공/.test(h(s))), rest = S.filter(s => s !== g && s !== m && s.querySelector('h3'));
    const val = s => { const y = s?.querySelector('.ysw'); return y ? JSON.parse(y.dataset.v || '[]') : []; }, sq = k => `<i class="sq ${k}"></i>`, out = [];
    let gen = null, dup = null;
    if (g) {
      const V = val(g), tot = g.querySelector('.big b')?.textContent || '', name = k => (g.querySelector(`.bk1 [data-li=${k}]`)?.textContent || '').replace(/[\d\s]+$/, '').trim(), one = name('sel') === '전공', has = k => V.some(v => v[1].leg[k] != null), K = ['gen', ...(has('req') ? ['req'] : []), ...(has('sel') && !one ? ['sel'] : [])];
      const NM = { gen: '교양', req: '전공필수', sel: '전공선택' }, rows = V.map(([n, v]) => [n, tot, ...K.map(k => v.leg[k] ?? '–'), v.n, v.leg.etc ?? '–']), same = rows.length > 1 && rows[0].slice(1).join() === rows[1].slice(1).join();
      const pre = [], post = []; let after = 0; for (const e of g.children) { if (e.matches('details')) { const t = e.querySelector('summary').textContent.trim().replace(/ ?나눠 보기/, ''); lib.set(t, e.querySelector('table')); after = 1; const n = e.querySelector('p.mute'), x = n && clean(n); if (x && !post.includes(x)) post.push(x); /* 접는 칸 안의 연습 과목 설명은 한 번만 */ continue; } if (e.matches('p:not(.big)')) pre.push(clean(e)); if (e.matches('ul')) (after ? post : pre).push(...[...e.children].map(clean)); }
      if (O.lib === false) { gen = post.filter(x => plain(x) !== plain(NOTE)); pre.push(...gen, REF); gen = null; lib.clear(); } else gen = post; const T1 = V.length ? table(['', '졸업', ...K.map(k => sq(k) + NM[k]), '전공 계', '일반선택 등'], same ? [['단일전공<br>다른 전공 병행', ...rows[0].slice(1)]] : rows, 'num k1', [118]) : null;
      out.push(block('졸업 이수학점 기준', T1, notes(pre))); }
    if (m) {
      const V = val(m), any = V.some(v => v[1].leg.req != null || v[1].leg.sel != null), cell = v => v.leg.req == null && v.leg.sel == null ? [{ span: 2, h: '구분 없음' }] : [v.leg.req ?? '–', v.leg.sel ?? '–'];
      const T2 = V.length ? table(['', ...(any ? [sq('req') + '전공필수', sq('sel') + '전공선택'] : []), '전공 계'], V.map(([n, v]) => [n, ...(any ? cell(v) : []), v.n]), 'num k1', [118]) : null, h4 = m.querySelector('h4'), ns = [], ds = []; let d = 0;
      for (const e of m.children) { if (e === h4) { d = 1; continue; } if (e.matches('.ysw')) q(e, '.swt > div').forEach(x => { const l = q(x, 'li'); (l.length ? l : [x]).forEach(y => ns.push(clean(y))); }); else if (e.matches('ul')) (d ? ds : ns).push(...[...e.children].map(clean)); else if (e.matches('p') && !e.matches('.mute') && !e.querySelector('a[href^="#rules"]')) (d ? ds : ns).push(clean(e)); }
      out.push(block('복수·부전공 이수학점 기준', T2, notes(ns))); if (ds.length) dup = block(h4?.textContent.trim() || '중복 인정', notes(ds)); }
    const etc = rest.length ? block('그 밖의 졸업 요건', table(null, rest.map(s => [h(s).replace(/ 수강 의무$/, ''), [...s.children].filter(e => !e.matches('h3')).map(clean).join('<br>')]), 'def k1', [150]), notes([...law, ...who])) : null;
    return { out, dup, etc, gen, label }; };
  const libT = (t, x) => block(t, table(['영역', '학점', '이수 기준'], [...x.rows].filter(r => r.cells.length > 2).map(r => { const m = r.nextElementSibling?.matches('.lb2') && r.nextElementSibling; return [clean(r.cells[0]), clean(r.cells[1]).replace('학점', ''), m ? q(r, '.lbs').map((s, i) => `${clean(s)}: ${q(q(m, 'ul')[i], 'li').map(clean).join(', ')}`).join('<br>') : clean(r.cells[2])]; }), 'lib k1', [128, 56]));
  const bare = !panels.length && !T.querySelector('.ysw');
  if (bare) {   // 새로 생긴 학과: 안내 글과 교양 기준만 있다
    const s = T.querySelector('section.rq'), ds = s && s.querySelector('details'), b = slide('기본 이수 요건'); const L = s ? [...s.children].filter(e => (e.matches('ul') || e.matches('p') && !/효력/.test(e.textContent)) && !e.querySelector('a[href^="#rules"]')).flatMap(e => e.matches('ul') ? [...e.children].map(clean) : [clean(e)]) : [];
    const D1 = s && O.lib !== false ? q(s, 'details').filter(e => e.querySelector('table')).map(e => libT(e.querySelector('summary').textContent.trim().replace(/ ?나눠 보기/, ''), e.querySelector('table'))) : []; const N1 = O.lib === false ? [...L.filter(x => plain(x) !== plain(NOTE)), REF] : L, I1 = [block('안내', notes([...N1, ...law, ...(q(html(C.crs('')), '.crw > section')[1]?.querySelector('.rcp') ? [] : q(html(C.crs('')), '.crw > section:nth-child(2) > p').map(clean).map(t => '타 전공 인정교과목: ' + t))]))]; two(b, ...(D1.length ? [D1, I1] : [I1, []])); for (const c of ['', 'd1', 'd2', 'd3']) { b.classList.remove('d1', 'd2', 'd3'); if (c) b.classList.add(c); if (hg(b.querySelector('.g2')) <= b.H) break; } if (!D1.length) { const g = b.querySelector('.g2'); g.classList.add('solo'); g.style.gridTemplateColumns = '1fr 1fr'; } }
  else {
    let G = null; const put = r => {
      const b = slide('기본 이수 요건', r.label), tr = (L, X) => { b.replaceChildren(); return two(b, L.filter(Boolean), X.filter(Boolean)); }, ok = ([a, c]) => a <= b.H && c <= b.H, one = lib.size === 1 ? [...lib].map(([t, x]) => { const k = libT(t, x); if (r.gen?.length) k.append(notes(r.gen)); return k; })[0] : null;
      if (chs) r.out[0].insertBefore(notes([clean(chs)]), r.out[0].children[1]);
      const W = [...(one ? [[[...r.out, r.dup], [one, r.etc]], [r.out, [one, r.dup, r.etc]]] : []), [r.out, [r.dup, r.etc]]]; let best = null;
      for (const [L9, size] of [[W.slice(0, -1), ['', 'd1', 'd2']], [W.slice(-1), ['', 'd1', 'd2', 'd3']]]) { for (const c of size) { b.classList.remove('d1', 'd2', 'd3'); if (c) b.classList.add(c); const z = L9.map(w => [w, tr(...w)]).filter(x => ok(x[1])).sort((x, y) => Math.abs(x[1][0] - x[1][1]) - Math.abs(y[1][0] - y[1][1])); if (z.length) { best = z[0][0]; break; } } if (best) break; }
      if (!best) best = W.at(-1); tr(...best); if (!best[1].includes(one)) G = r.gen; };
    if (panels.length) panels.forEach(p => put(requirement(p, (p.querySelector('h3.vh1')?.textContent || '').replace('전공진입생', '진입생').replace(/ ?적용$/, '')))); else put(requirement(T));
    if (G) { const b = slide('교양 이수 기준'), L = [...lib].map(([t, x]) => libT(t, x)); two(b, L.slice(0, 1), L.slice(1)); const n = notes(G); if (n) { n.classList.add('wide'); b.append(n); } for (const c of ['', 'd1', 'd2', 'd3']) { b.classList.remove('d1', 'd2', 'd3'); if (c) b.classList.add(c); if (hg(b.querySelector('.g2')) + (n ? hg(n) + 18 : 0) <= b.H) break; } } }

  if (std) {
    const w = std.querySelector('.sdw'), N = [...std.querySelectorAll(':scope > div > ul > li, :scope > ul > li, :scope > div > p, :scope > p')].map(clean), G = [];
    for (const e of w ? w.querySelectorAll('h4,table') : []) { if (e.matches('h4')) G.push([e.textContent.replace(/ ?표준이수형태/, ''), []]); else { if (!G.length) G.push(['', []]); G.at(-1)[1].push(e); } }
    G.forEach(([t, L], gi) => {
      const Y = {}; L.forEach(x => { const m = (x.rows[0]?.textContent || '').match(/([1-4])학년 ?([12])학기/); if (m) (Y[m[1]] ||= {})[m[2]] = [...x.rows].slice(1); });
      const line = r => r.cells.length < 3 ? `<div class="ln"><span></span><span>${clean(r.cells[r.cells.length - 1])}</span><span></span></div>` : `<div class="ln${r.className ? ' ' + r.className : ''}${r.querySelector('b') ? ' rq9' : ''}"><span>${clean(r.cells[0])}</span><span>${clean(r.cells[1])}</span><span>${clean(r.cells[2])}</span></div>`;
      const b = slide('표준이수형태', t), tb = table(['', '1학기', '2학기'], Object.keys(Y).sort().map(y => [y + '학년', ...['1', '2'].map(s => (Y[y][s] || []).map(line).join('') || '')]), 'std k1', [92]); b.append(tb); const n = gi === G.length - 1 ? notes(N) : null; if (n) { n.classList.add('wide'); b.append(n); }
      const cw = Math.max(0, ...q(b, '.ln > span:first-child').map(e => e.scrollWidth)); if (cw > 118) b.style.setProperty('--cw', cw + 8 + 'px');   // 옛 번호와 새 번호를 함께 적은 과목
      const wide = () => q(b, '.ln > span:nth-child(2)').some(e => e.scrollWidth > e.clientWidth + 1), fit = () => hg(tb) + (n?.isConnected ? hg(n) + 18 : 0) <= b.H; let ok = 0;
      for (const [c, L9] of [['', [28, 26, 24.5, 23]], ['d1', [23, 22, 21, 20, 19]]]) { if (c) b.classList.add(c); if (wide()) b.classList.add('nar'); for (const h of L9) { b.style.setProperty('--lh', h + 'px'); if (ok = fit()) break; } if (ok) break; }
      const T9 = tb.tBodies[0]; if (!ok && n && T9.rows.length > 2) {   // 주석이 길어 한 장에 안 들어가면 마지막 학년을 주석과 함께 다음 장으로 넘긴다. 주석만 남는 장이 없게 (2026-12-29 사용자 「1번 맨 위 3개는 수정」)
        b.classList.remove('d1'); const b2 = slide('표준이수형태', t), t2 = tb.cloneNode(true), c9 = b.style.getPropertyValue('--cw'); last = T9.lastElementChild; [...t2.tBodies[0].rows].slice(0, -1).forEach(r => r.remove()); last.remove(); b2.append(t2, n); if (c9) b2.style.setProperty('--cw', c9); if (b.classList.contains('nar')) b2.classList.add('nar');
        for (const h of [28, 26, 24.5, 23]) { b.style.setProperty('--lh', h + 'px'); b2.style.setProperty('--lh', h + 'px'); if (ok = hg(tb) <= b.H && hg(t2) + hg(n) + 18 <= b2.H) break; }
        if (!ok) { b2.closest('.bs').remove(); T9.append(last); } }   // 주석만으로 한 장이 차면(바시공 2022학번) 아래처럼 표와 주석을 나눈다
      if (!ok && n) { n.remove(); b.classList.remove('d1'); for (const h of [28, 26, 24.5, 23, 21.5, 20]) { b.style.setProperty('--lh', h + 'px'); if (fit()) break; } flow('표준이수형태', 2, [...n.children].map(li => { const u = el('ul', 'nt'); u.append(li); return { e: u }; })); } });
    const M = q(std, 'details').map(d => [d.querySelector('summary').textContent.trim(), d.querySelector('table'), q(d, 'li').map(clean)]); if (M.length) flow('교과목 이수 구분', 3, M.flatMap(([t, x, l]) => [...(x ? cut(t, x, [0, 74, 44]) : []), ...(l.length ? [{ e: notes(l.map(v => v.replace(/^※ ?/, ''))) }] : [])])); }
  { const K = html(C.crs('')), s = q(K, '.crw > section')[1];
    if (s) {
      const E = [...s.children].filter(e => !e.matches('h3')), X = q(s, '.rcp'), x = X[0], N = [], more = []; E.forEach(e => { if (e.matches('ul')) N.push(...[...e.children].map(clean)); else if (e.matches('p')) N.push(clean(e)); else if (e.matches('details')) more.push([e.querySelector('summary').textContent.trim(), e.querySelector('table'), q(e, 'li').map(clean)]); });
      const b = x || !bare ? slide('타 전공 인정교과목') : null;
      if (x) {
        const H = [...x.tHead.rows[0].cells].map(clean), big = H.length === 5, rows = []; let dep = ''; for (const r of X.flatMap(x => [...x.tBodies]).flatMap(t => [...t.rows])) { const c = [...r.cells]; if (big && c[0].tagName === 'TH') dep = clean(c.shift()); rows.push([dep, ...c.map(clean), r.className.replace(/ ?rcg/, '')]); }
        const mk = L => { let d0 = null; const t = table(H, L.map(r => { const o = [...(big ? [r[0] === d0 ? '' : r[0]] : []), ...r.slice(1, 5)]; d0 = r[0]; return o; }), 'rec' + (big ? ' dep' : ''), big ? [118, 116, 0, 48, 78] : [122, 0, 56, 80]); [...t.tBodies[0].rows].forEach((r, i) => { r.className = L[i][5] + (big && i && L[i][0] !== L[i - 1][0] ? ' nw' : ''); if (/temp|block/.test(L[i][5])) r.lastElementChild.innerHTML = r.lastElementChild.innerHTML.replace(/, ?/, ',<br>'); /* 「개설, 계속 제한」은 칸이 좁아 두 줄로 */ }); return t; };
        const cutAt = rows.length > 7 ? Math.ceil(rows.length / 2) : rows.length, z = two(b, [mk(rows.slice(0, cutAt))], cutAt < rows.length ? [mk(rows.slice(cutAt))] : []), n = notes(N); if (cutAt === rows.length) b.querySelector('.g2').classList.add('solo');
        for (const c of ['', 'd1', 'd2', 'd3']) { b.classList.remove('d1', 'd2', 'd3'); if (c) b.classList.add(c); n?.remove(); if (n) { n.classList.add('wide'); b.append(n); } if (hg(b.querySelector('.g2')) + (n ? hg(n) + 20 : 0) <= b.H) break; }
        if (n && hg(b.querySelector('.g2')) + hg(n) + 20 > b.H) { n.remove(); n.classList.remove('wide'); flow('타 전공 인정교과목', 2, [...n.children].map(li => ({ e: (u => { u.append(li); return u; })(el('ul', 'nt')) }))); } }
      else if (b) { const n = notes(N); n?.classList.add('lead'); if (n) b.append(n); }
      more.forEach(([t, y, l]) => { flow('타 전공 인정교과목', 2, [...(y ? cut(t, y, []) : []).map(c => ({ ...c, t })), ...(l.length ? [{ e: notes(l) }] : [])]); }); } }

  { const T9 = O.desc !== false && window.CM.tips?.majors[D.id]; if (T9) { const co9 = M.cohort; if (O.all != null) M.cohort = O.all; const b = slide('선배들의 꿀팁'), ol = l => el('ol', 'hny', l.map(t => `<li>${esc(t)}</li>`).join('')); two(b, [block('전공', ol(T9.a))], [block('조언', ol(T9.b))]); const n = notes([`출처: ${esc(window.CM.tips.src)}`]); n.classList.add('wide'); b.append(n); M.cohort = co9; } }

  const L = (O.desc === false ? [] : Array.isArray(R.desc) ? R.desc : []).filter(d => d.full); if (O.all != null) M.cohort = O.all; if (L.length) flow('전공과목 개요', 2, L.map(d => ({ h: `<span>${esc(d.c)}</span>${esc(d.n)}<small>${esc(d.cr || '')}</small>`, p: d.full })));
  end();
});
