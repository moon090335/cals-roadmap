window.PART_RUL = U => {
  const { CM, api, K, LAW, live, esc, by, D, st, co, SEM, KIND, full, nb, ul, more, law } = U;
  const G = RULES(K, CM.majors).G;   // 보고 있는 전공에 따라 달라지지 않게: 어느 화면에서 열어도 같은 내용 (2026-12-29 사용자 「이 기능 빼고 다시 깔끔하게」)
  const grades = '<table class="tb1 gr"><tbody><tr><th>등급</th><td>A+</td><td>A0</td><td>A-</td><td>B+</td><td>B0</td><td>B-</td></tr><tr><th>평점</th><td>4.3</td><td>4.0</td><td>3.7</td><td>3.3</td><td>3.0</td><td>2.7</td></tr></tbody><tbody><tr><th>등급</th><td>C+</td><td>C0</td><td>C-</td><td>D+</td><td>D0</td><td>D-</td></tr><tr><th>평점</th><td>2.3</td><td>2.0</td><td>1.7</td><td>1.3</td><td>1.0</td><td>0.7</td></tr></tbody><tbody><tr><th>등급</th><td>F</td><td colspan="5"></td></tr><tr><th>평점</th><td>0</td><td colspan="5"></td></tr></tbody></table>';
  const art = a => more(`제${a.n}조 ${esc(a.t)}${a.new ? '<em class="nw1">최근 바뀐 조문</em>' : ''}`, `${a.p.map(t => t === '[[등급표]]' ? grades : `<p class="${/^\d+\./.test(t) ? 'ho' : ''}">${esc(t).replace(/([가-힣]{4,}[·・])(?=[가-힣]{2})/g, '$1<wbr>')}</p>`).join('')}${a.cut ? '<p class="mute">대학원 과정 등 학사과정과 관계없는 항은 뺐습니다.</p>' : ''}`);
  const src = `<p class="src">출처: <a href="${LAW.u}" target="_blank" rel="noopener">서울대학교 학칙</a> ${LAW.no}, ${LAW.date.replace(/-0?/g, '. ')}. 일부개정 (${LAW.checked.replace(/-0?/g, '. ')}. 확인).</p>`;
  G[0] = ['Ⅰ. 서울대학교학칙', LAW.g.map(g => [g.id, g.t, () => g.a.map(art).join('') + src])];
  const R = CM.reg, day = R.checked.replace(/-0?/g, '. '), S9 = K.sources, from = (l, x = '') => `<p class="src">출처: ${l.map(k => `<a href="${esc(S9[k].u)}" target="_blank" rel="noopener">${esc(S9[k].t)}</a>`).join(', ')}${x} (${day}. 확인)</p>`, folds = l => l.map(a => more(esc(a.t), a.p.map(t => t === '[[등급표]]' ? grades : `<p class="${/^(\d+\.|- )/.test(t) ? 'ho' : ''}">${esc(t)}</p>`).join(''))).join('');
  const own9 = (i, when) => `<p class="src">출처: <a href="${esc(K.rules.official.rows[i].u)}" target="_blank" rel="noopener">${esc(K.rules.official.rows[i].n)}</a>, 농생대 누리집에 올라 있는 판 (${when}, ${day}. 확인)</p>`, tab = (h, l) => `<table class="lt"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>`;
  { const l = G[1][1], at = k => l.findIndex(x => x[0] === k), before = (h, x) => { const i = h.lastIndexOf('<p class="src">'); return h.slice(0, i) + x + h.slice(i); };
    const e = l[at('english')], e0 = e[2]; e[1] = '영어 과목 이수, 재수강'; e[2] = () => before(e0(), `${more('2014~2023학번의 점수 기준', tab(['교과목', 'New TEPS'], R.english.old))}${folds(R.english.arts)}`) + from(['bk26']);
    l.splice(at('tips') < 0 ? l.length : at('tips'), 0, ['major', '전공과목 이수', () => folds(R.major) + from(['exp'])], ['grade', '성적등급과 평점, 재이수', () => folds(R.grade) + from(['exp'])], ['code', '교과목 번호와 학점 읽는 법', () => folds(R.code) + from(['exp'])]);
    l.unshift(['basis', '교과과정 편성과 교과목 구분', () => folds(R.basis) + from(['exp'])]); }
  G.forEach(g => g[1].forEach(x => { if (x[0] === 'assign') { x[1] = '교과과정상 전공배정에 관한 규정'; x[2] = () => folds(R.assign) + own9(1, '2019. 5. 3. 개정'); } if (x[0] === 'thesis') { x[1] = '학사 학위논문심사에 관한 시행지침'; x[2] = () => folds(R.thesis) + more('별표 1. 학위논문을 대신하는 방법', tab(['구분', '학과(부)'], R.after)) + own9(2, '2011. 6. 9. 제정'); } }));
  G.forEach(g => { g[0] = g[0].replace(/(농업생명과학대학)(?=[가-힣])/, '$1 '); g[1] = g[1].map(x => x[1] === '선배들에게 묻다' ? [x[0], '선배들에게 묻다 (재학생 설문)', ...x.slice(2)] : x); });
  const ways = K.rules.multi, way = r => `<section><h3>${esc(r.n)}<small>${esc(r.cr.replace(/^(\d+) /, '$1학점 '))}</small></h3><dl>${[['내용', r.what], ['중복 인정', r.dup], ['신청 자격', r.who]].filter(x => x[1]).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>`;
  G.forEach(g => g[1].forEach(x => { if (x[0] === 'multi') { const old = x[2]; x[2] = () => { const h = old(), i = h.indexOf('<table class="st">'), j = h.indexOf('</table>', i) + 8; return h.slice(0, i) + `<div class="ways">${ways.rows.map(way).join('')}</div>` + h.slice(j) + more('단일전공(심화)으로 이수할 때', R.multi.single.map(t => `<p>${esc(t)}</p>`).join('') + '<p>농생대 각 전공의 단일전공 학점은 전공마다 졸업요건에 있습니다.</p>') + more('학생설계전공의 교과과정', R.multi.design.map(t => `<p class="${/^\d\./.test(t) ? 'ho' : ''}">${esc(t)}</p>`).join('')) + R.multi.kinds.map(([k, l]) => more(`${k} ${l.length}개`, tab(['전공', '주관'], l))).join('') + more('졸업증서와 재학연한', R.multi.notes.map(t => `<p>${esc(t)}</p>`).join('')) + from(['snu']); }; } }));
  K.rules.areas.lead = K.rules.areas.lead.replace('은 아래 ', '은 ');   // 이 화면에서는 아래가 아니라 목록에 있다
  G.forEach(g => g[1].forEach(x => { const h = x[2]; x[2] = () => h().replace('전공별 이수학점은 위의 표에 있습니다.', '전공별 이수학점은 각 전공의 졸업요건에 있습니다.'); }));
  const ruleOf = k => { for (const [g, l] of G) for (const x of l) if (x[0] === k) return { g, t: x[1], h: x[2] }; };

  const NB = '\u00a0', DET = /(^|[\s「『(])(본|각|약|총|그|타|이|매|과) (?=\S)/g;
  const easy = t => String(t ?? '').replace(/(\S) 수 (?=[있없])/g, `$1${NB}수${NB}`).replace(/(할) (?=만한)/g, `$1${NB}`).replace(/(뿐만) (?=아니라)/g, `$1${NB}`).replace(/(와) (?=닿)/g, `$1${NB}`).replace(/(전) (?=세계)/g, `$1${NB}`)
    .replace(DET, `$1$2${NB}`).replace(DET, `$1$2${NB}`).replace(/ 등(?=[ 의에])/g, `${NB}등`).replace(/(^|[^가-힣])([가-힣]{1,3}) 및 /g, `$1$2${NB}및${NB}`).replace(/ 및 /g, ` 및${NB}`).replace(/(\S)&(?=\S)/g, '$1\u2060&\u2060').replace(/([.] )([가-힣]{1,3},?) /g, `$1$2${NB}`).replace(/(\d)-(?=\d+동)/g, '$1\u2060-\u2060');
  const A = K.about, p = l => l.map(t => `<p>${esc(easy(t))}</p>`).join('');
  const hi = A.greeting[0].match(/^(.*?!)\s*(.*)$/) || [0, '', A.greeting[0]];
  const about = [
    ['인사말', `${hi[1] ? `<strong class="hi0">${esc(hi[1]).replace(', ', ',<br>')}</strong>` : ''}<div class="cols">${p([hi[2], ...A.greeting.slice(1)])}</div>`],
    ...(K.majorNotes.length ? [['유의사항', `<div class="cols">${ul(K.majorNotes)}</div>`]] : []),   // 인사말과 같은 문장뿐이라 뺌 (2026-12-29 사용자). 자료에 다시 적으면 나온다
    ['서울대학교 농업생명과학대학', `<div class="ph">${A.photos.map(x => `<img src="${esc(x[0])}" alt="${esc(x[1])}" width="1080" height="720" loading="lazy" decoding="async">`).join('')}</div><p class="mute">${esc(A.place)} (${esc(A.photoBy)})</p><div class="tw cols">${p(A.college)}</div><p class="ls">${K.home.links.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('')}</p>`],
    ['개정 내용', `<p><b>${esc(A.history[0][0])} 개정판</b><br>${esc(easy(A.history[0][1]))}</p>${more(`지난 개정판 ${A.history.length - 1}개`, `<table class="tb1"><tbody>${A.history.slice(1).map(r => `<tr><th>${esc(r[0])}</th><td>${esc(easy(r[1]))}</td></tr>`).join('')}</tbody></table>`)}`],
    ['감사의 말', p([].concat(A.thanks))],
    ['문의', `<p>${esc(easy(A.contactLead))}</p><p><a class="ml" href="mailto:${esc(K.contact)}">${esc(K.contact)}</a></p>`]];   // 「만든 사람들」 칸은 뺌: 이름을 싣지 않기로 함 (2026-12-29 사용자). 단체 이름은 전체 인쇄 끝에만

  return { G, ruleOf, about };
};
