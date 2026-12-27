window.DUR ??= { m: 220, y: 200, t: 160, u: 120, c: [.3, .1, .3, 1] };
window.CONTENT = (CM, api) => {
  const K = CM.common, LAW = CM.law, live = i => CM.live.includes(i);
  const esc = t => String(t ?? '').replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const by = i => CM.majors.find(m => m.id === i);
  const D = api && api.D, st = api && api.st, co = () => D.cohorts[st.ci];
  const SEM = s => `${Math.ceil(s / 2)}학년 ${s % 2 ? 1 : 2}학기`;
  const KIND = { req: '전공필수', sel: '전공선택', gen: '교양', teach: '교직' };
  const full = t => String(t ?? '').replace(/전필으로/g, '전공필수로').replace(/전필은/g, '전공필수는').replace(/전필을/g, '전공필수를').replace(/전필이/g, '전공필수가').replace(/전필과/g, '전공필수와').replace(/전필/g, '전공필수').replace(/전선/g, '전공선택').replace(/※ /g, '※\u00a0');
  const nb = h => h.replace(/[^\s<>()]{0,10}\([^()\s<>]{1,12}\)[^\s<>()]{0,4}/g, m => m.length < 20 ? `<span class="nw">${m}</span>` : m);
  const ul = l => l.length ? `<ul class="t">${l.map(t => `<li>${nb(esc(full(t)))}</li>`).join('')}</ul>` : '';
  const more = (t, body, open) => `<details class="fold"${open ? ' open' : ''}><summary>${t}</summary><div>${body}</div></details>`;

  const box = c => `<i class="bx ${c}"></i>`, ln = (a, b, d) => `<svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true"><path d="M${a ? 4 : 0} 4H${b ? 16 : 20}" stroke="currentColor" stroke-width="1.6"${d ? ' stroke-dasharray="3 2"' : ''}/>${b ? '<path d="M15 1l5 3-5 3z" fill="currentColor"/>' : ''}${a ? '<path d="M5 1L0 4l5 3z" fill="currentColor"/>' : ''}</svg>`;
  const side = h => {
    if (window.PCP) return h;
    let e = document.getElementById('rmn'); if (!e) { e = document.createElement('div'); e.id = 'rmn'; document.getElementById('map').after(e); }
    e.innerHTML = h; return '';
  };
  const legend = () => {
    const M = D ? D.cohorts[st.ci].roadmaps : [], I = M.flatMap(r => r.items), L = M.flatMap(r => r.links || []), has = f => I.some(f), kind = k => has(x => x.kind === k);
    const l = [['gen', kind('gen'), box('gen'), '교양필수'], ['req', kind('req'), box('req'), '전공필수'], ['sel', kind('sel'), box('sel'), '전공선택'], ['te', kind('teach'), box('teach'), I.some(x => x.kind === 'teach' && /^교직이수자만/.test(x.band || '')) ? '교직이수자만 수강 가능' : '교직이수'],
      ['tz', has(x => /^교직이수자 수강 시/.test(x.band || '')), '<i class="bx tz"></i>', '교직이수자는 교직, 그 밖에는 전필·전선으로 인정'], ['new', has(x => x.new), box('new'), '신규과목'],
      ['pre', L.some(x => x.t !== 'year' && x.t !== 'thesis'), ln(0, 1), '권장 선 이수 교과목'], ['year', L.some(x => x.t === 'year'), '<svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4H20" stroke="var(--h8b9795)" stroke-width="4"/></svg>', '통년 교과목'], ['th', L.some(x => x.t === 'thesis'), ln(1, 1, 1), '졸업논문 교과목'],
      ['en', has(x => x.en), '<b class="e">ⓔ</b>', '영어강의 교과목'], ...['A', 'B'].map(t => ['t' + t, has(x => x.trackReq === t), window.PCP ? `<b class="tg ${t.toLowerCase()}">${t} 필수</b>` : box('t' + t.toLowerCase()), `트랙 ${t} 필수인 전공선택`]),
      ['off', has(x => x.closed), box('off'), window.PCP ? '이번 학기에 열리지 않는 과목' : '미개설'], ['old', !!D && !!window.PCP && api.C().some(x => (x.tags || []).includes('2년 미개설')), '<b class="tg o2">2년 미개설</b>', '최근 2년 동안 열리지 않은 과목'],
      ['num', D, '<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><circle cx="10" cy="7" r="6.2" fill="currentColor"/><text x="10" y="10.2" text-anchor="middle" font-size="9" font-weight="700" fill="var(--hffffff,var(--hffffff))">1</text></svg>', window.PCP ? '같은 번호끼리 이어지는 화살표' : '번호끼리 이어짐'], ['core', has(x => x.core), '<b class="s">★</b>', '전공을 대표하는 중심 교과목'], ['rec', has(x => x.rec), box('rec'), '권장이수학기 수강을 특히 권하는 전공필수'], ['many', has(x => x.many), box('many'), '전공필수처럼 다수가 수강하는 전공선택']];
    const g = k => /^(gen|req|sel|te|tz|new|rec|many)$/.test(k) ? 'lb' : /^(pre|year|th|num)$/.test(k) ? 'll' : 'ls';
    const N = [...((api && api.R().notice) || []), ...(D && D.id === 'smsys' ? ['새로 생긴 학과라 3·4학년 과목은 아직 안내할 자료가 없습니다. 학과 사무실에서 확인하세요.'] : [])];
    return `<ul class="legend" aria-label="이 로드맵에 쓰인 기호">${l.filter(x => x[1]).map(([k, , i, t]) => `<li class="${g(k)} k-${k}">${i}<span>${t}</span></li>`).join('')}</ul>${side(N.map(t => `<p class="mute rmn">※ ${esc(full(t))}</p>`).join(''))}`;
  };

  const chip = x => `<i class="bx ${x.k}${x.many ? ' many' : ''}${x.rec ? ' rec' : ''}${x.trq ? ' t' + x.trq.toLowerCase() : ''}"></i>`;
  const rows = l => `<ul class="cl">${l.map(x => `<li><button data-pick="${api.C().indexOf(x)}">${chip(x)}<span><b>${esc(api.ti(x))}</b><small>${[x.c && `<span class="num">${esc(x.c)}</span>`, x.cr && `${esc(x.cr.split('-')[0])}학점`, x.off && '<span>미개설</span>', (x.tags || []).includes('2년 미개설') && '<span>2년 미개설</span>', x.trq && `<span>트랙 ${x.trq} 필수</span>`].filter(Boolean).join(' ') || KIND[x.k]}</small></span></button></li>`).join('')}</ul>`;
  const law = `효력은 <a href="${LAW.u}" target="_blank" rel="noopener">서울대학교 학칙</a>과 전공 학사내규에 있으니, 졸업 전에 학과 사무실에서 꼭 확인하세요.`;

  const majors = () => '<h2 class="vh1">학부별 전공</h2>' + K.depts.map(d => `<section class="dp"><h3>${esc(d.name)}</h3>${d.majors.map(by).map(m => live(m.id) ? `<a class="mj1" href="${m.id}.html"><b>${esc(m.name)}</b><small>${esc(m.short)}</small></a>` : `<span class="mj1 no" data-soon><b>${esc(m.name)}</b></span>`).join('')}</section>`).join('');
  const options = id => K.depts.map(d => `<optgroup label="${esc(d.name)}">${d.majors.map(i => `<option value="${i}"${i === id ? ' selected' : ''}${live(i) ? '' : ' disabled'}>${esc(by(i).name)}</option>`).join('')}</optgroup>`).join('');

  const U = { CM, api, K, LAW, live, esc, by, D, st, co, SEM, KIND, full, nb, ul, more, law, chip, rows };
  const { req } = PART_REQ(U), { course, semester, crs } = PART_CRS(U), { G, ruleOf, about } = PART_RUL(U);
  return { esc, legend, course, semester, req, crs, G, ruleOf, about, majors, options, by, SEM };
};
document.addEventListener('click', e => {
  const r = e.target.closest('[data-rq]');
  if (r) { window.SETRQ(+r.dataset.rq); document.querySelectorAll('[data-rq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rq === r.dataset.rq)); document.querySelectorAll('[data-rv]').forEach(b => { b.hidden = b.dataset.rv !== r.dataset.rq; }); }
  const m = e.target.closest('[data-mul]'), j = e.target.closest('[data-jp]');
  if (m) { window.SETMUL(+m.dataset.mul); document.querySelectorAll('[data-mul]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mul === m.dataset.mul)); document.querySelectorAll('[data-mv]').forEach(b => { b.hidden = b.dataset.mv !== m.dataset.mul; }); }
  const to = j && (document.querySelector(`.cr1 [data-sec="${j.dataset.jp}"]`) || document.querySelectorAll('.cr1 .rq')[+j.dataset.jp]);   // 검색 결과에는 교양 구역이 끼어 순서로 찾으면 어긋난다
  if (to && window.GLIDE) GLIDE(to.getBoundingClientRect().top - 60);
  else if (to) to.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return; let ok = 1;
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { ok = 0; }
  b.textContent = ok ? '복사됨' : '직접 복사'; setTimeout(() => b.textContent = '복사', 1500);
});
window.SAY = t => { let e = document.getElementById('say'); if (!e) { e = document.createElement('p'); e.id = 'say'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.className = 'on'; clearTimeout(SAY.t); SAY.t = setTimeout(() => e.className = '', 2600); };
addEventListener('DOMContentLoaded', () => {
  const m = document.getElementById('map'); if (!m) return; let q = 0;
  const f = () => { q = 0; const c = document.body.classList, a = c.contains('hn'), b = !!m.querySelector('.nb text, .nb circle'); if (a === b) return; c.toggle('hn', b); if (c.contains('mo') && window.CX6?.G7) { CX6.setF(); CX6.layF(); } };   // 줄이 생기거나 없어지면 휴대폰은 남는 높이가 달라지므로 줄 간격을 다시 정한다
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(f); }).observe(m, { childList: true, subtree: true }); f(); window.NUM = f;   // 전공을 갈아 끼울 때는 기다리지 않고 바로 맞춘다
});
