window.PART_CRS = U => {
  const { CM, api, K, LAW, live, esc, by, D, st, co, SEM, KIND, full, nb, ul, more, law, chip } = U;
  const cr = c => { const a = (c || '').split('-'); return c ? `${a[0]}학점 <span class="num">(${c})</span>` : ''; };
  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  const COND = /순서대로 수강|반드시[^.]*(이수|수강)|선수강교과목|수강신청 가능|수강 가능|동시 수강이 불가능|연속(적)?으로 수강|필수 이수|필수로 1회|대체|인정됨|전원 수강|재이수는/;
  const flat = t => String(t).replace(/[\s·・‧∙ㆍ.,()（）\-]/g, '').toLowerCase();
  const musts = x => {
    if (x.k === 'gen' || x.opts) return [];   // 「과학 택 2」 같은 교양 칸에는 붙이지 않는다
    const c = co(), T = [...(c.requirements || []).flatMap(q => q.notes || []), ...(c.standardNotes || []), ...(c.tableNotes || [])], n = flat(x.n);
    const hit = T.filter(t => COND.test(t) && flat(t).includes(n) && (!t.includes('선수강교과목') || flat(t).indexOf(n) < flat(t).indexOf('선수강교과목')));
    return [...new Map(hit.map(t => [t.replace(/\s/g, ''), t])).values()];
  };
  const chain = x => {
    const L = api.R().links, S = new Set([x]);
    for (const [from, to] of [['b', 'a'], ['a', 'b']]) { const w = [x]; while (w.length) { const c = w.pop(); for (const l of L) if (l[from] === c && !S.has(l[to])) { S.add(l[to]); w.push(l[to]); } } }
    return [...S].sort((p, q) => p.s - q.s || (p.r || 0) - (q.r || 0));
  };
  const marks = x => `${x.en ? '<i class="e" role="img" aria-label="영어강의">ⓔ</i>' : ''}${x.core ? '<i class="s" role="img" aria-label="중심 교과목">★</i>' : ''}`;
  const state = x => [window.PCP && x.trq && `트랙 ${x.trq} 필수`, x.off && '미개설', x.off && api.other(x) && '타과 개설', (x.tags || []).includes('2년 미개설') && '2년 미개설', !window.PCP && x.trq && `트랙 ${x.trq} 필수`].filter(Boolean).map(t => `<span>${t}</span>`).join(' ');
  const title = x => {
    if (!window.PCP) return esc(api.ti(x));
    const t = api.ti(x).replace(/ (\d+)$/, '\u00a0$1'), i = t.lastIndexOf(' ') + 1, m = marks(x);
    return m ? `${esc(t.slice(0, i))}<span class="gl">${esc(t.slice(i))}<span class="nm">${m}</span></span>` : esc(t);
  };
  const rows = l => `<ul class="cl crl">${l.map(x => `<li><button data-pick="${api.C().indexOf(x)}">${chip(x)}<span><b>${title(x)}</b><small>${x.opts ? '<span class="num"></span>' : `<span class="num">${x.c ? esc(x.c) : x.k === 'gen' ? '' : '과목번호 없음'}</span>`}<span class="ch">${x.cr ? `${esc(x.cr.split('-')[0])}학점` : ''}</span>${window.PCP && x.trq && x.k === 'sel' ? '' : `<span class="kn">${{ req: '필수', sel: '선택', gen: '교양', teach: '교직' }[x.k]}</span>`}<span class="tl${x.trq && x.k === 'sel' ? ' trk' : ''}">${window.PCP ? '' : marks(x)}${state(x)}</span></small></span></button></li>`).join('')}</ul>`;
  const course = x => {
    const C = api.C(), R = api.R(), go = y => `<button class="lk2" data-pick="${C.indexOf(y)}">${esc(api.ti(y))}<small>${SEM(y.s)}</small></button>`;
    const L = R.links.filter(l => l.a === x || l.b === x), of = (f) => L.filter(f), pre = l => l.t !== 'year' && l.t !== 'thesis';
    const list = l => l.length ? l.join('') : '';
    const seme = SEM(x.s) + (x.span > 1 ? `, ${SEM(x.s + 1)}` : '') + (x.rec ? ', <b>해당 학기 수강을 특히 권함</b>' : '');
    const kind = [KIND[x.k], x.trq && `트랙 ${x.trq} 필수`, x.core && '전공을 대표하는 중심 교과목', x.many && '전공필수처럼 다수가 수강', x.isNew && '신규과목', x.en && '영어강의'].filter(Boolean);
    const M = musts(x), seq = M.some(t => /순서대로 수강하여야|선수강교과목/.test(t));
    const must = x.pre && x.pre.must && /선이수과목|반드시|학생들만이|선수강/.test(x.full || '');
    const aud = !must && x.pre && ((x.full || '').match(/[^.]*?이수한 (?:\d학년 )?학생/) || [''])[0].trim().replace(/^(본 수업에서는|이 교과목은) */, '');
    const pre1 = l => l.a.opts && l.a.opts[l.ai] ? `<button class="lk2" data-pick="${C.indexOf(l.a)}">${esc(l.a.opts[l.ai])}<small>${SEM(l.a.s)}</small></button>` : go(l.a);
    const gcr = x.opts ? (/^수학/.test(api.ti(x)) ? '수학 영역 6학점 (1·2학기에 나눠 들음)' : /^과학/.test(api.ti(x)) ? '과학 영역 8학점' : /^컴퓨팅/.test(api.ti(x)) ? '컴퓨팅 영역 6학점' : '') : '';
    const ch = chain(x), flow = ch.length > 2 ? `<h4 class="flh">이어지는 순서</h4><ol class="flw">${ch.map(y => `<li><button data-pick="${C.indexOf(y)}"${y === x ? ' aria-current="true"' : ''}><small>${SEM(y.s)}</small><span>${esc(y.opts ? [...new Set(api.R().links.filter(l => l.a === y && ch.includes(l.b)).map(l => y.opts[l.ai]).filter(Boolean))].join(', ') || api.ti(y) : api.ti(y))}</span></button></li>`).join('')}</ol>` : '';
    const teach = /교직이수자 수강 시 교직으로 인정/.test(x.band || '') ? ['교직이수자가 들으면 교직 과목으로 인정합니다.', '그 밖의 학생이 들으면 전공필수·전공선택으로 인정합니다.'] : x.band && /교직이수자만/.test(x.band) ? ['교직이수자만 들을 수 있습니다.'] : [];
    const note = (R.notice || []).filter(t => t.includes(`’${x.n}’`) || t.includes(`‘${x.n}’`));
    return `<p class="kd">${chip(x)}${kind.map(esc).join(', ')}</p><h3>${esc(api.ti(x))}</h3>${teach.map(t => `<p><b>※</b> ${esc(t)}</p>`).join('')}
    ${x.many ? '<p>전공의 기초이거나 학과 규정에 따라 졸업 전에 수강을 요구하는 전공선택입니다.</p>' : ''}${[...M, ...note].map(t => `<p><b>※</b> ${esc(full(t))}</p>`).join('')}
    ${x.opts ? `<p>${x.opts.map(esc).join('<br>')}</p><p class="mute">이 가운데 ${x.take}개를 골라 듣습니다.</p>` : ''}
    <dl class="info">${row('과목번호', x.c ? `<span class="num">${esc(x.c)}</span> <button class="cp2" data-copy="${esc(x.c)}">복사</button>${api.sugang(x).replace(/<small>가장 최근에 열린[^<]*<\/small>/, '')}` : x.k !== 'gen' && !x.opts ? '과목번호 없음' : '')}${row('학점', gcr || cr(x.cr))}${row('학기', seme)}
    ${row('선수과목', list(of(l => l.b === x && pre(l)).map(pre1)) + (of(l => l.b === x && pre(l)).length && !must && !aud ? `<small class="rc1">${seq ? '반드시 먼저' : '먼저 듣기 권장'}</small>` : ''))}${row('후수과목', list(of(l => l.a === x && pre(l)).map(l => go(l.b))))}
    ${row('통년 교과목', list(of(l => l.t === 'year').map(l => go(l.a === x ? l.b : l.a))))}${row('졸업논문', list(of(l => l.t === 'thesis').map(l => go(l.a === x ? l.b : l.a))))}
    ${row('개설 학과', esc(x.by || ''))}${row(`${R.semester} 학기`, x.off ? (api.other(x) ? '이 전공에서는 미개설. 같은 번호의 다른 학과 강의가 있습니다' : '미개설') : '')}${row('최근 열린 학기', api.opened(x))}${row('수강 제한', x.lim && (x.lim === 'block' ? `다른 과 학생은 들을 수 없음 (${esc(R.semester)} 수강편람)` : `수강신청 초반에는 정해진 전공만 신청할 수 있음 (${esc(R.semester)} 수강편람)`))}</dl>
    ${aud ? `<p><b>수강 대상</b>: ${esc(aud)}</p>` : x.pre ? `<p>${must ? '<b>먼저 들어야 함</b>' : '먼저 듣기 권장'}: ${esc(x.pre.t)}</p>` : ''}${flow}${[x.note, ...(x.more || [])].filter(t => t && !(teach.length && t.includes('교직이수자'))).map(t => `<p class="mute">※ ${esc(t)}</p>`).join('')}
    ${x.full ? `<p class="desc">${esc(x.full)}</p>` : x.k !== 'gen' && !x.opts ? '<p class="mute">이 과목은 설명이 실려 있지 않습니다. 개설하는 학과에 확인하세요.</p>' : ''}`;
  };
  const semester = q => {
    const C = api.C(), l = C.filter(x => x.s === q || (x.span > 1 && x.s === q - 1)).sort((a, b) => (a.r || 0) - (b.r || 0));
    return `<h3>${SEM(q)}</h3>${rows(l)}`;
  };
  const ST = { open: '개설', temp: '개설, 일시\u00a0제한', block: '개설, 계속\u00a0제한', closed: '미개설', old: '2년\u00a0미개설' };
  const recTable = t => {
    const R = t.rows.map(r => r.map(k => k.t.trim()));
    if (/종전규정/.test(t.title)) {
      const say = R[1][4].split(/\s(?=응용생물학 이수표준형태 \(종전규정\)(?:에 따라| 목록 내)|자연대 생명과학부를|- (?:종전|현행)규정 목록의)/);
      return more(esc(t.title), `<table class="tb1 oc"><thead><tr><th>종전규정 교과목</th><th>현행규정 대응교과목</th></tr></thead><tbody>${R.slice(2).map(r => `<tr>${[0, 2].map(i => `<td>${esc(r[i + 1])}<small class="num">${esc(r[i])}</small></td>`).join('')}</tr>`).join('')}</tbody></table>${ul(say)}`);
    }
    let g = ''; const c = R[0].indexOf('교과목번호');
    return more(esc(t.title), `<table class="tb1 oc"><thead><tr>${R[0].slice(c).map(k => `<th>${esc(k)}</th>`).join('')}</tr></thead>${R.slice(1).map(r => { const f = r.length === R[0].length, q = f ? r : [g, ...r]; g = q[0]; return `${f ? `<tbody><tr><th colspan="${q.length - 1}">${esc(g)}</th></tr>` : ''}<tr>${q.slice(c).map((k, i) => `<td${i ? '' : ' class="num"'}>${esc(k)}</td>`).join('')}</tr>`; }).join('')}</table>`);
  };
  const limits = l => ul([['open', '개설: 이번 학기에 열리고, 수강 제한이 없는 과목'], ['temp', '개설, 일시 제한: 이번 학기에 열리며, 수강신청 초반에는 정해진 학생만 신청할 수 있고 나중에 제한이 풀리는 과목'], ['block', '개설, 계속 제한: 이번 학기에 열리지만, 시간이 지나도 제한이 풀리지 않아 다른 학과 학생은 들을 수 없는 과목']].filter(k => l.some(x => x.st === k[0])).map(k => k[1]));
  const recPC = l => {
    const g = x => full(x.note || ''), any = l.some(g), cr1 = l.some(x => x.credit), n = l.length; let k = n;
    if (n > 10) { k = Math.ceil(n / 2); for (const d of [0, 1, -1, 2, -2]) if (g(l[k + d] || {}) !== g(l[k + d - 1] || {})) { k += d; break; } }   // 되도록 학과가 바뀌는 곳에서 나눈다
    const one = r => `<table class="tb1 rcp"><thead><tr>${any ? '<th>개설 학과</th>' : ''}<th>교과목번호</th><th>교과목명</th>${cr1 ? '<th>학점</th>' : ''}<th>${esc(K.edition)}</th></tr></thead><tbody>${r.map((x, i) => {
      const top = !i || g(x) !== g(r[i - 1]); let s = 1; while (r[i + s] && g(r[i + s]) === g(x)) s++;
      return `<tr class="${x.st || ''}${top ? ' rcg' : ''}">${any && top ? `<th scope="rowgroup" rowspan="${s}">${esc(g(x))}</th>` : ''}<td class="num">${esc(x.code)}${x.oldCode ? `<br>(${esc(x.oldCode)})` : ''}</td><td>${esc(x.name)}</td>${cr1 ? `<td class="num">${esc(x.credit || '')}</td>` : ''}<td>${ST[x.st] || ''}</td></tr>`; }).join('')}</tbody></table>`;
    return `<div class="rcw${k < n ? ' rcd' : ''}">${one(l.slice(0, k))}${k < n ? one(l.slice(k)) : ''}</div>`;
  };
  const words = x => flat([x.n, api.ti(x), x.c, KIND[x.k], x.k === 'req' && '전필', x.k === 'sel' && '전선', ...(x.opts || []), ...(x.parts || []), x.trq && `트랙${x.trq}`, x.en && '영어강의 영강', x.core && '중심', x.off && '미개설', x.isNew && '신규', x.by, x.band, ...(x.tags || [])].filter(Boolean).join(' '));
  const crs = q => {
    const C = api.C(), n = flat(q || ''), hit = t => !n || t.includes(n), r = co().recognized || { rows: [] };
    const major = C.filter(x => x.k !== 'gen' && hit(words(x))), gen = n ? C.filter(x => x.k === 'gen' && hit(words(x))) : [];
    const own = [1, 2, 3, 4, 5, 6, 7, 8].map(s => { const l = major.filter(x => x.s === s); return l.length ? `<div class="sx"><h4>${SEM(s)}</h4>${rows(l)}</div>` : ''; }).join('');
    const rec = r.rows.filter(x => hit(flat([x.name, x.code, x.oldCode, x.note, ST[x.st]].filter(Boolean).join(' '))));
    const O9 = n && !major.length ? D.cohorts.filter((c, i) => i !== st.ci && c.roadmaps.some(m => m.items.some(x => x.kind !== 'gen' && flat(x.name + (x.code || '')).includes(n)))).map(c => c.label) : [];
    const other9 = O9.length ? `<p class="ask">${esc(O9.join(', '))} 로드맵에는 있는 과목입니다. 위의 학번 칸에서 바꾸면 볼 수 있습니다.</p>` : '';
    const found = n ? `<p class="cnt" role="status">${major.length + gen.length + rec.length ? `찾은 과목: 전공 ${major.length}개${gen.length ? `, 교양 ${gen.length}개` : ''}${r.rows.length ? `, 타 전공 인정 ${rec.length}개` : ''}` : '찾는 과목이 없습니다. 과목 이름의 일부나 과목번호로 다시 찾아보세요.'}</p>${other9}` : '';
    const none = !r.rows.length && !(r.tables || []).length;   // 목록이 없는 전공(산림환경, 스마트시스템)도 메뉴는 같게 두고, 없다고 알려 준다 (2026-12-28 사용자)
    const T9 = !n && CM.tips?.majors[D.id], tip = T9 ? `<section class="rq t9"><h3>${esc(by(D.id).short)} 선배들의 꿀팁</h3>${[['전공', T9.a], ['조언', T9.b]].map(([t, l]) => `<h4>${t}</h4><ul class="t">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}<p class="src">출처: ${esc(CM.tips.src)}</p></section>` : '';   // 켜는 곳: data/tips_majors.json
    return `<h2 class="vh1">과목정보</h2>${`<div class="jp tg2 crt${n ? ' q' : ''}" role="group" aria-label="볼 목록">${['전공 과목', '타 전공 인정교과목'].map((t, i) => `<button data-jp="${i}" aria-pressed="${(window.CRT || 0) === i}">${t}</button>`).join('')}</div>`}<div class="crw"${!n ? ` data-crs="${window.CRT || 0}"` : ''}>${found}<section class="rq" data-sec="0"><h3>전공 과목</h3>${own ? `<div class="sxs">${own}</div>` : '<p>찾는 전공 과목이 없습니다.</p>'}</section>
    ${gen.length ? `<section class="rq" data-sec="0"><h3>교양 과목</h3><div class="sxs"><div class="sx">${rows(gen)}</div></div></section>` : ''}<section class="rq" data-sec="1"><h3>타 전공 전공선택 인정교과목</h3>${none ? '<p>이 전공은 안내된 인정교과목 목록이 없습니다. 학과 사무실에서 확인하세요.</p>' : ''}${limits(rec)}${rec.length ? window.PCP ? recPC(rec) : `<table class="tb1 rc"><tbody>${rec.map(x => `<tr class="${x.st || ''}"><td class="num">${esc(x.code)}${x.oldCode ? `<br>(${esc(x.oldCode)})` : ''}</td><td><b>${esc(x.name)}</b><small>${[x.credit ? `${esc(x.credit.split('-')[0])}학점` : '학점 정보 없음', x.note && esc(full(x.note))].filter(Boolean).join(', ')}</small></td><td class="n">${ST[x.st] || ''}</td></tr>`).join('')}</tbody></table>` : r.rows.length ? '<p>찾는 인정교과목이 없습니다.</p>' : ''}${n ? '' : (r.tables || []).map(recTable).join('')}${ul(r.notes || [])}</section></div>${tip}`;
  };

  if (!window.CRTL) { window.CRTL = 1; window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.crt [data-jp]'); if (!b || (window.PCP && innerWidth > 900)) return;
    e.stopImmediatePropagation(); window.CRT = +b.dataset.jp;
    b.parentNode.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
    const w = document.querySelector('.cr1 .crw'); if (w && w.dataset.crs !== undefined) w.dataset.crs = window.CRT;
  }, true); }
  return { course, semester, crs };
};
