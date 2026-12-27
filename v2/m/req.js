document.addEventListener('click', e => {
  if (!e.target.closest('[data-jd]')) return;
  const to = [...document.querySelectorAll('.ydiff')].find(x => x.offsetParent); if (!to) return;
  if (window.GLIDE) GLIDE(to.getBoundingClientRect().top - 60);
  else to.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
});
const barName = (n, v) => `${n}: 전공 ${v.n}학점 이상` + Object.entries({ gen: '교양', req: '전공필수', sel: '전공선택', etc: '일반선택 등' }).filter(([k]) => v.leg[k] != null).map(([k, t]) => `, ${t} ${v.leg[k]}`).join('');
const count = (el, to, move) => {
  cancelAnimationFrame(el.raf); const from = +el.textContent;
  if (!move || typeof to !== 'number' || !Number.isFinite(from) || from === to) { el.textContent = to; return; }
  let t0; const f = t => { t0 ??= t; const k = Math.min(1, (t - t0) / 220); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) el.raf = requestAnimationFrame(f); };
  el.raf = requestAnimationFrame(f);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mul], [data-mul2]'); if (!b) return;
  const id = 'mul' in b.dataset ? 'mul' : 'mul2', i = +b.dataset[id], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (id === 'mul2') window.SETMUL2(i);   // mul은 content.js가 기억한다
  document.querySelectorAll(`[data-${id}]`).forEach(x => {
    const hit = +x.dataset[id] === i; x.setAttribute('aria-pressed', hit); if (!hit) return;
    const box = x.closest('.ysw'), [name, v] = JSON.parse(box.dataset.v)[i], move = !still && !!box.offsetParent, bar = box.querySelector('.bar1:not(.k)');
    count(box.querySelector('.mj .nm'), v.n, move); bar.setAttribute('aria-label', barName(name, v));
    for (const s of bar.children) s.style.flexGrow = v.seg[s.className] || 0;
    for (const li of box.querySelectorAll('[data-li]')) { const n = v.leg[li.dataset.li]; li.classList.toggle('off', n == null); li.classList.toggle('plain', !!v.seg.one); if (n != null) count(li.querySelector('b'), n, move); }
    box.querySelectorAll('.swt > div').forEach((d, n) => d.classList.toggle('off', n !== i));
  });
});
window.PART_REQ = U => {
  const { CM, api, K, LAW, live, esc, by, D, st, co, SEM, KIND, full, nb, ul, more, law } = U;
  const box = c => `<i class="bx ${c}"></i>`;
  const yrs = () => { const t = co().label || '', y = (t.match(/20\d\d/g) || []).map(Number); return [!y.length || /이전/.test(t) ? 0 : Math.min(...y), !y.length || /이후/.test(t) ? 9999 : Math.max(...y)]; };
  const libTable = t => `<table class="tb1"><tbody>${t.rows.map(r => `<tr><th>${esc(r[0])}</th><td class="n">${r[1]}학점</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`;
  const libs = () => { const T = K.liberal.tables[K.liberal.major[D.id] || 'sci'], [a, b] = yrs(); return Object.keys(T).filter(k => k === 'new' ? b > 2024 : a < 2025).map(k => [k === 'new' ? '25학번부터' : '24학번까지', T[k]]); };
  let MUL = 0; try { MUL = +sessionStorage.getItem('mul') || 0; } catch {} window.SETMUL = n => { MUL = n; try { sessionStorage.setItem('mul', n); } catch {} };
  let MUL2 = 0; try { MUL2 = +sessionStorage.getItem('mul2') || 0; } catch {} window.SETMUL2 = n => { MUL2 = n; try { sessionStorage.setItem('mul2', n); } catch {} };
  const DIFF = false;   // 「학번에 따라 달라지는 점」: 국장단 회의에서 정할 때까지 끈다 (2026-12-27 사용자). true로 바꾸면 다시 나온다
  const ASOF = false;   // 기준 날짜와 학과 검토 날짜는 정보 검증이 끝난 최종 수정 때 켠다 (2026-12-27 사용자)
  const asof = () => { const R = api.R(), d = (/(\d{4}\.\d\d)/.exec(R.source) || [])[1], g = K.checked; return [`${R.semester}학기 기준`, d && `전공 사무실 검토 ${d}`, g && `교양 확인 ${g.replace(/-/g, '.')}`].filter(Boolean).join(', '); };
  const who = Q => D.cohorts.length > 1 ? '입학한 해에 따라 졸업요건이 다를 수 있습니다. 위의 학번 칸에서 내 학번을 고르세요.'
    : Q.length > 1 ? '입학하거나 전공에 진입한 해에 따라 기준이 다릅니다. 아래에서 내게 맞는 것을 고르세요.'
    : co().label ? `${co().label} 기준입니다. 그 전 학번은 학과 사무실에서 확인하세요.`
    : '이 전공은 학번에 따라 나눈 안내가 없습니다. 지금 신입생 기준이라 입학한 해에 따라 다를 수 있으니 학과 사무실에서 확인하세요.';
  const head = (Q, jump) => `<p class="ask">학칙, 교과과정 해설, 농생대 규정을 정리한 안내입니다. ${law}</p>${Q.length ? `<p class="ask who">${esc(who(Q))}${jump ? ' <button class="jd" data-jd>학번에 따라 달라지는 점 보기</button>' : ''}</p>` : ''}${ASOF ? `<p class="mute">${esc(asof())}.</p>` : ''}`;
  let RQ = null; window.SETRQ = n => { RQ = n; };
  const sw = (id, sides, at, legend, one, texts) => {
    const i = one ? 0 : at, v = sides[i][1], keys = [...new Set(sides.flatMap(x => Object.keys(x[1].seg)))];
    const chip = k => `<span class="bar1 k" aria-hidden="true"><i class="${k}"></i></span>`;
    return `<div class="ysw" data-v="${esc(JSON.stringify(sides.map(x => [x[0], x[1]])))}">${one ? `<p class="mute">단일전공과 다른 전공 병행의 기준이 같습니다.</p>` : `<div class="tg2" role="group" aria-label="이수 방식">${sides.map((x, n) => `<button data-${id}="${n}" aria-pressed="${n === i}">${x[0]}</button>`).join('')}</div>`}<p class="mj">전공 <b class="nm">${v.n}</b>학점 이상</p>
    <div class="bar1" role="img" aria-label="${barName(sides[i][0], v)}">${['gen', 'req', 'sel', 'one', 'etc'].filter(k => keys.includes(k)).map(k => `<i class="${k}" style="flex-grow:${v.seg[k] || 0}"></i>`).join('')}</div><ul class="bk1">${legend.map(([k, n]) => `<li data-li="${k}" class="${v.leg[k] == null ? 'off' : ''}${v.seg.one ? ' plain' : ''}">${chip(k)}${n} <b>${v.leg[k] ?? 0}</b></li>`).join('')}</ul>${texts ? `<div class="swt">${texts.map((t, n) => `<div${n === i ? '' : ' class="off"'}>${t}</div>`).join('')}</div>` : ''}</div>`;
  };
  const req = () => {
    const Q = co().requirements || [], multi = /복수|부전공|복수・부/;
    if (!Q.length) return `<section class="rq rr"><h3>졸업요건</h3>${head(Q)}<p>새로 생긴 학과라 전공 학점과 전공필수 학점, 3·4학년 과목은 아직 안내할 자료가 없습니다. 학과 사무실에서 확인하세요.</p>${libs().map(([t, b]) => more(`교양 ${b.total}학점 나눠 보기 (${t})`, libTable(b))).join('')}${ul([K.liberal.note])}<p><a href="#rules-credit">모든 전공에 적용되는 이수학점 기준 보기</a></p></section>`;
    const about2 = t => multi.test(t) || /^(변경 규정 선택 시|전필 교과목\()/.test(t);
    const ask = Q[0].choose, sel = RQ !== null && RQ < Q.length ? RQ : ask ? 0 : Q.length - 1;   // 규정을 골라도 되는 학번(응용생물학 2023학번 이전)은 로드맵과 같은 종전 규정을 먼저
    const pick = Q.length > 1 ? `${ask ? `<p class="chs"><b>${esc(ask)}</b></p>` : ''}<div class="tg2" role="group" aria-label="${ask ? '적용할 규정' : '진입 학년'}">${Q.map((q, i) => `<button data-rq="${i}" aria-pressed="${i === sel}">${esc(q.label.replace(/ ?적용$/, '').replace('전공진입생', '진입생'))}</button>`).join('')}</div>` : '';
    const diffs = !DIFF ? '' : D.cohorts.length > 1 || Q.length < 2 ? changes(sel) : Q.map((q, i) => `<div data-rv="${i}"${i === sel ? '' : ' hidden'}>${changes(i)}</div>`).join('');
    const html = `<h2 class="vh1">졸업요건</h2>${head(Q, diffs.includes('<section'))}${pick}` + Q.map((q, qi) => {
      const n1 = q.notes.filter(t => !about2(t)), n2 = q.notes.filter(about2), sp = k => (q.split || []).find(s => s.for.includes(k));
      const make = (k, maj) => {
        const s = sp(k), P = [['gen', '교양', q.liberal], ...(s ? [['req', '전공필수', s.req], ['sel', '전공선택', s.sel]] : [['sel', '전공', maj]])];
        return { maj, P, rest: q.total - P.reduce((a, p) => a + p[2], 0) };
      };
      const A1 = make('단일', q.single), A2 = make('병행', q.multi), one = JSON.stringify(A1) === JSON.stringify(A2);
      const upper = a => { const v = Object.fromEntries(a.P.map(p => [p[0], p[2]])); v.etc = a.rest; return { n: a.maj, seg: v, leg: v }; };
      const main2 = sw('mul', [['단일전공', upper(A1)], ['다른 전공 병행', upper(A2)]], one ? 0 : MUL, [['gen', '교양'], ...(q.split?.length ? [['req', '전공필수'], ['sel', '전공선택']] : [['sel', '전공']]), ['etc', '일반선택 등']], one);
      const tt = JSON.stringify(co().tables || []), trk = ['A', 'B'].map(t => [t, (new RegExp(`트랙${t}\\((\\d+)학점\\)`).exec(tt) || [])[1]]).filter(x => x[1]);
      const trkP = trk.length ? `<p class="trp">전공선택 가운데 트랙필수는 ${trk.map(([t, n]) => `<span class="nw">${box('t' + t.toLowerCase())}트랙 ${t} ${n}학점</span>`).join(', ')}입니다.</p>` : '';
      const sq = sp('단일'), got = {}; for (const x of api.C()) if (x.k === 'req' && !x.opts) got[x.c || x.n] = +String(x.cr || '').split('-')[0] || 0;
      const have = Object.values(got).reduce((a, b) => a + b, 0), lack = sq && sq.req != null ? sq.req - have : 0;
      const must = {}; if (!(q.split || []).length && !(q.mix || []).some(m => m.req)) for (const s of co().standard || []) for (const x of s.items) if (x.req) must[x.code || x.name] = +String(x.credit || '').split('-')[0] || 0;
      const sum = Object.values(must).reduce((a, b) => a + b, 0);
      const gap = lack > 0 ? `${one ? '단일전공, 다른 전공 병행' : '단일전공'}의 전공필수 ${sq.req}학점 가운데 로드맵에 전공필수로 표시된 과목은 ${have}학점입니다. ${q.gap ? full(q.gap) + ' ' : ''}${/확인하세요/.test(q.gap || '') ? '' : `나머지 ${lack}학점을 무엇으로 채우는지는 학과 사무실에 확인하세요.`}`
        : sum ? `졸업요건에는 전공필수와 전공선택 학점이 따로 나뉘어 있지 않습니다. 표준이수형태에 전공필수(*)로 표시된 과목을 모두 더하면 ${sum}학점입니다.` : full(q.gap || '');
      const two = [['복수전공', '복수', q.double], ['부전공', '부전공', q.minor]].map(([n, k, v]) => {
        const s = sp(k), m = (q.mix || []).find(x => x.for.includes(k));
        return [n, s ? { n: v, seg: { req: s.req, sel: s.sel }, leg: { req: s.req, sel: s.sel } } : { n: v, seg: { one: 1 }, leg: m?.req ? { req: String(m.req).replace(/^(\d+) 이상$/, '$1학점 이상') } : {} }];
      });
      const sideOf = t => /복수전공 시/.test(t) && !/부전공/.test(t) ? 0 : /부전공 시/.test(t) && !/복수/.test(t) ? 1 : -1;
      const low = sw('mul2', two, MUL2, [['req', '전공필수'], ['sel', '전공선택']].filter(([k]) => two.some(t => t[1].leg[k] != null)), false, [0, 1].map(i => ul(n2.filter(t => sideOf(t) === i))));
      const both = n2.filter(t => sideOf(t) < 0);
      const own = [...((co().recognized || {}).notes || []), ...(co().standardNotes || [])].filter(t => /중복/.test(t) && !/^\S*\s*위 두|위 두 항/.test(t));
      const dup = [...(own.some(t => /부전공/.test(t)) ? [] : K.rules.multi.rows.filter(r => /^(복수전공|부전공)$/.test(r.n)).map(r => `${r.n}: ${r.dup}`)), ...own];
      return `${Q.length > 1 ? `<div data-rv="${qi}"${qi === sel ? '' : ' hidden'}><h3 class="vh1">${esc(q.label)}</h3>` : ''}
      <section class="rq rr"><h3>학사과정 졸업 이수학점 기준</h3><p class="big"><b>${q.total}</b>학점 이상</p>
      ${main2}<p class="mute etn">일반선택 등: 전공·교양·일반선택 구분 없이 채우는 학점입니다.</p>${trkP}
      ${gap ? `<p class="ask">${esc(gap)}</p>` : ''}${ul(n1)}
      ${libs().map(([t, b]) => more(`교양 ${b.total}학점 나눠 보기 (${t})`, libTable(b) + '<p><a href="#rules-liberal">교양 이수기준 전체 보기</a></p>')).join('')}${ul([K.liberal.note])}</section>
      <section class="rq rr"><h3>학사과정 <span class="nw">복수·부전공</span> 이수학점 기준</h3><p class="mute">다른 전공 학생이 이 전공을 이수할 때</p>${low}${ul(both)}
      <h4>중복 인정</h4>${ul(dup)}<p><a href="#rules-multi">복수·부전공 규정 전체 보기</a></p></section>
      <section class="rq rr"><h3>등록횟수</h3><p>${esc(q.terms.replace(/^등록횟수가? 8회 이상 16회 이하(인 자\.?)? \(단, 수업연한 단축 ?자는 6회 이상( 등록자)?\)/, '8회 이상 16회 이하 등록 (수업연한을 단축한 학생은 6회 이상)').replace(/\) (?=6학기)/, '). '))}</p></section>
      <section class="rq rr"><h3>성적 평점평균</h3><p>${esc(q.gpa)}</p></section>
      <section class="rq rr"><h3>외국어진행강좌 수강 의무</h3><p>${esc(q.foreign)}</p></section>${Q.length > 1 ? '</div>' : ''}`;
    }).join('') + diffs + `<section class="rq rr stdsec"><h3>표준이수형태</h3><div>${standard()}</div></section>`;
    return html.replace(/※ /g, '※\u00a0');
  };
  const bare = n => String(n).replace(/\([^)]*\)/g, '').replace(/[\s•·・․.]/g, '');
  const plan = c => { const m = new Map(); for (const s of c.standard || []) for (const x of s.items) { const k = bare(x.name), o = m.get(k) || m.set(k, { n: x.name.replace(/^•/, ''), req: false, sem: new Set() }).get(k); o.req = o.req || !!x.req; if (DOT.test(x.name)) o.n = x.name.replace(/^•/, ''); o.sem.add(x.sem); } return m; };
  const main = c => c.requirements[c.requirements[0].choose ? 0 : c.requirements.length - 1];
  const brief = t => { const y = (t.match(/20\d\d/g) || []).map(v => v.slice(2)); return !y.length ? t : y.length > 1 ? `${y[0]}~${y[1]}` : /이전|까지/.test(t) ? `${y[0]}까지` : /이후|부터/.test(t) ? `${y[0]}부터` : y[0]; };
  const nums = q => { const g = k => (q.split || []).find(s => s.for.includes(k)), m = k => (q.mix || []).find(s => s.for.includes(k));
    return { 전공: [q.single, q.multi], 전공필수: [g('단일')?.req, g('병행')?.req], 전공선택: [g('단일')?.sel, g('병행')?.sel], 복수전공: [q.double], 부전공: [q.minor] }; };
  const DOT = /[·・․]/, show = v => v ?? '–';
  const table = (cols, me, mine) => {
    const N = cols.map(c => nums(c.q)), diff = l => new Set(l.map(String)).size > 1, C = [];
    for (const k of ['전공', '전공필수', '전공선택']) {
      const a = N.map(n => n[k][0]), b = N.map(n => n[k][1]);
      if (String(a) === String(b)) { if (diff(a)) C.push([`${k} 학점 <small>단일·병행</small>`, a]); }
      else { if (diff(a)) C.push([`${k} 학점 <small>단일전공</small>`, a]); if (diff(b)) C.push([`${k} 학점 <small>다른 전공 병행</small>`, b]); }
    }
    for (const k of ['복수전공', '부전공']) { const a = N.map(n => n[k][0]); if (diff(a)) C.push([`${k} 학점`, a]); }
    const rows = C.map(([n, a]) => [n, a.map(show)]);
    const keys = [...new Set(cols.flatMap(c => [...c.plan.keys()]))], S = [];
    for (const k of keys) {
      const l = cols.map(c => c.plan.get(k)), at = o => [...o.sem].sort().map(q => `${Math.ceil(q / 2)}-${q % 2 ? 1 : 2}`).join('·');
      const moved = new Set(l.filter(Boolean).map(at)).size > 1;
      if (!moved && new Set(l.map(o => o ? String(o.req) : '-')).size < 2) continue;
      const names = l.filter(Boolean).map(o => o.n).reverse(), name = (names.find(n => DOT.test(n)) || names[0]).replace(/[・․]/g, '·');
      S.push([esc(name), l.map(o => o ? `${o.req ? '<b>필수</b>' : '선택'}${moved ? `<small>${at(o)}</small>` : ''}` : '–')]);
    }
    if (!rows.length && !S.length) return '';
    const cls = i => i === me ? ' class="me"' : '';
    const tbl = body => `<table class="tb1 yt n${cols.length}"><colgroup><col>${cols.map((c, i) => `<col class="v${i === me ? ' me' : ''}">`).join('')}</colgroup><thead><tr><th>학번</th>${cols.map((c, i) => `<th${cls(i)}>${esc(c.label)}${i === me ? `<small>${mine}</small>` : ''}</th>`).join('')}</tr></thead><tbody>${body.map(([n, v]) => `<tr><th>${n}</th>${v.map((x, i) => `<td${cls(i)}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const many = S.length > 8;
    return `${rows.length || (!many && S.length) ? tbl([...rows, ...(many ? [] : S)]) : ''}${many ? `<details class="fold"><summary>달라지는 과목 ${S.length}개 보기</summary><div>${tbl(S)}</div></details>` : ''}`;
  };
  const wrap = t => t ? `<section class="rq rr ydiff"><h3>학번에 따라 달라지는 점</h3><p class="mute">학번별로 다른 것만 모았습니다. 「–」는 표준이수형태에 없거나 정해진 값이 없는 것입니다.</p>${t}</section>` : '';
  const changes = qi => {
    const C = D.cohorts;
    if (C.length > 1) return wrap(table(C.map(c => ({ label: brief(c.label) + (c.requirements[0].choose ? ' 종전' : ''), q: main(c), plan: plan(c) })), st.ci, '내 학번'));
    const Q = co().requirements || [];
    return Q.length > 1 ? wrap(table(Q.map(q => ({ label: brief(q.label), q, plan: new Map() })), qi, '고른 기준')) : '';
  };
  const book = (t, title) => {
    const g = []; t.rows.forEach((r, y) => { g[y] = g[y] || []; let x = 0; r.forEach(k => { while (g[y][x] !== undefined) x++; for (let b = 0; b < (k.rs || 1); b++) for (let a = 0; a < (k.cs || 1); a++) (g[y + b] = g[y + b] || [])[x + a] = k.t.trim(); x += k.cs || 1; }); });
    const H = g[0], W = H.length, names = H.map((h, x) => /교과목/.test(h) ? x : -1).filter(x => x >= 0), notes = [], S = new Map();
    const lead = r => [...new Set(r.slice(0, names[0]))].filter(Boolean), body = g.slice(1).filter((r, y) => t.rows[y + 1].some(k => (k.cs || 1) >= W - 1) ? (notes.push(r[0]), false) : true);
    const fixed = lead(body[0]).filter(k => body.every(r => lead(r).includes(k)));
    body.forEach(r => names.forEach((x, n) => {
      const end = names[n + 1] || W, at = h => { const q = H.slice(x + 1, end).indexOf(h); return q < 0 ? '' : r[x + 1 + q] || ''; };
      if (!r[x]) { if (at('비고') && !notes.includes(at('비고'))) notes.push(at('비고')); return; }   // 과목 없이 비고만 있는 줄
      const k = lead(r).filter(q => !fixed.includes(q)).join(' ') || ' ', m = S.get(k) || S.set(k, names.map(() => [])).get(k);
      const two = /^(.+?전공 개설)\s+(.+?전공 개설)\s+2과목 중 하나(?:만)? 전선 인정\.?$/.exec(at('비고').replace(/\s+/g, ' '));
      m[n].push([r[x], at('학년'), at('학점'), two ? `${two[/식품\s?생화학/.test(r[x]) ? 1 : 2]}. 두 과목(식품생화학 1, 생화학) 중 하나만 전공선택으로 인정` : at('비고')]);
    }));
    const top = fixed.filter(k => k !== title);
    return `${top.length ? `<p class="mute">${esc(full(top.join(', ')))}</p>` : ''}<table class="tb1 btb"><thead><tr><th>교과목명</th><th>학년-학기</th><th>학점</th></tr></thead>${[...S].map(([k, m]) => m.map((l, n) => l.length ? `<tbody><tr><th colspan="3">${esc(full([k.trim(), names.length > 1 ? H[names[n]] : ''].filter(Boolean).join(': ')))}</th></tr>${l.map(([a, y, c, b]) => `<tr><td>${esc(a)}${b ? `<small>${esc(full(b))}</small>` : ''}</td><td class="n">${esc(y)}</td><td class="n">${esc(c)}</td></tr>`).join('')}</tbody>` : '').join('')).join('')}</table>${ul(notes)}`;
  };
  const standard = () => {
    const c = co(), at = {}; c.roadmaps.forEach(r => r.items.forEach(x => (at[x.name] = at[x.name] || new Set()).add(x.sem)));
    const seenN = new Set(), N = [...(c.standardNotes || []), ...(c.tableNotes || [])].map(t => /^초록색 표시는 각 트랙의 트랙필수/.test(t) ? '' : /은 전공필수, ?•은 트랙필수/.test(t) ? '*은 전공필수 교과목임.' : t).filter(Boolean).filter(t => { const k = t.replace(/\s/g, ''); return !seenN.has(k) && seenN.add(k); }), key = t => /은 전공필수|^비고:|(푸른|파란)색|^트랙필수 교과목은|2과목 중(에)? 1과목|한 과목만/.test(t);
    const cn = N.find(t => /(푸른|파란)색/.test(t)) || '', chg = `${(cn.match(/20\d\d/) || [''])[0]} ${/신규/.test(cn) ? '신규' : '변경'}`.trim();
    const road = new Set(c.roadmaps.flatMap(r => r.items).filter(x => x.trackReq).map(x => x.trackReq + bare(x.name)));
    const cell = (x, tk) => { const d = at[x.name] && !at[x.name].has(x.sem) ? [...at[x.name]] : null, t = x.trackReq || (tk && (/^•/.test(x.name) || road.has(tk + bare(x.name))) ? tk : ''), n = x.name.replace(/^•/, ''); return `<tr class="${x.changed ? 'chg' : ''}${t ? ' tr1' : ''}"><td class="num">${x.altCode ? esc(x.altCode) + '/<wbr>' : ''}${esc(x.code || '')}${x.req ? '*' : ''}</td><td>${x.req ? `<b>${esc(n)}</b>` : esc(n)}${t ? ` <span class="trk">${box('t' + t.toLowerCase())}트랙 ${t} 필수</span>` : ''}${x.changed ? ` <em class="ch1">${chg}</em>` : ''}${d ? `<small class="df">로드맵에는 ${d.map(SEM).join(', ')}</small>` : ''}</td><td class="num">${esc(x.credit || '')}</td></tr>`; };
    const sem = (s, q, place) => { const l = s ? s.items.filter(x => x.sem === q) : []; return `<table class="tb1 sd${l.length ? '' : ' none'}"${place || ''}><colgroup><col class="c1"><col><col class="c3"></colgroup><tbody><tr><th colspan="3">${SEM(q)}</th></tr>${l.length ? l.map(x => cell(x, s.track)).join('') : '<tr><td colspan="3" class="mute">없음</td></tr>'}</tbody></table>`; };
    const Y = [1, 2, 3, 4], S = c.standard || [], has = (s, q) => s && s.items.some(x => x.sem === q);
    const years = s => Y.map(y => has(s, 2 * y - 1) || has(s, 2 * y) ? `<div class="sdp">${sem(s, 2 * y - 1)}${sem(s, 2 * y)}</div>` : '').join('');
    const tracks = l => { const Q = [1, 2, 3, 4, 5, 6, 7, 8].filter(q => l.some(s => has(s, q))); return `<div class="sdt">${l.map((s, i) => `<h4 style="--c:${i + 1};--r:1">트랙 ${s.track} 표준이수형태</h4>${Q.map((q, r) => sem(s, q, ` style="--c:${i + 1};--r:${r + 2}"`)).join('')}`).join('')}</div>`; };
    const plain = S.filter(s => !s.track), tr = S.filter(s => s.track);
    const body = plain.map(years).join('') + (tr.length ? tracks(tr) : '');
    const tn = t => /의 전공 교과목 1$/.test(t) ? '전공필수와 트랙필수 교과목' : /의 전공 교과목 2$/.test(t) ? '전공선택 교과목' : t;
    const tb = (c.tables || []).map(t => more(esc(tn(t.title)), book(t, tn(t.title)))).join('');
    return `${ul(N.filter(key))}<div class="sdw">${body}</div>${tb}${ul(N.filter(t => !key(t)))}<p class="mute">표준이수형태와 타 전공 인정교과목에서 폐지가 확인된 과목은 뺐습니다.</p>`;
  };

  return { req };
};
