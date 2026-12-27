{const s=document.createElement("script");s.type="application/json";s.id="common";s.textContent=JSON.stringify(Object.assign(Object.fromEntries(["liberal", "sources", "checked", "majorNotes", "rules", "depts"].map(k=>[k,window.CM.common[k]])),{"majors":[{"id":"agro","name":"작물생명과학전공","short":"작생","cr":[50,50,50,24]},{"id":"hort","name":"원예생명공학전공","short":"원예","cr":[48,48,48,24]},{"id":"hrd","name":"산업인력개발학전공","short":"산인개","cr":[50,50,41,21]},{"id":"forest","name":"산림환경학전공","short":"산환","cr":[48,48,48,24]},{"id":"ems","name":"환경재료과학전공","short":"환재","cr":[48,48,48,24]},{"id":"food","name":"식품생명공학전공","short":"식공","cr":[48,48,48,24]},{"id":"animal","name":"동물생명공학전공","short":"동자","cr":[48,48,48,24]},{"id":"alc","name":"응용생명화학전공","short":"응화","cr":[60,48,48,30]},{"id":"appbio","name":"응용생물학전공","short":"응생","cr":[53,53,39,24]},{"id":"bse","name":"바이오시스템공학전공","short":"바시공","cr":[54,42,41,22]},{"id":"bm","name":"바이오소재공학전공","short":"바소공","cr":[48,48,48,24]},{"id":"la","name":"조경학전공","short":"조경","cr":[60,48,48,24]},{"id":"larse","name":"지역시스템공학전공","short":"지시공","cr":[65,65,65,24]},{"id":"are","name":"농업·자원경제학전공","short":"농자경","cr":[60,39,39,21]},{"id":"ris","name":"지역정보학전공","short":"지정","cr":[48,48,48,24]},{"id":"smsys","name":"스마트시스템과학과","short":"스시","cr":null}]}));document.body.append(s)}
/* 전공별 데이터(data/majors/<id>.json) -> 화면이 쓰는 모양.
   과목명·번호·학점을 여기에 적지 않는다. */
function adapt(D,ci,ti){
 const co=D.cohorts[ci]||D.cohorts[0],rm=co.roadmaps[ti]||co.roadmaps[0],tr=rm.track,out=[],id={},dic=D.courses,br=D.br||{};
 const own=a=>(a||[]).filter(s=>!s.track||s.track===tr);
 for(const x of rm.items){
  const d=dic[x.code]||{},g=rm.groups.find(g=>g.type==='take'&&g.label&&g.items.includes(x.id));
  if(g){ // 골라 듣는 교양: 같은 학기 것끼리 한 상자
   const k=g.items[0]+'/'+x.sem,sems=[...new Set(g.items.map(i=>rm.items.find(y=>y.id===i).sem))];
   let c=id[k];if(!c){c=id[k]={id:k,s:x.sem,k:'gen',y:x.y,t:g.label+(sems.length>1?' '+(sems.indexOf(x.sem)+1):''),opts:[],take:g.take,span:x.span};c.n=c.t;out.push(c)}
   c.opts.push(x.name);id[x.id]=c;continue}
  const n=x.name,c={id:x.id,c:x.code||'',n,s:x.sem,k:x.kind,y:x.y,span:x.span,cr:d.credit,by:x.by?x.by+' 개설':x.common?'농생대 공통':'',rec:x.rec,core:x.core,en:x.en,many:x.many,off:x.closed,isNew:x.new,
   from:x.note&&x.note.replace(/로? ?적용$/,'').replace(/ 전필으?$/,''),note:x.note,full:d.desc,pre:d.pre,br:br[x.code]||br[n],band:x.band,tags:[]};
  if(x.trackReq)c.tags.push('트랙 필수');
  if(x.teach&&x.kind!=='teach')c.tags.push('교직 겸용');
  if(/^[12AB]$/.test(x.band||'')&&!tr)c.tags.push('트랙 '+x.band);
  id[x.id]=c;out.push(c)}
 // 묶음: 중 택 1, 동시 수강, 선수강 필수, 교직
 for(const g of rm.groups){if(g.label&&g.type==='take')continue;const l=[...new Set(g.items.map(i=>id[i]))],nm=[...new Set(l.map(c=>c.n))];
  for(const c of l){
   if(g.type==='take'){c.tags.push('택 '+g.take);(c.more=c.more||[]).push(g.note||`${nm.join(', ')} 중 택 ${g.take}`)}
   else if(g.type==='together'){c.tags.push('동시 수강');(c.more=c.more||[]).push(`${nm.join(', ')} 동시 수강 필수`)}
   else if(g.type==='before'){c.tags.push('선수강 필수');(c.more=c.more||[]).push(`${nm.join(', ')}: ${g.label}`)}
   else if(g.type==='band')(c.more=c.more||[]).push(g.label)}}
 const E=[],seen={};
 for(const l of rm.links){if(l.t==='alt')continue;const a=id[l.a],b=id[l.b],k=a.id+'>'+b.id;if(a===b||seen[k])continue;seen[k]=1;E.push({a,b,t:l.t})}
 for(const c of out)c.thesis=E.some(l=>l.b===c&&l.t==='thesis');
 // 줄 자리: 원본 도형의 높이를 비슷한 것끼리 한 줄로
 // 1학년 교양은 모든 전공에서 같은 순서로 놓는다(글쓰기, 외국어, 수학, 과학, 컴퓨팅)
 const GEN=['대학 글쓰기','외국어','수학','과학','컴퓨팅'];
 for(const c of out)if(c.s<3&&c.k==='gen'){const i=GEN.findIndex(g=>c.n.startsWith(g));if(i>=0)c.y=(i-9)*1000}
 for(const part of[out.filter(c=>c.s<3),out.filter(c=>c.s>2)]){const row={};let r=-1,y0=-1e9;
  for(const y of part.map(c=>c.y).sort((a,b)=>a-b)){if(y-y0>28){r++;y0=y}row[y]=r}
  for(const c of part)c.r=row[c.y]}
 out.sort((a,b)=>a.s-b.s||a.r-b.r);
 // 졸업 요건
 const F={'단일전공 및 다른 전공 병행 이수':['single','multi'],'단일전공 이수':['single'],'다른 전공 병행 이수':['multi'],'복수전공':['double'],'부전공':['minor']};
 const reqs=(co.requirements||[]).map(q=>{const sp={};for(const s of q.split||[])for(const k of F[s.for])sp[k]=s;
  const p=(n,k)=>({n,credit:q[k],req:sp[k]&&sp[k].req,sel:sp[k]&&sp[k].sel}),a=p('단일전공','single'),b=p('다른 전공 병행','multi'),same=a.credit===b.credit&&a.req===b.req;
  return{label:q.label,total:q.total,liberal:q.liberal,major:a,foreign:(/(\d)과목 이상의 외국어/.exec(q.foreign||'')||[])[1],
   paths:[...(same?[{...a,n:'단일전공, 다른 전공 병행'}]:[a,b]),p('복수전공','double'),p('부전공','minor')],notes:[...q.notes,q.terms,q.gpa,q.foreign].filter(Boolean)}});
 const rc=co.recognized||{rows:[],notes:[]};
 return{major:D.name,cohort:co.label||'',semester:D.edition,color:D.color,homepage:D.homepage,source:D.source.checked,by:D.source.publisher||'농업생명과학대학',base:D.source.file,pages:D.source.pages.join('~')+'쪽',college:'농업생명과학대학',
  cohorts:D.cohorts.map(c=>c.label),tracks:co.roadmaps.map(m=>m.track).filter(Boolean),
  courses:out,links:E,notice:rm.notes||[],reqs,
  std:own(co.standard).map(s=>({title:s.label||(s.track?`트랙 ${s.track}`:''),items:s.items.map(i=>({...i,code:i.printedCode||i.code,credit:i.credit||(dic[i.code]||{}).credit}))})),
  stdNotes:co.standardNotes||[],tables:co.tables||[],tableNotes:co.tableNotes||[],
  recognized:rc.rows,recognizedNotes:rc.notes,recTables:rc.tables||[],
  recognizedStatus:{open:'제한 없이 수강 가능',temp:'일시적으로 수강반 제한',block:'계속 수강반 제한 (타 학과 수강 불가)',closed:'이번 학기 미개설',old:'2년 이상 미개설',none:'인정 과목'},
  desc:Object.entries(dic).filter(([,v])=>v.desc).map(([c,v])=>({c,n:v.name,cr:v.credit,req:v.req,full:v.desc})),tips:D.tips||[]}}
if(typeof module!=='undefined')module.exports=adapt;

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
const inl=document.getElementById('data'),D=inl?JSON.parse(inl.textContent):await fetch('../data/majors/'+(new URLSearchParams(location.search).get('m')||'bm')+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});
let R,C,Q;
// 고른 학번을 이 기기에 기억한다. 저장이 막힌 곳에서는 그냥 넘어간다
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem('roadmap:'+k);localStorage.setItem('roadmap:'+k,v)}catch{}return null};
const span=t=>{const y=(String(t||'').match(/20\d\d/g)||[]).map(Number);return[!y.length||/이전/.test(t)?0:Math.min(...y),!y.length||/이후/.test(t)?9999:Math.max(...y)]};
const ofYr=y=>{const l=D.cohorts.map(c=>span(c.label)),i=l.findIndex(([a,b])=>y>=a&&y<=b);return i>=0?i:y<l[0][0]?0:l.length-1};
const $=i=>document.getElementById(i),H=document.documentElement,mq=window.PCP?{get matches(){return(document.getElementById('s-map').clientWidth||innerWidth-48)>=940},addEventListener(){}}:matchMedia('(min-width:1280px)'),mm=matchMedia('(max-width:700px)');
const nch=t=>matchMedia('(max-width:700px)').matches?t:t.replace(/[\u30fb\u2219\u2024\uff65\u318d]/g,'·').replace(/\uf09f\s*/g,'• ');
const esc=t=>nch(String(t??'')).replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`);
const st={term:0,fold:0,full:0,q:'',sel:null,y:0,p:0,ci:0,ti:0,rq:0};
const sem=x=>x.s,ti=x=>x.t||x.n,cr=x=>x.cr?+x.cr[0]:0;
const lab=s=>`${Math.ceil(s/2)}학년 ${s%2?1:2}학기`,kind={req:'전공필수',sel:'전공선택',gen:'교양',teach:'교직'},kd={req:'전필',sel:'전선',gen:'교양',teach:'교직'};
const nb=t=>esc(t).replace(/ (\d)/g,'&nbsp;$1');
// 띄어쓰기 없는 긴 이름은 뜻이 끊기는 자리에서만 줄을 바꾼다
const SUF=/^(공학|개론|설계|기초|역학|실험|실습|세미나|소재|기기|분석|생리|유전|생태|경제|계획|시스템|프로그래밍|재료|관리|화학|생물|경영|정보|연구|이론|통계|센서|응용|교육|교재|기계|구조|비즈니스|진단|스튜디오|논문|자원|과학|미학|디자인|식물|동물|미생물|곤충|총론|발달|육종|산물|배양|형태|병리|의학|마케팅|개발)/;
const cutw=w=>{if(w.length<6)return esc(w);let b=Math.ceil(w.length/2),m=9;for(let i=2;i<=w.length-2;i++){const d=Math.abs(i-w.length/2);if(SUF.test(w.slice(i))&&d<m){m=d;b=i}}return cutw(w.slice(0,b))+'<wbr>'+cutw(w.slice(b))};
const brk=t=>t.split(' ').map(cutw).join(' ').replace(/ (\d)/g,'&nbsp;$1');
const nm=x=>x.br?x.br.split('|').map(esc).join('<wbr>'):brk(ti(x));
const li=a=>(a||[]).map(t=>`<li>${esc(t)}</li>`).join('');
const pg=document.createElement('style'),mb="font:9px 'Roadmap Sans KR',sans-serif;color:var(--h5a6664)";document.head.append(pg);

// 선이수·통년·졸업논문으로 이어진 앞뒤 과목 전부
const prev=x=>R.links.filter(l=>l.b===x).map(l=>l.a),next=x=>R.links.filter(l=>l.a===x).map(l=>l.b),lt=(p,x)=>(R.links.find(l=>l.a===p&&l.b===x)||{}).t;
function chain(x){const s=new Set([x]);for(const go of[prev,next]){const w=[x];while(w.length)for(const y of go(w.pop()))if(!s.has(y)){s.add(y);w.push(y)}}return s}

const nsp=t=>t.toLowerCase().replace(/\s/g,'');
const hit=x=>!st.q||[x.n,x.c,...(x.opts||[]),{req:'전필 전공필수',sel:'전선 전공선택',gen:'교양',teach:'교직'}[x.k],x.en&&'영어강의 영강',x.core&&'중심 교과목',x.off&&'미개설',x.isNew&&'신규',x.by,...(x.tags||[])].filter(Boolean).some(t=>nsp(t).includes(st.q));
const wide=()=>H.classList.contains('pr')||mq.matches,ph=()=>!wide()&&mm.matches,mini=()=>false,oneY=()=>false;
const yr=x=>Math.ceil(sem(x)/2);
// 트랙이 두 쪽으로 나뉜 학번은 한 장으로 합친다. 두 쪽에 다 있는 과목은 한 번만 놓는다 (휴대폰 새 안과 같은 방법, 자료 파일은 그대로)
const zn=x=>({A:1,1:1,B:2,2:2})[x.band]||0,dsk=()=>!ph();
let solo=null;
function adaptD(D,ci,ti){
 ti=solo??ti;
 const co=D.cohorts[ci]||D.cohorts[0],ms=co.roadmaps,both=dsk()&&solo==null&&ms.length>1&&ms.every(m=>m.track);let rm=ms[ti]||ms[0],r;
 if(both){const at={},id={},items=[],links=[],groups=[];ms.forEach((m,i)=>{for(const x of m.items){const k=x.name+'|'+x.sem;if(at[k])id[x.id]=at[k];else{id[x.id]=at[k]=x.id;items.push(x.band===m.track?{...x,y:x.y+2000*(i+1)}:x)}}
   for(const l of m.links)links.push({...l,a:id[l.a],b:id[l.b]});for(const g of m.groups){const q={...g,items:[...new Set(g.items.map(j=>id[j]))]};if(!groups.some(o=>o.type===q.type&&[...o.items].sort().join()===[...q.items].sort().join()))groups.push(q)}});
  rm={...ms[0],track:undefined,items,links,groups};r=adapt({...D,cohorts:D.cohorts.map(c=>c===co?{...c,roadmaps:[rm]}:c)},ci,0);
  const seen={};r.std=ms.flatMap((m,i)=>adapt(D,ci,i).std).filter(s=>!seen[s.title]&&(seen[s.title]=1))}
 else r=adapt(D,ci,ti);
 r.both=both;const q=new Map(rm.items.map(x=>[x.id,x]));for(const c of r.courses){const x=q.get(c.id);if(x&&x.trackReq)c.trq=x.trackReq;if(x&&/전필/.test(x.note||'')&&!matchMedia('(max-width:700px)').matches)c.from=x.note.replace(/으?로? ?적용$/,'')}if(!matchMedia('(max-width:700px)').matches)for(const c of r.courses)if((c.tags||[]).includes('택 1')&&r.links.some(l=>l.t==='thesis'&&(l.a===c||l.b===c)))c.more=(c.more||[]).map(s=>/ 중 택 1$/.test(s)?ONE:s);for(const l of rm.links){const e=l.t!=='year'&&r.links.find(e=>e.a.opts&&e.b.id===l.b);if(e){const n=q.get(l.a),i=n?e.a.opts.indexOf(n.name):-1;if(i>=0)e.ai=i}}return r}
// 긴 이름의 줄바꿈: 뜻이 끊기는 자리만 쓴다. 맞는 자리가 없으면 끊지 않는다 (휴대폰의 cutw는 그대로)
const SUFD=new RegExp(SUF.source.slice(0,-1)+'|교수|학습|방법|양성|프로그램|그래픽|컴퓨터|시뮬레이션|머신|인력|조직|리더십|평가|행정|정책|지리|환경|역사|디지털|농식품)'),cutD=w=>{if(w.length<6)return esc(w);let b=0,m=99;for(let i=2;i<=w.length-2;i++){const d=Math.abs(i-w.length/2);if(SUFD.test(w.slice(i))&&d<m){m=d;b=i}}return b?cutD(w.slice(0,b))+'<wbr>'+cutD(w.slice(b)):esc(w)},nmD=x=>{if(x.br)return nm(x);const w=ti(x).split(' ');return w.map((t,i)=>w[i+1]==='및'&&t.length<=7?esc(t):cutD(t)).join(' ').replace(/ 및 (\S{1,3})(?=$| \d)/,' 및&nbsp;$1').replace(/ (\d)/g,'&nbsp;$1')};
// 상자 윗변의 작은 표와 모서리의 별. 과목명 옆에는 글을 붙이지 않는다
const tagD=x=>[x.off&&['off','미개설'],x.by&&['by',x.by],x.from&&['fr',x.from],x.trq&&['t'+x.trq,x.trq+' 필수'],...(x.tags||[]).filter(t=>t!=='동시 수강'&&!/^트랙/.test(t)).map(t=>['et',t])].filter(Boolean);
const relD=x=>[['이전',R.links.filter(l=>l.b===x&&sem(l.a)<sem(x)).map(l=>l.ai!=null?{n:l.a.opts[l.ai],c:''}:l.a)],['다음',R.links.filter(l=>l.a===x&&sem(l.b)>sem(x)).map(l=>l.b)]].filter(q=>q[1].length).map(([t,l])=>`<span class="rel"><i>${t}</i><span>${l.map(o=>`<span class="ro">${nmD(o)}</span>`).join('')}</span></span>`).join('');
function cardD(x,pos){
 const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),p=H.classList.contains('pr'),g=tagD(x),m=[x.isNew&&'신규',x.thesis&&'졸업논문'].filter(Boolean).join(', '),k=`${x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${x.isNew?' new':''}${x.core?' core':''}${on?'':' dim'}${st.sel===x?' me':''}${sem(x)%2?' s1':''}${sem(x)%2===0||x.span?' s2':''}`;
 return`<button class="dc ${k}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos||''}" aria-label="${esc([ti(x),lab(sem(x)),kd[x.k],x.c,x.cr&&cr(x)+'학점',x.core&&'중심 교과목',x.many&&'전필처럼',x.en&&'영어강의',x.band&&zn(x)&&'트랙 '+x.band,...g.map(t=>t[1]),(x.tags||[]).includes('동시 수강')&&'동시 수강 필수',m].filter(Boolean).join(', '))}"><span class="in"><span class="nm"><b>${nmD(x)}</b>${x.en?ic('i-en','영어강의'):''}</span>${p?'':`<span class="q"><span>${x.c?`<span class="num">${esc(x.c)}</span>`:''}${x.cr?`<span class="cr"${x.c?'':' style="margin:0"'}>${cr(x)}학점</span>`:x.c?'':kd[x.k]}</span>${m?`<span>${m}</span>`:''}${relD(x)}</span>`}</span>${x.core?`<span class="cs">${ic('i-star')}</span>`:''}${g.length?`<span class="tgs">${g.map(([k,t])=>`<i class="${k}">${esc(t)}</i>`).join('')}</span>`:''}</button>`}
// 줄 잡기: 이어지는 과목이 먼저 줄을 잡아 선이 곧고, 나머지는 빈칸을 위에서부터 채운다. 트랙은 공통 아래에 띠로
let PL;
function planD(){
 const M=C.map(x=>({x,c:sem(x)-1,w:x.span||1,z:zn(x)})),by=new Map(M.map(m=>[m.x,m])),tier=m=>!wide()&&m.c>3?1:0,pair=[];
 for(const m of M)if((m.x.tags||[]).includes('동시 수강')){const o=M.find(q=>q!==m&&q.c===m.c&&M.indexOf(q)>M.indexOf(m)&&(q.x.more||[]).some(t=>(m.x.more||[]).includes(t)));if(o)pair.push([m,o])}
 const place=(h1,h2)=>{const o=new Map(),n=[0,0],zs=[],near=R.links.map(l=>[by.get(l.a),by.get(l.b)]).filter(([a,b])=>a&&b&&tier(a)===tier(b)&&a.z===b.z&&a.c<b.c),tied=new Set([...near.flat(),...M.filter(m=>yr(m.x)===1&&!m.z&&!m.x.opts&&m.x.k==='gen')]),rk=m=>(m.x.opts?1e4:0)+(m.x.r||0),H=m=>m.x.opts?(m.w>1?h2||Math.ceil((m.x.opts.length*17+17)/43):h1||m.x.opts.length):1;
  for(const t of[0,1])for(const z of[0,1,2]){const A=M.filter(m=>tier(m)===t&&m.z===z);if(!A.length)continue;const st0=z?Math.max(0,...M.filter(m=>o.has(m)&&tier(m)===t&&yr(m.x)>1).map(m=>o.get(m).r+o.get(m).h)):0;let U={};
   const cell=(m,r)=>{const q=[];for(let i=0;i<m.w;i++)for(let j=0;j<H(m);j++)q.push(m.c+i+'-'+(r+j));return q},put=(m,r)=>{while(cell(m,r).some(k=>U[k]))r++;cell(m,r).forEach(k=>U[k]=1);o.set(m,{t,r,h:H(m)})};
   const T=A.filter(m=>tied.has(m)),one=m=>yr(m.x)===1;for(const m of T)put(m,[...new Set(T.filter(q=>one(q)===one(m)).map(rk))].sort((a,b)=>a-b).indexOf(rk(m)));
   const used=[...new Set(T.flatMap(m=>[...Array(H(m))].map((_,i)=>o.get(m).r+i)))].sort((a,b)=>a-b);U={};for(const m of T){const q=o.get(m);q.r=used.indexOf(q.r);cell(m,q.r).forEach(k=>U[k]=1)}
   for(const[a,b]of near)if(tier(a)===t&&a.z===z&&o.get(a).r===o.get(b).r)for(let c=a.c+a.w;c<b.c;c++)U[c+'-'+o.get(a).r]=1;
   for(const q of pair)if(A.includes(q[0])){const[a,b]=q,F=(m,r)=>r>=0&&!cell(m,r).some(k=>U[k]);if(!o.has(a)&&!o.has(b)){let r=0;while(!F(a,r)||!F(b,r+1))r++;put(a,r);put(b,r+1)}else if(o.has(a)&&!o.has(b)){const R0=o.get(a).r;put(b,F(b,R0+1)?R0+1:F(b,R0-1)?R0-1:R0+1)}else if(o.has(b)&&!o.has(a)){const R0=o.get(b).r;put(a,F(a,R0-1)?R0-1:R0+1)}}
   for(const m of A)if(!o.has(m))put(m,0);const e=Math.max(...A.map(m=>o.get(m).r+o.get(m).h));for(const m of A)o.get(m).r+=st0;if(z)zs.push({t,z,r:st0,n:e,c:Math.min(...A.map(m=>m.c)),b:A[0].x.band});n[t]=Math.max(n[t],st0+e)}
  return{o,n,zs}};
 let b;for(const q of H.classList.contains('pr')?[[0,0]]:[[2,2],[2,3]]){const p=place(...q);if(!b||p.n[0]+p.n[1]<b.n[0]+b.n[1])b=p}
 b.pair=pair;b.by=by;b.row=(t,r)=>3+r+b.zs.filter(s=>s.t===t&&s.r<=r).length;return b}
function gridD(s0){
 const t=s0>4?1:0,o=PL.o,A=[...o.keys()].filter(m=>o.get(m).t===t),gr=r=>PL.row(t,r),col=(m)=>m.c-s0+2,pk={};let h='',end=3;
 for(const z of PL.zs.filter(z=>z.t===t)){const c=t?1:3,a=gr(z.r)-1,e=gr(z.r+z.n-1)+1;h+=`<div class="bz z${z.z}" style="grid-column:${c}/-1;grid-row:${a}/${e}"></div><div class="bzt z${z.z}" style="grid-column:${c}/span 2;grid-row:${a}">트랙 ${esc(z.b)}</div>`}
 for(const m of A){const q=o.get(m),x=m.x,a=x.opts&&q.r?gr(q.r-1)+1:gr(q.r),e=gr(q.r+q.h-1)+1,at=(c,w)=>`grid-column:${c}/span ${w};grid-row:${a}/${e}`;end=Math.max(end,e);
  if(x.opts){const k=yr(x)+'-'+q.r;if(!pk[k]){pk[k]=1;const mate=A.some(n=>n!==m&&n.x.opts&&yr(n.x)===yr(x)&&o.get(n).r===q.r),w=m.w>1||mate?2:1;h+=`<div class="pk" style="${at(w>1?2*yr(x)-s0:col(m),w)}"><span>${take(x)}</span></div>`}h+=card(x,at(col(m),m.w)+';--h:'+q.h)}
  else h+=cardD(x,at(col(m),m.w))}
 for(const[a,b]of PL.pair)if(o.get(a).t===t){const r1=Math.min(o.get(a).r,o.get(b).r),r2=Math.max(o.get(a).r,o.get(b).r);h+=`<div class="tw s${sem(a.x)%2?1:2}" data-l="${C.indexOf(o.get(a).r>o.get(b).r?a.x:b.x)}" style="grid-column:${col(a)};grid-row:${gr(r1)}/${gr(r2)+1}"><i>동시 수강</i></div>`}
 return[h,end-4]}
const LCD=['var(--hb45309)','var(--h7a3db8)','var(--h007a87)'];
// 선: 상자를 지나지 않게 학기 사이 세로 틈과 줄 사이 가로 틈으로만 다닌다
const wbD=()=>{for(const b of $('cards').querySelectorAll('.dc .nm b,.dc .ro')){if(!b.querySelector('wbr'))continue;const s=b.innerHTML,h=b.offsetHeight;b.querySelectorAll('wbr').forEach(e=>e.remove());b.style.overflowWrap='normal';const g=document.createRange();g.selectNodeContents(b);const w=b.parentElement.getBoundingClientRect(),ic=b.parentElement.querySelector('.ic'),R1=ic?ic.getBoundingClientRect().left-2:w.right-(b.closest('.nm')?2.5:-.5);if(b.offsetHeight>h+2||[...g.getClientRects()].some(q=>q.right>R1||q.left<w.left-.5)){b.innerHTML=s;b.style.overflowWrap=''}}};
const ONE='가로로 이어진 두 과목을 한 묶음으로 보고, 묶음 하나를 선택';
function linkD(){wbD();
 if(H.classList.contains('pr'))for(const e of $('cards').querySelectorAll('.dc'))e.classList.toggle('l2',e.querySelector('.nm b').getClientRects().length&&e.querySelector('.nm b').offsetHeight>20);
 if(!H.classList.contains('pr')&&wide()){const g=$('cards').querySelector('.grid'),y0=g.getBoundingClientRect().left,cw=g.getBoundingClientRect().width/4,G=parseFloat(getComputedStyle(g).rowGap),A=[...g.children].filter(e=>e.matches('.dc,.c.bx')&&e.getBoundingClientRect().left-y0<cw-5);A.forEach(e=>e.style.top='');const box=e=>{const q=e.matches('.c.bx')?[...e.querySelectorAll('li')].map(l=>l.getBoundingClientRect()):[e.getBoundingClientRect()];return[Math.min(...q.map(r=>r.top))-(e.matches('.bx')?12:0),Math.max(...q.map(r=>r.bottom))+(e.matches('.bx')?6:0)]};
  const S=[];for(const e of A){const[t,b]=box(e),r=S.find(o=>Math.abs(o.t-t)<3);r?(r.b=Math.max(r.b,b),r.e.push(e)):S.push({t,b,e:[e],o:e.matches('.bx')})}S.sort((a,b)=>a.t-b.t);let i=S.findIndex(o=>o.o),d=0;if(i>=0)for(i++;i<S.length;i++){d=S[i].t-(S[i-1].b-(S[i-1].d||0))-G;S[i].d=Math.max(0,d);S[i].e.forEach(e=>{e.style.position='relative';e.style.top=-S[i].d+'px';if(e.matches('.bx')&&e.previousElementSibling.matches('.pk'))e.previousElementSibling.dataset.d=S[i].d})}}
 const pr=H.classList.contains('pr'),z=pr?+getComputedStyle(H).getPropertyValue('--z')||1:1,W=$('map').getBoundingClientRect(),svg=$('svg'),n=q=>({l:(q.left-W.left)/z,r:(q.right-W.left)/z,t:(q.top-W.top)/z,b:(q.bottom-W.top)/z});
 svg.setAttribute('viewBox',`0 0 ${W.width/z} ${W.height/z}`);svg.setAttribute('preserveAspectRatio','none');svg.classList.toggle('sel',!!st.sel&&!pr);svg.classList.remove('thin');
 const G=[...$('cards').querySelectorAll('.grid')].map(e=>({...n(e.getBoundingClientRect()),h:[...e.querySelectorAll('.sm')].map(q=>n(q.getBoundingClientRect()))})),E=new Map(C.map((x,i)=>[x,$('cards').querySelector(`[data-i="${i}"]`)])),B=new Map([...E].map(([x,e])=>[x,n(e.getBoundingClientRect())])),ch=st.sel&&!pr&&chain(st.sel);
 for(const e of $('cards').querySelectorAll('.tw')){const q=B.get(C[e.dataset.l]);e.style.height='';if(!pr)e.style.height=q.b-n(e.getBoundingClientRect()).t+5+'px'}
 for(const e of $('cards').querySelectorAll('.pk')){e.style.alignSelf=e.style.height=e.style.marginTop='';e.style.top=!pr&&+e.dataset.d?-e.dataset.d+'px':'';const L=[...e.nextElementSibling.querySelectorAll('li')],l=L.at(-1);if(pr){const d=n(L[0].getBoundingClientRect()).t-9-n(e.getBoundingClientRect()).t;if(d>0)e.style.marginTop=parseFloat(getComputedStyle(e).marginTop)+d+'px';e.style.height=n(l.getBoundingClientRect()).b-n(e.getBoundingClientRect()).t+3+'px';e.style.alignSelf='start';continue}e.style.height=n(l.getBoundingClientRect()).b-n(e.getBoundingClientRect()).t+6+'px';e.style.alignSelf='start'}
 const cs=getComputedStyle(H),ty=pr?0:6+(parseFloat(cs.getPropertyValue('--nf'))||15.5)*.64,cy=(x,q)=>pr||x.opts?(q.t+q.b)/2:q.t+ty,re=x=>{const o=PL.o.get(PL.by.get(x));return o.t+'-'+(o.r+o.h)},rb=x=>Math.max(...C.filter(y=>re(y)===re(x)).map(y=>B.get(y).b)),LK=[];
 const tr=x=>PL.o.get(PL.by.get(x)).t,c0=x=>sem(x)-1-(tr(x)?4:0),c1=x=>c0(x)+(x.span||1),lane={},off=[0,-1,1,-2,2];let s='';
 const mid=(t,c)=>{const h=G[t].h;return c<=0?h[0].l-9:c>=h.length?h[h.length-1].r+9:(h[c-1].r+h[c].l)/2},wd=(t,c)=>{const h=G[t].h;return c<=0||c>=h.length?16:h[c].l-h[c-1].r};
 const slot=(key,v,w)=>{const L=lane[key]??=[];let i=L.indexOf(v);if(i<0)i=L.push(v)-1;return off[i%5]*w},cnt={},ord={},seq=(k,v)=>{const L=lane[k]??=[];let i=L.indexOf(v);if(i<0)i=L.push(v)-1;const o=ord[k];return o&&o.includes(v)?o.indexOf(v):i},gx=(t,c,v)=>{const h=G[t].h;if(c<=0||c>=h.length)return mid(t,c)-1.5+slot('x'+t+c,v,3);const l=h[c-1].r,r=h[c].l,w=r-l,k='g'+t+c,i=seq(k,v),n=cnt[k]||1,A=l+(w<20?3:4),Z=r-(w<20?w*.6:w<24?10:12);return Z-(n-1-i)*Math.min(6,n>1?(Z-A)/(n-1):0)},gy=(y,v)=>{const k='y'+Math.round(y),i=seq(k,v),n=cnt[k]||1;return y+(i-(n-1)/2)*(pr?3.4:6)};
 const hits=(t,a,b,y,no)=>C.filter(x=>!no.includes(x)&&tr(x)===t&&c0(x)<b&&c1(x)>a&&B.get(x).t-1<y&&B.get(x).b+1>y).length;
 const poly=(p,hl=5.5)=>{p=p.filter((q,i)=>!i||Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])>.1);let d=`M${p[0]}`;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]),q=i===p.length-2?Math.min(5,u/2,Math.max(1,v-hl)):Math.min(5,u/2,v/2),f=(o,l)=>[b[0]+(o[0]-b[0])/l*q,b[1]+(o[1]-b[1])/l*q];d+=`L${f(a,u)}Q${b} ${f(c,v)}`}return d+`L${p[p.length-1]}`};
 const gap=pr?8:parseFloat(getComputedStyle($('cards').querySelector('.grid')).rowGap)||19,CR=crossF(),RG=[];
  const build=()=>{LK.length=0;RG.length=0;s='';for(const k in lane)delete lane[k];
 for(const l of R.links){const{a,b}=l;if(sem(a)>=sem(b))continue;const on=ch&&ch.has(a)&&ch.has(b)?' on':'',cl=`lk ${l.t==='year'?'year':l.t==='thesis'?'thesis':''}${on}`,e=`data-e="${C.indexOf(a)} ${C.indexOf(b)}"`;
  if(a.opts&&b.opts){const f=[...E.get(a).querySelectorAll('li')],g=[...E.get(b).querySelectorAll('li')];f.forEach((q,i)=>{if(!g[i])return;const u=n(q.getBoundingClientRect()),v=n(g[i].getBoundingClientRect());s+=`<path class="${cl}" ${e} d="M${u.r} ${(u.t+u.b)/2}H${v.l}"/>`});continue}
  const p=B.get(a),q=B.get(b),ta=tr(a),tb=tr(b),th=l.t==='thesis',yl=l.t==='year',x1=p.r+(st.sel===a&&!pr?3:th?1.5:0),x2=q.l-(st.sel===b&&!pr?4:yl?0:1.5),y2=cy(b,q),no=[a,b];let y1=cy(a,p),P,bent=1;if(l.ai!=null){const u=n(E.get(a).querySelectorAll('li')[l.ai].getBoundingClientRect());y1=(u.t+u.b)/2}
  if(ta!==tb){const i=CR.findIndex(g=>g.includes(l)),k=LCD[i%3],p0=e.slice(0),rg=(x,y)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${k}"/><text x="${x}" y="${y+3.4}">${i+1}</text>`,ln9=(x,z,y,m)=>`<path class="${cl}" ${p0} style="stroke:${k}" d="M${x} ${y}H${z}"${m?` marker-end="url(#n${on?'on':i%3})"`:''}/>`,y0=R.links.some(o=>o.a===a&&o!==l&&tr(o.b)===ta&&o.t!=='thesis')?y1+15:y1,yb=R.links.some(o=>o.b===b&&tr(o.a)===tb)?y2+15:y2;
   RG.push([on,`<g class="nb${on}">${sem(a)%2?rg(x1+7,y0):ln9(x1,x1+5,y0)+rg(x1+10,y0)}</g><g class="nb${on}">${sem(b)%2?ln9(x2-11,x2-3.2,yb,1)+rg(x2-14.5,yb):rg(x2-7,yb)}</g>`]);continue}
  else if(Math.abs(y1-y2)<1.5&&!hits(ta,c1(a),c0(b),y1,no)){P=[[x1,y1],[x2,y1]];bent=0}
  else{if(!yl&&R.links.some(o=>o.a===a&&o.t==='year'))y1+=(pr?5:8)*(y2<y1?-1:1);let best=c0(b),bn=1e9;for(let c=c1(a);c<=c0(b);c++){const k=hits(ta,c1(a),c,y1,no)+hits(ta,c,c0(b),y2,no);if(k<=bn){bn=k;best=c}}
   const src=R.links.filter(o=>o.b===b&&o.t!=='year'&&sem(o.a)<sem(b)).length>1?b:a;if(!bn){let X=gx(ta,best,src);if(st.sel===b&&!pr)X=Math.min(X,x2-5.8);P=[[x1,y1],[X,y1],[X,y2],[x2,y2]]}
   else{const u=gx(ta,c1(a),a,1),v=Math.min(gx(ta,c0(b),src),st.sel===b&&!pr?x2-5.8:1e9),y=gy(y2>y1?q.t-gap/2:rb(b)+gap/2,a);P=[[x1,y1],[u,y1],[u,y],[v,y],[v,y2],[x2,y2]]}}
  LK.push({P,X:P.filter((q,i)=>i&&q[0]===P[i-1][0]&&q[1]!==P[i-1][1]).map(q=>q[0]),l,cl,e,d:poly(P,yl?0:x2-(P.at(-2)||[0])[0]<8.6?4.3:on?7.7:5.5),nar:!th&&!yl&&P.length>2&&x2-P.at(-2)[0]<8.6,yl,th,bent:bent&&!yl&&!th,on})}
  for(const k in lane)cnt[k]=lane[k].length};
  const cost=()=>{let c=0;const S=LK.map(k=>k.P.slice(1).map((q,i)=>[k.P[i],q]).filter(([u,v])=>Math.hypot(u[0]-v[0],u[1]-v[1])>.1));
   for(let i=0;i<LK.length;i++)for(let j=0;j<i;j++){const p=LK[i],q=LK[j],same=p.l.a===q.l.a||p.l.b===q.l.b;for(const u of S[i])for(const v of S[j])for(const x of[0,1]){const y=1-x,pu=Math.abs(u[0][x]-u[1][x])<.1,pv=Math.abs(v[0][x]-v[1][x])<.1;
if(pu&&pv){const g=Math.abs(u[0][x]-v[0][x]),o=Math.min(Math.max(u[0][y],u[1][y]),Math.max(v[0][y],v[1][y]))-Math.max(Math.min(u[0][y],u[1][y]),Math.min(v[0][y],v[1][y]));if(!same||g>.2)if(g<2.5&&o>-3)c+=20;else if(g<4&&o>0)c+=3}
else if(!same&&pu&&!pv&&x===0){const X=u[0][0],Y=v[0][1];if(X>Math.min(v[0][0],v[1][0])-1&&X<Math.max(v[0][0],v[1][0])+1&&Y>Math.min(u[0][1],u[1][1])-1&&Y<Math.max(u[0][1],u[1][1])+1)c+=1}}}return c},
   pm=a=>a.length<2?[a]:a.flatMap((v,i)=>pm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[v,...r]));
  build();build();for(const k of Object.keys(lane)){const L=[...lane[k]];if(L.length<2||L.length>5||k[0]==='x')continue;let m=1e9,w;for(const o of pm(L)){ord[k]=o;build();const c=cost();if(c<m){m=c;w=o}}ord[k]=w}build();

 // 꺾인 선은 이어진 묶음마다 색을 달리해 따라가기 쉽게 한다 (휴대폰 새 안과 같은 세 색). 같은 과목에서 만나는 곧은 선도 같은 색
 const BL=LK.filter(k=>k.bent),mt=(p,q)=>p.l.a===q.l.a||p.l.b===q.l.b;let ng=0;for(const k of BL)if(k.g==null){const w=[k];k.g=ng++;while(w.length){const p=w.pop();for(const q of BL)if(q.g==null&&mt(p,q)){q.g=p.g;w.push(q)}}}
 for(const k of LK)if(k.g==null&&!k.yl&&!k.th){const m=BL.find(q=>mt(q,k));if(m)k.g=m.g}
 // 나란히 서는 세로 선끼리는 같은 색을 피한다
 const gc=[],gX=g=>BL.filter(k=>k.g===g).flatMap(k=>k.X);for(let g=0;g<ng;g++){const nb=[0,1,2].map(c=>gc.filter((q,o)=>q===c&&gX(o).some(x=>gX(g).some(y=>Math.abs(x-y)<16))).length);gc[g]=[0,1,2].map(i=>(g+i)%3).reduce((m,c)=>nb[c]<nb[m]||(nb[c]===nb[m]&&gc.filter(q=>q===c).length<gc.filter(q=>q===m).length)?c:m)}
 for(const k of LK.sort((a,b)=>!!b.yl-!!a.yl)){const c=k.g==null||k.on?'':gc[k.g],P0=k.d.match(/-?[\d.]+/g).map(Number),sh=k.th&&P0.length===4&&P0[2]-P0[0]<(k.on?26:20),v=sh?(k.on?'vso':'vs'):k.nar||k.on&&!k.bent&&P0[2]-P0[0]<14&&P0.length===4?'n'+(k.on?'on':c):k.on?'von':c===''?'v':'v'+c;const hc=k.yl?0:.65*{v:6.5,n:5,s:4,o:9,z:4.4}[v==='von'?'o':v==='vso'?'z':v==='vs'?'s':v[0]];k.d=cutP(k.d,hc,k.th?hc:0);if(k.on&&v==='non')k.sh='stroke-width:2.2';if(sh){const L=P0[2]-P0[0]-2*hc;k.sh=`stroke-dasharray:1.5 1.5;stroke-dashoffset:${(3-(L/2-.75)%3).toFixed(2)};stroke-width:${pr?1.4:1.75}`}s+=`<path class="${k.cl}" ${k.e} d="${k.d}" style="${c===''?'':`stroke:${LCD[c]};`}${k.sh||''}" ${k.yl?'':`marker-end="url(#${v})"`} ${k.th?`marker-start="url(#${v})"`:''}/>`}
 $('g').innerHTML=s+RG.sort((a,b)=>a[0].length-b[0].length).map(q=>q[1]).join('')}
function card(x,pos){
 const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),w=wide();
 if(mini())return miniCard(x,pos,on);
 if(oneY())return yearCard(x,pos,on);
 const cut=(a,b)=>!w&&(sem(a)<5)!==(sem(b)<5),go=(k,p,a)=>`<span class="nx"><i>${k} ${a}</i> ${yr(p)}&#8209;${sem(p)%2?1:2} ${nm(p)}</span>`;
 const far=[...prev(x).filter(p=>cut(p,x)).map(p=>go(rel(p,x,'이전'),p,'←')),...next(x).filter(n=>cut(x,n)).map(n=>go(rel(x,n,'다음'),n,'→'))].join('');
 if(x.opts)return `<button class="${cls(x,on).replace(' opt',' ops bx')}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos||''}" aria-label="${esc(ti(x))} ${take(x)}"><ul>${x.opts.map(o=>`<li>${nb(o)}</li>`).join('')}</ul></button>`;
 return `<button class="c ${x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${x.opts?' ops':''}${x.span?' span':''}${on?'':' dim'}${st.sel===x?' me':''}${sem(x)%2?' s1':''}${sem(x)%2===0||x.span?' s2':''}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos||''}"><b>${nm(x)}</b><span class="ms"><span class="m">${x.k==='gen'?'교양':`<span>${kd[x.k]}${x.cr?` ${cr(x)}학점`:''}</span><span class="num">${esc(x.c)}</span>`}</span><span class="mt">${marks(x)}</span></span>${x.opts?`<ul>${x.opts.map(o=>`<li>${nb(o)}</li>`).join('')}</ul>`:''}${far}</button>`}
const cls=(x,on)=>`c ${x.k}${sem(x)%2?' s1':''}${sem(x)%2===0||x.span?' s2':''}${x.opts?' opt':''}${x.span?' span':''}${x.many?' many':''}${x.rec?' rec':''}${on?'':' dim'}${st.sel===x?' me':''}${x.off?' off':''}`;
const ic=(id,t)=>`<svg class="ic" ${t?`role="img" aria-label="${t}"`:'aria-hidden="true"'}><use href="#${id}"/></svg>`;
// 표시: 모든 화면에서 같은 말을 같은 순서로 흰 띠에 적는다. 휴대폰 전체 화면(s)만 개설 학과를 줄여 쓴다
const marks=(x,s)=>[x.off&&'미개설',x.isNew&&'신규',x.by&&(s&&(x.from||x.core||x.en||x.by.length>7)?x.by.replace(' 개설',''):x.by),x.core&&'*',x.en&&'영어',x.thesis&&!s&&'졸업논문',...(x.tags||[]),x.many&&'전필처럼',x.from&&(s?x.from.replace('부터','~'):x.from)].filter(Boolean).map(t=>t==='*'?`<span class="co">${ic('i-star')}중심</span>`:t==='영어'?`<span class="en" title="영어강의">${ic('i-en','영어강의')}</span>`:`<span>${esc(t)}</span>`).join('');
const take=x=>`택 ${x.take}`+(x.opts.every(o=>o.includes('실험'))?', 실험 포함':'');
function miniCard(x,pos,on){
 const open=`<button class="${cls(x,on)}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos}"`;
 if(x.opts)return `${open} aria-label="${esc(ti(x))} ${take(x)}"><ul>${x.opts.map(t=>{const[a,b]=t.split(', ');return `<li>${nb(a)}${b&&b.includes('연습')?', 연습':''}</li>`}).join('')}</ul></button>`;
 return `${open}><b><span>${x.br?x.br.split('|').map(t=>esc(t.trim())).join('<br>'):brk(ti(x))}</span></b>${(t=>t&&`<span class="mt">${t}</span>`)(marks(x,1))}</button>`}
// p→x 관계의 이름: 졸업논문·통년은 선이수가 아니므로 「다음」이라 쓰지 않는다
const rel=(p,x,w)=>({thesis:'졸업논문',year:'통년'})[lt(p,x)]||w;
// 학년 화면 카드: 어디를 눌러도 그 과목의 정보만 연다. 다른 과목으로 옮기는 일은 정보 판에서만
function yearCard(x,pos,on){
 const far=p=>yr(p)!==st.y,row=(p,k)=>`<span><i>${k}</i><em>${nm(p)}</em></span>`,ft=prev(x).filter(far).map(p=>row(p,rel(p,x,'이전'))).join('')+next(x).filter(far).map(n=>row(n,rel(x,n,'다음'))).join('');
 
 if(x.opts)return `<button class="${cls(x,on)}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos}" aria-label="${esc(ti(x))} ${take(x)}"><ul>${x.opts.map(o=>{const[a,b]=o.split(', ');return `<li><b>${nb(a)}</b>${b?`<small>${nb(b)}</small>`:''}</li>`}).join('')}</ul></button>`;
 return `<button class="${cls(x,on)}" data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos}"><b class="hd">${nm(x)}</b><span class="ms"><span class="m">${x.k==='gen'?'교양':`<span>${kd[x.k]}${x.cr?` ${cr(x)}학점`:''}</span>`}</span>${(t=>t&&`<span class="mt">${t}</span>`)(marks(x))}</span>${ft?`<span class="ft">${ft}</span>`:''}</button>`}
// 학점 합계. 같은 과목이 두 학기에 놓이면(논문연구처럼 둘 중 한 번 듣는 과목) 한 번만 세고, 나란히 놓인 택 1(실험 1·2, 논문연구 1·2)은 학기마다 하나만 센다
function creds(k,f,z){const T={},G={};let a=0;C.forEach(x=>{if(x.k!==k||z&&!z(x))return;const c=x.c||'#'+C.indexOf(x);(T[c]=T[c]||{v:cr(x),s:new Set()}).s.add(sem(x))});
 for(const t of Object.values(T)){const s=[...t.s].sort(),n=s.filter(f).length;if(!n)continue;if(s.length<2)a+=t.v;else{const g=G[s]=G[s]||{v:t.v,k:0,n};g.k++}}
 for(const g of Object.values(G))a+=g.v*Math.min(g.k,g.n);return a}
// 트랙을 함께 보이는 학번은 공통과 트랙을 나눠 적는다. 한 학생이 다 듣는 학점으로 읽히지 않게
function sum15(s,p){const o=[],T=[1,2].map(z=>[z,(C.find(x=>zn(x)===z)||{}).band]).filter(t=>t[1]);for(const k of['req','sel']){const n=kd[k],a=creds(k,q=>q===s);if(!a)continue;const t=R.both?T.map(([z,b])=>[b,creds(k,q=>q===s,x=>zn(x)===z)]).filter(q=>q[1]):[],c=t.length?creds(k,q=>q===s,x=>!zn(x)):a;o.push(!t.length?`${n}\u00a0${a}`:p?`${n}${c?'\u00a0'+c:''}<br>${t.map(q=>q.join(' +')).join(', ')}`:`${n} ${[c&&'공통\u00a0'+c,...t.map(q=>q.join('\u00a0'))].filter(Boolean).join(', ')}`)}return o.join(p?', ':R.both?' / ':', ')}
// 학기 이름 아래의 학점 표시는 뺐다(2026-12-27 사용자 결정). 졸업요건의 학점만 보인다
function sum(){return''}
// 넓은 화면 8열 한 단, 중간·휴대폰 4열 두 단, 학년 선택 2열
function block(s0,s1){
 let h='',max=0;const pk={},n=s1-s0+1,used={},m=mini(),IN=s=>s>=s0&&s<=s1;
 const put=(s,r,w=1,t=1)=>{const cells=q=>{const o=[];for(let i=0;i<w;i++)for(let j=0;j<t;j++)o.push(s+i+'-'+(q+j));return o};while(cells(r).some(k=>used[k]))r++;cells(r).forEach(k=>used[k]=1);max=Math.max(max,r+t-1);return r};
 const at=(s,r,w=1,t=1)=>`grid-column:${s-s0+1}/span ${w};grid-row:${r+(m?2:3)}/span ${t}`;
 const cs=C.filter(x=>IN(sem(x))),phone=m||oneY(),rows=[1,2,3,4].map(y=>[...new Set(C.filter(x=>yr(x)===y).map(x=>x.r||0))].sort((a,b)=>a-b)),row=x=>phone||yr(x)===1?rows[yr(x)-1].indexOf(x.r||0):x.r||0;
 [h,max]=gridD(s0);
 let b='';for(let s=s0;s<=s1;s+=2){const c=s-s0+1,y=(s+1)/2;
  if(m){b+=`<div class="yb" style="grid-column:${c}/span 2;grid-row:1"><b>${y}학년</b><span>1학기</span><span>2학기</span></div>`;continue}
  if(y%2)b+=`<div class="stripe" style="grid-column:${c}/span 2;grid-row:1/${max+4}"></div>`;b+=`<div class="yr" style="grid-column:${c}/span 2;grid-row:1">${y}학년</div>`;const dt=!mm.matches&&!H.classList.contains('pr');for(const q of[s,s+1]){const on=dt&&st.term===q;if(on&&!st.sel)b=`<div class="tmb s${q%2?1:2}" style="grid-column:${q-s0+1};grid-row:3/${max+4}"></div>`+b;b+=`<div class="sm s${q%2?1:2}" style="grid-column:${q-s0+1};grid-row:2">${dt&&C.some(x=>sem(x)===q||(x.span>1&&sem(x)===q-1))?`<button data-s="${q}" aria-pressed="${on}" title="${y}학년 ${q%2?1:2}학기 과목표">${q%2?1:2}학기<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.2L5 6.8L8.5 3.2"/></svg><small>${sum(q)||'&nbsp;'}</small></button>`:`${q%2?1:2}학기<small>${sum(q)||(dt?"&nbsp;":"")}</small>`}</div>`}if(dt&&s===s0)b+='<div class="hbar"></div>'}
 return`<div class="grid ${n===8?'':'g'+n}${m?' mini':''}" style="--n:${n}">${b}${h}</div>`}
// 휴대폰: 학년마다 한 단, 1학기와 2학기 두 칸. 같은 학년 안의 연결은 짧은 화살표, 학년을 넘는 연결은 「다음」 글로 적는다
const sg=x=>yr(x)+'\u2011'+(sem(x)%2?1:2),far=x=>next(x).filter(n=>yr(n)!==yr(x)||sem(n)===sem(x));
const short=o=>{const[a,b]=o.split(', ');return nb(a)+(b?', '+(b.includes('연습')?'연습':b.includes('실험')?'실험':nb(b)):'')};
function pcard(x,pos){
 const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),at=`data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos}"`;
 if(x.opts)return `<button class="po${on?'':' dim'}${st.sel===x?' me':''}${x.span?' span':''}" ${at} aria-label="${esc(ti(x))} ${take(x)}"><ul>${x.opts.map(o=>`<li>${short(o)}</li>`).join('')}</ul></button>`;
 const m=marks(x)+(st.full?'':[...new Set(far(x).map(sg))].map(k=>`<span class="go">다음 ${k}</span>`).join('')),f=far(x).map(n=>`<span class="pn"><i>${rel(x,n,'다음')}</i> ${sg(n)} ${nm(n)}</span>`).join('');
 return `<button class="p ${x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${on?'':' dim'}${st.sel===x?' me':''}" ${at}><b>${nm(x)}</b>${m?`<span class="pm">${m}</span>`:''}${st.full?f:''}</button>`}
function phone(){let h='';
 for(let y=1;y<5;y++){
  const A=C.filter(x=>yr(x)===y);if(!A.length)continue;
  // 줄 맞추기: 이어지는 두 과목을 같은 줄에 두고, 남은 과목은 빈칸을 위에서부터 채운다
  const L=A.filter(x=>sem(x)%2),Rr=A.filter(x=>sem(x)%2===0),rows=[],done=new Set();
  for(const x of L){if(x.span){rows.push([x,x]);continue}const n=next(x).find(n=>Rr.includes(n)&&!done.has(n));if(n)done.add(n);rows.push([x,n])}
  const rest=Rr.filter(x=>!done.has(x));
  for(const x of rest){const p=prev(x).filter(p=>L.includes(p)).map(p=>rows.findIndex(q=>q[0]===p))[0];let i=p==null?-1:rows.findIndex((q,j)=>j>p&&!q[1]&&!prev(x).length);if(i<0)i=rows.findIndex(q=>q[0]&&!q[1]&&!q[0].opts&&(p==null||rows.indexOf(q)>=p));if(i<0)rows.push([null,x]);else rows[i][1]=x}
  let g='',n=1;for(const[a,b]of rows){const t=(a&&a.opts&&a)||(b&&b.opts&&b);if(t)g+=`<p class="pt" style="grid-column:1/3;grid-row:${n++}">${esc(ti(t).replace(/ \d$/,''))} ${take(t)}</p>`;
   if(a)g+=pcard(a,`grid-column:1/span ${a.span||1};grid-row:${n}`);if(b&&b!==a)g+=pcard(b,`grid-column:2;grid-row:${n}`);n++}
  h+=`<section class="py"><h3><span><b>${y}학년</b> 1학기<small>${sum(2*y-1)}</small></span><span>2학기<small>${sum(2*y)}</small></span></h3><div class="pr2">${g}</div></section>`}
 return h}
function plinks(){
 const W=$('map').getBoundingClientRect(),ch=st.sel&&chain(st.sel),el=x=>$('cards').querySelector(`[data-i="${C.indexOf(x)}"]`),svg=$('svg'),lane={};let s='';
 svg.setAttribute('viewBox',`0 0 ${W.width} ${W.height}`);svg.setAttribute('preserveAspectRatio','none');svg.classList.toggle('sel',!!st.sel);svg.classList.add('thin');
 for(const l of R.links){const{a,b,t}=l;if(yr(a)!==yr(b)||sem(a)===sem(b))continue;const p=el(a),q=el(b);if(!p||!q)continue;
  const on=ch&&ch.has(a)&&ch.has(b)?' on':'',cl=`lk ${t==='year'?'year':t==='thesis'?'thesis':''}${on}`,e=`data-e="${C.indexOf(a)} ${C.indexOf(b)}"`,mid=(n,o)=>{const r=n.getBoundingClientRect();return[r.right-W.left,r.left-W.left,r.top-W.top+Math.min(r.height/2,o?99:22)]};
  if(a.opts&&b.opts){const f=[...p.querySelectorAll('li')],g=[...q.querySelectorAll('li')];f.forEach((n,i)=>{if(g[i]){const u=mid(n,1),v=mid(g[i],1);s+=`<path class="${cl}" ${e} d="M${u[0]} ${u[2]}H${v[1]}"/>`}});continue}
  const u=mid(p),v=mid(q),x1=u[0]+(t==='thesis'?1:0),x2=v[1]-(t==='year'?0:1),y1=u[2],y2=v[2];let d;
  if(Math.abs(y1-y2)<1.5)d=`M${x1} ${y1}H${x2}`;else{const k=yr(a),L=lane[k]=lane[k]||[],i=L.includes(b)?L.indexOf(b):L.push(b)-1,m=(x1+x2)/2-2+[0,-4,4][i%3],r=4,w=y2>y1?1:-1;d=`M${x1} ${y1}H${m-r}q${r} 0 ${r} ${w*r}V${y2-w*r}q0 ${w*r} ${r} ${w*r}H${x2}`}
  s+=`<path class="${cl}" ${e} d="${d}" ${t==='year'?'':'marker-end="url(#b)"'} ${t==='thesis'?'marker-start="url(#b)"':''}/>`}
 $('g').innerHTML=s}
// ---- 화면 방식 (A 학기 띠, B 목록, C 2칸) ----
const V='G';st.o=+(new URLSearchParams(location.search).get('o')||0);
const hy=s=>Math.ceil(s/2)+'-'+(s%2?1:2);
// 고른 학기의 홀짝에 맞는 가장 최근 편람: 26-2판이면 1학기는 2026-1, 2학기는 2026-2
const term6=s=>{const[y,t]=D.edition.split('-').map(Number),p=s%2?1:2;return[p>t?y-1:y,p]};
const lastO=x=>{const l=OF&&OF.open[x.c];return l?l.filter(t=>!x.off||t!==R.semester).slice(-1)[0]||'':null};
const sugang=x=>{if(!x.c||altO(x.c))return'';const o=lastO(x);if(o==='')return`<small class="no6">수강편람 ${OF.terms[0]}~${OF.terms[OF.terms.length-1]}에 ${x.off?'다른 개설 기록이':'개설 기록이'} 없는 과목입니다. 개설 여부는 학과에 확인하세요.</small>`;const[y,t]=o?o.split('-').map(Number):term6(sem(x));return`<a class="sgl" target="_blank" rel="noopener" href="https://shine.snu.ac.kr/uni/sugang/cc/cc100.action?cscLocale=ko&srchCond=1&workType=S&srchOpenSchyy=${y}&currSchyy=${y}&srchOpenShtm=${t===1?'U000200001U000300001':'U000200002U000300001'}&srchLanguage=ko&srchSbjtCd=${encodeURIComponent(x.c)}&pageNo=1">${y}-${t} 수강편람에서 보기</a><small>${o?'가장 최근에 열린 학기의 편람입니다.':`지금 나온 가장 최근 ${t}학기 편람입니다.`} 다음 개설 여부는 새 편람이 나온 뒤 확인하세요.</small>`};
const seg6=()=>V==='G'?segG():V==='E'?segE():V==='D'?`<p id="sm6"></p>`+[['1·2학년',1,2],['2·3학년',2,2],['3·4학년',3,2]].map(([t,w,n])=>`<button data-w="${w}" data-n="${n}" aria-pressed="false" style="grid-column:span 2">${t}</button>`).join(''):`<p id="sm6"></p>`+[1,2,3,4,5,6,7,8].map(s=>`<button data-o="${s}"${C.some(x=>sem(x)===s)?'':' disabled'} aria-pressed="false" aria-label="${lab(s)}">${hy(s)}</button>`).join('');
// 트랙이 두 쪽으로 나뉜 학번은 휴대폰에서 한 장으로 합친다. 두 쪽에 다 있는 과목은 한 번만 놓는다(자료 파일은 그대로)
const zone6=x=>({A:1,1:1,B:2,2:2})[x.band]||0;
// 최근 열린 학기: data/offerings.json. 다음 학기에 열린다고 단정하지 않는다
const OF=(e=>e&&JSON.parse(e.textContent))(document.getElementById('offer')),altO=c=>OF&&OF.alt&&OF.alt[c];
// 카드에 붙이는 표: 1학기 과목이 2년간 열리지 않았거나, 놓인 학기와 다른 학기에만 열렸거나, 다른 과 학생을 받지 않는 과목
function offer(c,rec){const l=OF&&c.c&&c.k!=='gen'&&!altO(c.c)&&OF.open[c.c];c.lim=(rec.find(r=>r.code===c.c&&(r.st==='temp'||r.st==='block'&&/개설$/.test(c.by)))||{}).st;
 if(l){const k=l.filter(t=>!c.off||t!==D.edition),h=c.s%2?'1':'2';if(!k.length){if(!c.off&&h==='1')c.tags.push('2년 미개설')}else if(!(c.span>1)&&!k.some(t=>t.endsWith(h))){const w=(h==='1'?2:1)+'학기 개설';if(/ 개설$/.test(c.by))c.by=c.by.replace('개설',w);else c.tags.push(w)}}
 if(c.lim==='block')c.tags.push('수강 제한')}
function adapt(D,ci,ti){const co=D.cohorts[ci]||D.cohorts[0],ms=co.roadmaps,both=V==='G'&&ph()&&ms.length>1&&ms.every(m=>m.track);let rm=ms[ti]||ms[0],r;
 if(both){const at={},id={},items=[],links=[],groups=[];ms.forEach((m,i)=>{for(const x of m.items){const k=x.name+'|'+x.sem;if(at[k])id[x.id]=at[k];else{id[x.id]=at[k]=x.id;items.push(x.band===m.track?{...x,y:x.y+2000*(i+1)}:x)}}
   for(const l of m.links)links.push({...l,a:id[l.a],b:id[l.b]});for(const g of m.groups){const q={...g,items:[...new Set(g.items.map(j=>id[j]))]};if(!groups.some(o=>o.type===q.type&&[...o.items].sort().join()===[...q.items].sort().join()))groups.push(q)}});
  rm={...ms[0],track:undefined,items,links,groups};r=window.adapt({...D,cohorts:D.cohorts.map(c=>c===co?{...c,roadmaps:[rm]}:c)},ci,0);
  const seen={};r.std=ms.flatMap((m,i)=>window.adapt(D,ci,i).std).filter(s=>!seen[s.title]&&(seen[s.title]=1))}
 else r=window.adapt(D,ci,ti);
 r.both=both;const q=new Map(rm.items.map(x=>[x.id,x]));for(const c of r.courses){const x=q.get(c.id);if(x&&x.trackReq)c.trq=x.trackReq;offer(c,r.recognized||[])}return r}
const ext6=x=>/개설$/.test(x.by||'');
const arw6=has=>{const s=q=>`<li><svg class="l" viewBox="0 0 24 10">${q}</svg>`,g=crossF();return s('<path d="M0 5H19" stroke="var(--h1c2b2a)" stroke-width="1.6"/><path d="M18 2.4L24 5L18 7.6z" fill="var(--h1c2b2a)"/>')+'이어 듣기 권장</li>'+(g.length?s(LC.slice(0,g.length).map((k,i,L)=>`<path d="M0 ${5+(i-(L.length-1)/2)*3.6}H24" stroke="${k}" stroke-width="1.8"/>`).join(''))+(g.length>1?'3학년으로 이어짐(같은 번호끼리)':'3학년으로 이어짐')+'</li><li class="cx">선 색은 구분용이며 뜻은 같습니다</li>':'')+(has(x=>x.thesis)?s('<path d="M5 5H19" stroke="var(--h1c2b2a)" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M18 2.4L24 5L18 7.6zM6 2.4L0 5L6 7.6z" fill="var(--h1c2b2a)"/>')+'졸업논문</li>':'')};
const key6=has=>[...['req','sel','teach','gen'].filter(k=>has(x=>x.k===k)).map(k=>`<li><i class="sw ${k}-s"></i>${kd[k]}</li>`),has(x=>x.off)?`<li><i class="sw off6"></i>${D.edition} 미개설</li>`:'',has(x=>x.many)?'<li><i class="sw many-s"></i>전필처럼</li>':'',has(x=>x.rec)?'<li><i class="ear"></i>권장 학기</li>':'',V==='G'&&has(x=>x.isNew)?'<li><i class="sw nw"></i>신규</li>':'',V==='G'&&has(x=>ext6(x))?'<li><i class="tgk">○○ 개설</i>다른 학과에서 개설</li>':'',V==='G'&&has(x=>x.trq)?`<li>${[...new Set(C.map(x=>x.trq).filter(Boolean))].sort().map(t=>`<i class="sw q${t}"></i>트랙 ${t} 필수 전선`).join(' ')}</li>`:'',V==='G'&&has(x=>(x.tags||[]).includes('동시 수강'))?'<li><i class="tgk duo">동시 수강</i>함께 들어야 함</li>':'',has(x=>x.core)?`<li>${ic('i-star')}중심</li>`:'',has(x=>x.en)?`<li class="en">${ic('i-en')}영어</li>`:'',(V==='G'?arw6(has):`<li><svg class="l" viewBox="0 0 24 10"><path d="M0 5H22" stroke="var(--h1c2b2a)" stroke-width="1.8" marker-end="url(#b)"/></svg>이어 듣기 권장</li>`)+`<li><svg class="l" viewBox="0 0 24 10"><path d="M0 5H24" stroke="var(--h9aa6a3)" stroke-width="4"/></svg>1년 과목</li>`].join('');
const icons=x=>{const t=(x.core?`<span>${ic('i-star','중심 교과목')}</span>`:'')+(x.en?`<span class="e">${ic('i-en','영어강의')}</span>`:'');return t?`<span class="i6">${t}</span>`:''};
const more6=x=>[x.off&&'미개설',x.isNew&&'신규',x.by,x.from,x.thesis&&'졸업논문',...(x.tags||[])].filter(Boolean).join(', ');
function bar6(x,pos='',o){const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),k=`${x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${on?'':' dim'}${st.sel===x?' me':''}`,at=`data-i="${C.indexOf(x)}" aria-pressed="${st.sel===x}" style="${pos}"`;
 if(x.opts)return`<button class="og${on?'':' dim'}${st.sel===x?' me':''}" ${at}><em>${esc(ti(x).replace(/ \d$/,''))} ${take(x)}</em><ul>${x.opts.map(q=>`<li>${short(q)}</li>`).join('')}</ul></button>`;
 if(!o)return`<button class="b ${k}" ${at}><b>${nm(x)}</b>${icons(x)}</button>`;
 const m=more6(x);return`<button class="b xp ${k}" ${at}><span class="nm"><b>${nm(x)}</b>${icons(x)}</span><span class="q"><span class="n1"><span>${x.cr?cr(x)+'학점':kd[x.k]}</span><span class="num">${esc(x.c)}</span></span>${m?`<span>${esc(m)}</span>`:''}${R.links.filter(l=>l.a===x&&sem(l.b)>sem(x)&&!l.b.opts).map(l=>`<span class="nx">${nm(l.b)} <i>${hy(sem(l.b))}</i></span>`).join('')}</span></button>`}
const cred=(k,f)=>creds(k,f);
let pos6;
// A: 자리 잡기. 이어지는 과목을 위아래로 붙여 화살표를 짧게 만든다
function place(){const B={};pos6=new Map();
 for(let s=1;s<9;s++){const l=C.filter(x=>sem(x)===s&&!(x.opts&&x.span)),g=l.filter(x=>x.opts),n=l.filter(x=>!x.opts);const H=(x)=>x.opts?2:1,cells=[];
  // 묶음은 오른쪽 칸, 나머지는 왼쪽부터 두 칸씩
  const occ={};let r=0;for(const x of g){cells.push([x,1,r]);for(let i=0;i<H(x);i++)occ['1-'+(r+i)]=1;r+=H(x)}
  let q=0;const free=[];while(free.length<n.length){for(const c of[0,1])if(!occ[c+'-'+q]&&free.length<n.length)free.push([c,q]);q++}
  const rows=Math.max(r,q),all=[];n.forEach((x,i)=>all.push([x,...free[i]]));const last=free.length?Math.max(...free.map(f=>f[1])):0;for(const c of[0,1])if(n.length&&!occ[c+'-'+last]&&!free.some(f=>f[0]===c&&f[1]===last))all.push([null,c,last]);
  B[s]={fix:cells,mv:all,rows}}
 const at=new Map(),grid=()=>{at.clear();for(let s=1;s<9;s++)for(const[x,c,r]of[...B[s].fix,...B[s].mv])if(x)at.set(x,[s,c,r])};
 const E=R.links.filter(l=>sem(l.a)<sem(l.b));
 const block=(s,c,r0,r1)=>[...B[s].fix,...B[s].mv].some(([x,cc,r])=>x&&cc===c&&r>r0&&r<r1);
 const direct=(a,b)=>{const p=at.get(a),q=at.get(b);if(!p||!q||p[1]!==q[1])return false;if(block(p[0],p[1],p[2]+(a.opts?1:0),99)||block(q[0],q[1],-1,q[2]))return false;for(let s=p[0]+1;s<q[0];s++)if(block(s,p[1],-1,99))return false;if(p[0]<3&&q[0]>2&&C.some(x=>x.opts&&x.span))return false;return true};
 // 통로 셋: L(왼쪽 칸의 왼쪽), M(두 칸 사이), Rt(오른쪽 칸의 오른쪽). 한 통로에 선이 겹치지 않게 고른다
 const off=[0];for(let s=1;s<9;s++)off[s]=off[s-1]+(s>1?B[s-1].rows+1:0)+(s===3&&C.some(x=>x.opts&&x.span)?3:0);
 const Y=(p,x)=>off[p[0]]+p[2]+(x.opts?.5:0);
 const route=()=>{const u={L:[],M:[],R:[]},o=new Map();let bad=0;
  const l=E.filter(l=>at.get(l.a)&&at.get(l.b)&&!direct(l.a,l.b)).map(l=>({l,p:at.get(l.a),q:at.get(l.b)})).map(k=>({...k,y1:Y(k.p,k.l.a),y2:Y(k.q,k.l.b)})).sort((a,b)=>(a.y2-a.y1)-(b.y2-b.y1));
  for(const k of l){const ch=k.p[1]!==k.q[1]?['M']:k.p[1]?['R','M']:['L','M'];let bc,bn=1e9;for(const c of ch){const n=u[c].filter(v=>v.y1<k.y2+.3&&k.y1<v.y2+.3&&!(v.l.a===k.l.a&&0)).length+(c==='M'?.4:0);if(n<bn){bn=n;bc=c}}bad+=Math.floor(bn);u[bc].push(k);o.set(k.l,bc)}
  return{o,bad}};
 // 들어오는 선과 나가는 선이 같은 옆면에 붙는 과목
 const cost=()=>{grid();let t=0;const{o,bad}=route();t+=bad*14;for(const[l,c]of o){const p=at.get(l.a),q=at.get(l.b);t+=8+(Y(q,l.b)-Y(p,l.a))*.6+(c==='M'?1.5:0)}
  for(const x of at.keys()){const a=[...o].filter(([l])=>l.a===x||l.b===x);if(a.length>1&&new Set(a.map(q=>q[1])).size<a.length)t+=3}
  for(let s=1;s<9;s++)B[s].mv.forEach(([x,c,r])=>{if(x)t+=.02*Math.abs((r*2+c)-x.o6)+({req:0}[x.k]??.03)*r});return t};
 for(let s=1;s<9;s++)B[s].mv.forEach(([x],i)=>{if(x)x.o6=i});
 let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,snap=()=>[1,2,3,4,5,6,7,8].map(s=>B[s].mv.map(q=>q[0])),load=z=>z.forEach((l,i)=>l.forEach((x,k)=>B[i+1].mv[k][0]=x));
 const climb=()=>{let best=cost(),go=1,k=0;while(go&&k++<20){go=0;for(let s=1;s<9;s++){const m=B[s].mv;for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){[m[i][0],m[j][0]]=[m[j][0],m[i][0]];const c=cost();if(c<best-1e-9){best=c;go=1}else[m[i][0],m[j][0]]=[m[j][0],m[i][0]]}}}return best};
 let best=climb(),z=snap();for(let t=0;t<14;t++){load(z);for(let i=0;i<5;i++){const m=B[1+Math.floor(rnd()*8)].mv;if(m.length>1){const a=Math.floor(rnd()*m.length),b=Math.floor(rnd()*m.length);[m[a][0],m[b][0]]=[m[b][0],m[a][0]]}}const c=climb();if(c<best-1e-9){best=c;z=snap()}}
 load(z);grid();return{B,direct,at,...route()}}
let P;
function viewA(){P=place();let h='<div class="A">';
 for(let s=1;s<9;s++){const o=st.o===s,l=[...P.B[s].fix,...P.B[s].mv].filter(q=>q[0]).sort((a,b)=>a[2]-b[2]||a[1]-b[1]);if(!l.length)continue;const rq=cred('req',q=>q===s),se=cred('sel',q=>q===s),after=cred('req',q=>q>s),as=cred('sel',q=>q>s);
  h+=`<div class="bd${s%2?' y1':''}${o?' o':''}${st.o&&s<st.o?' past':''}" data-s="${s}"><button class="rl" style="grid-row:1/span ${P.B[s].rows}" data-o="${s}" aria-pressed="${o}" aria-label="${lab(s)} 과목번호와 학점 ${o?'접기':'펼치기'}"><b>${Math.ceil(s/2)}학년</b><i>${s%2?1:2}학기</i>${rq?`<small>전필 ${rq}</small>`:''}</button>${l.map(([x,c,r])=>bar6(x,`grid-column:${c?5:3};grid-row:${r+1}${x.opts?'/span 2':''}`,o)).join('')}</div>`;
  if(s===2)for(const x of C.filter(x=>x.opts&&x.span))h+=`<div class="bd sp${st.o===1||st.o===2?' o':''}" style="border-top-style:dashed"><div class="rl"><b>1학년</b><i class="sm">1, 2학기</i></div><div style="grid-column:3/-1" class="wide">${bar6(x)}</div></div>`}
 {const e=[3,4].filter(y=>!C.some(x=>yr(x)===y));if(e.length)h+=`<div class="bd y1 goal"><div class="rl"><b>${e[0]}학년</b>${e[1]?'<i class="sm">4학년</i>':''}</div><div>${D.edition} 로드맵에 과목이 없습니다</div></div>`}
 if(Q){const p=Q.paths[0],gp=gapQ();h+=`<div class="bd y1 goal"><div class="rl"><b>졸업</b></div><div>전공 <b>${p.credit}</b>학점${p.req!=null?` (전필 ${p.req}, 전선 ${p.sel})`:''}<br>${Q.liberal?`교양 <b>${esc(String(Q.liberal))}</b>학점, `:''}전체 <b>${Q.total}</b>학점${gp?`<br><small>${gp}</small>`:''}</div></div>`}
 return h+'</div>'}
function viewB(){let h='<div class="B">';for(let s=1;s<9;s++){const l=C.filter(x=>sem(x)===s);if(!l.length)continue;h+=`<section class="${st.o&&s<st.o?'past':''}"><h3><b>${Math.ceil(s/2)}학년</b> ${s%2?1:2}학기<small>${sum(s)}</small></h3>${l.map(x=>x.opts?bar6(x):`<div class="rw">${bar6(x)}<span>${x.cr?cr(x)+'학점 ':''}<span class="num">${esc(x.c)}</span>${more6(x)?`<br>${esc(more6(x))}`:''}</span></div>`).join('')}</section>`}return h+'</div>'}
function viewC(){let h='<div class="C">';for(let y=1;y<5;y++){const A=C.filter(x=>yr(x)===y);if(!A.length)continue;const L=A.filter(x=>sem(x)%2),Rr=A.filter(x=>sem(x)%2===0),rows=[],done=new Set();
  for(const x of L){if(x.span){rows.push([x,x]);continue}const n=next(x).find(n=>Rr.includes(n)&&!done.has(n));if(n)done.add(n);rows.push([x,n])}for(const x of Rr.filter(x=>!done.has(x))){const i=rows.findIndex(q=>!q[1]&&!(q[0]&&q[0].opts));if(i<0)rows.push([null,x]);else rows[i][1]=x}
  h+=`<div class="Ch"><button data-o="${2*y-1}"><b>${y}학년</b> 1학기<small>${sum(2*y-1)}</small></button><button data-o="${2*y}">2학기<small>${sum(2*y)}</small></button></div><div class="g">${rows.map(([a,b],i)=>(a?bar6(a,`grid-row:${i+1};grid-column:1${a===b?'/-1':''}`):'')+(b&&b!==a?bar6(b,`grid-row:${i+1};grid-column:3`):'')).join('')}</div>`}return h+'</div>'}
// D 넘겨 보기: 두 학년(4칸)씩. 옆으로 밀면 한 학년씩 넘어간다
st.w=+(new URLSearchParams(location.search).get('w')||1);st.n=+(new URLSearchParams(location.search).get('n')||2);
function viewD(){const Y=Array.from({length:st.n},(_,i)=>st.w+i),l=C.filter(x=>Y.includes(yr(x))),rs=[...new Set(l.map(x=>x.r||0))].sort((a,b)=>a-b),used={},n=st.n*2;let h='',mx=0;
 for(const x of l){let c=sem(x)-2*st.w+2,r=Y[0]===1&&yr(x)===1?[...new Set(l.filter(q=>yr(q)===1).map(q=>q.r||0))].sort((a,b)=>a-b).indexOf(x.r||0):[...new Set(l.filter(q=>yr(q)===yr(x)||yr(x)>2).map(q=>q.r||0))].sort((a,b)=>a-b).indexOf(x.r||0);const w=x.span||1;while(Array.from({length:w},(_,i)=>used[c+i+'-'+r]).some(Boolean))r++;for(let i=0;i<w;i++)used[c+i+'-'+r]=1;mx=Math.max(mx,r);h+=bar6(x,`grid-column:${c}/span ${w};grid-row:${r+2}`)}
 return`<div class="D" style="--n:${n}">${Y.flatMap(y=>[2*y-1,2*y]).map((s,i)=>`<div class="dh${s%2?' y':''}" style="grid-column:${i+1};grid-row:1">${s%2?`<b>${yr({s})}학년</b>`:'<b>&nbsp;</b>'}${s%2?1:2}학기</div>`).join('')}${h}</div>`}
const P6=()=>({A:viewA,B:viewB,C:viewC,D:viewD,E:viewE,F:viewF,G:viewF})[V]();
function L6(){if(V==='E')return linksE();if(isF)return linksF();const W=$('map').getBoundingClientRect(),ch=st.sel&&chain(st.sel),el=x=>$('cards').querySelector(`[data-i="${C.indexOf(x)}"]`),svg=$('svg');let s='';svg.setAttribute('viewBox',`0 0 ${W.width} ${W.height}`);svg.setAttribute('preserveAspectRatio','none');svg.classList.toggle('sel',!!st.sel);
 const bx=e=>{const r=e.getBoundingClientRect();return{l:r.left-W.left,r:r.right-W.left,t:r.top-W.top,b:r.bottom-W.top,m:r.top-W.top+r.height/2,c:(r.left+r.right)/2-W.left}};
 const out=(l,d)=>{const{a,b,t}=l,on=ch&&ch.has(a)&&ch.has(b)?' on':'',past='';if(V==='A')s+=`<path class="halo" d="${d}"/>`;const st6=V!=='A'||ch?'':st.o?(sem(a)===st.o?' go6':sem(b)===st.o?'':' lo6'):sem(b)-sem(a)>1?' far6':'';s+=`<path class="lk${st6} ${t==='year'?'year':t==='thesis'?'thesis':''}${on}"${past} data-e="${C.indexOf(a)} ${C.indexOf(b)}" d="${d}" ${t==='year'?'':'marker-end="url(#b)"'} ${t==='thesis'?'marker-start="url(#b)"':''}/>`};
 const E=R.links.filter(l=>el(l.a)&&el(l.b)&&sem(l.a)!==sem(l.b)),turn=(x1,y1,X,y2,x2,r=4)=>{const a=X>x1?1:-1,b=x2>X?1:-1;return`M${x1} ${y1}H${X-a*r}q${a*r} 0 ${a*r} ${r}V${y2-r}q0 ${r} ${b*r} ${r}H${x2}`};
 // 세로 통로 하나에 겹치지 않게 줄을 나눈다
 const lanes=l=>{const L=[];l.sort((a,b)=>a.y1-b.y1||a.y2-b.y2).forEach(q=>{let i=L.findIndex(e=>e<q.y1-6);if(i<0)i=L.push(0)-1;L[i]=q.y2;q.n=i});return L.length};
 if(V==='A'){const F=[...$('cards').querySelectorAll('.bd')].find(b=>b.querySelector('.b')),cs=getComputedStyle(F),gc=cs.gridTemplateColumns.split(' ').map(parseFloat),l0=F.getBoundingClientRect().left+parseFloat(cs.paddingLeft)-W.left,xL=l0+gc[0],xM=xL+gc[1]+gc[2],xR=xM+gc[3]+gc[4],ch3={L:[xL+gc[1]-7,-6],M:[xM+gc[3]/2,6],R:[xR+8,5]},g={L:[],M:[],R:[]};
  // 한 과목의 같은 옆면에 선이 둘 이상이면 들어오는 선은 위, 나가는 선은 아래
  const side=(x,c)=>P.at.get(x)[1]?(c==='R'?'r':'l'):(c==='L'?'l':'r'),ends={};
  for(const[l,c]of P.o){(ends[C.indexOf(l.a)+side(l.a,c)]??=[]).push([l,'a']);(ends[C.indexOf(l.b)+side(l.b,c)]??=[]).push([l,'b'])}
  const yy=(l,k,c,p)=>{const v=ends[C.indexOf(l[k])+side(l[k],c)],h=p.b-p.t;if(v.length<2)return p.t+Math.min(h/2,18);const ins=v.filter(q=>q[1]==='b'),i=k==='b'?0:1;return ins.length===v.length||!ins.length?p.t+Math.min(h/2,18):p.t+(i?Math.min(h*.72,h-9):Math.max(h*.28,9))};
  for(const l of E){const p=bx(el(l.a)),q=bx(el(l.b)),th=l.t==='thesis'?1:0;if(P.direct(l.a,l.b)){out(l,`M${p.c} ${p.b+th}V${q.t-(l.t==='year'?0:1)}`);continue}const c=P.o.get(l);if(c)g[c].push({l,p,q,c,th,y1:yy(l,'a',c,p),y2:yy(l,'b',c,q)})}
  for(const c in g){const n=lanes(g[c]);svg.dataset[c]=n;for(const q of g[c]){const X=c==='M'?ch3.M[0]+(q.n-(n-1)/2)*(n>1?Math.min(8,(gc[3+1-1]-10)/(n-1)):0):ch3[c][0]+q.n*ch3[c][1],a=side(q.l.a,c)==='l',b=side(q.l.b,c)==='l';out(q.l,turn(a?q.p.l-q.th:q.p.r+q.th,q.y1,X,q.y2,b?q.q.l-1:q.q.r+1))}}}
 else if(V==='D'){const G=$('cards').querySelector('.D').getBoundingClientRect(),ln={};for(const l of R.links){const a=el(l.a),b=el(l.b);if(!a&&!b||sem(l.a)>=sem(l.b))continue;const p=a&&bx(a),q=b&&bx(b);if(a&&b){if(q.l<=p.r)continue;if(Math.abs(p.m-q.m)<3){out(l,`M${p.r} ${p.m}H${q.l-(l.t==='year'?0:1)}`);continue}const k=Math.round(q.l);ln[k]=(ln[k]||0)+1;const X=q.l-5-(ln[k]-1)%2*2,u=q.m>p.m?1:-1,r=3;out(l,`M${p.r} ${p.m}H${X-r}q${r} 0 ${r} ${u*r}V${q.m-u*r}q0 ${u*r} ${r} ${u*r}H${q.l-1}`)}
   else if(a)out(l,`M${p.r} ${p.m}H${W.width+18}`);else if(yr(l.a)<st.w)out(l,`M-18 ${q.m}H${q.l-1}`)}}
 else if(V==='B'){const m=E.map(l=>{const p=bx(el(l.a)),q=bx(el(l.b));return{l,p,q,y1:p.m+3,y2:q.m-3}}),n=lanes(m),g=n>1?Math.min(7,26/(n-1)):0;for(const q of m)out(q.l,turn(q.p.l,q.y1,q.p.l-9-q.n*g,q.y2,q.q.l-1))}
 else{const R1=[],L1=[];for(const l of E){const p=bx(el(l.a)),q=bx(el(l.b));if(yr(l.a)===yr(l.b)){if(l.a.opts&&l.b.opts){out(l,`M${p.r} ${p.m}H${q.l}`);continue}const X=(p.r+q.l)/2;Math.abs(p.m-q.m)<2?out(l,`M${p.r} ${p.m}H${q.l-1}`):out(l,p.m<q.m?turn(p.r,p.m,X,q.m,q.l-1):`M${p.r} ${p.m}H${X-4}q4 0 4 -4V${q.m+4}q0 -4 4 -4H${q.l-1}`);continue}(sem(l.b)%2?L1:R1).push({l,p,q,y1:p.m,y2:q.m})}
  const wr=W.width;lanes(R1);R1.forEach(q=>{const X=wr+5+q.n*4;out(q.l,sem(q.l.a)%2?turn(q.p.r,q.y1,(q.p.r+q.q.l)/2,q.y2,q.q.l-1):turn(q.p.r,q.y1,X,q.y2,q.q.r+1))});
  lanes(L1);const hd=y=>{const h=[...$('cards').querySelectorAll('.Ch')][y-1].getBoundingClientRect();return h.top-W.top-4};L1.forEach((q,i)=>{const Z=-6-q.n*4,r=4;if(sem(q.l.a)%2){out(q.l,turn(q.p.l,q.y1,Z,q.y2,q.q.l-1));return}const X=wr+5+q.n*4,Y=hd(yr(q.l.a)+1)-q.n*5;out(q.l,`M${q.p.r} ${q.y1}H${X-r}q${r} 0 ${r} ${r}V${Y-r}q0 ${r} ${-r} ${r}H${Z+r}q${-r} 0 ${-r} ${r}V${q.y2-r}q0 ${r} ${r} ${r}H${q.q.l-1}`)})}
 $('g').innerHTML=s}
function after6(){$('seg').classList.toggle('segE','EFG'.includes(V));if(V==='E')return afterE();if(isF)return afterF();if(V==='D'){$('sm6').textContent='옆으로 밀면 한 학년씩 넘어갑니다';$('seg').style.gridTemplateColumns='repeat(6,1fr)';$('seg').querySelectorAll('[data-w]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.w===st.w&&st.n===2);b.onclick=e=>{e.stopPropagation();st.w=+b.dataset.w;st.sel=null;render()}});return}const s=st.o,rq=cred('req',q=>q===s),F=C.filter(x=>x.k==='sel'&&sem(x)===s),n=F.length,f=F.filter(x=>x.off).length,a=cred('req',q=>q>s);$('sm6').innerHTML=s?`<b>${lab(s)}</b> ${[rq&&`전필 ${rq}학점`,n&&`전선 후보 ${n}과목${f?`(미개설 ${f})`:''}`].filter(Boolean).join(', ')||'교양'}${a+rq?` <span>${hy(s)}부터 전필 ${a+rq}학점</span>`:''}`:'다음에 들을 학기를 고르세요';$('seg').querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.o===st.o))}
function open6(s){st.o=st.o===s?0:s;st.sel=null;render();if(st.o){const b=$('cards').querySelector(`[data-s="${s}"]`);if(b){let q=b.previousElementSibling;const top=b.getBoundingClientRect().top,up=q&&s>1?Math.min(top-q.getBoundingClientRect().top,210):0;scrollBy({top:top-up-nav.offsetHeight-$('seg').offsetHeight-2,behavior:'instant'})}}}

if(!window.sw6){window.sw6=1;let t0,no=0;const m=document.getElementById('map');
 m.addEventListener('touchstart',e=>{t0=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 m.addEventListener('touchend',e=>{if(!t0||!ph()||'EFG'.includes(V))return;const q=e.changedTouches[0],x=q.clientX-t0[0],y=q.clientY-t0[1];t0=null;if(Math.abs(x)<56||Math.abs(x)<Math.abs(y)*1.8)return;no=performance.now()+400;const d=x<0?1:-1;
  if(V==='D'){st.w=Math.min(5-st.n,Math.max(1,st.w+d));st.sel=null;render()}else if(V==='A'){const L=[1,2,3,4,5,6,7,8].filter(s=>C.some(c=>sem(c)===s)),i=L.indexOf(st.o),s=st.o?L[i+d]:null;if(s)open6(s)}},{passive:true});
 m.addEventListener('click',e=>{if(performance.now()<no){e.stopPropagation();e.preventDefault()}},true)}
// ---- E 펼침: 네 학년이 한눈에 보이다가, 누른 학년이 넓어지고 나머지는 색 막대로 좁아진다 ----
// z: 0 전체, 1 펼침. p: 펼친 학년의 순서(손가락을 따라 소수로 움직인다). 모든 자리는 (z, p)로만 정해진다.
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// 좁은 칸에서 낱말의 뜻이 끊기는 자리에만 줄을 바꾸도록 쓰는 낱말
const WD=('바이오 시스템 고분자 컴퓨터 데이터 바이러스 프로그래밍 프로그램 시뮬레이션 소프트웨어 스튜디오 드로잉 그래픽 비즈니스 마케팅 브랜드 콘크리트 메카트로닉스 알고리즘 패키징 리그닌 미생물 수확물 해부 형태 대사 산물 인공 지능 농식품 농산물 농산업 농업 산림 식품 식물 동물 작물 조경 지역 환경 자원 산업 인력 개발 교육 교수 학습 방법론 전문가론 평가론 조직 행정 지도 직업 진로 생명 과학 공학 화학 물리 수학 유기 분석 분자 생물 생리 생태 생화학 '
 +'유전 육종 전체 정보 세포 미시 거시 경제 이론 계량 통계 경영 정책 가격 유통 소비 무역 시장 노동 주택 공간 모형론 계획론 계획 설계 기초 기계 요소 진동 역학 재료 물성 물질 전달 토양 토질 수문 유체 관개 배수 방재 구조 시설 응용 해석 실험 실습 연습 세미나 연구 논문 졸업 작품 학사 개론 입문 총론 원론 기기 진단 병리 제어론 곤충 독성 면역 번식 영양 내분비 발달 성장 생장 형질 전환 조직 배양 분류 식량 사료 약용 원예 종묘 종자 스마트 '
 +'정밀 동력 전기 전자 구동 제어 센서 복합 기능성 천연 합성 목재 건조 제지 공정론 공정 펄프 종이 도료 보호 복원 보전 관리 경관 치유 복지 평가 정보학 지리 야생 수목 도시 공원 녹지 문화 사회 생산 가공 저장 위생 효소 품질 대기 지구 고급 일반 기상 기후 변화 수자원 개발론 지속 가능 원격 탐사 영상 최적 종합 식재 적산 미학 철근 임산물 임산 비선형 계산 모델 선형 대수 상호 작용 교재론 교직 실무 봉사 활동 효과성 청소년 리더십 양성 사례 체계론 질병 반응').split(' ').sort((a,b)=>b.length-a.length);
const cut6=t=>{const o=[];let i=0,rest='';const put=()=>{if(!rest)return;if(o.length&&rest.length<2)o[o.length-1]+=rest;else o.push(rest);rest=''};while(i<t.length){const w=WD.find(w=>t.startsWith(w,i));if(w){put();o.push(w);i+=w.length}else rest+=t[i++]}put();return o.map(esc).join('<wbr>')};
const nm6=x=>ti(x).split(' ').map(cut6).join(' ').replace(/ (\d)/g,'\u202f$1');
const E6={z:0,p:0,vz:0,vp:0,tz:0,tp:0,id:0};
const Ys=()=>[1,2,3,4].filter(y=>C.some(x=>yr(x)===y));
const segE=()=>`<p id="sm6"></p><i class="th6" aria-hidden="true"><span>${['전체',1,2,3,4].map(y=>`<b>${y>0?y+'학년':y}</b>`).join('')}</span></i>`+[0,1,2,3,4].map(y=>`<button data-y="${y}"${y&&!Ys().includes(y)?' disabled':''} aria-pressed="false">${y?y+'학년':'전체'}</button>`).join('');
// 전필을 다 들어도 요건에 모자란 학점: 까닭은 자료의 requirements[].gap, 두 학기에 겹쳐 놓은 과목은 한 번만 센다
const rqT=()=>{const o={};for(const x of C)if(x.k==='req'&&!x.opts)o[x.c||x.n]=+cr(x)||0;return Object.values(o).reduce((a,b)=>a+b,0)};
const gapQ=()=>{const p=Q&&Q.paths[0];if(!p||p.req==null||!/^\d+$/.test(String(p.req)))return'';const n=rqT(),k=p.req-n,g=(D.cohorts[st.ci].requirements||[])[st.rq];return k>0?`${esc(p.n)}의 전필 ${p.req}학점 가운데 로드맵에 전필로 표시된 과목은 ${n}학점입니다. ${g&&g.gap?esc(g.gap)+' ':''}${g&&/확인하세요/.test(g.gap)?'':`나머지 ${k}학점을 무엇으로 채우는지는 학과 사무실에 확인하세요.`}`:''};
function goalE(){if(!Q)return'';const p=Q.paths[0],gp=gapQ();return`<div class="goal6"><b>졸업</b><span>전공 <b>${p.credit}</b>학점${p.req!=null?` (전필 ${p.req}, 전선 ${p.sel})`:''}, ${Q.liberal?`교양 <b>${esc(String(Q.liberal))}</b>학점, `:''}전체 <b>${Q.total}</b>학점${gp?`<br><small>${gp}</small>`:''}</span></div>`}
function cardE(x){const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),k=`${x.opts?'eg':x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${on?'':' dim'}${st.sel===x?' me':''}`,at=`class="ec ${k}" data-i="${C.indexOf(x)}" aria-label="${esc(ti(x))}${x.opts?' '+take(x):''}, ${lab(sem(x))}"`;
 if(x.opts){const T=`${esc(ti(x).replace(/ \d$/,''))} ${x.span?take(x):take(x).replace(' ','&nbsp;')}`,g=`<em>${esc(ti(x).replace(/ \d$/,''))} ${take(x)}</em><ul>${x.opts.map(q=>`<li>${short(q)}</li>`).join('')}</ul>`;return`<button ${at}><i class="v"></i><span class="s"><b>${T}</b></span><span class="l">${g}</span></button>`}
 const m=more6(x);return`<button ${at}><span class="s"><b>${nm6(x)}</b>${icons(x)}</span><span class="l"><span class="nm"><b>${nm6(x)}</b>${icons(x)}</span><span class="q"><span>${x.cr?cr(x)+'학점':kd[x.k]}</span>${x.c?`<span class="num">${esc(x.c)}</span>`:''}${m?`<span>${esc(m)}</span>`:''}</span></span></button>`}
function viewE(){const Y=Ys();return`<div class="E">${Y.map(y=>`<div class="ey" data-y="${y}"><i class="tint"></i><b>${y}학년</b>${[1,2].map(t=>{const s=2*y-2+t,q=[cred('req',v=>v===s)&&`전필 ${cred('req',v=>v===s)}`,cred('sel',v=>v===s)&&`전선 ${cred('sel',v=>v===s)}`].filter(Boolean).join(', ');return`<span class="t${t}">${t}학기${q?`<small>${q}</small>`:''}</span>`}).join('')}</div>`).join('')}${C.map(cardE).join('')}</div>${goalE()}`}
let G6=null;
// 그린 뒤 한 번: 크기를 재고 두 상태(전체, 펼침)의 자리를 계산한다
function setE(){const box=$('cards').querySelector('.E'),W=box.clientWidth,Y=Ys(),n=Y.length,nc=n*2,ci=x=>Y.indexOf(yr(x))*2+(sem(x)%2?0:1);
 const els=C.map(x=>box.querySelector(`[data-i="${C.indexOf(x)}"]`)),M=C.map((x,i)=>({x,i,e:els[i],s:els[i].querySelector('.s'),l:els[i].querySelector('.l'),v:els[i].querySelector('.v'),c:ci(x),w:x.span||1,y:Y.indexOf(yr(x))}));
 const idx=(l,x)=>[...new Set(l.map(q=>q.r||0))].sort((a,b)=>a-b).indexOf(x.r||0),seat=(k,l,rowOf,colOf)=>{const u={};for(const m of l){let r=rowOf(m.x);const c=colOf(m);while(Array.from({length:m.w},(_,i)=>u[c+i+'-'+r]).some(Boolean))r++;for(let i=0;i<m.w;i++)u[c+i+'-'+r]=1;m[k]=r}return u};
 const y1=C.filter(x=>yr(x)===1),u1=seat('r1',M,x=>yr(x)===1?idx(y1,x):idx(C.filter(q=>yr(q)>1),x),m=>m.c);
 const IN=5,GP=7,o=(W-2*IN-(nc-1)*GP)/nc;
 // 펼침의 칸 자리
 const SL=W<330?10:13,GF=W<330?12:15,I1=6,strip=p=>{const f=Y.map((_,i)=>Math.max(0,1-Math.abs(p-i))),g=[];for(let c=0;c<nc-1;c++){const i=c>>1;g[c]=c%2?mix(7,GF,cl(f[i]+f[i+1])):mix(3,GF,f[i])}const F=(W-2*I1-SL*(nc-2)-g.reduce((a,b)=>a+b,0))/2,X=[],w=[];let q=I1;for(let c=0;c<nc;c++){X[c]=q;w[c]=SL+(F-SL)*f[c>>1];q+=w[c]+(g[c]||0)}return{X,w,f}};
 const fw=Y.map((_,i)=>strip(i).w[i*2]);
 box.classList.add('ms');for(const m of M){m.s.style.width=(o*m.w+GP*(m.w-1))+'px';m.l.style.width=(fw[m.y]*m.w+GF*(m.w-1))+'px'}box.classList.add('fit');const rg=document.createRange();for(const m of M){const b=m.s.querySelector('b'),w=b.getBoundingClientRect().width+.2;rg.selectNodeContents(b);for(let q=parseFloat(getComputedStyle(m.s).fontSize);q>10&&rg.getBoundingClientRect().width>w;){q-=.5;b.style.fontSize=q+'px'}}box.classList.remove('fit');for(const m of M){m.hs=m.s.offsetHeight;m.hl=m.l.offsetHeight}box.classList.remove('ms');
 const R1=Math.max(...M.map(m=>m.r1))+1,h1=Y.map((_,i)=>Array.from({length:R1},(_,r)=>Math.max(16,...M.filter(m=>m.y===i&&m.r1===r).map(m=>Math.max(44,m.hl))))),TOP=54,GR=8;
 const h0=Array.from({length:R1},(_,r)=>Math.max(20,...M.filter(m=>m.r1===r).map(m=>m.hs))),q0=[];let yy=48;for(let r=0;r<R1;r++){q0[r]=yy;yy+=h0[r]+7}
 for(const m of M)m.o={x:IN+m.c*(o+GP),y:q0[m.r1],w:o*m.w+GP*(m.w-1),h:h0[m.r1]};
 const H0=yy-1;
 // 선: 꺾는 자리는 다른 과목을 가장 덜 지나는 틈
 const g=$('g');g.innerHTML='';const by=new Map(M.map(m=>[m.x,m])),ch=st.sel&&chain(st.sel),lane={};
 const bend=(a,b,ca,cb,ra,rb,u)=>{let best=cb,bn=1e9;for(let c=ca+a.w;c<=cb;c++){let q=0;for(let i=ca+a.w;i<c;i++)if(u[i+'-'+ra])q++;for(let i=c;i<cb;i++)if(u[i+'-'+rb])q++;if(q<=bn){bn=q;best=c}}const L=lane[best]??=[];let i=L.indexOf(b);if(i<0)i=L.push(b)-1;return[best,[0,-3,3,-1.5,1.5][i%5]]};
 const mk=(l,cls)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path'),on=ch&&ch.has(l.a)&&ch.has(l.b)?' on':'';e.setAttribute('class',`lk ${l.t==='year'?'year':l.t==='thesis'?'thesis':''}${on} ${cls}`);e.dataset.e=C.indexOf(l.a)+' '+C.indexOf(l.b);if(l.t!=='year')e.setAttribute('marker-end','url(#b)');if(l.t==='thesis')e.setAttribute('marker-start','url(#b)');g.append(e);return e};
 const LK=[];for(const l of R.links){const a=by.get(l.a),b=by.get(l.b);if(!a||!b||sem(l.a)>=sem(l.b))continue;LK.push({l,a,b,e:mk(l,''),g:bend(a,b,a.c,b.c,a.r1,b.r1,u1)})}
 // 과목마다 어느 학년의 과목과 바로 이어지는지: 펼친 학년과 이어진 막대만 진하게 둔다
 for(const m of M)m.k=Y.map((_,i)=>LK.some(q=>(q.a===m&&q.b.y===i)||(q.b===m&&q.a.y===i))?1:0);
 const ys=Y.map((y,i)=>{const e=box.querySelector(`.ey[data-y="${y}"]`),c=i*2;return{e,b:e.querySelector('b'),t1:e.querySelector('.t1'),t2:e.querySelector('.t2'),tint:e.querySelector('.tint'),o:{x:IN+c*(o+GP),y:0,w:o*2+GP,h:H0-6}}});
 const mp=$('map').getBoundingClientRect(),bx=box.getBoundingClientRect();
 G6={box,W,Y,M,LK,ys,strip,h1,R1,TOP,GR,H0,o,GP,IN,dx:bx.left-mp.left,dy:bx.top-mp.top,mw:mp.width,rest:mp.height-bx.height}}
function layE(){if(!G6)return;const{box,Y,M,LK,ys,strip,h1,R1,TOP,GR,H0,o,GP}=G6,z=E6.z,S=strip(E6.p),f=S.f,sum=f.reduce((a,b)=>a+b,0)||1,q=[],h=[];let a=TOP;for(let r=0;r<R1;r++){h[r]=f.reduce((t,v,i)=>t+v*h1[i][r],0)/sum;q[r]=a;a+=h[r]+GR}
 const H=mix(H0,a,z);box.style.height=H+'px';const s0=cl(1-z*2.2);
 for(const m of M){const l=m.c+m.w-1,x=S.X[m.c],w=S.X[l]+S.w[l]-x,v=m.o,k=z*f[m.y];m.X=mix(v.x,x,z);m.Y=mix(v.y,q[m.r1],z);m.W=mix(v.w,w,z);m.H=mix(v.h,h[m.r1],z);
  m.e.style.cssText=`transform:translate(${m.X}px,${m.Y}px);width:${m.W}px;height:${m.H}px`;m.s.style.opacity=s0;m.l.style.opacity=cl((k-.12)/.38);const n=m.k.reduce((t,v,i)=>t+v*f[i],0);m.e.style.setProperty('--w',mix(1,mix(.38+.62*n,1,cl(f[m.y]*2.2)),z));if(m.v)m.v.style.opacity=z*cl(1-f[m.y]*2)}
 ys.forEach((t,i)=>{const x=S.X[i*2],w=S.X[i*2+1]+S.w[i*2+1]-x,k=mix(1,f[i],z);t.e.style.cssText=`transform:translate(${mix(t.o.x,x,z)}px,${mix(t.o.y,0,z)}px);width:${mix(t.o.w,w,z)}px;height:${mix(t.o.h,a-GR,z)}px`;t.b.style.transform=`scale(${mix(1,mix(.72,1.12,f[i]),z)})`;t.t1.style.opacity=t.t2.style.opacity=cl(k*2-.5);t.t2.style.transform=`translateX(${mix(o+GP,S.X[i*2+1]-x,z)}px)`;t.tint.style.opacity=z*f[i];t.e.style.setProperty('--sm',cl(z*f[i]*2-1))});
 const svg=$('svg'),{dx,dy}=G6;svg.setAttribute('viewBox',`${-dx} ${-dy} ${G6.mw} ${H+G6.rest}`);svg.setAttribute('preserveAspectRatio','none');svg.classList.toggle('sel',!!st.sel);
 const gx=(c,b)=>{const L=mix(G6.IN+(c-1)*(o+GP)+o,S.X[c-1]+S.w[c-1],z),R=mix(G6.IN+c*(o+GP),S.X[c],z);return(L+R)/2-1+b*cl((R-L)/15,.25)};
 for(const l of LK){const A=l.a,B=l.b,x1=A.X+A.W,x2=B.X-(l.l.t==='year'?0:1),y1=A.Y+A.H/2,y2=B.Y+B.H/2,v=Math.max(f[A.y],f[B.y]);let d;
  if(Math.abs(y1-y2)<1.5)d=`M${x1} ${y1}H${x2}`;else{const X=gx(...l.g),u=y2>y1?1:-1,r=Math.max(0,Math.min(3,Math.abs(y2-y1)/2,X-x1,x2-X));d=`M${x1} ${y1}H${X-r}q${r} 0 ${r} ${u*r}V${y2-u*r}q0 ${u*r} ${r} ${u*r}H${x2}`}
  l.e.setAttribute('d',d);l.e.setAttribute('opacity',mix(1,.18+.82*cl(v*1.3),z))}
 const th=$('seg').querySelector('.th6'),bs=$('seg').querySelectorAll('[data-y]');if(th&&bs.length){const i=mix(Y[0],Y[Y.length-1],Y.length>1?E6.p/(Y.length-1):0)*z,l=Math.floor(i),A=bs[l],B=bs[Math.min(4,l+1)];th.style.cssText=`transform:translate(${mix(A.offsetLeft,B.offsetLeft,i-l)}px,${A.offsetTop}px);width:${A.offsetWidth}px;height:${A.offsetHeight}px`;const sp=th.firstChild,x=mix(A.offsetLeft,B.offsetLeft,i-l);sp.style.cssText=`width:${A.offsetWidth*5}px;height:${A.offsetHeight}px;transform:translateX(${bs[0].offsetLeft-x}px)`}}
const MOVE=new URLSearchParams(location.search).get('move')==='1',calm=()=>!MOVE&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function tickE(t){const dt=Math.min(.032,(t-(E6.t||t-16))/1000);E6.t=t;let rest=true;for(let i=0;i<2;i++)for(const[k,v,g]of[['z','vz','tz'],['p','vp','tp']]){E6[v]+=((E6[g]-E6[k])*400-E6[v]*38)*dt/2;E6[k]+=E6[v]*dt/2}
 for(const[k,v,g]of[['z','vz','tz'],['p','vp','tp']])if(Math.abs(E6[g]-E6[k])>.0015||Math.abs(E6[v])>.02)rest=false;if(rest){E6.z=E6.tz;E6.p=E6.tp;E6.vz=E6.vp=0;E6.id=0}layE();if(!rest)E6.id=requestAnimationFrame(tickE);else seenE()}
const seenE=()=>{if(!st.sel)return;const e=$('cards').querySelector(`[data-i="${C.indexOf(st.sel)}"]`),r=e.getBoundingClientRect(),b=$('d').hidden?innerHeight:$('d').getBoundingClientRect().top,t=nav.offsetHeight+8;if(r.bottom>b-10)scrollBy({top:r.bottom-b+20,behavior:'smooth'});else if(r.top<t)scrollBy({top:r.top-t,behavior:'smooth'})};
// 어디로 갈지만 정하면 스프링이 지금 자리와 속도에서 이어서 움직인다. 도중에 다시 눌러도 끊기지 않는다
function goE(z,i,keep){const Y=Ys();if(z&&!E6.tz&&E6.z<.02&&i!=null)E6.p=i;E6.tz=z;if(i!=null)E6.tp=cl(i,0,Y.length-1);if(st.sel&&!keep){st.sel=null;render();return goE(z,i,1)}sayE();if(calm()){E6.z=z;E6.p=E6.tp;E6.vz=E6.vp=0;layE();seenE();return}if(!E6.id){E6.t=0;E6.id=requestAnimationFrame(tickE)}}
function sayE(){const y=E6.tz?Ys()[E6.tp]:0,rq=cred('req',s=>Math.ceil(s/2)===y),F=C.filter(x=>x.k==='sel'&&yr(x)===y),a=cred('req',s=>s>2*y);$('sm6').innerHTML=y?`<b>${y}학년</b> ${[rq&&`전필 ${rq}학점`,F.length&&`전선 후보 ${F.length}과목`].filter(Boolean).join(', ')||'교양'}${a?` <span>그 뒤 전필 ${a}학점</span>`:''}`:'학년을 누르면 그 학년이 펼쳐집니다';$('seg').querySelectorAll('[data-y]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.y===y));const E=$('cards').querySelector('.E');E.classList.toggle('open',!!y);E.querySelectorAll('.ey,.ec').forEach(e=>{const m=e.dataset.y?+e.dataset.y:yr(C[e.dataset.i]);e.classList.toggle('cur',m===y)})}
function linksE(){$('seg').classList.add('segE');const b=$('cards').querySelector('.E');if(!b)return;if(!G6||G6.box!==b||Math.abs(G6.W-b.clientWidth)>.5||G6.ft!==document.fonts.status){setE();G6.ft=document.fonts.status}layE()}
function afterE(){const Y=Ys();E6.tp=cl(E6.tp,0,Y.length-1);E6.p=cl(E6.p,0,Y.length-1);if(st.sel){const i=Y.indexOf(yr(st.sel));if(!E6.tz||i!==E6.tp){goE(1,i,1);return}}sayE()}
if(!window.e6on){window.e6on=1;const c=$('cards');let d=null,no=0;
 $('seg').addEventListener('click',e=>{const b=e.target.closest('[data-y]');if(!b||V!=='E')return;e.stopPropagation();const y=+b.dataset.y;y?goE(1,Ys().indexOf(y)):goE(0)},true);
 c.addEventListener('click',e=>{if(V!=='E'||!ph())return;const b=e.target.closest('.ec,.ey');if(performance.now()<no){e.stopPropagation();e.preventDefault();return}if(!b)return;const y=b.dataset.y?+b.dataset.y:yr(C[b.dataset.i]),i=Ys().indexOf(y);if(!E6.tz||i!==E6.tp){e.stopPropagation();goE(1,i)}},true);
 // 손가락을 1:1로 따라간다. 세로로 밀면 화면 스크롤에 맡긴다
 c.addEventListener('pointerdown',e=>{if(V!=='E'||!ph()||!e.isPrimary||!E6.tz)return;d={x:e.clientX,y:e.clientY,p:E6.p,i:E6.tp,on:0,h:[[e.timeStamp,e.clientX]]}});
 c.addEventListener('pointermove',e=>{if(!d||!e.isPrimary)return;const x=e.clientX-d.x,y=e.clientY-d.y;if(!d.on){if(Math.abs(y)>10&&Math.abs(y)>Math.abs(x)){d=null;return}if(Math.abs(x)<8||Math.abs(x)<Math.abs(y)*1.2)return;d.on=1;d.x=e.clientX;d.p=E6.p;try{c.setPointerCapture(e.pointerId)}catch{}cancelAnimationFrame(E6.id);E6.id=0;E6.z=E6.tz}
  d.h.push([e.timeStamp,e.clientX]);d.h=d.h.slice(-5);const n=Ys().length-1;let p=d.p-(e.clientX-d.x)/(G6.W*.6);if(p<0)p=p*.25;if(p>n)p=n+(p-n)*.25;E6.p=p;layE()});
 const up=e=>{if(!d)return;const q=d;d=null;if(!q.on)return;no=performance.now()+350;const a=q.h[0],b=q.h[q.h.length-1],v=b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0,w=G6.W*.6,n=Ys().length-1;E6.vp=cl(-v*1000/w,-6,6);let i=Math.round(E6.p-v*160/w);i=cl(i,q.i-1,q.i+1);goE(1,cl(i,0,n))};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)}

// ---- G 세 단계 로드맵 ----
// 0 전체: 기존 로드맵처럼 1·2학년 위, 3·4학년 아래로 한 화면  →  1 네 학기씩: 여덟 학기가 가로 한 줄로 풀림  →  2 두 학기씩: 과목 정보
// 상태는 z(0~2 단계)와 p(왼쪽 끝 학기) 둘뿐이고, 모든 자리·선·단추가 여기서 계산된다.
const isF=V==='G',F6={z:0,p:0,y:0,vz:0,vp:0,vy:0,tz:0,tp:0,ty:null,id:0,fold:{}};
const e6j=x=>nm6(x).replace('e-','e-\u2060'),hrs=x=>{const a=String(x.cr||'').split('-').map(Number);return[a[1]&&`강의 ${a[1]}`,a[2]&&`실습 ${a[2]}`].filter(Boolean).join(' ')};
// 보기 방식은 셋으로 고정
const segG=()=>`<p id="sm6"></p><i class="th6" aria-hidden="true"><span><b>전체</b><b>2년씩</b><b>1년씩</b></span></i><div class="fh" aria-hidden="true" hidden><div></div></div><div class="kp6" id="kp6" hidden></div>`+['전체','2년씩','1년씩'].map((t,i)=>`<button data-z="${i}" aria-pressed="false">${t}</button>`).join('');
const relF=x=>[['이전',R.links.filter(l=>l.b===x&&sem(l.a)<sem(x)).map(l=>l.a)],['다음',R.links.filter(l=>l.a===x&&sem(l.b)>sem(x)).map(l=>l.b)]].filter(q=>q[1].length).map(([t,l])=>`<span class="rel"><i>${t}</i><span>${l.map(o=>`<span class="ro">${e6j(o)} <small>${hy(sem(o))}</small></span>`).join('')}</span></span>`).join('');
// 기존 로드맵처럼 상자 윗변에 걸치는 작은 표와 모서리의 별. 과목명 옆에는 글을 붙이지 않는다
const tagF=x=>[x.off&&['off','미개설'],x.by&&['by',x.by],x.from&&['fr',x.from],x.trq&&['t'+x.trq,x.trq+' 필수'],...(x.tags||[]).filter(t=>t!=='동시 수강'&&!/^트랙/.test(t)).map(t=>['et',t])].filter(Boolean),enF=x=>x.en?`<span class="i6"><span class="e">${ic('i-en','영어강의')}</span></span>`:'';
function cardF(x){const ch=st.sel&&chain(st.sel),on=hit(x)&&(!ch||ch.has(x)),k=`${x.opts?'eg':x.k}${x.many?' many':''}${x.rec?' rec':''}${x.off?' off':''}${x.isNew?' new':''}${x.core?' core':''}${x.trq?' q'+x.trq:''}${on?'':' dim'}${st.sel===x?' me':''}`,at=`class="fc ${k}"${x.span?' data-w="2"':''} data-i="${C.indexOf(x)}" aria-label="${esc(ti(x))}${x.opts?' '+take(x):''}, ${[lab(sem(x)),!x.opts&&kd[x.k],x.many&&'전필처럼',x.cr&&cr(x)+'학점',x.core&&'중심 교과목',x.band&&zone6(x)&&'트랙 '+x.band,...tagF(x).map(t=>t[1]),(x.tags||[]).includes('동시 수강')&&'동시 수강 필수'].filter(Boolean).join(', ')}"`,ly=f=>['s','m','l'].map(q=>`<span class="${q}">${f(q)}</span>`).join('');
 if(x.opts){const T=`<em>${esc(ti(x).replace(/ \d$/,''))} ${take(x)}</em>`,L=`<ul>${x.opts.map(q=>`<li>${short(q)}</li>`).join('')}</ul>`;return`<button ${at}><span class="w">${ly(q=>`<b>${T}${q==='s'?'':L}</b>`)}</span></button>`}
 const m=[x.isNew&&'신규',x.thesis&&'졸업논문'].filter(Boolean).join(', '),B=`<b>${e6j(x).replace(/마이크로(?=프로세서)/,'마이크로<wbr>')}</b>${enF(x)}`,g=tagF(x);return`<button ${at}><span class="w">${ly(q=>q==='l'?`<span class="nm">${B}</span><span class="q"><span>${x.c?`<span class="num">${esc(x.c)}</span> `:''}${x.cr?cr(x)+'학점':kd[x.k]}</span>${m?`<span>${m}</span>`:''}${relF(x)}</span>`:B)}</span>${x.core?`<span class="cs">${ic('i-star','중심 교과목')}</span>`:''}${g.length?`<span class="tgs">${g.map(([k,t])=>`<i class="${k}">${esc(t)}</i>`).join('')}</span>`:''}</button>`}
function viewF(){return`<p class="tp6">누르면 커지고, 커진 뒤 옆으로 밀면 다음 학기</p><div class="Fb">${[1,0].flatMap(t=>[1,2].map(z=>{const x=C.find(x=>zone6(x)===z);return x?`<div class="bz z${z}" data-t="${t}" data-z="${z}"><button data-fold="${z}" aria-label="트랙 ${x.band}"><b>트랙 ${x.band}<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.4L5 6.6L8 3.4"/></svg><small></small></b></button></div>`:""})).join("")}<svg class="Fs s0" aria-hidden="true"></svg><svg class="Fs s1" aria-hidden="true"></svg>${Ys().flatMap(y=>[2*y-1,2*y]).map(s=>{return`<div class="fy" data-s="${s}" role="button" tabindex="0"><span><b>${Math.ceil(s/2)}학년</b> ${s%2?1:2}학기</span></div>`}).join('')}<div class="duo"><i>동시 수강</i></div><div class="duo"><i>동시 수강</i></div>${C.map(cardF).join('')}</div><ul class="key kG">${key6(f=>C.some(f))}</ul><p class="tip6"><span>과목을 누르면 크게 보이고, 한 번 더 누르면 과목 정보가 나옵니다.</span> <span>크게 본 화면은 옆으로 밀어 넘깁니다.</span></p>${goalE()}`}
let G7=null;
// 글자 맞추기(setF)는 글자를 하나씩 줄여 가며 재는 일이라 무겁다. 과목·상자 크기·글꼴이 같으면 잰 값을 다시 쓴다
const FIT={R:null,m:new Map()},ftN=()=>{let n=0;document.fonts.forEach(f=>n+=f.status==='loaded');return n};
// 줄 다듬기. 값이 작을수록 좋다: 네 번 꺾임 40, 두 번 꺾임 10, 남의 선과 만남 12, 줄 하나 더 쓰기 14, 1년 과목이 떨어짐 60
const TUNE=window.TUNE6=(e=>e?JSON.parse(e.textContent):{})(document.getElementById('tune')),sgF=(M,L,pair)=>{let h=5381;for(const c of JSON.stringify([M.map(m=>[m.x.n,m.c,m.w,m.z,m.x.r||0,m.x.opts?1:0]),L.map(l=>[C.indexOf(l.a),C.indexOf(l.b),l.t||'']),pair.map(q=>q.map(m=>M.indexOf(m)))]))h=(h*33^c.charCodeAt(0))>>>0;return h};
function tuneF(p,M,L,pair,tier,nT,ex){const I=M.map((m,i)=>{const o=p.o.get(m);return{i,m,t:o.t,z:m.z,c:nT>1?m.c%4:m.c,w:m.w,h:o.h,r:o.r-(p.zs.find(s=>s.t===o.t&&s.z===m.z)||{r:0}).r,hi:yr(m.x)>1}}),by=new Map(I.map(a=>[a.m.x,a])),NC=nT>1?4:Math.max(...I.map(a=>a.c+a.w));
 const K=L.map(l=>({a:by.get(l.a),b:by.get(l.b),y:l.t==='year'||l.t==='thesis'})).filter(l=>l.a&&l.b&&l.a.m.c<l.b.m.c);if(!K.length)return p;
 const PR=pair.map(q=>q.map(m=>by.get(m.x))),OF=()=>{const o=[[0,0,0],[0,0,0]];for(const t of[0,1])for(const z of[1,2]){let e=0;for(const a of I)if(a.t===t&&a.z<z&&a.hi)e=Math.max(e,o[t][a.z]+a.r+a.h);o[t][z]=e}return o};
 // 수천 번 부르는 계산이라 물체를 새로 만들지 않고 정수 배열을 되쓴다. 값과 더하는 순서는 그대로여서 배치도 같다
 const nk=K.length,SZ=16*(I.reduce((a,b)=>a+b.r+b.h,0)+32),GA=[new Uint8Array(SZ),new Uint8Array(SZ)],HA=new Int32Array(nk*10),VA=new Int32Array(nk*5),RL=new Uint8Array(nk*nk),PD=PR.flat(),zz=I.some(a=>a.z),O0=OF(),SM=[];
 for(let i=0;i<nk;i++)for(let j=0;j<nk;j++)RL[i*nk+j]=K[i].a===K[j].a||K[i].b===K[j].b?1:0;for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)if(I[i].t===I[j].t&&I[i].z===I[j].z&&I[i].c===I[j].c)SM.push(I[i],I[j]);
 const free=(g,r,c0,c1)=>{for(let c=r*16+c0,e=r*16+c1;c<e;c++)if(g[c])return 0;return 1};
 const cost=()=>{const o=zz?OF():O0;let v=0,n0=0,n1=0,nh=0,nv=0;GA[0].fill(0);GA[1].fill(0);for(let q=0;q<I.length;q++){const a=I[q],g=GA[a.t],R0=a.R=o[a.t][a.z]+a.r,e=R0+a.h;for(let j=R0;j<e;j++)for(let i=0;i<a.w;i++)g[j*16+a.c+i]=1;if(a.t){if(e>n1)n1=e}else if(e>n0)n0=e;v+=(a.r+a.h)*.45}
  v+=(n0+n1)*14;const H=(t,r,c0,c1,k)=>{HA[nh]=t;HA[nh+1]=r;HA[nh+2]=c0;HA[nh+3]=c1;HA[nh+4]=k;nh+=5};
  for(let k=0;k<nk;k++){const l=K[k],a=l.a,b=l.b,ea=a.c+a.w,A=GA[a.t];if(a.t!==b.t){if(!free(A,a.R,ea,NC))v+=15;if(!free(GA[b.t],b.R,0,b.c))v+=15;H(a.t,a.R,ea,NC,k);H(b.t,b.R,0,b.c,k);continue}
   if(a.R===b.R&&free(A,a.R,ea,b.c)){H(a.t,a.R,ea,b.c,k);continue}if(l.y){v+=60;continue}
   let g=-1;for(let c=b.c;c>=ea;c--)if(free(A,a.R,ea,c)&&free(A,b.R,c,b.c)){g=c;break}if(g<0){v+=40;continue}v+=10+Math.abs(a.R-b.R)*.3;const lo=Math.min(a.R,b.R),hi=Math.max(a.R,b.R);for(const d of PD)if(d.t===a.t&&(d.c===g||d.c+d.w===g)&&d!==a&&d!==b&&d.R>=lo&&d.R<=hi)v+=7;VA[nv]=a.t;VA[nv+1]=g;VA[nv+2]=lo;VA[nv+3]=hi;VA[nv+4]=k;nv+=5;H(a.t,a.R,ea,g-1,k);H(a.t,b.R,g+1,b.c,k)}
  for(let i=0;i<nv;i+=5){const t=VA[i],x=VA[i+1],lo=VA[i+2],hi=VA[i+3],k=VA[i+4]*nk;for(let h=0;h<nh;h+=5){const r=HA[h+1];if(HA[h]===t&&r>=lo&&r<=hi&&HA[h+2]<=x&&HA[h+3]>=x&&HA[h+4]*nk!==k&&!((r===lo||r===hi)&&RL[k+HA[h+4]]))v+=12}for(let j=i+5;j<nv;j+=5)if(VA[j]===t&&VA[j+1]===x&&VA[j+2]<=hi&&VA[j+3]>=lo&&!RL[k+VA[j+4]])v+=12}
  for(const[a,b]of PR)if(b.r!==a.r+1)v+=90;for(let i=0;i<SM.length;i+=2)if(SM[i].r>SM[i+1].r)v+=.12;return v};
 // 같은 값이 늘 같은 배치로 나오게 정해진 난수를 쓴다
 let sd=7,rn=n=>(sd=(sd*1103515245+12345)&0x7fffffff,(sd>>8)%n);const mx=[0,1].map(t=>[0,1,2].map(z=>Math.max(0,...I.filter(a=>a.t===t&&a.z===z).map(a=>a.r+a.h))+ex)),hit=(a,r,x)=>I.filter(b=>b!==a&&b!==x&&b.t===a.t&&b.z===a.z&&b.c<a.c+a.w&&b.c+b.w>a.c&&b.r<r+a.h&&b.r+b.h>r),
 mv=(a,r)=>{if(r<0||r+a.h>mx[a.t][a.z]||r===a.r)return 0;const q=hit(a,r);if(!q.length){a.r=r;return 1}if(q.length===1&&q[0].w===a.w&&q[0].h===a.h&&q[0].c===a.c){[q[0].r,a.r]=[a.r,q[0].r];return 1}return 0};
 let cur=cost(),bv=cur,bs=I.map(a=>a.r);const NI=7000;const sv=I.map(a=>a.r);for(let n=0;n<NI;n++){const T=9*Math.pow(.03,n/NI);for(let i=0;i<sv.length;i++)sv[i]=I[i].r;let ok=0;if(rn(3)){const a=I[rn(I.length)];ok=mv(a,rn(mx[a.t][a.z]))}else{const l=K[rn(K.length)];if(l.a.t===l.b.t&&l.a.z===l.b.z){const k=rn(mx[l.a.t][l.a.z]);ok=mv(l.a,k)+mv(l.b,k)}}if(!ok)continue;const v=cost();if(v<=cur||rn(10000)/10000<Math.exp((cur-v)/T)){cur=v;if(v<bv-1e-6){bv=v;bs=sv.map((_,i)=>I[i].r)}}else sv.forEach((q,i)=>I[i].r=q)}
 bs.forEach((q,i)=>I[i].r=q);for(let go=1,n=0;go&&n<6;n++){go=0;for(const a of I)for(let k=0;k<mx[a.t][a.z];k++){const sv=I.map(b=>b.r);if(!mv(a,k))continue;const v=cost();if(v<bv-1e-6){bv=v;go=1}else sv.forEach((q,i)=>I[i].r=q)}}cost();const o=new Map(I.map(a=>[a.m,{t:a.t,r:a.R,h:a.h}])),n=[0,1].map(t=>Math.max(0,...I.filter(a=>a.t===t).map(a=>a.R+a.h))),of=OF();return{o,n,zs:p.zs.map(z=>({...z,r:of[z.t][z.z]})),v:bv}}
// 접은 트랙은 줄을 빼고 이름만 남긴다. 다른 과목의 줄은 그대로여서 접을 때 자리가 뒤바뀌지 않는다
function foldQ(p,M){if(!M.some(m=>m.hid))return p;const o=new Map([...p.o].map(([m,q])=>[m,{...q}])),zs=p.zs.map(z=>({...z})),n=[0,0];for(const t of[0,1]){let d=0,l=zs.filter(z=>z.t===t);l.forEach((z,i)=>{const A=M.filter(m=>m.z===z.z&&o.get(m).t===t),e=Math.max(...A.map(m=>o.get(m).r+o.get(m).h)),r0=z.r;z.r-=d;for(const m of A)o.get(m).r-=d;if(A[0].hid){z.fold=1;for(const m of A)Object.assign(o.get(m),{r:z.r,h:1});d+=e-r0}});for(const m of M)if(o.get(m).t===t&&!m.hid)n[t]=Math.max(n[t],o.get(m).r+o.get(m).h);for(const z of l)n[t]=Math.max(n[t],z.r)}return{o,n,zs}}
const stickF=()=>nav.offsetHeight;
function setF(){const box=$('cards').querySelector('.Fb'),tpE=box.previousElementSibling,VW=box.clientWidth;tpE.hidden=false;const H2=R.both?-9:0,Y=Ys(),nc=Y.length*2,nT=nc>4?2:1,s0=2*Y[0]-1;
 const M=C.map((x,i)=>({x,e:box.querySelector(`[data-i="${i}"]`),c:sem(x)-s0,w:x.span||1,z:zone6(x),hid:!!F6.fold[zone6(x)]})),by=new Map(M.map(m=>[m.x,m]));
 const pair=[];for(const m of M)if((m.x.tags||[]).includes('동시 수강')){const o=M.find(q=>q!==m&&q.c===m.c&&M.indexOf(q)>M.indexOf(m)&&(q.x.more||[]).some(t=>(m.x.more||[]).includes(t)));if(o)pair.push([m,o])}
 // 줄 잡기. 선으로 이어진 과목이 먼저(원본의 위아래 순서대로) 줄을 잡아 선이 곧고, 나머지는 빈칸을 위에서부터 채운다
 const place=(tier,h1,h2)=>{const o=new Map(),n=[0,0],zs=[],near=R.links.map(l=>[by.get(l.a),by.get(l.b)]).filter(([a,b])=>a&&b&&tier(a)===tier(b)&&a.z===b.z&&a.c<b.c),tied=new Set(near.flat()),H=m=>m.x.opts?(m.w>1?h2:h1):1;
  for(const t of[0,1])for(const z of[0,1,2]){const A=M.filter(m=>tier(m)===t&&m.z===z);if(!A.length)continue;const st0=z?Math.max(0,...M.filter(m=>o.has(m)&&tier(m)===t&&yr(m.x)>1).map(m=>o.get(m).r+o.get(m).h)):0;let U={};const cell=(m,r)=>{const q=[];for(let i=0;i<m.w;i++)for(let j=0;j<H(m);j++)q.push(m.c+i+'-'+(r+j));return q},put=(m,r)=>{while(cell(m,r).some(k=>U[k]))r++;cell(m,r).forEach(k=>U[k]=1);o.set(m,{t,r,h:H(m)})};
   const T=A.filter(m=>tied.has(m)),one=m=>yr(m.x)===1;for(const m of T)put(m,[...new Set(T.filter(q=>one(q)===one(m)).map(q=>q.x.r||0))].sort((a,b)=>a-b).indexOf(m.x.r||0));
   const used=[...new Set(T.flatMap(m=>[...Array(H(m))].map((_,i)=>o.get(m).r+i)))].sort((a,b)=>a-b);U={};for(const m of T){const q=o.get(m);q.r=used.indexOf(q.r);cell(m,q.r).forEach(k=>U[k]=1)}
   for(const[a,b]of near)if(tier(a)===t&&a.z===z&&o.get(a).r===o.get(b).r)for(let c=a.c+a.w;c<b.c;c++)U[c+'-'+o.get(a).r]=1;
   for(const q of pair)if(A.includes(q[0])){const[a,b]=q,F=(m,r)=>r>=0&&!cell(m,r).some(k=>U[k]);if(!o.has(a)&&!o.has(b)){let r=0;while(!F(a,r)||!F(b,r+1))r++;put(a,r);put(b,r+1)}else if(o.has(a)&&!o.has(b)){const R0=o.get(a).r;put(b,F(b,R0+1)?R0+1:F(b,R0-1)?R0-1:R0+1)}else if(o.has(b)&&!o.has(a)){const R0=o.get(b).r;put(a,F(a,R0-1)?R0-1:R0+1)}}
   for(const m of A)if(!o.has(m))put(m,0);const e=Math.max(...A.map(m=>o.get(m).r+o.get(m).h));for(const m of A)o.get(m).r+=st0;if(z)zs.push({t,z,r:st0,n:e});n[t]=Math.max(n[t],st0+e)}
  return{o,n,zs}},best=(tier,L,k)=>{const key=st.ci+'-'+k,sg=sgF(M,R.links,pair),sv=TUNE[key];let b=null;if(sv&&sv.sg===sg){b={o:new Map(M.map((m,i)=>[m,{t:sv.q[i][0],r:sv.q[i][1],h:sv.q[i][2]}])),n:sv.n,zs:sv.zs}}else{for(const q of L){const p=place(tier,...q);if(!b||p.n[0]+p.n[1]<b.n[0]+b.n[1])b=p}const t0=performance.now();b=tuneF(b,M,R.links,pair,tier,k?1:nT,1);(window.TT6??=[]).push(Math.round(performance.now()-t0));TUNE[key]={sg,q:M.map(m=>{const o=b.o.get(m);return[o.t,o.r,o.h]}),n:b.n,zs:b.zs}}return foldQ(b,M)},T0=m=>nT>1&&m.c>3?1:0,q0=best(T0,[[3,3],[2,3],[2,2]],0),q1=best(()=>0,[[3,3],[3,2],[2,2]],1);
 for(const m of M){m.q0=q0.o.get(m);m.q1=q1.o.get(m)}
 // 0단계 치수: 상자는 글자 두 줄이 편한 높이까지만, 남는 높이는 상자 사이·학기 제목·두 단 사이 여백으로 나눈다
 const fo=q0.zs.some(s=>s.fold),up=q=>Math.min(...q.map(l=>by.get(l.a).z*100+by.get(l.a).q0.r)),cross=crossF().sort((p,q)=>up(p)-up(q)),PAD=21,GP=13,CW=(VW-2*PAD-3*GP)/4,N=q0.n[0]+q0.n[1];
 // 줄 간격은 31px 밑으로 줄이지 않는다: 상자 위에 걸치는 작은 표가 앞 상자와 과목명을 가리지 않는 가장 좁은 간격. 한 화면을 넘으면 그만큼 아래로 이어진다
 const tagd=m=>m.x.core||tagF(m.x).length||pair.some(q=>q.includes(m)),ZD=[{up:10,top:6,lab:11,gap:4,tag:8,bot:9,btw:7},{up:14,top:8,lab:13,gap:5,tag:10,bot:12,btw:9},{up:18,top:10,lab:16,gap:7,tag:11,bot:15,btw:12}];
 // 줄 위에 걸치는 표가 없는 줄은 한 화면을 넘을 때 4px까지 좁힌다. 그래도 넘으면 지도 위 안내 줄을 뺀다(같은 안내가 지도 아래에 있다)
 const cutR=[0,1].map(t=>[...Array(q0.n[t]+1)].map((_,r)=>r&&r<q0.n[t]&&!M.some(m=>!m.hid&&m.q0.t===t&&m.q0.r===r&&tagd(m))?1:0)),nCut=q0.zs.length?0:cutR.flat().reduce((a,b)=>a+b,0),avF=()=>innerHeight-(box.getBoundingClientRect().top+scrollY)-4;if(!fo&&nT*32+18+32*N-4*nCut>avF())tpE.hidden=true;const AV=avF();
 for(const[q,k]of[[q0,'q0'],[q1,'q1']])for(const s of q.zs){const l=M.filter(m=>m.z===s.z&&m[k].t===s.t),f=l.filter(m=>m[k].r===s.r),lc=k==='q0'&&nT>1?(s.t?4:2):Math.max(0,3-s0),d=f.some(m=>tagF(m.x).length||pair.some(q=>q.includes(m)))?1:f.some(m=>m.x.core&&m.c===lc)?.75:0,pz=q.zs.filter(o=>o.t===s.t&&o.z<s.z).pop();s.hd=ZD.map(D=>s.fold?D.top*2+D.lab:D.top+D.lab+D.gap+D.tag*d);s.gp=ZD.map(D=>pz?(pz.fold?0:D.bot)+D.btw:D.up)}
 const add=(s,L,g)=>s.hd[L]+s.gp[L]-(s.fold?0:g),exZ=(q,t,L,g)=>q.zs.filter(s=>s.t===t).reduce((a,s)=>a+add(s,L,g),0),tops=(q,t,P,hd,L,g)=>[...Array(q.n[t]+1)].map((_,r)=>hd+r*P+q.zs.filter(s=>s.t===t&&s.r<=r).reduce((a,s)=>a+add(s,L,g),0)),zTop=(q,s,P,hd,L,g)=>hd+s.r*P+q.zs.filter(o=>o.t===s.t&&o.z<s.z).reduce((a,o)=>a+add(o,L,g),0)-g+s.gp[L],endB=(q,t)=>{const l=q.zs.filter(s=>s.t===t).pop();return l&&!l.fold},top1=M.some(m=>!m.hid&&!m.q0.r&&tagd(m)),GAP=10;
 let hd=top1?32:23,band=nT>1?18:0;const ZH=exZ(q0,0,0,GAP)+exZ(q0,1,0,GAP),P0=fo?32:cl((AV-nT*hd-band-ZH)/N,32,36),spare=fo?0:Math.max(0,AV-nT*hd-band-ZH-P0*N);hd+=Math.min(7,spare/6);band+=nT>1?Math.min(14,spare/3):0;
 const B0=Math.min(26,P0-GAP),over=nT*hd+band+ZH+P0*N-AV,cut=over>0&&nCut?Math.min(4,over/nCut):0,R0=[tops(q0,0,P0,hd,0,P0-B0),tops(q0,1,P0,hd,0,P0-B0)].map((l,t)=>{let d=0;return l.map((y,r)=>y-(d+=cutR[t][r]*cut))}),end0=t=>R0[t][q0.n[t]]-(P0-B0)+(endB(q0,t)?ZD[0].bot:0),T1=nT>1?end0(0)+band:0;
 const S1=(VW-28)/4,S2=(VW-40)/2,AV1=innerHeight-stickF()-34-8,B1=36,P1=fo?B1+14:cl((AV1-exZ(q1,0,1,14))/q1.n[0],B1+14,B1+17),R1=tops(q1,0,P1,35,1,P1-B1);
 const L=[{CW,GP,P:P0,B:B0,HD:hd,H:(nT>1?T1+end0(1):end0(0))+4},{CW:S1-12,GP:12,S:S1,X:15,P:P1,B:B1,HD:34,H:R1[q1.n[0]]-(P1-B1)+(endB(q1,0)?ZD[1].bot:0)+2},{CW:S2-22,GP:22,S:S2,X:20,HD:36+H2*1.7,G:18}];
 const old=G7;G7=window.F7={ZD,q0,q1,box,pair,tf:7.4,VW,Y,nc,nT,s0,M,by,cross,PAD,T1,L,AV,n:[q0.n,q1.n],ft:document.fonts.status,hs:[...box.querySelectorAll('.fy')].map(e=>({e,c:e.dataset.s-s0}))};
 for(const m of M){m.X0=PAD+(m.c%4)*(CW+GP);m.Y0=(m.q0.t?T1:0)+R0[m.q0.t][m.q0.r];m.W0=CW*m.w+GP*(m.w-1);m.H0=R0[m.q0.t][m.q0.r+m.q0.h-1]-R0[m.q0.t][m.q0.r]+B0}
 for(const m of M){m.Y1=R1[m.q1.r];m.H1=R1[m.q1.r+m.q1.h-1]-R1[m.q1.r]+B1}
 // 글자: 상자 크기는 그대로 두고 낱말이 끊기지 않고 들어가는 가장 큰 글자를 고른다
 const FS=[12.5,11.5,10.5,9.5,8.75,8.25,8,7.75,7.4,6.9,6.4],run=(sel,ms,k,from,to,ease=0)=>{let l=ms.map(m=>{const e=m.e.querySelector(sel),W=k?L[k].CW*m.w+L[k].GP*(m.w-1)-(m.x.opts?0:VW<340?3:6):m.W0,H=k?m.H1:m.H0-1.5;e.style.width=W+'px';e.style.left=`calc(50% - ${W/2}px)`;return{m,e,H,W}});for(const z of FS){if(z>from||z<to||!l.length)continue;const r=z<MF-.05?z/MF:1;for(const q of l){const s=q.e.style,w=q.W/r;s.fontSize=z/r*FK+'px';s.width=w+'px';s.left=`calc(50% - ${w/2}px)`;s.scale=r<1?r:'';s.height=r<1?100/r+'%':'';s.top=r<1?50-50/r+'%':''}l=l.filter(q=>q.e.scrollHeight>(q.H+.5+ease*z)/r||q.e.scrollWidth>q.e.clientWidth+.5)}return l.map(q=>q.m)},fit=(s,k,ms,from,to)=>run(s,run(s,ms,k,from,to),k,to+.5,to-1.2,.22),O=M.filter(m=>m.x.opts),S=M.filter(m=>!m.x.opts);
 if(FIT.R!==R||FIT.m.size>20){FIT.R=R;FIT.m.clear()}const fk=[VW,ftN(),(c=>c.fontFamily+c.fontWeight+c.padding)(getComputedStyle(box.querySelector('.fc:not(.off,.eg,.many) .s')||box.querySelector('.s'))),L[1].CW,L[1].GP,...M.flatMap(m=>[m.W0,m.H0,m.H1])].join(),fc=FIT.m.get(fk);
 box.classList.toggle('nr',VW<340);if(fc)M.forEach((m,i)=>{const q=fc.q[i];m.need=q.n;if(q.o)m.e.classList.add('nol');m.e.querySelectorAll('.s,.m,.l').forEach((e,j)=>e.style.cssText=q.c[j])});else box.classList.add('ms');if(!fc)for(const m of M){const e=m.e.querySelector('.l'),W=L[2].CW*m.w+L[2].GP*(m.w-1);e.style.width=W+'px';e.style.left=`calc(50% - ${W/2}px)`;e.style.fontSize=(VW<350?13:14.5)*FK+'px';m.need=Math.ceil(e.scrollHeight)+1}
 {const G=18,bt=Array(nc).fill(53+H2*1.7),z0=Math.max(0,3-s0),V=M.filter(m=>!m.hid),grp=new Map(V.map(m=>[m,[m]])),thru=[];
  for(const l of R.links){const a=by.get(l.a),b=by.get(l.b);if(!a||!b||a.hid||b.hid||a.c>=b.c||a.q1.r!==b.q1.r||a.z!==b.z||V.some(m=>m!==a&&m!==b&&m.c<b.c&&m.c+m.w>a.c+a.w&&m.q1.r<=a.q1.r&&m.q1.r+m.q1.h>a.q1.r))continue;thru.push([a,b]);const p=grp.get(a),q=grp.get(b);if(p!==q){p.push(...q);for(const m of q)grp.set(m,p)}}
  // 줄이 다른 두 과목: 전체 보기에서 고른 줄대로 선이 지나갈 칸을 비워 두 번만 꺾이게 한다
  const via=[];for(const l of R.links){const a=by.get(l.a),b=by.get(l.b);if(!a||!b||a.hid||b.hid||a.c+a.w>=b.c||a.q1.r===b.q1.r||a.z!==b.z)continue;const fr=(m,c)=>!V.some(q=>q.c<=c&&q.c+q.w>c&&q.q1.r<=m.q1.r&&q.q1.r+q.q1.h>m.q1.r),ea=a.c+a.w,cs=[...Array(b.c-ea)].map((_,i)=>ea+i),k=cs.concat(b.c).find(g=>cs.every(c=>fr(c<g?a:b,c)));if(k!=null)for(const c of cs)via.push([c<k?a:b,c])}
  const sets=[...new Set(grp.values())].sort((p,q)=>p[0].q1.r-q[0].q1.r||Math.min(...p.map(m=>m.c))-Math.min(...q.map(m=>m.c))),zd=new Set(),toZ=z=>{for(const s of q1.zs)if(s.z<=z&&!zd.has(s.z)){zd.add(s.z);s.y2=Math.max(...bt.slice(z0))-G+s.gp[2];for(let c=z0;c<nc;c++)bt[c]=s.y2+s.hd[2]+(s.fold?G:0)}};
  for(const g of sets){toZ(g.find(m=>m.z)?.z||0);
   const go=thru.filter(([a])=>g.includes(a)).flatMap(([a,b])=>[...Array(b.c-a.c-a.w)].map((_,i)=>a.c+a.w+i)).concat(via.filter(([m])=>g.includes(m)).map(q=>q[1])),y=Math.max(...g.flatMap(m=>[...Array(m.w)].map((_,i)=>bt[m.c+i])),...go.map(c=>bt[c]-G));
   for(const m of g){m.Y2=y;m.H2=m.need;for(let i=0;i<m.w;i++)bt[m.c+i]=y+m.need+G}for(const c of go)bt[c]=Math.max(bt[c],y+14+G)}
  toZ(9);L[2].H=Math.max(...bt)-G+(endB(q1,0)?ZD[2].bot:0)+2}
 {const z=(q,Y,H,t,k)=>q.zs.filter(s=>k==null?1:s.t===k).map(s=>{if(s.fold)return[s.t+'-'+s.z,null];const l=M.filter(m=>m.z===s.z&&m[t].t===s.t);return[s.t+'-'+s.z,Math.min(...l.map(m=>m[Y])),Math.max(...l.map(m=>m[Y]+m[H]))]}),g=(q,l,k)=>Object.fromEntries(l.map(([i,y,e])=>{const s=q.zs.find(s=>s.t+'-'+s.z===i),a=s.hd[k];if(s.fold)return[i,[k?k>1?s.y2:zTop(q,s,P1,35,1,P1-B1):(s.t?T1:0)+zTop(q,s,P0,hd,0,P0-B0),a]];return[i,[y-a,e+ZD[k].bot-y+a]]}));G7.z0=g(q0,z(q0,'Y0','H0','q0'),0);G7.z1=g(q1,z(q1,'Y1','H1','q1'),1);G7.z2=g(q1,z(q1,'Y2','H2','q1'),2);for(const m of M)if(m.hid){m.Y0=G7.z0[m.q0.t+'-'+m.z][0];m.Y1=G7.z1['0-'+m.z][0];m.Y2=G7.z2['0-'+m.z][0];m.H2=m.need}for(const m of M){m.e.style.visibility=m.hid?'hidden':'';m.e.style.opacity=''}}
 if(fc)G7.bad=fc.bad;else{G7.bad=[...fit('.s',0,S,10.5,VW<340?7.4:8),...fit('.s',0,O,10.5,8),...fit('.m',1,S,12.5,9),...fit('.m',1,fit('.m',1,O,11.5,8).filter(m=>(m.e.classList.add('nol'),1)),11.5,8),...M.filter(m=>{const e=m.e.querySelector('.l');return e.scrollWidth>e.clientWidth+.5})].map(m=>ti(m.x));box.classList.remove('ms');FIT.m.set(fk,{bad:G7.bad,q:M.map(m=>({n:m.need,o:m.e.classList.contains('nol'),c:[...m.e.querySelectorAll('.s,.m,.l')].map(e=>e.style.cssText)}))})}
 box.querySelector('.s0').innerHTML=markF('0')+drawF(0,{x:m=>m.X0,y:m=>m.Y0,w:m=>m.W0,h:m=>m.H0,ly:m=>m.H0/2,t:m=>m.q0.t,c:m=>m.c%4,cx:c=>PAD+c*(CW+GP),CW,GP,gap:P0-B0-cut/2},'0');G7.u=-1;
 if(old){F6.p=F6.tp=cl(F6.tp,0,maxF(F6.tz))}}
// 선 끝을 촉 길이만큼 줄여 촉 밑동에서 끝낸다. 촉 끝까지 그으면 뾰족한 끝 양옆으로 선이 삐져나온다 (촉 표시의 refX=2와 짝)
const cutP=(d,e,a)=>{if(e)d=d.replace(/([LH])(-?[\d.]+)([ ,]-?[\d.]+)?$/,(m,c,x,y='')=>c+(x-e)+y);return a?d.replace(/^M(-?[\d.]+)/,(m,x)=>'M'+(+x+a)):d};
// 화살표 머리는 선 굵기의 3배 남짓. 머리가 들어갈 곧은 자리(HL)를 남기고 꺾어서 선과 머리가 이어져 보인다
const HL=k=>+k?5.8:4.4,LC=['var(--hb45309)','var(--h7a3db8)','var(--h007a87)'],markF=k=>['m','o','t',0,1,2].map(i=>`<marker id="f${i}${k}" viewBox="0 0 10 10" refX="2" refY="5" markerUnits="userSpaceOnUse" markerWidth="${i==='t'?HL(k)*.72:HL(k)}" markerHeight="${i==='t'?HL(k)*.72:HL(k)}" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z"${LC[i]?` style="fill:${LC[i]}"`:''}/></marker>`).join('');
// 2학년에서 3학년으로 넘어가는 선을 서로 이어진 과목끼리 묶는다
function crossF(){const g=[];if(!C.some(x=>sem(x)<5)||!C.some(x=>sem(x)>4))return g;for(const l of R.links.filter(l=>sem(l.a)<5&&sem(l.b)>4)){const h=g.filter(q=>q.some(o=>o.a===l.a||o.b===l.b)),n=[...h.flat(),l];for(const q of h)g.splice(g.indexOf(q),1);g.push(n)}return g.sort((p,q)=>C.indexOf(p[0].a)-C.indexOf(q[0].a))}
// 꺾인 점을 둥글게 잇는다
const polyF=(p,r,h=0)=>{let d=`M${p[0]}`;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]),q=Math.min(r,u/2,i===p.length-2?Math.max(0,v-h):v/2);if(q<.3){d+=`L${b}`;continue}const f=(o,l)=>[b[0]+(o[0]-b[0])/l*q,b[1]+(o[1]-b[1])/l*q];d+=`L${f(a,u)}Q${b} ${f(c,v)}`}return d+`L${p[p.length-1]}`};
// 선: 상자를 지나지 않게 상자 사이 세로 틈과 줄 사이 가로 틈으로만 다닌다. 같은 틈을 쓰는 선은 서로 비켜 간다
function drawF(k,g,id){const{VW,cross,PAD,T1}=G7,M=G7.M.filter(m=>!m.hid),ch=st.sel&&chain(st.sel),lane={},seen=new Set(),hl=HL(k),grp=l=>cross.findIndex(q=>q.includes(l));let out='';
 const put=(l,d,far,cut)=>{const on=ch&&ch.has(l.a)&&ch.has(l.b),i=l.t==='thesis'?-1:grp(l),q=l.t==='thesis'?'t':on?'o':i>=0?i%3:'m',hc=hl*.76*(q==='t'?.72:1);if(l.t!=='year'&&!cut)d=cutP(d,hc,q==='t'?hc:0);out+=`<path class="lk ${l.t==='year'?'year':l.t==='thesis'?'thesis':''}${far?' far':''}${on?' on':''}"${i>=0&&!on?` style="stroke:${LC[i%3]}"`:''} d="${d}" ${l.t==='year'||cut?'':`marker-end="url(#f${q}${id})"`} ${l.t==='thesis'?`marker-start="url(#f${q}${id})"`:''}/>`},sib=(p,q)=>p.a===q.a||p.b===q.b,slot=(key,l,p,q)=>{const L=lane[key]??=[],lo=Math.min(p,q)-3,hi=Math.max(p,q)+3,s=L.find(o=>sib(o.l,l));let n=s?s.n:0;if(!s)while(L.some(o=>o.n===n&&o.lo<=hi&&o.hi>=lo))n++;L.push({l,lo,hi,n});return n};
 for(const l of R.links){const a=G7.by.get(l.a),b=G7.by.get(l.b);if(!a||!b||a.hid||b.hid||a.c>=b.c)continue;const ta=g.t(a),tb=g.t(b),ac=g.c(a)+a.w,bc=g.c(b),x1=g.x(a)+g.w(a)+(l.t==='thesis'?1:0),x2=g.x(b)-1*(l.t!=='year'),y1=g.y(a)+g.ly(a),y2=g.y(b)+g.ly(b);
  const hits=(c0,c1,y,t)=>M.filter(m=>g.t(m)===t&&g.c(m)<c1&&g.c(m)+m.w>c0&&g.y(m)<y&&g.y(m)+g.h(m)>y).length,gx=(c,t,p,q)=>g.cx(c)-g.GP*(k?.6:.63)-[0,1,-.9][slot(t+'x'+c,l,p,q)%3]*(k?4.5:3.2),gy=(y,t)=>y+[0,1,-1][slot(t+'y'+Math.round(y),l,0,1)%3]*3;
  if(ta!==tb){const i=grp(l),p=[[x1,y1]],on=ch&&ch.has(l.a)&&ch.has(l.b),e=[];
   if(hits(ac,4,y1,ta)){const y=gy(g.y(a)+g.h(a)+g.gap/2,ta),x=gx(ac,ta,y1,y);p.push([x,y1],[x,y],[VW,y])}else p.push([VW,y1]);
   if(hits(0,bc,y2,tb)){const tg=y=>M.filter(m=>g.t(m)===tb&&g.c(m)<bc&&tagF(m.x).length&&Math.abs(g.y(m)-y-g.gap/2)<g.gap*.7).length,ya=g.y(b)-g.gap/2,yb=g.y(b)+g.h(b)+g.gap/2,y=gy(tg(yb)<tg(ya)?yb:ya,tb),x=gx(bc,tb,y,y2);e.push([0,y],[x,y],[x,y2])}else e.push([0,y2]);e.push([x2,y2]);const nb=(x,y)=>cross.length>1?`<g class="nb${on?' on':''}" transform="translate(${x},${y})"><circle r="5" fill="${LC[i%3]}"/><text y="2.7">${i+1}</text></g>`:'';for(const[k,q,x]of[['a'+C.indexOf(l.a),p,VW-8],['b'+C.indexOf(l.b),e,8]]){if(seen.has(k)&&!on)continue;seen.add(k);put(l,polyF(q,4,hl),1,k[0]==='a');out+=nb(x,q===p?q[q.length-1][1]:q[0][1])}continue}
  if(Math.abs(y1-y2)<.5&&!hits(ac,bc,y1,ta)){put(l,`M${x1} ${y1}H${x2}`);continue}
  let best=bc,bn=1e9;for(let c=ac;c<=bc;c++){const n=hits(ac,c,y1,ta)+hits(c,bc,y2,ta);if(n<=bn){bn=n;best=c}}
  if(bn){const y=gy(k?M.filter(m=>g.c(m)<bc&&g.c(m)+m.w>ac).flatMap(m=>[g.y(m)-g.gap/2,g.y(m)+g.h(m)+g.gap/2]).filter(y=>!hits(ac,bc,y-3,ta)&&!hits(ac,bc,y+3,ta)).sort((p,q)=>Math.abs(p-y1)+Math.abs(p-y2)-Math.abs(q-y1)-Math.abs(q-y2))[0]??g.y(b)-g.gap/2:y2>y1?g.y(b)-g.gap/2:y2<y1?g.y(b)+g.h(b)+g.gap/2:g.y(b)-g.gap/2,ta),u=gx(ac,ta,y1,y),v=gx(bc,ta,y,y2);put(l,polyF([[x1,y1],[u,y1],[u,y],[v,y],[v,y2],[x2,y2]],k?6:4,hl));continue}
  const X=gx(best,ta,y1,y2);put(l,polyF([[x1,y1],[X,y1],[X,y2],[x2,y2]],k?6:4,hl))}
 return out}
const maxF=z=>Math.max(0,G7.nc-(z>1?2:4)),wideF=u=>{const[,a,b]=G7.L,q={};for(const k of['CW','GP','S','X','HD','H'])q[k]=mix(a[k],b[k],u);q.gap=mix(a.P-a.B,b.G,u);q.y=m=>mix(m.Y1,m.Y2,u);q.h=m=>mix(m.H1,m.H2,u);return q};
const nCol=t=>t?4:Math.max(0,3-G7.s0);
function layF(){if(!G7)return;const{box,L,M,hs,T1,PAD,VW}=G7,{z,p}=F6,v=cl(z),u=cl(z-1),g=wideF(u),S=box.style,o=(n,a)=>S.setProperty(n,a);
 S.height=mix(L[0].H,g.H,v)+'px';o('--a',1-cl(v/.45));o('--b',Math.min(cl((v-.35)/.45),1-cl(u/.4)));o('--c',cl((u-.35)/.45));o('--k',cl((v-.6)/.4));o('--h',mix(1,1.13,u));
 const X=c=>g.X+(c-p)*g.S;for(const m of M){const w=g.CW*m.w+g.GP*(m.w-1),x=X(m.c),y=g.y(m),h=g.h(m),s=m.e.style;m.x1=x;s.transform=`translate(${mix(m.X0,x,v)}px,${mix(m.Y0,y,v)}px)`;s.width=mix(m.W0,w,v)+'px';s.height=mix(m.H0,h,v)+'px'}
 box.querySelectorAll('.bz').forEach(e=>{const t=+e.dataset.t,z=e.dataset.z,q=G7.z0[t+'-'+z],i='0-'+z,A=G7.z1[i],B=G7.z2[i];e.hidden=!q;if(!q)return;const c=nCol(t),n=t?4:Math.max(0,4-c),x0=PAD+(c%4)*(L[0].CW+L[0].GP)-5,w0=n*(L[0].CW+L[0].GP)-L[0].GP+10,x1=X(c)-g.GP/2,x=mix(x0,x1,v),y=mix(q[0],mix(A[0],B[0],u),v);e.style.transform=`translate(${x}px,${y}px)`;const nw=!t&&G7.z0['1-'+z]?n+4:n;e.style.width=mix(w0,nw*g.S+.5,v)+'px';e.style.height=mix(q[1],mix(A[1],B[1],u),v)+'px';const bt=e.firstChild,nm=bt.firstChild,zn=G7.ZD,fd=!!F6.fold[z],two=G7.z0['0-'+z]&&t,wx=nw*g.S-(fd?118:62),op=mix(1,two?0:cl((VW-64-x)/20),cl(v*2));bt.style.height=mix(zn[0].top+zn[0].lab+zn[0].gap,mix(zn[1].top+zn[1].lab+zn[1].gap,zn[2].top+zn[2].lab+zn[2].gap,u),v)+'px';bt.style.visibility=op<.05?'hidden':'';nm.style.opacity=op;nm.style.top=mix(zn[0].top,mix(zn[1].top,zn[2].top,u),v)+'px';nm.style.transform=`translateX(${cl(-x+mix(3,14,u),0,Math.max(0,wx))}px)`;const nn=fd?M.filter(m=>m.z==z&&(v>.5||m.q0.t===t)).length+'과목':'';if(nm.lastChild.textContent!==nn)nm.lastChild.textContent=nn;if(bt.getAttribute('aria-expanded')!==String(!fd))bt.setAttribute('aria-expanded',!fd);e.style.borderRadius=mix(8,0,v)+'px'});
 box.querySelectorAll('.duo').forEach((e,i)=>{const q=G7.pair[i];e.hidden=!q;if(!q)return;const[a,b]=q.map(m=>({x:mix(m.X0,X(m.c),v),y:mix(m.Y0,g.y(m),v),w:mix(m.W0,g.CW,v),h:mix(m.H0,g.h(m),v)})),y=Math.min(a.y,b.y)-4;e.style.transform=`translate(${a.x-3.5}px,${y}px)`;e.style.width=a.w+7+'px';e.style.height=Math.max(a.y+a.h,b.y+b.h)-y+3.5+'px'});o('--t',mix(mix(G7.tf,9,v),11,u)*FK+'px');
 for(const{e,c}of hs){e.firstChild.style.opacity=mix(1,cl((VW-44-X(c))/16),cl(v*2));e.style.transform=`translate(${mix(PAD+(c%4)*(L[0].CW+L[0].GP),X(c),v)}px,${mix(c>3&&T1?T1:0,0,v)}px)`;e.style.width=mix(L[0].CW,g.CW,v)+(c%2?0:mix(L[0].GP,g.GP,v))+'px';e.style.height=mix(L[0].HD,g.HD,v)+'px'}
 const s0=box.querySelector('.s0'),s1=box.querySelector('.s1');s0.style.opacity=1-cl(v/.25);s1.style.opacity=cl((v-.75)/.25);
 if(v>.7&&G7.u!==u){G7.u=u;s1.innerHTML=markF('1')+drawF(1,{x:m=>g.X+m.c*g.S,y:g.y,w:m=>g.CW*m.w+g.GP*(m.w-1),h:g.h,ly:m=>mix(m.H1/2,14,u),t:()=>0,c:m=>m.c,cx:c=>g.X+c*g.S,CW:g.CW,GP:g.GP,gap:g.gap},'1')}s1.style.transform=`translate(${-p*g.S}px,0)`;
 const seg=$('seg'),fh=seg.querySelector('.fh');if(fh&&!fh.hidden){if(Math.abs(z-F6.tz)>.02||!F6.tz)fh.hidden=F6.tz!==0||z>.02;else headF()}const th=seg.querySelector('.th6'),bs=seg.querySelectorAll('[data-z]');if(th&&bs.length){const A=bs[0],w=bs[1].offsetLeft-A.offsetLeft,l=z*w;th.style.cssText=`transform:translate(${A.offsetLeft+l}px,${A.offsetTop}px);width:${A.offsetWidth}px;height:${A.offsetHeight}px`;th.firstChild.style.cssText=`width:${w*3}px;height:${A.offsetHeight}px;transform:translateX(${-l}px)`}}
const lgF=()=>{const s=$('seg'),k=$('cards').querySelector('.kG');if(!k||!ph())return s.classList.remove('lgx','up');const hide=!F6.tz&&k.getBoundingClientRect().top<innerHeight-14,r=s.getBoundingClientRect().top;s.classList.toggle('lgx',hide);s.classList.toggle('up',hide&&r<=nav.offsetHeight+1);if(hide)kpF(0);headF()};
const keyPos=()=>{$('key').hidden=ph();$('trk').hidden=$('trk').hidden||!!R.both;$('lg').classList.toggle('g6',ph())};
// 휴대폰에서 합쳐 놓은 트랙은 넓은 화면과 인쇄에서는 원본처럼 한 트랙씩
const trk6=()=>{if(D.cohorts[st.ci]?.roadmaps.length>1&&!!R.both!==ph()){const y=st.q;draw();st.q=y}};
const kb6=()=>`<button id="kb6" aria-controls="kp6" aria-expanded="${!$('kp6').hidden}">기호 설명</button>`;
const kpF=on=>{const p=$('kp6');if(!p||p.hidden===!on)return;if(on)p.innerHTML=`<ul class="key">${key6(f=>C.some(f))}</ul>`;p.hidden=!on;const b=$('kb6');if(b)b.setAttribute('aria-expanded',on)};
// 내려가서 지도의 학기 이름이 가려지면 보기 단추 아래에 이어서 보인다
const headF=()=>{const h=$('seg').querySelector('.fh');if(!h||!G7||!ph())return;const n=F6.tz,st=nav.offsetHeight,H=Math.ceil(G7.hs[0].e.getBoundingClientRect().height),R=G7.box.getBoundingClientRect(),rows=n||!G7.T1?[G7.hs]:[G7.hs.filter(q=>q.c<4),G7.hs.filter(q=>q.c>=4)],top=rows.map(l=>l[0].e.getBoundingClientRect().top);
 let i=rows.length-1;while(i>=0&&top[i]>=st)i--;const dy=i<0?0:Math.min(0,(i+1<rows.length?top[i+1]:R.bottom-60)-st-H),on=i>=0&&Math.abs(F6.z-n)<.02&&dy>-H;h.hidden=!on;if(!on)return;
 const w=h.firstChild,k=[n,i,G7.VW,G7.s0,G7.nc].join(),key=rows[i].map(q=>q.e.innerHTML).join();if(h.dataset.k!==k||h.cl6!==key||w.firstChild?.dataset.c!=='1'){h.dataset.k=k;h.cl6=key;w.replaceChildren(...rows[i].map(({e})=>{const c=e.cloneNode(true);c.removeAttribute('role');c.removeAttribute('tabindex');c.removeAttribute('data-s');c.dataset.c='1';return c}))}
 w.style.transform='';h.style.height=H+dy+'px';h.classList.toggle('nr',G7.box.classList.contains('nr'));const x0=h.getBoundingClientRect().left;
 rows[i].forEach(({e},j)=>{const c=w.children[j],q=e.getBoundingClientRect(),s=getComputedStyle(e);c.style.cssText=`position:absolute;left:0;top:0;width:${q.width}px;height:${H}px;transform:translate(${q.left-x0}px,${dy}px)`;for(const v of['--h','--k','--c'])c.style.setProperty(v,s.getPropertyValue(v))})};
function sayF(){const n=F6.tz,a=G7.s0+Math.round(F6.tp),b=Math.min(G7.s0+G7.nc-1,a+(n>1?1:3)),ys=[...new Set([Math.ceil(a/2),Math.ceil(b/2)])],In=s=>s>=a&&s<=b;
 if(n){const rq=cred('req',In),k=C.filter(x=>x.k==='sel'&&In(sem(x))).length,aft=cred('req',s=>s>b),name=a%2&&!(b%2)?(ys.length>1?`${ys[0]}·${ys[1]}학년`:`${ys[0]}학년`):`${hy(a)}~${hy(b)}`;$('sm6').innerHTML=`<span class="tx"><b>${name}</b> ${[rq&&`전필 ${rq}학점`,k&&`전선 후보 ${k}과목`].filter(Boolean).join(', ')||'교양'}${aft?` <span>그 뒤 전필 ${aft}</span>`:''}</span>${kb6()}`}
 else $('sm6').innerHTML='<em class="kl">'+[['background:var(--req)','전필'],['background:var(--sel-t);box-shadow:inset 0 0 0 1px var(--SL)','전선'],['background:var(--gen);box-shadow:inset 0 0 0 1px var(--gen-l)','교양'],C.some(x=>x.many)&&['background:var(--hffffff);box-shadow:inset 0 0 0 2px var(--req)','전필처럼'],C.some(x=>x.off)&&['border:1.4px dashed var(--h6d7977)',innerWidth<390?'미개설':'2026-2 미개설']].filter(Boolean).map(([s,t])=>`<span><i style="${s}"></i>${t}</span>`).join('')+'</em>'+kb6();
 for(const{e,c}of G7.hs)e.tabIndex=n>1||n&&(c+G7.s0<a||c+G7.s0>b)?-1:0;
 $('seg').querySelectorAll('[data-z]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.z===n));lgF()}
function stepF(t){const dt=Math.min(.032,(t-(F6.t||t-16))/1000);F6.t=t;const ks=[['z','vz','tz',.004,.03,260,31],['p','vp','tp',.006,.05,...(F6.tz>1?[430,40]:[300,33])]];if(F6.ty!=null)ks.push(['y','vy','ty',.6,8,260,31]);let rest=true;
 for(const[k,v,g,e,ev,s,d]of ks){for(let i=0;i<2;i++){F6[v]+=((F6[g]-F6[k])*s-F6[v]*d)*dt/2;F6[k]+=F6[v]*dt/2}if(Math.abs(F6[g]-F6[k])>e||Math.abs(F6[v])>ev)rest=false}
 if(rest)endF();layF();if(F6.ty!=null)scrollTo({top:F6.y,behavior:'instant'});if(rest){F6.ty=null;headF();if(st.sel)seeF()}else F6.id=requestAnimationFrame(stepF)}
const endF=()=>{F6.z=F6.tz;F6.p=F6.tp;if(F6.ty!=null)F6.y=F6.ty;F6.vz=F6.vp=F6.vy=0;F6.id=0};
function runF(){if(calm()){endF();layF();if(F6.ty!=null)scrollTo({top:F6.y,behavior:'instant'});F6.ty=null;if(st.sel)seeF();return}if(!F6.id){F6.t=0;F6.id=requestAnimationFrame(stepF)}}
// 단계 n으로 가서 왼쪽 끝이 p학기가 되게 한다. m은 누른 과목: 화면에서 그 과목의 높이가 크게 달라지지 않게 따라간다
function goF(n,p,m,keep){if((st.sel||st.term)&&!keep){st.sel=null;st.term=0;render()}if(m)m=G7.by.get(m);const L=G7.L,from=F6.tz,yy=k=>[m.Y0,m.Y1,m.Y2][k],top=G7.box.getBoundingClientRect().top+scrollY,s=top-stickF()-4,end=top+L[n].H+30-innerHeight;F6.tz=n;document.body.dataset.z=n;F6.tp=cl(p,0,maxF(n));if(!from)F6.p=F6.tp;
 F6.y=scrollY;if(from!==n){let t=scrollY;if(!n)t=Math.min(t,Math.max(0,s));else{const low=m?top+yy(n)+[0,m.H1,m.H2][n]+16-innerHeight:0;t=end<=scrollY&&scrollY<=s?scrollY:Math.max(Math.min(s,Math.max(end,Math.min(scrollY,s))),low)}F6.ty=Math.max(0,t)}sayF();runF()}
const seeF=()=>{const e=$('cards').querySelector(`[data-i="${C.indexOf(st.sel)}"]`),r=e.getBoundingClientRect(),b=$('d').hidden?innerHeight:$('d').getBoundingClientRect().top,t=stickF()+30;if(r.bottom>b-10)scrollBy({top:r.bottom-b+20,behavior:'smooth'});else if(r.top<t)scrollBy({top:r.top-t,behavior:'smooth'})};
const snapF=()=>({m:G7.M.map(m=>[m.Y0,m.H0,m.Y1,m.H1,m.Y2,m.H2,m.hid]),z:[G7.z0,G7.z1,G7.z2],H:G7.L.map(l=>l.H),T1:G7.T1});
function putF(a,b,e){G7.M.forEach((m,i)=>{const p=a.m[i],q=b.m[i];['Y0','H0','Y1','H1','Y2','H2'].forEach((k,j)=>m[k]=mix(p[j],q[j],e));const s=m.e.style;if(p[6]||q[6]){s.visibility=e===1&&q[6]?'hidden':'';s.opacity=e===1?'':p[6]===q[6]?0:q[6]?1-cl(e*2.2):cl(e*2-1)}});b.z.forEach((z,k)=>{G7['z'+k]=Object.fromEntries(Object.entries(z).map(([i,q])=>{const p=a.z[k][i]||q;return[i,[mix(p[0],q[0],e),mix(p[1],q[1],e)]]}))});G7.L.forEach((l,k)=>l.H=mix(a.H[k],b.H[k],e));G7.T1=mix(a.T1,b.T1,e)}
function foldF(z,b){if(F6.tw){cancelAnimationFrame(F6.tw.id);F6.tw.end()}if(F6.id){cancelAnimationFrame(F6.id);endF();F6.ty=null}const y0=b.getBoundingClientRect().top,a=snapF(),box=G7.box;F6.fold[z]=!F6.fold[z];setF();const q=snapF(),keep=()=>{const d=b.getBoundingClientRect().top-y0;if(Math.abs(d)>.5)scrollBy({top:d,behavior:'instant'})},end=()=>{F6.tw=null;putF(q,q,1);box.classList.remove('fo');G7.u=-1;layF();keep();lgF()};
 if(calm()){end();return}box.classList.add('fo');const t0=performance.now(),k=()=>{const t=Math.min(1,(performance.now()-t0)/280);if(t===1){end();return}putF(a,q,1-Math.pow(1-t,3));layF();keep();F6.tw.id=requestAnimationFrame(k)};F6.tw={end,id:0};k()}
const yrP=y=>2*y-1-G7.s0,inF=x=>{const c=sem(x)-G7.s0;return c>=F6.tp-.01&&c<F6.tp+(F6.tz>1?1.99:3.99)};
function linksF(){keyPos();$('seg').classList.add('segE','segG');$('g').innerHTML='';const b=$('cards').querySelector('.Fb');if(!b)return;if(F6.ci!==st.ci){F6.ci=st.ci;F6.fold={}}for(const z of[1,2])if(F6.fold[z]&&(st.sel&&zone6(st.sel)===z||st.q&&C.some(x=>zone6(x)===z&&hit(x))))F6.fold[z]=false;if(!G7||G7.box!==b||Math.abs(G7.VW-b.clientWidth)>.5||G7.ft!==document.fonts.status)setF();layF()}
function afterF(){sayF();if(st.sel&&(F6.tz<2||!inF(st.sel)))goF(2,yrP(yr(st.sel)),st.sel,1)}
if(isF&&!window.f6on){window.f6on=1;addEventListener('scroll',lgF,{passive:true});const c=$('cards');let d=null,no=0;matchMedia('(max-width:700px)').addEventListener('change',()=>{trk6();render();keyPos()});
 const rub=(v,a,b)=>v<a?a+(v-a)*.3:v>b?b+(v-b)*.3:v,stepW=()=>G7.L[F6.tz].S;
 document.addEventListener('click',e=>{if(!ph()||!$('kp6'))return;if(e.target.closest('#kb6'))kpF($('kp6').hidden);else if(!e.target.closest('#kp6'))kpF(0)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('kp6')&&!$('kp6').hidden){kpF(0);$('kb6').focus()}});
 $('seg').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b||!ph())return;e.stopPropagation();const n=+b.dataset.z;if(n!==F6.tz)goF(n,n===1&&F6.tz<2?0:F6.tp)},true);
 c.addEventListener('click',e=>{if(!ph()||!e.target.closest('.Fb'))return;if(performance.now()<no){e.stopPropagation();e.preventDefault();return}const fb=e.target.closest('[data-fold]');if(fb){e.stopPropagation();foldF(+fb.dataset.fold,fb);return}const q=G7.box.getBoundingClientRect(),b=e.target.closest('.fc,.fy'),x=b&&b.dataset.i?C[b.dataset.i]:null,n=F6.tz;let s;
  if(b)s=x?sem(x):+b.dataset.s;else if(e.detail||e.clientX){const k=G7.L[n];s=n?G7.s0+Math.floor(F6.tp+(e.clientX-q.left-k.X)/k.S):G7.s0+cl(Math.floor((e.clientX-q.left-G7.PAD)/(k.CW+k.GP)),0,3)+(G7.T1&&e.clientY-q.top>G7.T1-6?4:0)}
  s=cl(s,G7.s0,G7.s0+G7.nc-1);const y=Math.ceil(s/2);if(n===2&&(x?inF(x):b&&+b.dataset.s-G7.s0>=F6.tp-.01&&+b.dataset.s-G7.s0<F6.tp+1.99)){if(!x)e.stopPropagation();return}e.stopPropagation();if(!n){goF(2,yrP(y),x);zin(2)}else if(n===1){goF(2,yrP(y),x);zin(2)}else if(x)goF(2,s-G7.s0<F6.tp?F6.tp-1:F6.tp+1)},true);
 c.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.fy')){e.preventDefault();e.target.click()}});
 const dn=(x,y,t)=>{if(F6.tz)d={x,y,p:F6.p,o:F6.tp,on:0,h:[[t,x]]}},mv=(x,y,t)=>{if(!d)return 0;const a=x-d.x,b=y-d.y;if(!d.on){if(Math.abs(b)>9&&Math.abs(b)>Math.abs(a)){d=null;return 0}if(Math.abs(a)<(F6.tz>1?5:7)||Math.abs(a)<Math.abs(b)*(F6.tz>1?.9:1.1))return 0;d.on=1;d.x=x;d.p=F6.p;cancelAnimationFrame(F6.id);F6.id=0;F6.vp=0;F6.ty=null}d.h.push([t,x]);d.h=d.h.slice(-5);const two=F6.tz>1;d.m=x-d.x;F6.p=rub(d.p-d.m/stepW()*(two?1.25:1),two?Math.max(0,d.o-2):0,two?Math.min(maxF(2),d.o+2):maxF(F6.tz));layF();return 1};
 // 1년씩 보기: 16px 넘게 밀면 한 학기, 화면 반 넘게 밀거나 세게 밀면 두 학기, 덜 밀거나 되돌리면 제자리. 2년씩 보기: 민 만큼 가서 가까운 학기에 선다
 const up=()=>{if(!d)return;const q=d;d=null;if(!q.on)return;no=performance.now()+350;const a=q.h[0],b=q.h[q.h.length-1],v=b[0]>a[0]?-(b[1]-a[1])/(b[0]-a[0])/stepW()*1000:0,m=F6.p-q.o;F6.vp=cl(v,-14,14);let t=Math.round(F6.p+v*.12);if(Math.abs(v)>1.2&&Math.sign(v)===Math.sign(m)&&Math.abs(t-q.o)<1)t=q.o+Math.sign(m);if(F6.tz>1){const s=-Math.sign(q.m),back=v*s<-1.2;n=(m+v*.1)*s>=1.7?2:1;t=q.o+(!back&&Math.abs(q.m)>=16?s*n:0);F6.vp=t===q.o?0:6*s*n}F6.tp=cl(t,0,maxF(F6.tz));sayF();runF()};
 c.addEventListener('touchstart',e=>{if(!ph()||!G7)return;if(e.touches.length>1){up();return}if(e.target.closest('.Fb'))dn(e.touches[0].clientX,e.touches[0].clientY,e.timeStamp)},{passive:true});
 c.addEventListener('touchmove',e=>{if(e.touches.length===1&&mv(e.touches[0].clientX,e.touches[0].clientY,e.timeStamp)&&e.cancelable)e.preventDefault()},{passive:false});c.addEventListener('touchend',up);c.addEventListener('touchcancel',up);
 // 컴퓨터에서 볼 때: 마우스로 끌기, 트랙패드로 옆으로 밀기, 화살표 단추
 c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&ph()&&e.target.closest('.Fb'))dn(e.clientX,e.clientY,e.timeStamp)});addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mv(e.clientX,e.clientY,e.timeStamp)});addEventListener('pointerup',e=>{if(e.pointerType==='mouse')up()});
 let wt=0;c.addEventListener('wheel',e=>{if(!ph()||!F6.tz||!e.target.closest('.Fb')||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();cancelAnimationFrame(F6.id);F6.id=0;F6.vp=0;F6.p=cl(F6.p+e.deltaX/stepW(),0,maxF(F6.tz));layF();clearTimeout(wt);wt=setTimeout(()=>{F6.tp=cl(Math.round(F6.p),0,maxF(F6.tz));sayF();runF()},130)},{passive:false});
 c.addEventListener('focusin',e=>{const b=e.target.closest('.fc');if(!b||!ph()||!F6.tz||!b.matches(':focus-visible')||inF(C[b.dataset.i]))return;goF(F6.tz,Math.floor((sem(C[b.dataset.i])-G7.s0)/2)*2,null,1)})}

// 졸업 요건 막대: 이수 형태를 바꾸면 조각이 지금 길이에서 새 길이로 이어서 움직인다. 길이는 늘 졸업 학점 전체를 기준으로 한다
const mix6=r=>{const q=D.cohorts[st.ci].requirements||[];r.reqs.forEach((x,i)=>{for(const m of(q[i]&&q[i].mix)||[])for(const p of x.paths)if(p.n===m.for)p.mix=m});return r},mixP=p=>{const m=p.mix,o=[];if(m.req!=null)o.push(['req-s','전공필수',m.req,m.reqWidth]);o.push(m.req!=null?['any-s','전필이나 전선',m.any]:['any-s','전공',p.credit,m.any]);return o};
let barA;{const ORD=['gen-s','req-s','sel-s','any-s','maj-s','etc-s','no-s'],O={duration:420,easing:'cubic-bezier(.4,0,.2,1)'},bar6=()=>{const b=$('pathv').querySelector('.bar');if(!b||!Q)return b;const s=[...b.children].reduce((a,e)=>a+(+e.style.flexGrow||0),0);if(Q.total-s>.5)b.insertAdjacentHTML('beforeend',`<i class="no-s" style="flex:${Q.total-s}"></i>`);return b};
barA=p0=>{if(!Q)return p0();if(!ph())return p0();const V=$('pathv'),P=$('path'),b0=V.querySelector('.bar'),old={},h0=V.offsetHeight,m0=P.querySelector('.pm6')||P.querySelector('[aria-pressed=true]'),r0=m0&&m0.getBoundingClientRect(),i0=[...P.children].findIndex(e=>e.ariaPressed==='true'),n0=P.querySelectorAll('button').length;
 if(b0){const w=b0.clientWidth||1;for(const e of b0.children)old[e.className]=(old[e.className]||0)+e.getBoundingClientRect().width/w*Q.total}
 p0();{const q=Q.paths[st.p],k=V.querySelector('.keys');if(q.mix&&q.mix.note)k.insertAdjacentHTML('beforeend',`<li class="nt6">${esc(q.mix.note)}</li>`);k.querySelectorAll('li').forEach(e=>{if(/전공선택 0$/.test(e.innerText.trim()))e.remove()})}const b=bar6();if(!b||!b0||!r0||!r0.width||calm())return;
 const cur={};for(const e of b.children)cur[e.className]=e;
 for(const k of ORD)if(old[k]>.1&&!cur[k]){const g=document.createElement('i');g.className=k;g.style.flex='0';b.insertBefore(g,ORD.slice(ORD.indexOf(k)+1).map(q=>cur[q]).find(Boolean)||null);cur[k]=g}
 for(const k in cur){const e=cur[k],to=+e.style.flexGrow||0,a=e.animate([{flexGrow:old[k]||0},{flexGrow:to}],O);if(!to)a.onfinish=()=>e.remove()}
 const h1=V.offsetHeight;if(Math.abs(h1-h0)>1){V.style.overflow='hidden';V.animate([{height:h0+'px'},{height:h1+'px'}],O).onfinish=()=>V.style.overflow=''}
 V.querySelector('.keys').animate([{opacity:.25},{opacity:1}],O);
 const B=[...P.querySelectorAll('button')],n=B[st.p],q=P.getBoundingClientRect(),r=n.getBoundingClientRect();if(i0===st.p||n0!==B.length)return;
 const m=document.createElement('i');m.className='pm6';m.setAttribute('aria-hidden','true');P.classList.add('mv6');P.append(m);
 m.animate([r0,r].map(c=>({left:c.left-q.left+'px',top:c.top-q.top+'px',width:c.width+'px',height:c.height+'px'})),O).onfinish=()=>{if(m.isConnected){m.remove();P.classList.remove('mv6')}};
 n.animate([{color:'var(--h1c2826)'},{color:'var(--hffffff)'}],O);if(B[i0])B[i0].animate([{color:'var(--hffffff)'},{color:'var(--h1c2826)'}],O)};
matchMedia('(max-width:700px)').addEventListener('change',()=>document.querySelectorAll('.bar .no-s').forEach(e=>e.remove()))}

const maps=()=>ph()?P6():(PL=planD(),wide())?block(1,8):oneY()?C.some(x=>yr(x)===st.y)?block(2*st.y-1,2*st.y):`<p class="none">${esc(R.semester)} 로드맵에 ${st.y}학년 과목이 없습니다.</p>`:block(1,4)+block(5,8);
function links(){
 if(ph())return L6();return linkD();
 const g=$('g'),W=$('map').getBoundingClientRect();$('svg').setAttribute('viewBox',`0 0 ${W.width} ${W.height}`);$('svg').setAttribute('preserveAspectRatio','none');$('svg').classList.toggle('sel',!!st.sel&&!H.classList.contains('pr'));
 const ch=st.sel&&!H.classList.contains('pr')&&chain(st.sel),el=x=>{const e=$('cards').querySelector(`[data-i="${C.indexOf(x)}"]`);return e&&(e.querySelector('.hd')||e)},M=mini();$('svg').classList.toggle('thin',M);let s='';
 const gap=wide()?28:mm.matches?14:28,bk=x=>wide()||oneY()?0:sem(x)>4?1:0,G=[...$('cards').querySelectorAll('.grid')].map(e=>e.getBoundingClientRect()),cross=[];
 // 줄이 다르면 세로 틈에서 꺾는다. 가로 구간이 다른 과목을 덜 지나는 쪽 틈을 고르고, 같은 틈의 선은 나란히 비켜 선다
 const bx=[...$('cards').querySelectorAll('.c')].map(e=>[e,e.getBoundingClientRect()]).map(([e,q])=>({e,l:q.left-W.left,r:q.right-W.left,t:q.top-W.top,b:q.bottom-W.top})),lane={};
 const hits=(xa,xb,y,no)=>bx.filter(q=>!no.includes(q.e)&&q.l<xb&&q.r>xa&&q.t<y&&q.b>y).length;
 const elbow=(x1,y1,x2,y2,no,to)=>{const w=M?14:wide()?16:gap,near=x1+w/2-1,far=x2-w/2,c=x2-x1<w*1.8?(x1+x2)/2-1:hits(near,x2,y2,no)<=hits(x1,far,y1,no)?near:far;
  const k=Math.round(c/6),L=lane[k]=lane[k]||[],n=L.includes(to)?L.indexOf(to):L.push(to)-1,m=c+[0,-1,1,-2,2][n%5]*(M?2.4:x2-x1>22?5:3),r=Math.min(4,Math.abs(y2-y1)/2,m-x1,x2-m),u=y2>y1?1:-1;return`M${x1} ${y1}H${m-r}q${r} 0 ${r} ${u*r}V${y2-u*r}q0 ${u*r} ${r} ${u*r}H${x2}`};
 for(const x of C)for(const p of prev(x)){
  const a=el(p),b=el(x);if(!a||!b)continue;
  if(x.opts&&p.opts){const f=[...a.querySelectorAll('li')],t=[...b.querySelectorAll('li')];f.forEach((e,i)=>{if(!t[i])return;const A=e.getBoundingClientRect(),B=t[i].getBoundingClientRect();s+=`<path class="lk year${ch&&ch.has(x)&&ch.has(p)?' on':''}" data-e="${C.indexOf(p)} ${C.indexOf(x)}" d="M${A.right-W.left} ${A.top+A.height/2-W.top}H${B.left-W.left}"/>`});continue}
  const A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),th=lt(p,x)==='thesis',yl=lt(p,x)==='year',k=yl?0:M||B.left-A.right<22?1:3;
  const x1=A.right-W.left+(th?k:0),x2=B.left-W.left-k,y1=A.top+A.height/2-W.top,y2=B.top+B.height/2-W.top,cls=`lk ${yl?'year':th?'thesis':''}${ch&&ch.has(x)&&ch.has(p)?' on':''}`;
  if(bk(p)!==bk(x)){if(M)cross.push({x1,x2,y1,y2,cls,to:x});continue}
  if(x2<=x1)continue;
  const mr=th&&x2-x1<22?'c':M||th&&x2-x1<40?'b':'a',d=Math.abs(y1-y2)<1.5?`M${x1} ${y1}H${x2}`:elbow(x1,y1,x2,y2,[a,b],C.indexOf(x));
  s+=`<path class="${cls}" data-e="${C.indexOf(p)} ${C.indexOf(x)}" d="${d}" ${yl?'':`marker-end="url(#${mr})"`} ${th?`marker-start="url(#${mr})"`:''}/>`}
 // 윗단에서 아랫단으로: 오른쪽 틈, 두 단 사이, 왼쪽 틈을 지나는 꺾은선
 cross.sort((a,b)=>b.y1-a.y1).forEach((c,i,l)=>{
  // 휴대폰: 화면 양옆 여백으로만 돌아 제목과 카드를 지나지 않는다. 먼저 꺾인 선이 바깥에 서서 서로 엇갈리지 않는다
  if(M){const T=[...new Set(l.map(q=>q.to))],n=T.length;i=T.indexOf(c.to);const sp=G[0].left-9,q=Math.min(5,n>1?(sp-3)/(n-1):5),X=c.x1+9+i*q,Y=(G[0].bottom+G[1].top)/2-W.top+(i-(n-1)/2)*Math.min(6,24/n),Z=-9-(n-1-i)*q,r=3;s+=`<path class="${c.cls}" d="M${c.x1} ${c.y1}H${X-r}q${r} 0 ${r} ${r}V${Y-r}q0 ${r} ${-r} ${r}H${Z+r}q${-r} 0 ${-r} ${r}V${c.y2-r}q0 ${r} ${r} ${r}H${c.x2}" marker-end="url(#b)"/>`;return}
  const q=gap/2-2+(l.length-1?i*5:0),X=c.x1+q,Y=(G[0].bottom+G[1].top)/2-W.top+(i-(l.length-1)/2)*8,Z=c.x2-gap/2+1,r=4;
  s+=`<path class="${c.cls}" d="M${c.x1} ${c.y1}H${X-r}q${r} 0 ${r} ${r}V${Y-r}q0 ${r} ${-r} ${r}H${Z+r}q${-r} 0 ${-r} ${r}V${c.y2-r}q0 ${r} ${r} ${r}H${c.x2}" marker-end="url(#a)"/>`});
 g.innerHTML=s}
const opened=x=>{const v=altO(x.c);if(v)return`<span class="nb">${v.terms.join(', ')}</span> (${v.by} ${v.code}로 열림. 인정되는지 학과에 확인하세요)`;const l=OF&&OF.open[x.c]?.filter(t=>!x.off||t!==R.semester);if(!l)return'';if(!l.length)return'<span class="no">최근 2년 기록 없음</span>';const h=sem(x)%2?'1':'2';return`<span class="nb">${l.join(', ')}</span>${l.some(t=>t.endsWith(h))?'':' <span class="no nb">(로드맵과 다른 학기)</span>'}`};
const book=x=>{const l=OF&&OF.open[x.c]?.filter(t=>!x.off||t!==R.semester)||[],t=l[l.length-1];if(!t)return'';const[y,h]=t.split('-');return`<a class="nb" target="_blank" rel="noopener" href="https://shine.snu.ac.kr/uni/sugang/cc/cc100.action?srchCond=1&amp;workType=S&amp;srchOpenSchyy=${y}&amp;currSchyy=${y}&amp;srchOpenShtm=U00020000${h}U000300001&amp;srchLanguage=ko&amp;pageNo=1&amp;srchSbjtCd=${encodeURIComponent(x.c)}" aria-label="${esc(ti(x))} ${t} 수강편람, 새 창">${t} 편람</a>`};
const cp=x=>x.c?`<button class="cp" data-cp="${esc(x.c)}" aria-label="${esc(x.c)} 복사">복사</button>`:'';
function terms(d){const q=st.term,l=C.filter(x=>sem(x)===q||(x.span>1&&sem(x)===q-1)).sort((a,b)=>(a.r||0)-(b.r||0)),nx=(L,f)=>L.map(y=>esc(ti(y))+(f(y)==='thesis'?' (졸업논문)':'')).join(', ');
 d.innerHTML=`<div class="w"><button class="fo" aria-expanded="${!st.fold}">${st.fold?'펼치기':'접기'}</button><button class="x" aria-label="과목표 닫기">×</button><h3>${lab(q)}<span>${sum(q)}</span>${OF?`<span class="fr">열린 학기는 수강편람 ${OF.terms[0]}~${OF.terms[OF.terms.length-1]} 기준. 다음 학기 개설은 새 편람에서 확인하세요.</span>`:''}</h3>${l.length?`<table class="tt2"><thead><tr><th>과목</th><th>표시</th><th>학점</th><th>과목코드</th>${R.links.length?`<th class="hd2">먼저 들을 과목</th><th>다음에 이어지는 과목</th>`:""}<th>최근 열린 학기</th><th>수강편람</th></tr></thead><tbody>${l.map(x=>{const n=`<td><div class="tn"><i class="sw ${x.k}-s${x.many?' many-s':''}"></i><small class="kw">${kd[x.k]}</small><span><button class="nmb" data-i="${C.indexOf(x)}">${esc(x.opts?ti(x).replace(/ \d$/,'')+' '+take(x):ti(x))}</button></span></div></td>`,lk=R.links.length;return x.opts?`<tr>${n}<td colspan="7">${x.opts.map(esc).join(' / ')}</td></tr>`:`<tr>${n}<td class="mk">${x.core?ic('i-star','중심 교과목'):''}${x.en?ic('i-en','영어강의'):''}${[...tagD(x),...(x.band&&zn(x)?[['t'+({1:'A',2:'B'})[zn(x)],'트랙 '+x.band]]:[]),...((x.tags||[]).includes('동시 수강')?[['tw0','동시 수강']]:[]),...(x.isNew?[['et','신규']]:[]),...(x.thesis?[['et','졸업논문']]:[])].map(([k,t])=>`<i class="tgk ${k}">${esc(t)}</i>`).join('')}</td><td class="nb">${x.cr?cr(x)+'학점':''}</td><td class="nb"><span class="num">${esc(x.c)}</span>${cp(x)}</td>${lk?`<td class="hd2">${nx(prev(x),p=>lt(p,x))}</td><td>${nx(next(x),p=>lt(x,p))}</td>`:''}<td>${opened(x)}</td><td>${book(x)}</td></tr>`}).join('')}</tbody></table>`:'<p>로드맵에 이 학기 과목이 없습니다.</p>'}</div>`}
function termP(d){const q=st.term,l=C.filter(x=>sem(x)===q||(x.span>1&&sem(x)===q-1)).sort((a,b)=>(a.r||0)-(b.r||0));d.innerHTML=`<div class="w"><button class="x" aria-label="과목 목록 닫기">×</button><div><h3>${lab(q)}</h3><p class="t6">${l.length?`과목 ${l.length}개`:''}</p><ul class="tl6">${l.map(x=>`<li><button data-i="${C.indexOf(x)}"><i class="sw ${x.k}-s${x.many?' many-s':''}"></i><span><b>${esc(x.opts?ti(x).replace(/ \d$/,'')+' '+take(x):ti(x))}</b><small>${[kd[x.k],x.cr&&cr(x)+'학점',x.band&&zone6(x)&&'트랙 '+x.band,x.off&&'미개설',x.c&&esc(x.c)].filter(Boolean).join(', ')}</small></span></button></li>`).join('')}</ul></div></div>`}
const term=q=>{const same=st.term===q&&!st.sel;st.term=same?0:q;st.sel=null;st.fold=0;render();$('cards').querySelector(`[data-s="${q}"]`)?.focus({preventScroll:true})};
const back9=x=>x&&$('cards').querySelector(`[data-i="${C.indexOf(x)}"]`)?.focus({preventScroll:true});
const shut=()=>{const q=st.term,x=st.sel;st.sel=null;st.term=0;render();if(x)return back9(x);if(q)$('cards').querySelector(`[data-s="${q}"]`)?.focus({preventScroll:true})};
const copy=async b=>{const t=b.dataset.cp;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();b.focus({preventScroll:true})}b.textContent=ok?'복사됨':'직접 복사';b.classList.toggle('ok',ok);setTimeout(()=>{if(b.isConnected){b.textContent='복사';b.classList.remove('ok')}},1600)};
const hb=()=>{const e=$('cards').querySelector('.hbar');return nav.offsetHeight+(e?e.offsetHeight:0)};
// 휴대폰에서 과목 창을 열면 방문 기록을 하나 더해, 뒤로 가기가 창만 닫게 한다
let dup=0,own=0,leave=0,atc=(()=>{try{return!!(history.state&&history.state.c)}catch{return false}})();const hs=()=>{try{return!!(history.state&&history.state.d)}catch{return false}};
function hist(on){if(H.classList.contains('pr'))return;try{if(on){if(!hs()){window.PEND=()=>{window.PEND=0;if(hs())return;history.scrollRestoration='manual';if(atc){history.replaceState({d:1},'');atc=false}else history.pushState({d:1},'')};queueMicrotask(()=>window.PEND&&PEND())}}else if(hs()){if(leave){history.replaceState(null,'');dup++}else{history.replaceState({c:1,z:zc},'');atc=true}}}catch{}}
// 창을 닫으면 방문 기록을 되돌리지 않고 그 칸에 「닫힘」(c)만 적는다(끼워진 화면의 사파리는 되돌릴 때 화면이 튄다). 닫힘 칸에서 뒤로 가면 한 칸 더 간다
addEventListener('popstate',()=>{const wc=atc;atc=!!(history.state&&history.state.c);if(location.hash===lh&&wc!==atc){zc=(history.state&&history.state.z)||0;if(wc)history.back();return}const zf=zc,hc=location.hash!==lh;lh=location.hash;zc=(history.state&&history.state.z)||0;const open=ph()&&!!(st.sel||st.term);
 if(own){own=0;keep();if(open)hist(true);return}
 if(hs()){try{history.replaceState(null,'')}catch{}dup++;return}
 if(open){window.KEEPY&&KEEPY();if(st.sel&&st.term){st.sel=null;render()}else shut();keep();return}
 if(dup>0){dup--;try{history.back()}catch{}return}
 if(hc||!zf||!ph())return;if(zc<F6.tz)goF(zc,zc===1?F6.tp:0);else history.back()});
let zc=(history.state&&history.state.z)||0,lh=location.hash;
function zin(n){try{zc=n;history.scrollRestoration='manual';if(atc){history.replaceState({z:n},'');atc=false}else history.pushState({z:n},'')}catch{}}
function detail(){if(!window.PCP)detail0();else{$('d').hidden=true}window.SEL&&SEL()}
function detail0(){
 const x=st.sel,d=$('d'),T=!x&&st.term;window.HOLD&&HOLD(!!(x||T));d.hidden=!x&&!T;d.classList.toggle('tm',!!T);d.classList.toggle('fold',!!(T&&st.fold));document.body.classList.toggle('fold',!!(T&&st.fold));document.body.classList.toggle('open',!!(x||T));hist(ph()&&!!(x||T));if(T)return ph()?termP(d):terms(d);if(!x)return;
 const [a,b,c]=(x.cr||'').split('-'),ch=[...chain(x)].sort((p,q)=>sem(p)-sem(q)||(p.r||0)-(q.r||0));
 const row=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'';
 d.innerHTML=`<div class="w"><button class="x" aria-label="과목 정보 닫기">×</button><div>${st.term?`<button class="bk" data-bk>${lab(st.term)} 과목표로 돌아가기</button>`:''}<h3>${esc(ti(x))}</h3><dl>${row('구분',(x.band&&x.band.length>3?esc(x.band)+', ':'')+kind[x.k]+(x.trq?`, 트랙 ${x.trq} 필수`:'')+(x.core?', 중심 교과목 (재학생 설문에서 전공의 정체성과 가장 잘 맞는다고 꼽힘)':'')+(x.many?', 전공의 기초이거나 학과 규정에 따라 졸업 전 수강을 요구':''))}${row('과목코드',x.c&&esc(x.c)+(mm.matches?'':cp(x)))}${row('학점',x.cr&&`${a}학점 (강의 ${b}, 실습 ${c})`)}${row('학기',lab(sem(x))+(x.rec?' (이 학기에 듣기를 특히 권장)':''))}${row(x.pre&&x.pre.must?'먼저 들어야 함':'먼저 듣기 권장',x.pre&&`${esc(x.pre.t)} <span class="nb">(책자 ${x.pre.p}쪽)</span>`)}${row('개설',esc([x.by,x.off&&`${R.semester} 미개설`,x.isNew&&'신규'].filter(Boolean).join(', ')))}${row('최근 열린 학기',opened(x)&&opened(x)+(!mm.matches&&book(x)?', '+book(x):''))}${row('수강 제한',x.lim&&(x.lim==='block'?`다른 과 학생은 들을 수 없음 (${esc(R.semester)} 수강편람)`:`수강신청 초반에는 정해진 전공만 신청할 수 있음 (${esc(R.semester)} 수강편람)`))}${row('강의 언어',x.en&&'영어')}${row('선택',x.take&&take(x))}</dl>${mm.matches?sugang(x):''}</div>
 <div>${ch.length>1?`<ul class="flow" aria-label="이어지는 과목">${ch.map(y=>`<li><button data-i="${C.indexOf(y)}" ${y===x?'aria-current="true"':''}><small>${lab(sem(y))}${mm.matches&&prev(x).includes(y)?', '+rel(y,x,'이전'):mm.matches&&next(x).includes(y)?', '+rel(x,y,'다음'):''}</small>${esc(ti(y))}</button></li>`).join('')}</ul>`:''}${x.opts?`<p>${x.opts.map(esc).join('<br>')}</p>`:''}${[x.note,...(x.more||[])].filter(Boolean).map(t=>`<p>※ ${esc(t)}</p>`).join('')}${x.full?`<p>${esc(x.full)}</p>`:x.k!=='gen'?'<p>전공로드맵에 과목 설명이 실려 있지 않은 과목입니다. 개설 학과에서 확인하세요.</p>':''}</div></div>`}
const tline=()=>{const q=!mm.matches&&!st.sel&&st.term;$('g').querySelectorAll('path').forEach(p=>p.classList.toggle('tv',!!q&&(p.dataset.e||'').split(' ').some(k=>C[k]&&sem(C[k])===q)))};
function render(){if(H.dataset.tab&&H.dataset.tab!=='map'&&!H.classList.contains('pr'))dirty=1;
 $('cards').innerHTML=maps();$('seg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.f===st.full));$('cards').classList.toggle('full',!!st.full);
 links();detail();tline();if(ph())after6()}

// 공통 데이터(data/common.json): 교양표, 영어, 선배 조언, 유의점
const G=(e=>e&&JSON.parse(e.textContent))(document.getElementById('common'));
function lib(on){if(!G)return;const L=G.liberal,T=L.tables[L.major[D.id]||'sci'],yrs=(R.cohort.match(/20\d\d/g)||[]).map(Number),lo=/이전/.test(R.cohort)||!yrs.length?0:Math.min(...yrs),hi=/이후/.test(R.cohort)||!yrs.length?9999:Math.max(...yrs),ks=Object.keys(T).filter(q=>q==='new'?hi>2024:lo<2025);
 const y=+mem('yr'),was=mem('lib');if(on)mem('lib',on);const k=on||(ks.length<2?ks[0]:y?(y>2024?'new':'old'):ks.includes(was)?was:ks[0]),t=T[k],s=x=>G.sources[x],sr=x=>`<p class="src">출처: ${s(x).u?`<a href="${esc(s(x).u)}">${esc(s(x).t)}</a>`:esc(s(x).t)}</p>`;
 $('lib').innerHTML=`<h3>교양 ${t.total}학점</h3>${ks.length>1?`<div class="path" role="group" aria-label="학번">${ks.map(q=>`<button data-k="${q}" aria-pressed="${q===k}">${q==='new'?'2025학번 이후':'2024학번 이전'}</button>`).join('')}</div>`:`<p>${k==='new'?'2025학번 이후':'2024학번 이전'} 기준</p>`}<table>${t.rows.map(q=>`<tr><th>${esc(q[0])}</th><td class="num">${q[1]}학점</td><td>${esc(q[2])}</td></tr>`).join('')}</table><p class="src">${esc(L.note)} 과목 이름은 위의 1학년 로드맵에 있습니다.</p>${sr(t.src)} <p>공통이수규정에서 보기: <a href="#rules-english">영어 시작 과목</a>, <a href="#rules-tips">${esc(L.tips.title)}</a></p>`}
$('lib').onclick=e=>{const b=e.target.closest('[data-k]');if(b){lib(b.dataset.k);$('lib').querySelector(`[data-k="${b.dataset.k}"]`).focus()}};

// 학번·트랙을 고르면 다시 그리는 부분
let M,parts;const toc=document.querySelector('.toc'),tabs=[...toc.children];
const ln=(c,a='')=>`<svg aria-hidden="true"><path class="${c}" d="M${c==='thesis'?5.2:1} 5H${c==='year'?31:26.8}" style="fill:none;stroke:${c==='year'?(mm.matches?'var(--h7b8a87)':'var(--h7b8a87)'):'var(--h1c2b2a)'};stroke-width:${c==='year'?5:2};${c==='thesis'?'stroke-dasharray:3 3':''}" ${a}/></svg>`;
const btns=(el,l,on,k)=>{$(el).hidden=l.length<2;$(el).innerHTML=l.map((n,i)=>`<button data-${k}="${i}" aria-pressed="${i===on}">${mm.matches?esc(n).replace('~','~<wbr>').replace(/(20\d\d)학번/,'<span class="nw">$1</span><wbr><span class="nw">학번</span>'):esc(n)}</button>`).join('')};
const sheet=t=>`<details class="tb"><summary>${esc(t.title)}</summary><div><table>${t.rows.map(r=>`<tr>${r.map(c=>`<td${c.rs?` rowspan="${c.rs}"`:''}${c.cs?` colspan="${c.cs}"`:''}>${esc(c.t)}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
const keep=()=>{if(D.cohorts.length<2&&D.cohorts[st.ci].roadmaps.length<2)return;try{const u=new URL(location.href);if(D.cohorts.length>1)u.searchParams.set('c',st.ci);if(D.cohorts[st.ci].roadmaps.length>1&&!R.both)u.searchParams.set('t',st.ti);else u.searchParams.delete('t');history.replaceState(history.state,'',u.search+u.hash)}catch{}};
const setC=(k,v)=>{st[k]=v;if(k==='ci'){st.ti=0;mem('c:'+D.id,D.cohorts[v].label)}$('q').value=st.q='';found();draw();render();keep()};
// 머리: 최근 본 전공 두 개, 전공 바꾸기, 학번. 전공을 바꿔도 보던 칸이 그대로 열린다
const my7=G?MINE(D.id).filter(i=>G.majors.some(m=>m.id===i)):[],at7=i=>i+'.html'+(H.dataset.tab&&H.dataset.tab!=='map'?location.hash||tabs[T7.indexOf(H.dataset.tab)].hash:'');
function top7(){if(!G)return $('bar').remove();const n=i=>G.majors.find(m=>m.id===i);
 if(!$('bar').firstChild){$('bar').innerHTML=`<a class="hm" href="index.html">농생대 전공로드맵</a><span class="ed">${esc(R.semester)}</span><div id="my" role="group" aria-label="최근 본 전공">${my7.length>1?my7.map(i=>`<a href="${i}.html"${i===D.id?' aria-current="page"':''}>${esc(n(i).short)}</a>`).join(''):''}</div>`;
  $('mjs').innerHTML=G.depts.map(d=>`<optgroup label="${esc(d.name)}">${d.majors.map(i=>`<option value="${i}"${i===D.id?' selected':''}>${esc(n(i).name)}</option>`).join('')}</optgroup>`).join('');
  $('mjs').onchange=e=>{location.href=at7(e.target.value);e.target.value=D.id};$('my').onclick=e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(!a.hasAttribute('aria-current'))location.href=at7(a.getAttribute('href').slice(0,-5))};
  const o=my7.find(i=>i!==D.id);if(o&&location.protocol!=='file:'){const l=document.createElement('link');l.rel='prefetch';l.href=o+'.html';document.head.append(l)}
  $('css').onchange=e=>{setC('ci',+e.target.value);$('css').focus({preventScroll:true})}}
 $('cs7').hidden=!R.cohort;$('css').innerHTML=(R.cohorts.length>1?R.cohorts:[R.cohort]).map((c,i)=>`<option value="${i}"${R.cohorts.length<2||i===st.ci?' selected':''}>${esc(c)}</option>`).join('')}
// 넓은 화면의 기호: 색 네 가지만 늘 보이고, 나머지는 눌러서 편다
const dk7=on=>{const d=$('dk');d.classList.toggle('all',on);const b=$('dkb');b.textContent=on?'기호 설명 접기':'기호 설명';b.setAttribute('aria-expanded',on)};
function draw(){
R=mix6(ph()?adapt(D,st.ci,st.ti):adaptD(D,st.ci,st.ti));C=R.courses;st.sel=null;st.p=0;st.rq=R.reqs.length-1;
if(R.color)H.style.setProperty('--major',R.color);document.title=`${R.major} 전공로드맵 ${R.semester}`;
pg.textContent=`@page{@bottom-left{content:${JSON.stringify([R.major,R.cohort,`${R.semester} 기준`].filter(Boolean).join(', '))};${mb};padding-left:1.35mm}@bottom-right{content:counter(page) ' / ' counter(pages);${mb};padding-right:2.1mm}}`;
btns('coh',R.cohorts,st.ci,'c');btns('trk',R.both?[]:R.tracks.map(t=>'트랙 '+t),st.ti,'t');
top7();$('org').innerHTML=`<span>${esc(R.by)}</span><span class="ed">${esc(R.semester)} 전공로드맵</span>`+(G?'<a class="home" href="index.html">다른 전공 찾기</a>':'');$('ttl').textContent=R.major;$('co').textContent=R.cohort;$('co').hidden=!R.cohort;
$('src').innerHTML=`${esc(R.semester)}<span class="wd"> 전공로드맵</span>`;$('src').innerHTML+=`<span class="by">. 출처 및 검토: ${esc(R.source)}</span>`;
credit();
const has=k=>C.some(k),lg=[...['req','sel','teach','gen'].filter(k=>has(x=>x.k===k)).map(k=>`<li><i class="sw ${k}-s"></i>${kd[k]}</li>`),has(x=>x.many)?'<li><i class="sw many-s"></i>전필처럼</li>':'',has(x=>x.rec)?'<li><i class="ear"></i>권장 학기</li>':'',has(x=>x.en)?`<li class="en">${ic('i-en')}영어강의</li>`:''].join('');
$('key').innerHTML=key6(has);
const trq=[...new Set(C.map(x=>x.trq).filter(Boolean))].sort(),ext=has(x=>/개설$/.test(x.by||'')),two=has(x=>(x.tags||[]).includes('동시 수강'));
const lgD=lg.replace('<li class="en">',(has(x=>x.core)?`<li>${ic('i-star')}중심</li>`:'')+'<li class="en">')+(has(x=>x.core)&&!has(x=>x.en)?`<li>${ic('i-star')}중심</li>`:'')+(has(x=>x.off)?'<li><i class="sw off6"></i>미개설</li>':'')+(has(x=>x.isNew)?'<li><i class="sw nw6"></i>신규</li>':'')+(ext?'<li><i class="tgk">○○ 개설</i>다른 학과 개설</li>':'')+(trq.length?`<li>${trq.map(t=>`<i class="tgk t${t}">${t} 필수</i>`).join('')}트랙 필수</li>`:'')+(two?'<li><i class="tgk tw0">동시 수강</i></li>':'');
$('dk').innerHTML=`<ul class="rk">${lgD}</ul><ul class="rk" aria-label="선의 뜻"><li>${ln('',`marker-end="url(#v)"`)}순서대로 듣기 권장${R.links.filter(l=>l.t!=='year'&&l.t!=='thesis').length>1?' (선 색은 구분용이며 뜻은 같습니다)':''}</li>${crossF().length?`<li class="x9"><svg aria-hidden="true" viewBox="0 0 30 14"><path d="M0 7H17" style="fill:none;stroke:${LCD[0]};stroke-width:2"/><circle cx="22" cy="7" r="6.5" fill="${LCD[0]}"/><text x="22" y="10.3">1</text></svg>3학년으로 이어짐(같은 번호끼리)</li>`:''}<li>${ln('year')}1년 과목</li>${has(x=>x.thesis)?`<li>${ln('thesis',`marker-end="url(#v)" marker-start="url(#v)"`)}졸업논문</li>`:''}</ul>`;
{const d=$('dk'),on=d.classList.contains('all');[...d.querySelectorAll('li')].forEach(l=>{if(!/^(전필|전선|교양|교직|전필처럼)$/.test(l.textContent.trim()))l.classList.add('mo')});d.insertAdjacentHTML('beforeend','<button type="button" id="dkb"></button>');dk7(on);$('dkb').onclick=()=>{dk7(!d.classList.contains('all'));$('dkb').focus();links();tline()}}
$('notice').innerHTML=li(R.notice);
$('seg').innerHTML=seg6();
$('asof').textContent=[`${R.semester}학기 기준`,(m=>m&&`전공 사무실 검토 ${m[1]}`)(/(\d{4}\.\d\d)/.exec(R.source)),G&&`교양 확인 ${G.checked.replace(/-/g,'.')}`].filter(Boolean).join(', ');
function path(){barA(path0)}
function path0(){if(!Q)return;const p=Q.paths[st.p],all=st.p===0,ps=all?parts:split(p),T=all?Q.total:p.credit;
 btns('rqs',R.reqs.map(q=>q.label||''),st.rq,'r');
 $('path').innerHTML=Q.paths.map((q,i)=>`<button data-p="${i}" aria-pressed="${i===st.p}">${esc(q.n)}</button>`).join('');
 $('pathv').innerHTML=bar(ps,`${p.n} ${T}학점 구성`)+`<ul class="keys"><li>${all?'졸업':'이 전공에서'} <b>${T}</b>학점</li>${keys(ps)}${all?'<li class="nt6">기타 이수학점: 졸업학점에서 교양·전공 기준학점을 뺀 값</li>':''}</ul>`;
 $('req').innerHTML=`<thead><tr><th>이수 형태</th><th>전공 학점</th><th>전공필수</th><th>전공선택</th></tr></thead><tbody>${Q.paths.map(p=>`<tr><td>${esc(p.n)}</td><td><b>${p.credit}</b></td>${p.req!=null?`<td>${p.req}</td><td>${p.sel}</td>`:`<td colspan="2">${p.mix?esc(p.mix.note||'안내 글 참고'):'책자에 전필·전선 구분 없음'}</td>`}</tr>`).join('')}</tbody>`;{const t=gapQ();$('gap').hidden=!t;$('gap').innerHTML=t}$('reqn').innerHTML=li(Q.notes).replace(/<li>(등록횟수|전체 및 전공)[^<]*/g,m=>m+' (책자 기준, <a href="http://rule.snu.ac.kr/index.jsp" target="_blank" rel="noopener">학칙 원문 확인</a>)')}
$('path').onclick=e=>{const b=e.target.closest('button');if(b){st.p=+b.dataset.p;path();$('path').children[st.p].focus()}};
$('rqs').onclick=e=>{const b=e.target.closest('button');if(b){st.rq=+b.dataset.r;st.p=0;credit();path();$('rqs').children[st.rq].focus()}};
const change=(el,k)=>e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset[el==='coh'?'c':'t'];setC(k,v);$(el).children[v].focus({preventScroll:true})};
const cqs=document.querySelectorAll('.cq');cqs.forEach(e=>{e.hidden=!R.cohort;e.innerHTML=R.cohorts.length>1?`<label>학번 <select>${R.cohorts.map((c,i)=>`<option value="${i}"${i===st.ci?' selected':''}>${esc(c)}</option>`).join('')}</select></label>`:`${esc(R.cohort)} 기준`;e.onchange=v=>{const y=e.getBoundingClientRect().top;setC('ci',+v.target.value);scrollBy({top:e.getBoundingClientRect().top-y,behavior:'instant'});e.querySelector('select').focus({preventScroll:true})}});
$('coh').onclick=change('coh','ci');$('trk').onclick=change('trk','ti');
// 한눈에, 자세히: 자리는 그대로 두고 촘촘함만 바꾼다. 보던 학년이 같은 자리에 남는다
$('seg').onclick=e=>{const s6=e.target.closest('[data-o]');if(s6){open6(+s6.dataset.o);return}const b=e.target.closest('button');if(!b||b.id==='kb6')return;const t=()=>[...$('cards').querySelectorAll('.py')],y=nav.offsetHeight+60,i=Math.max(0,t().findLastIndex(q=>q.getBoundingClientRect().top<=y)),o=t()[i].getBoundingClientRect().top;
 st.full=+b.dataset.f;st.sel=null;render();if(o<nav.offsetHeight)scrollBy({top:t()[i].getBoundingClientRect().top-nav.offsetHeight,behavior:'instant'})};
const lk=t=>ph()||R.links.some(l=>t==='pre'?l.t!=='year'&&l.t!=='thesis':l.t===t),smp=c=>ph()?'':`<i class="sw ${c}"></i>`,tgx=(k,s)=>has(x=>(x.tags||[]).includes(k))&&!ph()?`<li class="dt"><i class="tgk et">${k}</i><span>${s}</span></li>`:'';$('lg').innerHTML=`${lk('pre')?`<li class="dup">${ln('',`marker-end="url(#v)"`)}순서대로 듣기 권장${!ph()&&R.links.filter(l=>l.t!=='year'&&l.t!=='thesis').length>1?' (색은 선 구분용)':''}</li>`:''}${lk('year')?`<li class="dup">${ln('year')}1년 과목</li>`:''}${lk('thesis')?`<li class="dup">${ln('thesis',`marker-end="url(#v)" marker-start="url(#v)"`)}졸업논문</li>`:''}<li class="dup"><span class="sw req-s"></span>전공필수</li><li class="dup"><span class="sw sel-s"></span>전공선택</li>${ph()||has(x=>x.many)?'<li><span class="sw sel-s" style="border:3px double var(--req)"></span><span><b>전필처럼</b> 여러 전공과목의 기초이거나 학과 규정에 따라 졸업 전에 들어야 하는 전공선택</span></li>':''}${has(x=>x.rec)?`<li><i class="ear"></i><span><b>권장 학기</b> 다음 과목을 이해하고 이수 순서가 꼬이지 않도록, 표시된 학기에 듣기를 권하는 전공필수</span></li>`:""}<li class="dup"><span class="sw gen-s"></span>교양</li>${has(x=>x.core)?`<li>${ic('i-star')}<span><b>중심</b> 재학생 설문에서 전공의 정체성과 가장 잘 맞는다고 꼽힌 전공과목</span></li>`:''}${has(x=>x.en)?`<li class="en">${ic('i-en')}<span><b>영어강의</b> 영어로 진행하는 과목 (바뀔 수 있음)</span></li>`:''}${has(x=>x.off)?`<li>${smp('off6')}<span><b>미개설</b> ${ph()?'':esc(R.semester.slice(-1))+'학기 과목 가운데 '}${esc(R.semester)}학기에 열리지 않는 과목</span></li>`:''}${has(x=>x.isNew)?`<li>${smp('nw6')}<span><b>신규</b> ${esc(R.semester.slice(0,4))}년에 새로 개설된 과목</span></li>`:''}${ext?'<li class="dt"><i class="tgk">○○ 개설</i><span>다른 학과에서 여는 과목</span></li>':''}${trq.length?`<li class="dt">${trq.map(t=>`<i class="tgk t${t}">${t} 필수</i>`).join('')}<span>그 트랙에서 꼭 들어야 하는 전공선택</span></li>`:''}${(()=>{if(ph())return '';const b=C.filter(x=>x.k==='teach').map(x=>x.band).find(Boolean),q=C.filter(x=>(x.tags||[]).includes('교직 겸용')).map(x=>x.band).find(Boolean);return (b?`<li><i class="sw teach-s"></i><span><b>교직</b> ${esc(b)}</span></li>`:'')+(q?`<li class="dt"><i class="tgk et">교직 겸용</i><span>${esc(q)}</span></li>`:'')})()}${C.some(x=>x.by==='농생대 공통')&&!ph()?'<li class="dt"><i class="tgk">농생대 공통</i><span>단과대학 규모에서 개설되는 전공과목</span></li>':''}${tgx('선수강 필수','반드시 순서대로 이수해야 하는 과목')}${tgx('택 1',esc([...new Set(C.filter(x=>(x.tags||[]).includes('택 1')).flatMap(x=>x.more||[]).filter(s=>s===ONE||/ 중 택 1$/.test(s)))].map(s=>s.replace(/ 중 택 1$/,' 중 하나')).join(' / ')||'같은 표시가 붙은 과목 가운데 하나를 선택'))}${two?'<li class="dt"><i class="tgk tw0">동시 수강</i><span>같은 학기에 함께 들어야 하는 과목</span></li>':''}${ph()?'':'<li><span><b>학기 아래 학점</b> 그 칸의 과목을 모두 더한 값</span></li>'}`;
path();$('stdn').innerHTML=li([...new Set([...R.stdNotes,...R.tableNotes])]);$('recn').innerHTML=li(R.recognizedNotes);
// 파란 글자의 뜻은 책자 안내를 따른다: 「신규 개설된 교과목」이라고 적힌 전공은 신규, 나머지는 변경
const newB=[...R.stdNotes,...R.tableNotes].some(t=>/(푸른|파란)색/.test(t)&&/신규/.test(t));
$('std').innerHTML=`<thead><tr><th>학년</th><th>1학기</th><th>2학기</th></tr></thead>`+R.std.map(t=>`<tbody>${t.title?`<tr class="cap"><td colspan="3">${t.title} 권장 이수 체계</td></tr>`:''}${[1,2,3,4].map(y=>{const c=s=>t.items.filter(x=>x.sem===s).map(x=>`<div class="${x.req?'r':''}${x.changed?' chg':''}${x.faded?' fade':''}"><span class="num">${esc(x.code||'')}${x.req?'*':''}</span><span>${ph()?esc(x.name):nb(x.name)}${x.trackReq?' (트랙 필수)':''}${x.changed?` <small class="cg">${newB?'신규':'변경'}</small>`:''}</span><span class="num">${x.credit||''}</span></div>`).join(''),a=c(2*y-1),b=c(2*y);return a||b?`<tr><td>${y}학년</td><td data-s="1학기">${a}</td><td data-s="2학기">${b}</td></tr>`:''}).join('')}</tbody>`).join('');
$('s-std').hidden=!R.std.length;$('stdt').innerHTML=R.tables.map(sheet).join('');
const K={open:'var(--h17803d)',temp:ph()?'var(--hc26a00)':'var(--ha85b00)',block:'var(--hc0211b)',closed:'var(--h1c2b2a)',old:ph()?'var(--h8b9795)':'var(--h6b7775)',none:'var(--h2c5150)'};
const same=R.recognized.length>1&&R.recognized.every(r=>r.note===R.recognized[0].note)&&R.recognized[0].note;
const recT=()=>{const a=R.recognized,N=a.length;if(!N)return '';const two=N>12,h=two?Math.ceil(N/2):N,S=k=>k==='none'||!k?'':R.recognizedStatus[k]||'',W={open:'개설',temp:'일시 제한',block:'계속 제한',closed:'미개설',old:'2년 이상 미개설'};
 const hc=a.some(r=>r.credit),hn=a.some(r=>r.note),half=l=>`<table class="rt"><thead><tr><th>교과목번호</th><th>교과목명</th>${hc?'<th class="cr">학점</th>':''}<th class="s">상태</th>${hn?'<th class="n">비고</th>':''}</tr></thead><tbody>${l.map((r,i)=>{let n=1;const f=!i||(l[i-1].note||'')!==(r.note||'');if(f)while(l[i+n]&&(l[i+n].note||'')===(r.note||''))n++;return `<tr class="${r.st||'none'}" style="--k:${K[r.st||'none']}"><td class="num">${esc(r.code)}</td><td>${r.name.split(' ').map(cutD).join(' ').replace(/ (\d)/g,'&nbsp;$1')}</td>${hc?`<td class="num cr">${r.credit||''}</td>`:''}<td class="s">${esc(W[r.st]||'')}</td>${f&&hn?`<td class="n" rowspan="${n}">${esc(r.note||'')}</td>`:''}</tr>`}).join('')}</tbody></table>`;
 const ks=Object.keys(R.recognizedStatus).filter(k=>S(k)&&a.some(r=>r.st===k));
 return `<div class="rtw${two?'':' one'}">${half(a.slice(0,h))}${two?half(a.slice(h)):''}</div>${ks.length?`<ul class="rk rtk">${ks.map(k=>`<li><i style="background:${K[k]}"></i><b>${W[k]||''}</b>${S(k)===W[k]?'':' '+esc(S(k))}</li>`).join('')}</ul>`:''}`};
$('rec').innerHTML=recT()+'<div class="rl">'+Object.entries(R.recognizedStatus).map(([k,n])=>{const l=R.recognized.filter(r=>(r.st||'none')===k);return l.length?`<div class="st ${k}" style="--k:${K[k]}"><h3>${esc(n)}</h3>${l.map(r=>`<div><span class="num">${esc(r.code)}</span><span>${esc(r.name)}${r.note&&!same?` <small>${esc(r.note)}</small>`:''}</span><span class="num">${r.credit||''}</span></div>`).join('')}</div>`:''}).join('')+(same?`<p class="src" style="margin:0">비고: 모두 ${esc(same)}</p>`:'')+'</div>'+(R.recognized.some(r=>r.st)?`<p class="src" style="margin:0">개설·제한 상태는 ${esc(R.semester)}학기 기준</p>`:'')+R.recTables.map(sheet).join('');
$('s-rec').classList.toggle('empty',!R.recognized.length);$('s-rec').hidden=!R.recognized.length&&!R.recognizedNotes.length;tabs[2].hidden=$('s-rec').hidden&&!R.desc.length;$('s-req').hidden=tabs[1].hidden=!R.reqs.length&&!G;$('s-req').classList.toggle('only',!R.reqs.length);{const e=$('noq'),y=[1,2,3,4].filter(y=>!C.some(x=>yr(x)===y));e.hidden=!!R.reqs.length;e.textContent=`전공 학점과 전필 학점${y.length?`, ${y.join('·')}학년 과목`:''}은 ${R.semester} 책자에 실려 있지 않습니다. 학과에 확인하세요. (${$('asof').textContent})`}lib();
$('ds').innerHTML=R.desc.map(x=>`<details><summary>${esc(x.n)}<small class="num">${esc(x.c)}${x.req?'*':''} (${x.cr})</small></summary><p>${esc(x.full)}</p></details>`).join('');
$('ft').innerHTML=(G?`<ul class="notes" style="margin:0 0 10px">${li(G.majorNotes)}</ul><p><a href="index.html">다른 전공 찾기</a>, <a href="index.html#about">소개와 문의</a>${self===top?`<button class="pdf ftp noprint" onclick="print()">이 전공 PDF로 저장</button>`:''}</p>`:'')+`자료: ${esc(R.semester)} 전공로드맵 책자 ${esc(R.pages)}.${R.homepage?` 학과 홈페이지: <a href="${esc(R.homepage)}">${esc(R.homepage)}</a>`:''}`;
}


const num=v=>parseInt(v)||0,split=p=>ph()&&p.mix?mixP(p):p.req!=null?[['req-s','전공필수',p.req],['sel-s','전공선택',p.sel]]:[['maj-s','전공',p.credit]],bar=(l,t)=>`<div class="bar" role="img" aria-label="${esc(t)}">${l.map(q=>`<i class="${q[0]}" style="flex:${q[3]??num(q[2])}"></i>`).join('')}</div>`,keys=l=>l.map(q=>`<li><span class="sw ${q[0]}"></span>${q[1]} <b>${q[2]}</b></li>`).join('');
function credit(){Q=R.reqs[st.rq];$('credit').hidden=!Q;if(!Q)return;M=Q.major;
 parts=[['gen-s','교양',Q.liberal],...split(M),['etc-s','기타 이수학점',Q.total-Q.liberal-num(M.credit)]];
 $('credit').innerHTML=bar(parts,`졸업 ${Q.total}학점 구성`)+`<ul class="keys"><li>졸업 <b>${Q.total}</b>학점</li>${keys(parts)}<li>외국어진행강좌 <b>${Q.foreign}</b>과목</li></ul>`}
const pick=i=>{if(window.PCP){const x=C[i];st.sel=st.sel===x?null:x;render();return}const x=C[i];st.sel=st.sel===x?null:x;if(st.sel&&st.y)st.y=yr(x);render();if(st.sel){const e=$('cards').querySelector(`[data-i="${i}"]`),r=e.getBoundingClientRect(),top=$('d').getBoundingClientRect().top;if(r.bottom>top-12)GLIDE(r.bottom-top+24);else if(!mm.matches&&r.top<hb())GLIDE(r.top-hb()-14);e.focus({preventScroll:true})}};
$('cards').onclick=e=>{const s6=e.target.closest('[data-o]');if(s6&&!e.target.closest('[data-i]')){open6(+s6.dataset.o);return}const s=e.target.closest('[data-s]');if(s)return term(+s.dataset.s);const b=e.target.closest('[data-i]');if(b){pick(+b.dataset.i);if(!e.detail&&st.sel)(window.PCP?document.querySelector('#side [data-shut]'):$('d').querySelector('.x'))?.focus({preventScroll:true})}};
const peek=i=>{if(mm.matches)return;const x=C[i],ch=x&&!st.sel?chain(x):0;$('cards').querySelectorAll('.c,.p,.dc').forEach(e=>e.classList.toggle(e.classList.contains('dc')?'hl':'rl',!!ch&&ch.size>1&&C[e.dataset.i]!==x&&ch.has(C[e.dataset.i])));$('g').querySelectorAll('path').forEach(p=>p.classList.toggle('hv',!!ch&&p.dataset.e.split(' ').every(k=>ch.has(C[k]))))};
if(matchMedia('(hover:hover)').matches)$('cards').onpointerover=e=>peek(e.target.closest('[data-i]')?.dataset.i);
$('cards').onpointerleave=$('cards').onfocusout=()=>peek();$('cards').onfocusin=e=>{if(e.target.matches(':focus-visible'))peek(e.target.closest('[data-i]')?.dataset.i)};
$('d').onclick=e=>{const c=e.target.closest('[data-cp]');if(c)return copy(c);if(e.target.closest('[data-bk]')){const x=st.sel;st.sel=null;render();return back9(x)}if(e.target.closest('.fo')){st.fold=+!st.fold;render();return $('d').querySelector('.fo').focus()}if(e.target.closest('.x'))shut();else{const b=e.target.closest('[data-i]');if(b&&C[b.dataset.i]!==st.sel)pick(+b.dataset.i)}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&(st.sel||st.term)){if(st.sel&&st.term&&!mm.matches){const x=st.sel;st.sel=null;render();back9(x)}else shut()}});
// 휴대폰 검색: 자판이 로드맵을 가리므로 결과를 검색칸 바로 아래에 목록으로 보여 준다
const found=()=>{const l=st.q?C.filter(hit):[],r=$('res');r.hidden=!st.q;const rr=st.q.length<2?[]:R.recognized.filter(x=>(nsp(x.name).includes(st.q)||nsp(x.code).includes(st.q))&&!l.some(y=>y.c===x.code)).slice(0,6);r.innerHTML=l.length||rr.length?l.map(x=>`<li><button data-i="${C.indexOf(x)}"><span>${esc(x.opts?ti(x).replace(/ \d$/,'')+' '+take(x):ti(x))}</span><small>${x.c&&!ph()?esc(x.c)+', ':''}${lab(sem(x))}, ${kd[x.k]}</small></button></li>`).join('')+rr.map(x=>`<li><button data-rec><span>${esc(x.name)}</span><small>${esc(x.code)}, 타 전공 인정</small></button></li>`).join(''):`<li><p>찾는 과목이 없습니다. 과목명이나 과목코드를 확인해 주세요.</p></li>`};
$('q').oninput=e=>{st.q=nsp(e.target.value);st.sel=null;render();found()};
$('res').onclick=e=>{if(e.target.closest('[data-rec]')){$('q').value=st.q='';found();render();return document.querySelector('a[href="#s-rec"]').click()}const b=e.target.closest('[data-i]');if(!b)return;$('q').blur();$('q').value=st.q='';found();st.sel=null;pick(+b.dataset.i);const c=$('cards').querySelector(`[data-i="${b.dataset.i}"]`),t=nav.offsetHeight+(ph()?46:12);scrollBy({top:c.getBoundingClientRect().top-t,behavior:'instant'})};
document.querySelectorAll('.pdf').forEach(b=>{b.onclick=()=>print();if(self!==top)b.hidden=true});
let kept;
const alike=s=>s&&C.find(x=>x.n===s.n&&x.s===s.s)||null,redo=()=>{const y=st.q,i=st.sel,q=st.rq;draw();st.q=y;st.rq=q;st.sel=alike(i);if(kept)kept.sel=alike(kept.sel)},trkD=()=>{if(D.cohorts[st.ci]?.roadmaps.length>1&&!!R.both===ph())redo()};
const pr=on=>{const was=H.classList.contains('pr');H.classList.toggle('pr',on);if(isF)trk6();trkD();if(on){if(!was)kept={...st};Object.assign(st,{q:'',sel:null,term:0})}else if(kept)Object.assign(st,kept);document.querySelectorAll('details').forEach(d=>d.open=on);H.style.setProperty('--z',1);H.style.setProperty('--z2',1);H.classList.remove('rb');const fitP=()=>{H.style.setProperty('--z',1);render();const top=$('s-map').getBoundingClientRect().top-document.body.getBoundingClientRect().top,h=$('s-map').offsetHeight;const G=$('cards').querySelector('.grid'),R0=['auto','auto'];for(let r=0;r<PL.n[0];r++){while(R0.length<PL.row(0,r)-1)R0.push(R0.includes('18px')?'24px':'18px');R0.push('var(--row)')}G.style.gridTemplateRows=R0.join(' ');let z=1;while(z>.62&&top+$('s-map').getBoundingClientRect().height>718){z-=.02;H.style.setProperty('--z',z)}links();return z};document.querySelectorAll('.tp0').forEach(e=>e.remove());H.classList.remove('tp');if(!on)render();else{fitP();if(R.both){let p=$('s-map');const kid=kept&&kept.sel;D.cohorts[st.ci].roadmaps.forEach((m,i)=>{solo=i;redo();const z=fitP(),d=document.createElement('div');d.className='tp0';d.style.setProperty('--z',z);d.append(document.querySelector('body>header').cloneNode(true),$('s-map').cloneNode(true));d.querySelectorAll('marker').forEach(e=>e.id+='p'+i);d.querySelectorAll('[marker-end],[marker-start]').forEach(e=>{for(const k of['marker-end','marker-start']){const v=e.getAttribute(k);if(v)e.setAttribute(k,v.replace(')','p'+i+')'))}});const c=d.querySelector('#co');c.hidden=false;c.textContent=[R.cohort,'트랙 '+m.track].filter(Boolean).join(' ');p.after(d);p=d});solo=null;redo();if(kid)kept.sel=alike(kid);render();H.classList.add('tp')}document.querySelectorAll('details').forEach(d=>d.open=on)}document.querySelectorAll('.ftc').forEach(e=>e.remove());H.classList.remove('nq');if(on){const nq=$('s-req').offsetHeight<40&&!$('s-std').offsetHeight,f=document.createElement('div');H.classList.toggle('nq',nq);f.className='ftc';f.innerHTML=$('ft').innerHTML;nq?$('ds').append(f):$('s-req').querySelector('.w').append(f)}{const hh=['s-req','s-std','s-rec'].map(i=>$(i).offsetHeight),fit=(q,l)=>{let z=1;while(z>.84&&l.reduce((a,b)=>a+b,0)*z>q)z-=.02;return z};let z2=1;const one=hh[0]+hh[1]+hh[2]<=700;if(!one)z2=1;H.style.setProperty('--z2',z2);H.classList.toggle('rb',!one&&(hh[0]+hh[1])%720+hh[2]>700&&(hh[2]<=700||hh[0]+hh[1]<=720))}};
addEventListener('beforeprint',()=>pr(true));addEventListener('afterprint',()=>pr(false));
mq.addEventListener('change',render);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',render);mm.addEventListener('change',()=>{trkD();render()});new ResizeObserver(()=>{links();tline()}).observe($('cards'));document.fonts.ready.then(()=>{links();tline()});
// 목차: 칸마다 한 화면만 보인다. 칸을 옮겨도 각 칸에서 보던 자리를 기억한다
const nav=document.getElementById(window.PCP?'top':'tabs'),T7=['map','req','crs','com'],pos7={},SEC={'s-std':'req','s-desc':'crs'};let com7,dirty=0;
const navH=()=>H.style.setProperty('--nav',nav.offsetHeight-1+'px');navH();addEventListener('resize',navH);
const mark=i=>tabs.forEach((a,j)=>{a.classList.toggle('on',i===j);i===j?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
// 공통이수규정은 처음 열 때 만든다. 내 전공의 학점과 교양표가 먼저 나온다
const comOn=k=>{if(!G)return;if(!com7){const u=RULES(G,G.majors,[D.id,...my7.filter(i=>i!==D.id)]);$('com').innerHTML=u.html();com7=u.wire($('com').querySelector('.ru'),x=>{try{history.replaceState(null,'',x?'#rules-'+x:'#s-com')}catch{}})}if(k)com7(k,false)};
const go=(i,to)=>{if(st.sel||st.term){st.sel=null;st.term=0;leave=1;render();leave=0}
 const old=T7.indexOf(H.dataset.tab),hd=nav.getBoundingClientRect().top+scrollY-(nav.getBoundingClientRect().top<=0?scrollY-document.querySelector('header').offsetHeight:0);pos7[old]=scrollY;H.dataset.tab=T7[i];mark(i);
 if(T7[i]==='com')comOn();if(T7[i]==='map'&&dirty){dirty=0;draw();render()}
 const e=to&&$(to);if(e){const y=e.getBoundingClientRect().top+scrollY-nav.offsetHeight-6;scrollTo({top:Math.max(0,y),behavior:'instant'})}else if(old!==i)scrollTo({top:pos7[i]??Math.min(scrollY,hd),behavior:'instant'});else scrollTo({top:0,behavior:'instant'})};
toc.onclick=e=>{const a=e.target.closest('a'),i=tabs.indexOf(a);if(i<0)return;e.preventDefault();go(i);try{history.replaceState(null,'',tabs[i].hash)}catch{}};
const byHash=()=>{return;const h=location.hash.slice(1),i=tabs.findIndex(a=>a.hash==='#'+h);if(h.startsWith('rules')&&G){comOn(h.slice(6));go(3,h.slice(6)&&!matchMedia('(min-width:901px)').matches?h:'');return}if(i>=0)go(i);else if(SEC[h])go(T7.indexOf(SEC[h]),h)};
addEventListener('hashchange',byHash);H.dataset.tab='map';mark(0);
{const u=new URLSearchParams(location.search),n=D.cohorts.length,s=mem('c:'+D.id),y=+mem('yr'),i=D.cohorts.findIndex(c=>c.label===s);
 st.ci=u.has('c')&&D.cohorts[+u.get('c')]?+u.get('c'):i>=0?i:y?ofYr(y):n-1;st.ti=D.cohorts[st.ci].roadmaps[+u.get('t')]?+u.get('t'):0;
 try{if(history.state&&history.state.d){history.replaceState(null,'');dup=1}}catch{}}
const k9=new URLSearchParams(location.search).get('k');if(k9){const has=c=>c.roadmaps.some(m=>m.items.some(x=>x.name===k9));if(!has(D.cohorts[st.ci])){const i=D.cohorts.findLastIndex(has);if(i>=0)st.ci=i}const c=D.cohorts[st.ci],t=c.roadmaps.findIndex(m=>m.items.some(x=>x.name===k9));if(t>0)st.ti=t;try{const u=new URL(location.href);u.searchParams.delete('k');history.replaceState(null,'',u.search+u.hash||u.pathname)}catch{}}
document.documentElement.classList.add('ok');draw();render();keep();
// 뒤로 가기나 새로고침으로 왔으면 브라우저가 되돌린 자리를 그대로 둔다
{const n=performance.getEntriesByType('navigation')[0];if(!n||n.type==='navigate'){byHash();if(!/^#(rules-|s-std|s-desc)/.test(location.hash)){const z=()=>scrollTo({top:0,behavior:'instant'});z();requestAnimationFrame(z);addEventListener('load',z,{once:true})}}else{const y=scrollY;byHash();if(y)scrollTo({top:y,behavior:'instant'})}}if(k9){const x=C.find(x=>x.n===k9);if(x)pick(C.indexOf(x))}
{const up=$('up'),see=()=>{up.hidden=scrollY<120};addEventListener('scroll',see,{passive:true});see();up.onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});tabs[T7.indexOf(H.dataset.tab)].focus({preventScroll:true})};
 new ResizeObserver(()=>H.style.setProperty('--dh',$('d').offsetHeight+'px')).observe($('d'));
 // 첫 화면으로 돌아갈 때, 보던 자리로 되돌리라고 알린다
 document.addEventListener('click',e=>{const a=e.target.closest('a[href="index.html"]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)try{sessionStorage.setItem('roadmap:back','1')}catch{}})}
READY({D,st,C:()=>C,R:()=>R,ti,sum,opened,sugang,pick,render,shut,setC});
})().catch(e=>{console.error(e);document.documentElement.classList.add('ok');document.getElementById('cards').innerHTML=location.protocol==='file:'?'이 파일은 작업용이라 바로 열면 과목이 나오지 않습니다. 같은 폴더의 <a href="바소공_전공로드맵.html">바소공_전공로드맵.html</a>을 여세요.':'화면을 불러오지 못했습니다. 새로고침해도 같으면 농생대 학생회에 알려 주세요.'});
