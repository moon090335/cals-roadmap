
(async()=>{
const el=document.getElementById('data'),K=el?JSON.parse(el.textContent):null,$=i=>document.getElementById(i);
if(!K){$('v').innerHTML='<p>화면을 불러오지 못했습니다. 새로고침해 주세요.</p>';return}
const {common:D,majors:M}=K,R=D.rules,esc=t=>String(t??'').replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`),by=i=>M.find(m=>m.id===i),kd={req:'전공필수',sel:'전공선택',gen:'교양',teach:'교직'};
const p=l=>l.map(t=>`<p>${esc(t)}</p>`).join(''),ul=l=>`<ul class="t">${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
const src=l=>`<p class="src">출처: ${l.map(k=>{const s=D.sources[k];return s.u?`<a href="${esc(s.u)}">${esc(s.t)}</a>`:esc(s.t)}).join(', ')}${l.some(k=>D.sources[k].u)?` (${esc(D.checked.replace(/-/g,'. '))} 확인)`:''}</p>`;
$('org').innerHTML=`${esc(D.publisher)}<span>${esc(D.edition)}</span>`;$('ttl').textContent=D.title;
const fp=m=>`<span class="fp" role="img" aria-label="학기별 과목 수 ${m.sem.map(s=>s.length).join(', ')}">${m.sem.map(s=>`<u>${s.map(k=>`<i class="${k}"></i>`).join('')}</u>`).join('')}</span>`;
const list=q=>{q=q.trim().toLowerCase().replace(/\s/g,'');const has=t=>t.toLowerCase().replace(/\s/g,'').includes(q);
 const h=D.depts.map(d=>{const l=d.majors.map(by).map(m=>{const me=!q||has(m.name)||has(m.short)||has(d.name),c=q&&q.length>1?m.names.filter(n=>has(n[0])):[];return me||c.length?`<div class="mw"><a class="m" href="${m.id}.html"><span><b>${esc(m.name)}</b><small>${esc(m.short)}</small></span>${fp(m)}</a>${c.length?`<ul class="hits">${c.slice(0,3).map(n=>`<li>${n[2]?`<span>${esc(n[0])}</span>${n[2].map(o=>`<a href="${m.id}.html?c=${o[0]}&k=${encodeURIComponent(n[0])}">${esc(o[1])} (${o[2]})</a>`).join('')}`:`<a href="${m.id}.html?k=${encodeURIComponent(n[0])}">${esc(n[0])} (${n[1]})</a>`}</li>`).join('')}${c.length>3?`<li class="mute">외 ${c.length-3}과목</li>`:''}</ul>`:''}</div>`:''}).join('');return l&&`<section class="d"><h2>${esc(d.name)}</h2>${l}</section>`}).join('');
 return h||'<p>찾는 전공이나 과목이 없습니다. 줄임말(예: 바소공)이나 과목 이름의 일부로 찾아 보세요.</p>'};
const V={
home(){return `<p class="lead">${esc(D.home.lead)}</p><input id="q" type="search" placeholder="전공이나 과목 이름으로 찾기" aria-label="전공이나 과목 이름으로 찾기"><label class="yr">내 학번 <select id="yr"><option value="">선택 안 함</option>${(n=>Array.from({length:n-2018},(_,i)=>n-i))(+D.edition.slice(0,4)).map(y=>`<option value="${y}">${y}학번${y===2019?' 이전':''}</option>`).join('')}</select></label>
 <ul class="key"><li>막대는 1학년 1학기부터 여덟 학기, 칸 하나는 과목 하나</li>${['req','sel','gen','teach'].map(k=>`<li><i class="${k}"></i>${kd[k]}</li>`).join('')}</ul>
 <div class="ds" id="ls" aria-live="polite">${list('')}</div><p class="news"><b>${esc(D.about.history[0][0])} 개정판</b> ${esc(D.home.news)}</p>
 <div class="foot"><h2>농업생명과학대학</h2>${p(D.home.about)}<p>${D.home.links.map(l=>`<a href="${esc(l.u)}">${esc(l.t)}</a>`).join(', ')}</p></div>`},
rules(){const c=R.credit,m=R.multi,a=R.areas,s=R.shared,o=R.official,L=D.liberal,E=L.english,F=L.foreign,S=[['credit',c.title],['multi',m.title],['areas',a.title],['liberal',L.title],['english','영어 시작 과목'],['foreign',F.title],['shared',s.title],['official',o.title],['tips',L.tips.title]];
 const nm=x=>`<a href="${x.id}.html">${esc(x.name.replace(/전공$/,''))}</a>`,lt=(t,k)=>`<details${k==='new'?' open':''}><summary>${k==='new'?'2025학번 이후':'2024학번 이전'}, 교양 ${t.total}학점</summary><table class="lt"><tbody>${t.rows.map(r=>`<tr><th>${esc(r[0])}</th><td class="n">${r[1]}학점</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>${src([t.src])}</details>`;
 const t2=(l,h)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map((x,i)=>i?`<td class="${i>1?'n':''}">${esc(x)}</td>`:`<td class="n">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 return `<p class="law">학생회가 정리한 안내입니다. 효력은 <a href="http://rule.snu.ac.kr/index.jsp">서울대학교 학칙</a>과 각 전공 학사내규에 있으니, 졸업 전에 학과 사무실에서 꼭 확인하세요.</p><ul class="jump">${S.map(x=>`<li><a href="#rules-${x[0]}">${esc(x[1])}</a></li>`).join('')}</ul>
 <section class="sec" id="rules-credit"><h2>${esc(c.title)}</h2>${ul(c.lines)}<table id="cr"><thead><tr><th>전공</th><th>단일전공</th><th>병행</th><th>복수전공</th><th>부전공</th></tr></thead><tbody>${M.filter(x=>x.cr).map(x=>`<tr><td><a href="${x.id}.html">${esc(x.name.replace(/전공$/,''))}</a></td>${x.cr.map(n=>`<td class="n">${esc(n)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="mute">표의 숫자는 각 전공 사무실이 검토한 전공로드맵의 값이며, 학번이나 진입 연도에 따라 다른 경우 가장 최근 기준을 적었습니다. 전공필수와 전공선택으로 나눈 학점은 각 전공 화면에 있습니다.</p>${src(c.src)}</section>
 <section class="sec" id="rules-multi"><h2>${esc(m.title)}</h2><table class="st"><thead><tr><th>방법</th><th>학점</th><th>내용</th><th>중복 인정</th><th>신청 자격</th></tr></thead><tbody>${m.rows.map(r=>`<tr><th>${esc(r.n)}</th><td data-l="학점" class="n">${esc(r.cr)}</td><td>${esc(r.what)}</td><td data-l="중복 인정">${esc(r.dup)}</td><td data-l="신청 자격">${esc(r.who||'')}</td></tr>`).join('')}</tbody></table><div style="height:10px"></div>${ul(m.lines)}${src(m.src)}</section>
 <section class="sec" id="rules-areas"><h2>${esc(a.title)}</h2><p>${esc(a.lead)}</p>${a.groups.map(g=>`<h3>${esc(g.n)}</h3><p>${esc(g.lead)}</p><dl>${g.rows.map(r=>`<dt>${esc(r.n)}</dt><dd>${esc(r.d)}<details><summary>세부 영역 ${r.sub.length}개: ${esc(r.sub.map(x=>x[0]).join(', '))}</summary><dl>${r.sub.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></details></dd>`).join('')}</dl>`).join('')}${src(a.src)}</section>
 <section class="sec" id="rules-liberal"><h2>${esc(L.title)}</h2><p>계열에 따라 표가 다릅니다. 본인 전공이 적힌 표를 보세요.</p>${Object.entries(L.tables).map(([k,t])=>`<h3>${esc(L.names[k])}</h3><p class="mj">${M.filter(x=>(L.major[x.id]||'sci')===k).map(nm).join(', ')}</p>${Object.keys(t).map(q=>lt(t[q],q)).join('')}`).join('')}<p class="mute" style="margin-top:14px">${esc(L.note)}</p></section>
 <section class="sec" id="rules-english"><h2>영어 시작 과목</h2><p>${esc(E.lead)}</p><table class="lt"><thead><tr><th>교과목</th><th>TEPS</th></tr></thead><tbody>${E.rows.map(r=>`<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table><div style="height:10px"></div>${ul(E.notes)}${src([E.src])}</section>
 <section class="sec" id="rules-foreign"><h2>${esc(F.title)}</h2><p>${esc(F.text)}</p>${ul([...Object.entries(F.more),...Object.entries(F.none)].map(([k,t])=>`${by(k).name}: ${t}`))}${src([F.src])}</section>
 <section class="sec" id="rules-shared"><h2>${esc(s.title)}</h2><p>${esc(s.lead)}</p><h3>전공탐색과목</h3>${t2(s.explore,['교과목번호','교과목명','학점','성적부여형태','타학과 수강'])}<h3>농생대 공통과목</h3>${t2(s.common,['교과목번호','교과목명','학점'])}<details><summary>폐지된 공통과목 ${s.closed.length}개</summary>${t2(s.closed,['교과목번호','교과목명','학점'])}</details>${src(s.src)}</section>
 <section class="sec" id="rules-official"><h2>${esc(o.title)}</h2><p>${esc(o.lead)}</p><dl>${o.rows.map(r=>`<dt><a href="${esc(r.u)}">${esc(r.n)}</a></dt><dd>${esc(r.d)}</dd>`).join('')}</dl></section>
 <section class="sec" id="rules-tips"><h2>${esc(L.tips.title)}</h2><p><b>Q. ${esc(L.tips.q)}</b></p><dl>${L.tips.rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><p class="src">출처: ${esc(L.tips.src)}</p></section>`},
about(){const a=D.about;return `<section class="sec"><h2>인사말</h2>${p(a.greeting)}</section>
 <section class="sec"><h2>서울대학교 농업생명과학대학</h2>${p(a.college)}</section>
 <section class="sec"><h2>유의사항</h2>${ul(D.majorNotes)}</section>
 <section class="sec"><h2>문의</h2><p>${esc(a.contactLead)}</p><p><a href="mailto:${esc(D.contact)}">${esc(D.contact)}</a></p></section>
 <section class="sec"><h2>개정 내용</h2>${(h=>`<p><b>${h[0][0]} 개정판</b><br>${esc(h[0][1])}</p><details><summary>지난 개정판 ${h.length-1}개 보기</summary><table>${h.slice(1).map(r=>`<tr><td class="n">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></details>`)(a.history)}</section>
 <section class="sec"><h2>감사의 말</h2><p>${esc(a.thanks)}</p></section>`}};
// 내려온 자리와 찾던 말을 화면마다 기억해, 전공을 보고 돌아오면 그 자리로 되돌린다
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('roadmap:'+k));sessionStorage.setItem('roadmap:'+k,JSON.stringify(v))}catch{return null}};
const pos=mem('pos')||{};let cur='home',fresh=0;
const put=k=>{const y=pos[k]||0;scrollTo({top:y,behavior:'instant'});return y};
const show=first=>{const old=$('v').dataset.k,h=location.hash.slice(1),k=V[h.split('-')[0]]?h.split('-')[0]:'home';if($('v').dataset.k!==k){$('v').innerHTML=V[k]();$('v').dataset.k=cur=k;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.title=(k==='home'?'':document.querySelector('nav [aria-current]').textContent+', ')+D.title;
  if(k==='home'){$('q').oninput=e=>{pos.q=e.target.value;$('ls').innerHTML=list(pos.q)};if(pos.q&&(!first||again)){$('q').value=pos.q;$('ls').innerHTML=list(pos.q)}try{const L=localStorage,y=$('yr');y.value=L.getItem('roadmap:yr')||'';y.onchange=()=>{Object.keys(L).filter(k=>/^roadmap:(c:|lib)/.test(k)).forEach(k=>L.removeItem(k));y.value?L.setItem('roadmap:yr',y.value):L.removeItem('roadmap:yr')}}catch{$('yr').parentNode.hidden=true}}if(!first)$('v').focus({preventScroll:true})}
 const t=h.includes('-')&&$(h);if(first?again:old!==k&&!fresh)put(k);else t?t.scrollIntoView():first||scrollTo(0,0);fresh=0};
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
