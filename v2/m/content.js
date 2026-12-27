// 시안 공용: 자료를 화면에 넣을 글과 표로 바꾼다. 배치와 여닫기는 mobile.js, desktop.js가 맡는다.
// CM = { common, majors, law, live } (common.js), api = 전공 화면의 로드맵 쪽에서 넘겨주는 값과 기능
window.CONTENT = (CM, api) => {
  const K = CM.common, LAW = CM.law, live = i => CM.live.includes(i);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const by = i => CM.majors.find(m => m.id === i);
  const D = api && api.D, st = api && api.st, co = () => D.cohorts[st.ci];
  const SEM = s => `${Math.ceil(s / 2)}학년 ${s % 2 ? 1 : 2}학기`;
  const KIND = { req: '전공필수', sel: '전공선택', gen: '교양', teach: '교직' };
  // 책자 문장 속 줄임말을 온전한 이름으로 (뜻은 같다)
  const full = t => String(t ?? '').replace(/전필으로/g, '전공필수로').replace(/전필은/g, '전공필수는').replace(/전필을/g, '전공필수를').replace(/전필이/g, '전공필수가').replace(/전필과/g, '전공필수와').replace(/전필/g, '전공필수').replace(/전선/g, '전공선택');
  // 「5과목(15학점)과」, 「생화학(519.003)으로」처럼 괄호가 붙은 짧은 말은 중간에서 줄이 바뀌지 않게 한 덩어리로 묶는다 (아이폰은 괄호 뒤에서 끊는다)
  const nb = h => h.replace(/[^\s<>()]{0,10}\([^()\s<>]{1,12}\)[^\s<>()]{0,4}/g, m => m.length < 20 ? `<span class="nw">${m}</span>` : m);
  const ul = l => l.length ? `<ul class="t">${l.map(t => `<li>${nb(esc(full(t)))}</li>`).join('')}</ul>` : '';
  const more = (t, body, open) => `<details class="fold"${open ? ' open' : ''}><summary>${t}</summary><div>${body}</div></details>`;

  // 기호 설명: 책자 로드맵과 같은 이름, 같은 순서. 바시공만 트랙 두 줄을 더한다
  const box = c => `<i class="bx ${c}"></i>`, ln = (a, b, d) => `<svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true"><path d="M${a ? 4 : 0} 4H${b ? 16 : 20}" stroke="currentColor" stroke-width="1.6"${d ? ' stroke-dasharray="3 2"' : ''}/>${b ? '<path d="M15 1l5 3-5 3z" fill="currentColor"/>' : ''}${a ? '<path d="M5 1L0 4l5 3z" fill="currentColor"/>' : ''}</svg>`;
  // 기호 설명: 지금 보는 전공과 학번의 로드맵에 실제로 나오는 기호만 (2026-12-27 사용자). 순서와 자리는 모든 전공이 같다
  // 휴대폰은 전체 로드맵이 한 화면에 들어가야 해서 ※ 글을 로드맵 아래에 둔다. 컴퓨터는 책자처럼 위(기호 설명 밑)
  const side = h => {
    if (window.PCP) return h;
    let e = document.getElementById('rmn'); if (!e) { e = document.createElement('div'); e.id = 'rmn'; document.getElementById('map').after(e); }
    e.innerHTML = h; return '';
  };
  const legend = () => {
    const M = D ? D.cohorts[st.ci].roadmaps : [], I = M.flatMap(r => r.items), L = M.flatMap(r => r.links || []), has = f => I.some(f), kind = k => has(x => x.kind === k);
    const l = [['gen', kind('gen'), box('gen'), '교양필수'], ['req', kind('req'), box('req'), '전공필수'], ['sel', kind('sel'), box('sel'), '전공선택'], ['te', kind('teach'), box('teach'), '교직이수'], ['new', has(x => x.new), box('new'), '신규과목'],
      ['pre', L.some(x => x.t !== 'year' && x.t !== 'thesis'), ln(0, 1), '권장 선 이수 교과목'], ['year', L.some(x => x.t === 'year'), '<svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4H20" stroke="var(--h8b9795)" stroke-width="4"/></svg>', '통년 교과목'], ['th', L.some(x => x.t === 'thesis'), ln(1, 1, 1), '졸업논문 교과목'],
      ['en', has(x => x.en), '<b class="e">ⓔ</b>', '영어강의 교과목'], ...['A', 'B'].map(t => ['t' + t, has(x => x.trackReq === t), window.PCP ? `<b class="tg ${t.toLowerCase()}">${t} 필수</b>` : box('t' + t.toLowerCase()), `트랙 ${t} 필수인 전공선택`]),
      ['core', has(x => x.core), '<b class="s">★</b>', '전공을 대표하는 중심 교과목'], ['rec', has(x => x.rec), box('rec'), '권장이수학기 수강을 특히 권하는 전공필수'], ['many', has(x => x.many), box('many'), '전공필수처럼 다수가 수강하는 전공선택']];
    const g = k => /^(gen|req|sel|te|new|rec|many)$/.test(k) ? 'lb' : /^(pre|year|th)$/.test(k) ? 'll' : 'ls';
    // 책자 로드맵에 적힌 ※ 글 (공개판의 #notice). 스마트시스템과학과는 비어 있는 학년의 까닭도
    const N = [...((api && api.R().notice) || []), ...(D && D.id === 'smsys' ? ['새로 생긴 학과라 3·4학년 과목은 아직 안내할 자료가 없습니다. 학과 사무실에서 확인하세요.'] : [])];
    return `<ul class="legend" aria-label="이 로드맵에 쓰인 기호">${l.filter(x => x[1]).map(([k, , i, t]) => `<li class="${g(k)} k-${k}">${i}<span>${t}</span></li>`).join('')}</ul>${side(N.map(t => `<p class="mute rmn">※ ${esc(full(t))}</p>`).join(''))}`;
  };

  // 과목 하나
  const cr = c => { const a = (c || '').split('-'); return c ? `${a[0]}학점, 강의 ${a[1]}시간, 실험·실습 ${a[2]}시간 <span class="num">(${c})</span>` : ''; };
  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  // 책자의 이수 규정 가운데 이 과목에 「반드시」가 걸린 문장 (졸업요건, 표준이수형태 아래 글)
  const MUST = /순서대로 수강하여야|반드시 (이수|수강)해야|선수강교과목/;
  const musts = x => {
    if (x.k === 'gen' || x.opts) return [];   // 「과학 택 2」 같은 교양 칸에는 붙이지 않는다
    const c = co(), T = [...(c.requirements || []).flatMap(q => q.notes || []), ...(c.standardNotes || []), ...(c.tableNotes || [])];
    // 「선수강교과목」 문장은 앞에 나오는 과목(듣는 과목)에만 붙인다. 먼저 들을 과목에는 붙이지 않는다
    const hit = T.filter(t => MUST.test(t) && t.includes(x.n) && (!t.includes('선수강교과목') || t.indexOf(x.n) < t.indexOf('선수강교과목')));
    return [...new Map(hit.map(t => [t.replace(/\s/g, ''), t])).values()];
  };
  // 로드맵 상자와 같은 모양의 작은 네모 (과목 창과 과목 목록)
  const chip = x => `<i class="bx ${x.k}${x.many ? ' many' : ''}${x.rec ? ' rec' : ''}${x.trq ? ' t' + x.trq.toLowerCase() : ''}"></i>`;
  const course = x => {
    const C = api.C(), R = api.R(), go = y => `<button class="lk2" data-pick="${C.indexOf(y)}">${esc(api.ti(y))}<small>${SEM(y.s)}</small></button>`;
    const L = R.links.filter(l => l.a === x || l.b === x), of = (f) => L.filter(f), pre = l => l.t !== 'year' && l.t !== 'thesis';
    const list = l => l.length ? l.join('') : '';
    const seme = SEM(x.s) + (x.rec ? ', <b>이 학기 수강을 특히 권함</b>' : '');
    const kind = [KIND[x.k], x.trq && `트랙 ${x.trq} 필수`, x.core && '전공을 대표하는 중심 교과목', x.many && '전공필수처럼 다수가 수강', x.isNew && '신규과목', x.en && '영어강의'].filter(Boolean);
    const M = musts(x), seq = M.some(t => /순서대로 수강하여야|선수강교과목/.test(t));
    const note = (R.notice || []).filter(t => t.includes(`’${x.n}’`));
    return `<p class="kd">${chip(x)}${kind.map(esc).join(', ')}</p><h3>${esc(api.ti(x))}</h3>
    ${x.many ? '<p>전공의 기초이거나 학과 규정에 따라 졸업 전에 수강을 요구하는 전공선택입니다.</p>' : ''}${[...M, ...note].map(t => `<p><b>※</b> ${esc(full(t))}</p>`).join('')}
    ${x.opts ? `<p>${x.opts.map(esc).join('<br>')}</p><p class="mute">이 가운데 ${x.take}개를 골라 듣습니다.</p>` : ''}
    <dl class="info">${row('과목번호', x.c && `<span class="num">${esc(x.c)}</span> <button class="cp2" data-copy="${esc(x.c)}">복사</button>${api.sugang(x).replace(/<small>가장 최근에 열린[^<]*<\/small>/, '')}`)}${row('학점', cr(x.cr))}${row('학기', seme)}
    ${row('선수과목', list(of(l => l.b === x && pre(l)).map(l => go(l.a))) + (of(l => l.b === x && pre(l)).length && !(x.pre && x.pre.must) ? `<small class="rc1">${seq ? '반드시 먼저' : '먼저 듣기 권장'}</small>` : ''))}${row('후수과목', list(of(l => l.a === x && pre(l)).map(l => go(l.b))))}
    ${row('통년 교과목', list(of(l => l.t === 'year').map(l => go(l.a === x ? l.b : l.a))))}${row('졸업논문', list(of(l => l.t === 'thesis').map(l => go(l.a === x ? l.b : l.a))))}
    ${row('개설', esc([x.by, x.off && `${R.semester} 미개설`].filter(Boolean).join(', ')))}${row('최근 열린 학기', api.opened(x))}${row('수강 제한', x.lim && (x.lim === 'block' ? `다른 과 학생은 들을 수 없음 (${esc(R.semester)} 수강편람)` : `수강신청 초반에는 정해진 전공만 신청할 수 있음 (${esc(R.semester)} 수강편람)`))}</dl>
    ${x.pre ? `<p>${x.pre.must ? '<b>먼저 들어야 함</b>' : '먼저 듣기 권장'}: ${esc(x.pre.t)}</p>` : ''}${[x.note, ...(x.more || [])].filter(Boolean).map(t => `<p class="mute">※ ${esc(t)}</p>`).join('')}
    ${x.full ? `<p class="desc">${esc(x.full)}</p>` : ''}`;
  };
  const semester = q => {
    const C = api.C(), l = C.filter(x => x.s === q || (x.span > 1 && x.s === q - 1)).sort((a, b) => (a.r || 0) - (b.r || 0));
    return `<h3>${SEM(q)}</h3>${rows(l)}`;
  };
  const rows = l => `<ul class="cl">${l.map(x => `<li><button data-pick="${api.C().indexOf(x)}">${chip(x)}<span><b>${esc(api.ti(x))}</b><small>${[x.c && `<span class="num">${esc(x.c)}</span>`, x.cr && `${esc(x.cr.split('-')[0])}학점`, x.off && '<span>미개설</span>', (x.tags || []).includes('2년 미개설') && '<span>2년 미개설</span>', x.trq && `<span>트랙 ${x.trq} 필수</span>`].filter(Boolean).join(' ') || KIND[x.k]}</small></span></button></li>`).join('')}</ul>`;

  // 졸업요건: 다섯 제목으로 나누고 복수·부전공은 따로
  const yrs = () => { const t = co().label || '', y = (t.match(/20\d\d/g) || []).map(Number); return [!y.length || /이전/.test(t) ? 0 : Math.min(...y), !y.length || /이후/.test(t) ? 9999 : Math.max(...y)]; };
  const libTable = t => `<table class="tb1"><tbody>${t.rows.map(r => `<tr><th>${esc(r[0])}</th><td class="n">${r[1]}학점</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`;
  const libs = () => { const T = K.liberal.tables[K.liberal.major[D.id] || 'sci'], [a, b] = yrs(); return Object.keys(T).filter(k => k === 'new' ? b > 2024 : a < 2025).map(k => [k === 'new' ? '2025학번 이후' : '2024학번 이전', T[k]]); };
  // 고른 이수 방식은 새로고침하거나 전공을 바꿔도 남는다
  let MUL = 0; try { MUL = +sessionStorage.getItem('mul') || 0; } catch {} window.SETMUL = n => { MUL = n; try { sessionStorage.setItem('mul', n); } catch {} };
  // 기준과 효력, 신입생 기준 (공개판과 같은 내용)
  const law = `효력은 <a href="${LAW.u}" target="_blank" rel="noopener">서울대학교 학칙</a>과 전공 학사내규에 있으니, 졸업 전에 학과 사무실에서 꼭 확인하세요.`;
  const ASOF = false;   // 기준 날짜와 학과 검토 날짜는 정보 검증이 끝난 최종 수정 때 켠다 (2026-12-27 사용자)
  const asof = () => { const R = api.R(), d = (/(\d{4}\.\d\d)/.exec(R.source) || [])[1], g = K.checked; return [`${R.semester}학기 기준`, d && `전공 사무실 검토 ${d}`, g && `교양 확인 ${g.replace(/-/g, '.')}`].filter(Boolean).join(', '); };
  const head = () => `<p class="ask">학칙, 교과과정 해설, 농생대 규정을 정리한 안내입니다. ${law}</p><p class="mute">${ASOF ? esc(asof()) + '. ' : ''}신입생에게 적용되는 기준이므로 이전 학번은 다를 수 있습니다. 표준이수형태와 타 전공 인정교과목에서 폐지가 확인된 과목은 뺐습니다.</p>`;
  let RQ = null; window.SETRQ = n => { RQ = n; };
  const req = () => {
    const Q = co().requirements || [], multi = /복수|부전공|복수・부/;
    if (!Q.length) return `<section class="rq"><h3>졸업요건</h3>${head()}<p>새로 생긴 학과라 전공 학점과 전공필수 학점, 3·4학년 과목은 아직 안내할 자료가 없습니다. 학과 사무실에서 확인하세요.</p>${libs().map(([t, b]) => more(`교양 ${b.total}학점 나눠 보기 (${t})`, libTable(b))).join('')}${ul([K.liberal.note])}<p><a href="#rules-credit">모든 전공에 적용되는 이수학점 기준 보기</a></p></section>`;
    // 복수전공에 관한 안내인데 「복수」라는 말이 없는 문장(응용생물학)
    const about2 = t => multi.test(t) || /^(변경 규정 선택 시|전필 교과목\()/.test(t);
    // 진입 학년에 따라 기준이 갈리면(응용생명화학) 단추로 고르고, 마지막(가장 새 기준)을 먼저 보인다
    const ask = Q[0].choose, sel = RQ !== null && RQ < Q.length ? RQ : ask ? 0 : Q.length - 1;   // 규정을 골라도 되는 학번(응용생물학 2023학번 이전)은 로드맵과 같은 종전 규정을 먼저
    const pick = Q.length > 1 ? `${ask ? `<p class="chs"><b>${esc(ask)}</b></p>` : ''}<div class="tg2" role="group" aria-label="${ask ? '적용할 규정' : '진입 학년'}">${Q.map((q, i) => `<button data-rq="${i}" aria-pressed="${i === sel}">${esc(q.label.replace(/ ?적용$/, '').replace('전공진입생', '진입생'))}</button>`).join('')}</div>` : '';
    return `<h2 class="vh1">졸업요건</h2>${head()}${pick}` + Q.map((q, qi) => {
      const n1 = q.notes.filter(t => !about2(t)), n2 = q.notes.filter(about2), sp = k => (q.split || []).find(s => s.for.includes(k));
      const make = (k, maj) => {
        const s = sp(k), P = [['gen', '교양', q.liberal], ...(s ? [['req', '전공필수', s.req], ['sel', '전공선택', s.sel]] : [['sel', '전공', maj]])], rest = q.total - P.reduce((a, p) => a + p[2], 0);
        return `<p class="mj">전공 <b>${maj}</b>학점 이상</p><div class="bar1" role="img" aria-label="${P.map(p => p[1] + ' ' + p[2]).join(', ')}, 나머지 ${rest}">${P.map(p => `<i class="${p[0]}" style="flex:${p[2]}"></i>`).join('')}<i class="etc" style="flex:${rest}"></i></div>
        <ul class="bk1">${P.map(p => `<li><i class="bx ${p[0]}"></i>${p[1]} <b>${p[2]}</b></li>`).join('')}<li><i class="bx etc"></i>나머지 <b>${rest}</b></li></ul>`;
      };
      const A1 = make('단일', q.single), A2 = make('병행', q.multi), one = A1 === A2;
      // 로드맵의 전공필수를 다 들어도 요건에 모자란 학점 (공개판 gapQ와 같은 셈: 두 학기에 걸친 과목은 한 번, 고르는 칸은 뺀다)
      const sq = sp('단일'), got = {}; for (const x of api.C()) if (x.k === 'req' && !x.opts) got[x.c || x.n] = +String(x.cr || '').split('-')[0] || 0;
      const have = Object.values(got).reduce((a, b) => a + b, 0), lack = sq && sq.req != null ? sq.req - have : 0;
      const gap = lack > 0 ? `${one ? '단일전공, 다른 전공 병행' : '단일전공'}의 전공필수 ${sq.req}학점 가운데 로드맵에 전공필수로 표시된 과목은 ${have}학점입니다. ${q.gap ? full(q.gap) + ' ' : ''}${/확인하세요/.test(q.gap || '') ? '' : `나머지 ${lack}학점을 무엇으로 채우는지는 학과 사무실에 확인하세요.`}` : full(q.gap || '');
      const two = [['복수전공', '복수', q.double], ['부전공', '부전공', q.minor]], any = two.some(t => sp(t[1]));
      return `${Q.length > 1 ? `<div data-rv="${qi}"${qi === sel ? '' : ' hidden'}><h3 class="vh1">${esc(q.label)}</h3>` : ''}
      <section class="rq"><h3>학사과정 졸업 이수학점 기준</h3><p class="big"><b>${q.total}</b>학점 이상</p>
      ${one ? '<p class="mute">단일전공과 다른 전공 병행의 기준이 같습니다.</p>' + A1 : `<div class="tg2" role="group" aria-label="이수 방식"><button data-mul="0" aria-pressed="${!MUL}">단일전공</button><button data-mul="1" aria-pressed="${!!MUL}">다른 전공 병행</button></div><div data-mv="0"${MUL ? ' hidden' : ''}>${A1}</div><div data-mv="1"${MUL ? '' : ' hidden'}>${A2}</div>`}
      ${gap ? `<p class="ask">${esc(gap)}</p>` : ''}${ul(n1)}
      ${libs().map(([t, b]) => more(`교양 ${b.total}학점 나눠 보기 (${t})`, libTable(b) + '<p><a href="#rules-liberal">교양 이수기준 전체 보기</a></p>')).join('')}${ul([K.liberal.note])}</section>
      <section class="rq"><h3>학사과정 복수·부전공 이수학점 기준</h3><p class="mute">다른 전공 학생이 이 전공을 이수할 때</p><table class="tb1 q4"><thead><tr><th><span class="vh1">이수 방식</span></th><th>전공 학점</th>${any ? '<th>전공필수</th><th>전공선택</th>' : ''}</tr></thead><tbody>${two.map(([n, k, v]) => { const s = sp(k); return `<tr><th>${n}</th><td class="n"><b>${v}</b></td>${any ? s ? `<td class="n">${s.req}</td><td class="n">${s.sel}</td>` : '<td colspan="2">아래 글 참고</td>' : ''}</tr>`; }).join('')}</tbody></table>${ul(n2)}</section>
      <section class="rq"><h3>등록횟수</h3><p>${esc(q.terms.replace(/^등록횟수가? 8회 이상 16회 이하(인 자\.?)? \(단, 수업연한 단축 ?자는 6회 이상( 등록자)?\)/, '8회 이상 16회 이하 등록 (수업연한을 단축한 학생은 6회 이상)').replace(/\) (?=6학기)/, '). '))}</p></section>
      <section class="rq"><h3>성적 평점평균</h3><p>${esc(q.gpa)}</p></section>
      <section class="rq"><h3>외국어진행강좌 수강 의무</h3><p>${esc(q.foreign)}</p></section>${Q.length > 1 ? '</div>' : ''}`;
    }).join('') + `<section class="rq"><h3>표준이수형태</h3>${standard()}</section>`;
  };
  // 책자의 넓은 표(칸 5~8개, 합친 칸)를 갈래마다 「과목, 학년-학기, 학점」 세 칸 목록으로 편다. 비고는 과목 이름 아래에 적는다
  const book = (t, title) => {
    const g = []; t.rows.forEach((r, y) => { g[y] = g[y] || []; let x = 0; r.forEach(k => { while (g[y][x] !== undefined) x++; for (let b = 0; b < (k.rs || 1); b++) for (let a = 0; a < (k.cs || 1); a++) (g[y + b] = g[y + b] || [])[x + a] = k.t.trim(); x += k.cs || 1; }); });
    const H = g[0], W = H.length, names = H.map((h, x) => /교과목/.test(h) ? x : -1).filter(x => x >= 0), notes = [], S = new Map();
    const lead = r => [...new Set(r.slice(0, names[0]))].filter(Boolean), body = g.slice(1).filter((r, y) => t.rows[y + 1].some(k => (k.cs || 1) >= W - 1) ? (notes.push(r[0]), false) : true);
    const fixed = lead(body[0]).filter(k => body.every(r => lead(r).includes(k)));
    body.forEach(r => names.forEach((x, n) => {
      const end = names[n + 1] || W, at = h => { const q = H.slice(x + 1, end).indexOf(h); return q < 0 ? '' : r[x + 1 + q] || ''; };
      if (!r[x]) { if (at('비고') && !notes.includes(at('비고'))) notes.push(at('비고')); return; }   // 과목 없이 비고만 있는 줄
      const k = lead(r).filter(q => !fixed.includes(q)).join(' ') || ' ', m = S.get(k) || S.set(k, names.map(() => [])).get(k); m[n].push([r[x], at('학년'), at('학점'), at('비고')]);
    }));
    const top = fixed.filter(k => k !== title);
    return `${top.length ? `<p class="mute">${esc(full(top.join(', ')))}</p>` : ''}<table class="tb1 btb"><thead><tr><th>교과목명</th><th>학년-학기</th><th>학점</th></tr></thead>${[...S].map(([k, m]) => m.map((l, n) => l.length ? `<tbody><tr><th colspan="3">${esc(full([k.trim(), names.length > 1 ? H[names[n]] : ''].filter(Boolean).join(': ')))}</th></tr>${l.map(([a, y, c, b]) => `<tr><td>${esc(a)}${b ? `<small>${esc(full(b))}</small>` : ''}</td><td class="n">${esc(y)}</td><td class="n">${esc(c)}</td></tr>`).join('')}</tbody>` : '').join('')).join('')}</table>${ul(notes)}`;
  };
  const standard = () => {
    const c = co(), at = {}; c.roadmaps.forEach(r => r.items.forEach(x => (at[x.name] = at[x.name] || new Set()).add(x.sem)));
    // 책자의 초록색 표시는 이 화면에 없으므로 어디서 보는지로 바꾼다. 띄어쓰기만 다른 문장은 한 번만
    const seenN = new Set(), N = [...(c.standardNotes || []), ...(c.tableNotes || [])].map(t => /^초록색 표시는 각 트랙의 트랙필수/.test(t) ? '트랙필수 교과목은 아래 「전공필수와 트랙필수 교과목」 표에 있음.' : t).filter(t => { const k = t.replace(/\s/g, ''); return !seenN.has(k) && seenN.add(k); }), key = t => /은 전공필수|^비고:|(푸른|파란)색|^트랙필수 교과목은/.test(t);
    const cn = N.find(t => /(푸른|파란)색/.test(t)) || '', chg = `${(cn.match(/20\d\d/) || [''])[0]} ${/신규/.test(cn) ? '신규' : '변경'}`.trim();
    const cell = x => { const d = at[x.name] && !at[x.name].has(x.sem) ? [...at[x.name]] : null; return `<tr class="${x.changed ? 'chg' : ''}"><td class="num">${x.altCode ? esc(x.altCode) + '/<wbr>' : ''}${esc(x.code || '')}${x.req ? '*' : ''}</td><td>${x.req ? `<b>${esc(x.name)}</b>` : esc(x.name)}${x.trackReq ? ' (트랙 필수)' : ''}${x.changed ? ` <em class="ch1">${chg}</em>` : ''}${d ? `<small class="df">로드맵에는 ${d.map(SEM).join(', ')}</small>` : ''}</td><td class="num">${esc(x.credit || '')}</td></tr>`; };
    const one = s => more(s.track ? `트랙 ${s.track} 표준이수형태` : '표준이수형태 표 보기', ul(N.filter(key)) + `<table class="tb1 sd">${[1, 2, 3, 4, 5, 6, 7, 8].map(q => { const l = s.items.filter(x => x.sem === q); return l.length ? `<tbody><tr><th colspan="3">${SEM(q)}</th></tr>${l.map(cell).join('')}</tbody>` : ''; }).join('')}</table>`);
    const tn = t => /의 전공 교과목 1$/.test(t) ? '전공필수와 트랙필수 교과목' : /의 전공 교과목 2$/.test(t) ? '전공선택 교과목' : t;
    const tb = (c.tables || []).map(t => more(esc(tn(t.title)), book(t, tn(t.title)))).join('');
    return (c.standard || []).map(one).join('') + tb + ul(N.filter(t => !key(t)));
  };

  // 과목정보: 전공 과목 목록과 타 전공 인정 교과목
  const ST = { open: '개설', temp: '일시 제한', block: '계속 제한', closed: '미개설', old: '2년 이상 미개설' };
  // 책자의 인정교과목 아래 따로 있는 표 둘: 응용생물학 종전규정 대응표(142쪽), 식품 실험교과목 내규(108쪽)
  const recTable = t => {
    const R = t.rows.map(r => r.map(k => k.t.trim()));
    if (/종전규정/.test(t.title)) {
      const say = R[1][4].split(/\s(?=응용생물학 이수표준형태 \(종전규정\)(?:에 따라| 목록 내)|자연대 생명과학부를|- (?:종전|현행)규정 목록의)/);
      return more(esc(t.title), `<table class="tb1 oc"><thead><tr><th>종전규정 교과목</th><th>현행규정 대응교과목</th></tr></thead><tbody>${R.slice(2).map(r => `<tr>${[0, 2].map(i => `<td>${esc(r[i + 1])}<small class="num">${esc(r[i])}</small></td>`).join('')}</tr>`).join('')}</tbody></table>${ul(say)}`);
    }
    let g = ''; const c = R[0].indexOf('교과목번호');
    return more(esc(t.title), `<table class="tb1 oc"><thead><tr>${R[0].slice(c).map(k => `<th>${esc(k)}</th>`).join('')}</tr></thead>${R.slice(1).map(r => { const f = r.length === R[0].length, q = f ? r : [g, ...r]; g = q[0]; return `${f ? `<tbody><tr><th colspan="${q.length - 1}">${esc(g)}</th></tr>` : ''}<tr>${q.slice(c).map((k, i) => `<td${i ? '' : ' class="num"'}>${esc(k)}</td>`).join('')}</tr>`; }).join('')}</table>`);
  };
  // 컴퓨터의 인정교과목 표: 책자처럼 개설 학과를 한 칸으로 합치고, 많으면 좌우 두 벌로 나눈다 (2026-12-27 사용자)
  // 수강 제한 두 낱말의 뜻. 표에 나온 것만 (글은 책자 인정교과목 아래 설명과 같은 뜻)
  const limits = l => ul([['temp', '일시 제한: 수강신청 초반에는 정해진 학생만 신청할 수 있고, 나중에 제한이 풀리는 과목'], ['block', '계속 제한: 시간이 지나도 제한이 풀리지 않아 다른 학과 학생은 들을 수 없는 과목']].filter(k => l.some(x => x.st === k[0])).map(k => k[1]));
  const recPC = l => {
    const g = x => full(x.note || ''), any = l.some(g), cr1 = l.some(x => x.credit), n = l.length; let k = n;
    if (n > 10) { k = Math.ceil(n / 2); for (const d of [0, 1, -1, 2, -2]) if (g(l[k + d] || {}) !== g(l[k + d - 1] || {})) { k += d; break; } }   // 되도록 학과가 바뀌는 곳에서 나눈다
    const one = r => `<table class="tb1 rcp"><thead><tr>${any ? '<th>개설</th>' : ''}<th>교과목번호</th><th>교과목명</th>${cr1 ? '<th>학점</th>' : ''}<th>2026-2</th></tr></thead><tbody>${r.map((x, i) => {
      const top = !i || g(x) !== g(r[i - 1]); let s = 1; while (r[i + s] && g(r[i + s]) === g(x)) s++;
      return `<tr class="${x.st || ''}${top ? ' rcg' : ''}">${any && top ? `<th scope="rowgroup" rowspan="${s}">${esc(g(x))}</th>` : ''}<td class="num">${esc(x.code)}${x.oldCode ? `<br>(${esc(x.oldCode)})` : ''}</td><td>${esc(x.name)}</td>${cr1 ? `<td class="num">${esc(x.credit || '')}</td>` : ''}<td>${x.st === 'old' ? '2년 미개설' : ST[x.st] || ''}</td></tr>`; }).join('')}</tbody></table>`;
    return `<div class="rcw${k < n ? ' rcd' : ''}">${one(l.slice(0, k))}${k < n ? one(l.slice(k)) : ''}</div>`;
  };
  const crs = q => {
    const C = api.C(), n = (q || '').toLowerCase().replace(/\s/g, ''), hit = t => !n || t.toLowerCase().replace(/\s/g, '').includes(n), r = co().recognized || { rows: [] };
    const own = [1, 2, 3, 4, 5, 6, 7, 8].map(s => { const l = C.filter(x => x.s === s && x.k !== 'gen' && hit(x.n + (x.c || ''))); return l.length ? `<div class="sx"><h4>${SEM(s)}</h4>${rows(l)}</div>` : ''; }).join('');
    const rec = r.rows.filter(x => hit(x.name + x.code + (x.oldCode || '')));
    return `<h2 class="vh1">과목정보</h2>${r.rows.length ? '<div class="jp" role="group" aria-label="바로 가기"><button data-jp="0">전공 과목</button><button data-jp="1">타 전공 인정교과목</button></div>' : ''}<section class="rq"><h3>전공 과목</h3>${own ? `<div class="sxs">${own}</div>` : '<p>찾는 전공 과목이 없습니다.</p>'}</section>
    <section class="rq"><h3>타 전공 전공선택 인정교과목</h3>${limits(rec)}${rec.length ? window.PCP ? recPC(rec) : `<table class="tb1 rc"><tbody>${rec.map(x => `<tr class="${x.st || ''}"><td class="num">${esc(x.code)}${x.oldCode ? `<br>(${esc(x.oldCode)})` : ''}</td><td><b>${esc(x.name)}</b>${x.note ? `<small>${esc(full(x.note))}</small>` : ''}</td><td class="n">${ST[x.st] || ''}</td></tr>`).join('')}</tbody></table>` : r.rows.length ? '<p>찾는 인정교과목이 없습니다.</p>' : ''}${n ? '' : (r.tables || []).map(recTable).join('')}${ul(r.notes || [])}</section>`;
  };

  // 공통이수규정: Ⅰ은 현행 학칙 조문, 나머지는 공개판과 같은 내용
  const G = RULES(K, CM.majors, D ? [D.id] : undefined).G;
  const grades = '<table class="tb1 gr"><tbody><tr><th>등급</th><td>A+</td><td>A0</td><td>A-</td><td>B+</td><td>B0</td><td>B-</td></tr><tr><th>평점</th><td>4.3</td><td>4.0</td><td>3.7</td><td>3.3</td><td>3.0</td><td>2.7</td></tr></tbody><tbody><tr><th>등급</th><td>C+</td><td>C0</td><td>C-</td><td>D+</td><td>D0</td><td>D-</td></tr><tr><th>평점</th><td>2.3</td><td>2.0</td><td>1.7</td><td>1.3</td><td>1.0</td><td>0.7</td></tr></tbody><tbody><tr><th>등급</th><td>F</td><td colspan="5"></td></tr><tr><th>평점</th><td>0</td><td colspan="5"></td></tr></tbody></table>';
  const art = a => more(`제${a.n}조 ${esc(a.t)}${a.new ? '<em class="nw1">최근 바뀐 조문</em>' : ''}`, `${a.p.map(t => t === '[[등급표]]' ? grades : `<p class="${/^\d+\./.test(t) ? 'ho' : ''}">${esc(t).replace(/([가-힣]{4,}[·・])(?=[가-힣]{2})/g, '$1<wbr>')}</p>`).join('')}${a.cut ? '<p class="mute">대학원 과정 등 학사과정과 관계없는 항은 뺐습니다.</p>' : ''}`);
  const src = `<p class="src">출처: <a href="${LAW.u}" target="_blank" rel="noopener">서울대학교 학칙</a> ${LAW.no}, ${LAW.date.replace(/-0?/g, '. ')}. 일부개정 (${LAW.checked.replace(/-0?/g, '. ')}. 확인).</p>`;
  G[0] = ['Ⅰ. 서울대학교학칙', LAW.g.map(g => [g.id, g.t, () => g.a.map(art).join('') + src])];
  // 붙여 쓴 갈래 이름은 끊어 읽을 수 있게 띄우고, 설문은 규정이 아님을 밝힌다
  G.forEach(g => { g[0] = g[0].replace(/(농업생명과학대학)(?=[가-힣])/, '$1 '); g[1] = g[1].map(x => x[1] === '선배들에게 묻다' ? [x[0], '선배들에게 묻다 (재학생 설문)', ...x.slice(2)] : x); });
  // 다섯 칸에 긴 글이 든 표는 읽기 어려워 제도마다 이름, 학점, 설명으로 푼다 (글은 책자 그대로)
  const ways = K.rules.multi, way = r => `<section><h3>${esc(r.n)}<small>${esc(r.cr.replace(/^(\d+) /, '$1학점 '))}</small></h3><dl>${[['내용', r.what], ['중복 인정', r.dup], ['신청 자격', r.who]].filter(x => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>`;
  G.forEach(g => g[1].forEach(x => { if (x[0] === 'multi') { const old = x[2]; x[2] = () => { const h = old(), i = h.indexOf('<table class="st">'), j = h.indexOf('</table>', i) + 8; return h.slice(0, i) + `<div class="ways">${ways.rows.map(way).join('')}</div>` + h.slice(j); }; } }));
  K.rules.areas.lead = K.rules.areas.lead.replace('은 아래 ', '은 ');   // 이 화면에서는 아래가 아니라 목록에 있다
  // 공통이수규정 각 화면 맨 위의 효력 안내
  G.forEach(g => g[1].forEach(x => { const h = x[2]; x[2] = () => `<p class="mute">학생회가 정리한 안내입니다. ${law}</p>` + h().replace('전공별 이수학점은 위의 표에 있습니다.', D ? '전공별 이수학점은 각 전공의 졸업요건에 있습니다. <a href="#req">이 전공의 졸업요건 보기</a>' : '전공별 이수학점은 각 전공의 졸업요건에 있습니다.'); }));
  const ruleOf = k => { for (const [g, l] of G) for (const x of l) if (x[0] === k) return { g, t: x[1], h: x[2] }; };

  // 소개
  const A = K.about, p = l => l.map(t => `<p>${esc(t)}</p>`).join('');
  const about = [
    ['인사말', `<div class="cols">${p(A.greeting)}</div>`],
    ['유의사항', `<div class="cols">${ul(K.majorNotes)}</div>`],
    ['서울대학교 농업생명과학대학', `<div class="ph">${A.photos.map(x => `<img src="${esc(x[0])}" alt="${esc(x[1])}" width="1080" height="720">`).join('')}</div><p class="mute">${esc(A.place)} (${esc(A.photoBy)})</p><div class="tw cols">${p(A.college)}</div><p class="ls">${K.home.links.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('')}</p>`],
    ['개정 내용', `<p><b>${esc(A.history[0][0])} 개정판</b><br>${esc(A.history[0][1])}</p>${more(`지난 개정판 ${A.history.length - 1}개`, `<table class="tb1"><tbody>${A.history.slice(1).map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>`)}`],
    ['감사의 말', p([].concat(A.thanks))],
    ['문의', `<p>${esc(A.contactLead)}</p><p>${esc(K.contact)}</p>`],
    ['만든 사람들', '<p class="hold">이름을 싣기로 한 분들의 동의를 받은 뒤 채울 자리입니다.</p>']];

  // 전공 목록
  const majors = () => '<h2 class="vh1">학부별 전공</h2>' + K.depts.map(d => `<section class="dp"><h3>${esc(d.name)}</h3>${d.majors.map(by).map(m => live(m.id) ? `<a class="mj1" href="${m.id}.html"><b>${esc(m.name)}</b><small>${esc(m.short)}</small></a>` : `<span class="mj1 no" data-soon><b>${esc(m.name)}</b></span>`).join('')}</section>`).join('');
  const options = id => K.depts.map(d => `<optgroup label="${esc(d.name)}">${d.majors.map(i => `<option value="${i}"${i === id ? ' selected' : ''}${live(i) ? '' : ' disabled'}>${esc(by(i).name)}</option>`).join('')}</optgroup>`).join('');
  return { esc, legend, course, semester, req, crs, G, ruleOf, about, majors, options, by, SEM };
};
// 졸업 학점 고르기, 과목정보 바로 가기
document.addEventListener('click', e => {
  const r = e.target.closest('[data-rq]');
  if (r) { window.SETRQ(+r.dataset.rq); document.querySelectorAll('[data-rq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rq === r.dataset.rq)); document.querySelectorAll('[data-rv]').forEach(b => { b.hidden = b.dataset.rv !== r.dataset.rq; }); }
  const m = e.target.closest('[data-mul]'), j = e.target.closest('[data-jp]');
  if (m) { window.SETMUL(+m.dataset.mul); document.querySelectorAll('[data-mul]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mul === m.dataset.mul)); document.querySelectorAll('[data-mv]').forEach(b => { b.hidden = b.dataset.mv !== m.dataset.mul; }); }
  // 아이폰은 진동 덮개(mobile.js)가 켜지면서 브라우저의 부드러운 이동을 취소한다. 휴대폰은 직접 움직인다(GLIDE)
  const to = j && document.querySelectorAll('.cr1 .rq')[+j.dataset.jp];
  if (to && window.GLIDE) GLIDE(to.getBoundingClientRect().top - 60);
  else if (to) to.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
});
// 과목번호 복사
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return; let ok = 1;
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { ok = 0; }
  b.textContent = ok ? '복사됨' : '직접 복사'; setTimeout(() => b.textContent = '복사', 1500);
});
// 짧은 알림
window.SAY = t => { let e = document.getElementById('say'); if (!e) { e = document.createElement('p'); e.id = 'say'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.className = 'on'; clearTimeout(SAY.t); SAY.t = setTimeout(() => e.className = '', 2600); };
