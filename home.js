// 공통이수규정: 책자 2부의 여섯 갈래를 그대로 따르고, 그 안을 내용별로 나눈다. 첫 화면과 전공 화면이 함께 쓴다.
// mine: 전공 화면에서 부르면 그 전공(과 최근 본 전공)의 줄과 표만 먼저 보여 준다
window.RULES=(D,M,mine)=>{
 const R=D.rules,L=D.liberal,E=L.english,F=L.foreign,esc=t=>String(t??'').replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`),by=i=>M.find(m=>m.id===i),sn=x=>esc(x.name.replace(/전공$/,'')),nm=x=>`<a href="${x.id}.html">${sn(x)}</a>`;
 const ul=l=>`<ul class="t">${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,src=l=>`<p class="src">출처: ${l.map(k=>{const s=D.sources[k];return s.u?`<a href="${esc(s.u)}">${esc(s.t)}</a>`:esc(s.t)}).join(', ')}${l.some(k=>D.sources[k].u)?` (${esc(D.checked.replace(/-/g,'. '))} 확인)`:''}</p>`;
 const c=R.credit,m=R.multi,a=R.areas,s=R.shared,o=R.official,off=i=>{const r=o.rows[i];return `<p>${esc(r.d)}</p><p>${esc(o.lead)}</p><p><a class="go" href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.n)} 원문 보기</a></p>`};
 const lt=(t,k,op)=>`<details${op?' open':''}><summary>${k==='new'?'2025학번 이후':'2024학번 이전'}, 교양 ${t.total}학점</summary><table class="lt"><tbody>${t.rows.map(r=>`<tr><th>${esc(r[0])}</th><td class="n">${r[1]}학점</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>${src([t.src])}</details>`;
 const t2=(l,h)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map((x,i)=>`<td class="${i!==1?'n':''}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const cr=l=>`<table class="crt"><thead><tr><th>전공</th><th>단일전공</th><th>병행</th><th>복수전공</th><th>부전공</th></tr></thead><tbody>${l.map(x=>`<tr${mine&&x.id===mine[0]?' class="me"':''}><td>${mine&&x.id===mine[0]?sn(x):nm(x)}</td>${x.cr.map(n=>`<td class="n">${esc(n)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const W=M.filter(x=>x.cr),my=mine?mine.map(i=>W.find(x=>x.id===i)).filter(Boolean):[],rest=W.filter(x=>!my.includes(x)),kin=i=>L.major[i]||'sci';
 const tb=k=>`<h5>${esc(L.names[k])}</h5>`+`<p>${M.filter(x=>kin(x.id)===k).map(nm).join(', ')}</p>`+Object.keys(L.tables[k]).map(q=>lt(L.tables[k][q],q,q==='new')).join('');
 const lib=()=>{const ks=Object.keys(L.tables);if(!mine)return '<p>계열에 따라 표가 다릅니다. 본인 전공이 적힌 표를 보세요.</p>'+ks.map(tb).join('');const k=kin(mine[0]),T=L.tables[k];return `<h5>${sn(by(mine[0]))}: ${esc(L.names[k])}</h5>${Object.keys(T).map(q=>lt(T[q],q,q==='new')).join('')}<details><summary>다른 계열의 표</summary>${ks.filter(x=>x!==k).map(tb).join('')}</details>`};
 const G=[
 ['Ⅰ. 서울대학교학칙',[['law','졸업 평점, 신청 학점, 재학 기간',()=>off(0)]]],
 ['Ⅱ. 교과과정해설',[
  ['credit',c.title,()=>(my.length?cr(my)+(rest.length?`<details><summary>다른 전공 ${rest.length}개의 학점</summary>${cr(rest)}</details>`:''):cr(W))+`<p class="mute" style="margin-top:10px">표의 숫자는 각 전공 사무실이 검토한 전공로드맵의 값이며, 학번이나 진입 연도에 따라 다른 경우 가장 최근 기준을 적었습니다. 전공필수와 전공선택으로 나눈 학점은 각 전공 화면에 있습니다.</p>${ul(c.lines)}${src(c.src)}`],
  ['liberal',L.title,()=>lib()+`<p class="mute" style="margin-top:14px">${esc(L.note)}</p>`],
  ['english','영어 시작 과목',()=>`<p>${esc(E.lead)}</p><table class="lt"><thead><tr><th>교과목</th><th>TEPS</th></tr></thead><tbody>${E.rows.map(r=>`<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table><div style="height:10px"></div>${ul(E.notes)}${src([E.src])}`],
  ['foreign',F.title,()=>`<p>${esc(F.text)}</p>${ul([...Object.entries(F.more),...Object.entries(F.none)].map(([k,t])=>`${by(k).name}: ${t}`))}${src([F.src])}`],
  ['areas',a.title,()=>`<p>${esc(a.lead)}</p>${a.groups.map(g=>`<h5>${esc(g.n)}</h5><p>${esc(g.lead)}</p><dl>${g.rows.map(r=>`<dt>${esc(r.n)}</dt><dd>${esc(r.d)}<details><summary>세부 영역 ${r.sub.length}개: ${esc(r.sub.map(x=>x[0]).join(', '))}</summary><dl>${r.sub.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></details></dd>`).join('')}</dl>`).join('')}${src(a.src)}`],
  ['tips',L.tips.title,()=>`<p><b>Q. ${esc(L.tips.q)}</b></p><dl>${L.tips.rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><p class="src">출처: ${esc(L.tips.src)}</p>`]]],
 ['Ⅲ. 농업생명과학대학공통과목, 전공탐색과목',[['shared','공통과목, 전공탐색과목',()=>`<p>${esc(s.lead)}</p><h5>전공탐색과목</h5>${t2(s.explore,['교과목번호','교과목명','학점','성적부여형태','타학과 수강'])}<h5>농생대 공통과목</h5>${t2(s.common,['교과목번호','교과목명','학점'])}<details><summary>폐지된 공통과목 ${s.closed.length}개</summary>${t2(s.closed,['교과목번호','교과목명','학점'])}</details>${src(s.src)}`]]],
 ['Ⅳ. 농업생명과학대학전공배정',[['assign','전공을 정하는 자격, 시기, 순위',()=>off(1)]]],
 ['Ⅴ. 전공이수제도',[['multi','복수전공, 부전공, 연합전공, 연계전공, 학생설계전공',()=>`<table class="st"><thead><tr><th>방법</th><th>학점</th><th>내용</th><th>중복 인정</th><th>신청 자격</th></tr></thead><tbody>${m.rows.map(r=>`<tr><th>${esc(r.n)}</th><td data-l="학점" class="n">${esc(r.cr)}</td><td>${esc(r.what)}</td><td data-l="중복 인정">${esc(r.dup)}</td><td data-l="신청 자격">${esc(r.who||'')}</td></tr>`).join('')}</tbody></table><div style="height:10px"></div>${ul(m.lines)}${src(m.src)}`]]],
 ['Ⅵ. 농업생명과학대학학사학위논문',[['thesis','지도교수, 제출 자격, 졸업시험',()=>off(2)]]]];
 return {G,html:()=>`<div class="ru"><p class="law">학생회가 정리한 안내입니다. 효력은 <a href="http://rule.snu.ac.kr/index.jsp">서울대학교 학칙</a>과 각 전공 학사내규에 있으니, 졸업 전에 학과 사무실에서 꼭 확인하세요.</p><div class="rg"><aside aria-label="공통이수규정 목록">${G.map(([g,l])=>`<h3>${esc(g)}</h3>${l.map(x=>`<button type="button" data-ru="${x[0]}">${esc(x[1])}</button>`).join('')}`).join('')}</aside><div class="rb">${G.map(([g,l])=>`<h3>${esc(g)}</h3>${l.map(x=>`<section class="ri" id="rules-${x[0]}"><button type="button" data-ru="${x[0]}" aria-expanded="false">${esc(x[1])}</button><div><h4>${esc(x[1])}</h4>${x[2]()}</div></section>`).join('')}`).join('')}</div></div></div>`,
 // 목록에서 고르면 하나만 편다. 넓은 화면은 늘 하나가 보이고, 휴대폰은 다시 누르면 접힌다
 wire(root,said){const wide=matchMedia('(min-width:901px)'),old={official:'law'};let cur='';
  const show=(k,scroll)=>{k=old[k]||k;const e=k&&root.querySelector('#rules-'+k);if(k&&!e)return false;cur=k||'';for(const i of root.querySelectorAll('.ri')){const on=i===e;i.classList.toggle('on',on);i.firstElementChild.setAttribute('aria-expanded',on)}for(const b of root.querySelectorAll('aside button'))b.dataset.ru===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');if(scroll&&e)(wide.matches?root:e).scrollIntoView({block:'start',behavior:'instant'});return true};
  const fix=()=>{if(wide.matches&&!cur)show('credit')};wide.addEventListener('change',fix);fix();
  root.addEventListener('click',e=>{const b=e.target.closest('[data-ru]');if(!b)return;const k=b.dataset.ru,shut=!wide.matches&&cur===k,y=b.getBoundingClientRect().top;show(shut?'':k);if(wide.matches){if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start',behavior:'instant'})}else scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});said&&said(shut?'':k)});
  return show}}};
// 최근 본 전공 두 개를 이 기기에 기억한다. 자리는 그대로 두고 덜 최근 것만 바꾼다
window.MINE=id=>{try{const L=localStorage,l=(L.getItem('roadmap:my')||'').split(',').filter(Boolean).slice(0,2);if(id){if(!l.includes(id)){if(l.length<2)l.push(id);else l[l[0]===L.getItem('roadmap:last')?1:0]=id}L.setItem('roadmap:my',l.join(','));L.setItem('roadmap:last',id)}return l}catch{return id?[id]:[]}};


(async()=>{
const el=document.getElementById('data'),K=el?JSON.parse(el.textContent):null,$=i=>document.getElementById(i);
if(!K){$('v').innerHTML='<p>화면을 불러오지 못했습니다. 새로고침해 주세요.</p>';return}
const {common:D,majors:M}=K,RU=RULES(D,M),esc=t=>String(t??'').replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`),by=i=>M.find(m=>m.id===i);
const p=l=>l.map(t=>`<p>${esc(t)}</p>`).join(''),ul=l=>`<ul class="t">${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
const src=l=>`<p class="src">출처: ${l.map(k=>{const s=D.sources[k];return s.u?`<a href="${esc(s.u)}">${esc(s.t)}</a>`:esc(s.t)}).join(', ')}${l.some(k=>D.sources[k].u)?` (${esc(D.checked.replace(/-/g,'. '))} 확인)`:''}</p>`;
$('org').innerHTML=`${esc(D.publisher)}<span>${esc(D.edition)}</span>`;$('ttl').textContent=D.title;
const list=q=>{q=q.trim().toLowerCase().replace(/\s/g,'');const has=t=>t.toLowerCase().replace(/\s/g,'').includes(q);
 const h=D.depts.map(d=>{const l=d.majors.map(by).map(m=>{const me=!q||has(m.name)||has(m.short)||has(d.name),c=q&&q.length>1?m.names.filter(n=>has(n[0])):[];return me||c.length?`<div class="mw"><a class="m" href="${m.id}.html"><span><b>${esc(m.name)}</b><small>${esc(m.short)}</small></span></a>${c.length?`<ul class="hits">${c.slice(0,3).map(n=>`<li>${n[2]?`<span>${esc(n[0])}</span>${n[2].map(o=>`<a href="${m.id}.html?c=${o[0]}&k=${encodeURIComponent(n[0])}">${esc(o[1])} (${o[2]})</a>`).join('')}`:`<a href="${m.id}.html?k=${encodeURIComponent(n[0])}">${esc(n[0])} (${n[1]})</a>`}</li>`).join('')}${c.length>3?`<li class="mute">외 ${c.length-3}과목</li>`:''}</ul>`:''}</div>`:''}).join('');return l&&`<section class="d"><h2>${esc(d.name)}</h2>${l}</section>`}).join('');
 return h||'<p>찾는 전공이나 과목이 없습니다. 줄임말(예: 바소공)이나 과목 이름의 일부로 찾아 보세요.</p>'};
const V={
home(){const my=MINE().map(by).filter(Boolean);return `${my.length?`<div class="my"><span>최근 본 전공</span>${my.map(m=>`<a href="${m.id}.html">${esc(m.name)}</a>`).join('')}</div>`:''}<div class="fd"><input id="q" type="search" placeholder="전공 및 과목명으로 검색" aria-label="전공 및 과목명으로 검색"><label class="yr">내 학번 <select id="yr"><option value="">선택 안 함</option>${(n=>Array.from({length:n-2018},(_,i)=>n-i))(+D.edition.slice(0,4)).map(y=>`<option value="${y}">${y}학번${y===2019?' 이전':''}</option>`).join('')}</select></label></div>
 <div class="ds" id="ls" aria-live="polite">${list('')}</div><p class="news"><b>${esc(D.about.history[0][0])} 개정판</b> ${esc(D.home.news)}</p>`},
rules:()=>RU.html(),
about(){const a=D.about;return `<div class="ab"><section class="sec"><h2>인사말</h2><div class="tw">${p(a.greeting)}</div></section>
 <section class="sec"><h2>서울대학교 농업생명과학대학</h2><div class="ph">${a.photos.map(x=>`<img src="${esc(x[0])}" alt="${esc(x[1])}" width="1080" height="720" loading="lazy">`).join('')}</div><p class="mute">${esc(a.place)} (${esc(a.photoBy)})</p><div class="tw">${p(a.college)}</div><ul class="dp">${D.depts.map(d=>`<li><b>${esc(d.name)}</b>${d.majors.length>1||by(d.majors[0]).name!==d.name?`: ${d.majors.map(i=>`<a href="${i}.html">${esc(by(i).name)}</a>`).join(', ')}`:''}</li>`).join('')}</ul><p class="lk">${D.home.links.map(l=>`<a href="${esc(l.u)}">${esc(l.t)}</a>`).join('')}</p></section>
 <section class="sec"><h2>유의사항</h2>${ul(D.majorNotes)}</section>
 <section class="sec"><h2>문의</h2><p>${esc(a.contactLead)}</p><p><a href="mailto:${esc(D.contact)}">${esc(D.contact)}</a></p></section>
 <section class="sec"><h2>개정 내용</h2>${(h=>`<p><b>${h[0][0]} 개정판</b><br>${esc(h[0][1])}</p><details><summary>지난 개정판 ${h.length-1}개 보기</summary><table>${h.slice(1).map(r=>`<tr><td class="n">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></details>`)(a.history)}</section>
 <section class="sec"><h2>감사의 말</h2><p>${esc(a.thanks)}</p></section></div>`}};
// 펼침 목록: 여섯 갈래를 세 칸에 나눠 담는다
$('dd').innerHTML=`<div class="w">${[[0,2],[1],[3,4,5]].map(l=>`<div>${l.map(i=>RU.G[i]).map(([g,x])=>`<div class="c"><h3>${esc(g)}</h3>${x.map(y=>`<a href="#rules-${y[0]}">${esc(y[1])}</a>`).join('')}</div>`).join('')}</div>`).join('')}</div>`;
{const m=document.querySelector('.mn');m.addEventListener('click',e=>{if(e.target.closest('a')){m.classList.add('shut');document.activeElement.blur()}});m.addEventListener('mouseleave',()=>m.classList.remove('shut'));m.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))m.classList.remove('shut')});m.addEventListener('keydown',e=>{if(e.key==='Escape'){m.classList.add('shut');m.firstElementChild.focus()}})}
{const n=document.querySelector('body>nav'),h=()=>document.documentElement.style.setProperty('--nav',n.offsetHeight+'px');h();addEventListener('resize',h)}
let ruShow;
// 내려온 자리와 찾던 말을 화면마다 기억해, 전공을 보고 돌아오면 그 자리로 되돌린다
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('roadmap:'+k));sessionStorage.setItem('roadmap:'+k,JSON.stringify(v))}catch{return null}};
const pos=mem('pos')||{};let cur='home',fresh=0;
const put=k=>{const y=pos[k]||0;scrollTo({top:y,behavior:'instant'});return y};
const show=first=>{const old=$('v').dataset.k,h=location.hash.slice(1),k=V[h.split('-')[0]]?h.split('-')[0]:'home';if($('v').dataset.k!==k){$('v').innerHTML=V[k]();$('v').dataset.k=cur=k;document.querySelectorAll('nav .w>a,.mn>a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.title=(k==='home'?'':document.querySelector('nav [aria-current]').textContent+', ')+D.title;
  if(k==='rules')ruShow=RU.wire(document.querySelector('.ru'),x=>{try{history.replaceState(null,'','#rules'+(x?'-'+x:''))}catch{}});if(k==='home'){$('q').oninput=e=>{pos.q=e.target.value;$('ls').innerHTML=list(pos.q)};if(pos.q&&(!first||again)){$('q').value=pos.q;$('ls').innerHTML=list(pos.q)}try{const L=localStorage,y=$('yr');y.value=L.getItem('roadmap:yr')||'';y.onchange=()=>{Object.keys(L).filter(k=>/^roadmap:(c:|lib)/.test(k)).forEach(k=>L.removeItem(k));y.value?L.setItem('roadmap:yr',y.value):L.removeItem('roadmap:yr')}}catch{$('yr').parentNode.hidden=true}}if(!first)$('v').focus({preventScroll:true})}
 const t=k==='rules'&&h.includes('-')&&ruShow(h.slice(6),false)&&$(h);if(first?again:old!==k&&!fresh)put(k);else if(t){if(matchMedia('(max-width:900px)').matches)t.scrollIntoView();else scrollTo(0,0)}else first||scrollTo(0,0);fresh=0};
let dt=[];addEventListener('beforeprint',()=>{dt=[...document.querySelectorAll('details:not([open])')];dt.forEach(d=>d.open=true)});addEventListener('afterprint',()=>dt.forEach(d=>d.open=false));
const nt=performance.getEntriesByType('navigation')[0],again=mem('back')===1||!!nt&&nt.type!=='navigate';mem('back',0);
try{history.scrollRestoration='manual'}catch{}
addEventListener('hashchange',()=>show());
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash!==location.hash)fresh=1});
show(true);
// 글꼴이 늦게 들어와 줄 높이가 달라지면 한 번 더 맞춘다. 그 사이 손을 댔으면 그대로 둔다
if(again){let hand=0;for(const t of['wheel','touchstart','keydown','pointerdown'])addEventListener(t,()=>hand=1,{once:true,passive:true});const k=cur,y=pos[k];document.fonts.ready.then(()=>{if(!hand&&cur===k&&y){pos[k]=y;put(k)}})}
const up=$('up'),see=()=>{pos[cur]=Math.round(scrollY);up.hidden=scrollY<120};
addEventListener('scroll',see,{passive:true});addEventListener('pagehide',()=>mem('pos',pos));addEventListener('visibilitychange',()=>document.hidden&&mem('pos',pos));see();
up.onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});$('v').focus({preventScroll:true})}})();
