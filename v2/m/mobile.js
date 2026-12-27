// 휴대폰 화면에만 있는 동작 (공통 동작은 shell.js)
// 긴 글의 줄바꿈: 글자는 그대로 두고, 한 덩어리로 읽어야 하는 곳(짧은 괄호, 과목명, 「연구 1」의 번호, ※)이
// 줄 끝에서 갈라지지 않게 한다. 붙임 빈칸(NB)과 붙임 표시(WJ)는 눈에 보이지 않는다.
(() => {
  const NB = '\u00a0', WJ = '\u2060', glue = s => s.replace(/ /g, NB).replace(/(\S)(?=[·\-/&])/g, '$1' + WJ).replace(/([·\-/&,])(?=\S)/g, '$1' + WJ);
  const LEN = innerWidth <= 350 ? 9 : 14;  // 좁은 화면에서 긴 이름까지 묶으면 줄이 너무 짧아진다
  const fix = t => t
    .replace(/[(『「‘“][^()『』「」‘’“”]{1,14}[)』」’”]/g, m => m.length - 2 <= LEN ? glue(m) : m)                 // 짧은 괄호와 이름은 통째로
    .replace(/([가-힣])(?=\([^()]{1,6}\))/g, '$1' + WJ)                                // 학과(부)
    .replace(/([)』」’”])(?=[가-힣,.])/g, '$1' + WJ)                                     // 닫는 괄호와 조사
    .replace(/([가-힣]) (?=[1-9ⅠⅡI]{1,2}(?:[ ,.)』」]|$))/g, '$1' + NB)                  // 조경설계 1
    .replace(/※ /g, '※' + NB)
    .replace(/([가-힣])(?=[·・][가-힣])/g, '$1' + WJ)                                     // 가운뎃점은 줄 앞에 오지 않는다
    .replace(/(^|[^가-힣])([가-힣]{1,3}\u2060[·・])(?=[가-힣])/g, '$1$2' + WJ)            // 실험·실습, 동·식물 (긴 이름은 점 뒤에서 나눈다)
    .replace(/(20\d\d\.) (\d{1,2}\.) (?=\d)/g, '$1' + NB + '$2' + NB);                 // 날짜
  const last = e => { // 마지막 줄에 짧은 낱말 하나만 남지 않게 앞 낱말과 붙인다
    const w = document.createTreeWalker(e, 4); let n, z; while (n = w.nextNode()) if (n.data.trim()) z = n;
    if (z && e.textContent.length > 30) z.data = z.data.replace(/ (\S{1,6}\s*)$/, NB + '$1');
  };
  const run = r => r.querySelectorAll('p, li, .desc').forEach(e => {
    if (e.dataset.br || e.querySelector('p, li, button') || e.closest('.ls, .bk1, .st1, .cl')) return; e.dataset.br = 1;
    const w = document.createTreeWalker(e, 4); let n; while (n = w.nextNode()) { const t = fix(n.data); if (t !== n.data) n.data = t; }
    last(e);
  });
  // 학점: 「3학점, 강의 1시간, 실험·실습 4시간 (3-1-4)」에서 괄호만 다음 줄로 가지 않게 뒤쪽 묶음을 붙인다
  const cred = r => r.querySelectorAll('.info dd').forEach(e => {
    const t = e.firstChild; if (e.dataset.br || !t || t.nodeType !== 3 || e.children.length !== 1 || e.lastChild.className !== 'num') return; e.dataset.br = 1;
    t.data = t.data.trim().split(', ').map(glue).join(', ') + NB + WJ;
  });
  const go = i => { const r = document.getElementById(i); if (r) { const f = () => { run(r); cred(r); }; f(); new MutationObserver(f).observe(r, { childList: true, subtree: true }); } };
  addEventListener('DOMContentLoaded', () => { go('pane'); go('d'); });
})();
// 과목 창이 열려 있을 때 바깥의 빈 곳(학기 이름과 기호 설명 포함)을 누르면 닫는다.
// 다른 과목을 누르면 그 과목으로 바뀌고, 단추와 링크는 제 일을 한다. 10px 넘게 움직였으면 밀기이므로 닫지 않는다.
// 아이폰은 빈 곳을 눌러도 click을 가장 가까운 단추로 옮겨 보낸다(옆 과목이 열리거나, 끼운 화면에서는 아무 일도 없음).
// 그래서 손가락은 click을 기다리지 않고 손을 뗀 순간, 처음 누른 자리로 정한다. 뒤따라오는 click은 버린다.
(() => {
  let p = null, eat = 0;
  const blank = t => { const d = document.getElementById('d'); return d && !d.hidden && t instanceof Element && !t.closest('#d, button, a, input, select, label, summary') ? d : null; };
  const near = e => p && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10;
  addEventListener('pointerdown', e => { eat = 0; p = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.target } : null; }, true);
  addEventListener('pointercancel', () => { p = null; }, true);
  addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse' || !near(e)) return; const d = blank(p.t); if (!d) return;
    d.querySelector('.x')?.click(); eat = performance.now() + 500;
  }, true);
  addEventListener('click', e => {
    if (performance.now() < eat) { eat = 0; e.stopImmediatePropagation(); e.preventDefault(); return; }
    const d = blank(e.target); if (!d || (p && !near(e))) return;
    e.stopPropagation(); d.querySelector('.x')?.click();
  }, true);
})();
// 안드로이드의 카톡·인스타 안에서는 휴대폰 설정의 글자 크기만큼 글자만 커지고 상자는 그대로라 겹치거나 잘린다.
// 몇 배로 커졌는지 재서(FK = 되돌릴 값) 상자 크기가 정해진 로드맵과 메뉴는 원래 크기로 두고, 긴 글은 커진 대로 둔다. 커지지 않았으면 아무것도 하지 않는다.
window.FK = 1;
// 안드로이드 앱 안의 브라우저는 8px보다 작은 글자를 8px로 키워 그린다(MF = 그 가장 작은 크기, 없으면 0). 그보다 작아야 들어가는 과목명은 MF로 그린 뒤 이름만 줄인다(mobile_patch.json)
window.MF = 0;
(() => {
  const H = document.documentElement, e = document.createElement('span'); e.textContent = '가';
  e.style.position = 'absolute'; e.style.lineHeight = '1'; e.style.fontSize = '100px'; document.body.append(e); const k = e.offsetHeight / 100, w = e.getBoundingClientRect().width;
  e.style.fontSize = '5px'; const m = e.getBoundingClientRect().width / w * 100 * k; e.remove(); if (m > 5 * k + .3) window.MF = Math.round(m * 10) / 10;
  if (!(k > 1.02)) return;
  window.FK = 1 / k; H.classList.add('fs'); H.style.setProperty('--fk1', 1 / k); H.style.setProperty('--fk2', Math.min(k, 1.1) / k);
  const go = L => { for (const r of L) { if (r.cssRules && r.cssRules.length) go(r.cssRules); const s = r.style, v = s && s.getPropertyValue('font-size'); if (v && !/^[\d.]+(em|%)$|^0|inherit|--fk|--t[,)]/.test(v)) s.setProperty('font-size', `calc(${v}*var(--fk,1))`, s.getPropertyPriority('font-size'));
    const f = !v && s && s.getPropertyValue('font'); if (f && !/--fk|--t[,)]/.test(f)) s.setProperty('font', f.replace(/[\d.]+px/, m => `calc(${m}*var(--fk,1))`), s.getPropertyPriority('font')); } };
  for (const s of document.styleSheets) try { go(s.cssRules); } catch {}
})();
// 카톡·인스타 같은 앱 안의 브라우저는 새 창을 열지 못하는 일이 있어, 바깥 링크를 같은 창에서 연다. 뒤로 가면 보던 화면이다
(() => {
  if (self !== top || !/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytime/i.test(navigator.userAgent)) return;
  addEventListener('click', e => { const a = e.target.closest?.('a[target=_blank]'); if (!a) return; a.removeAttribute('target');
    const y = scrollY; addEventListener('pageshow', () => { scrollTo({ top: y, behavior: 'instant' }); setTimeout(() => scrollTo({ top: y, behavior: 'instant' }), 60); }, { once: true }); }, true);   // 보던 높이로
})();
// 과목 창을 닫을 때 화면이 튀지 않게 한다.
// 1) 창을 닫으며 방문 기록을 하나 되돌릴 때 사파리가 창을 열기 전 위치로 화면을 옮기지 않게, 위치 되돌리기는 이 쪽을 떠날 때만 켠다(mobile_patch.json과 함께)
// 2) 창을 열 때 아래에 더한 여백을 한꺼번에 없애면 화면이 끌려 올라간다. 닫을 때는 그대로 두고, 화면 아래로 벗어난 만큼만 조금씩 없앤다
(() => {
  const B = document.body, S = B.style, KEEP = 90;  // KEEP: 사파리 주소창이 접히고 펴질 때의 높이 차이
  let p = 0;
  const fit = () => { if (!p || window.KEEPING) return; const room = document.documentElement.scrollHeight - innerHeight - Math.max(0, scrollY) - KEEP; if (room <= 0) return; p = Math.max(0, p - room); S.paddingBottom = p ? p + 'px' : ''; };
  window.HOLD = open => {
    if (open) { p = 0; S.paddingBottom = ''; return; }
    if (!B.classList.contains('open')) return;
    p = parseFloat(getComputedStyle(B).paddingBottom) || 0; S.paddingBottom = p + 'px'; requestAnimationFrame(fit);
  };
  addEventListener('scroll', fit, { passive: true });
  addEventListener('hashchange', () => { p = 0; S.paddingBottom = ''; });
  addEventListener('pagehide', () => { try { history.scrollRestoration = 'auto'; } catch {} });
})();
// 누르는 느낌: (1) 단추를 누르면 짧게 진동한다. 안드로이드만 된다(아이폰은 웹에서 진동을 낼 수 없다)
// (2) 탭·이수 형태처럼 여럿 중 하나를 고르는 자리는 선택 표시가 새 자리로 이어서 옮겨 간다. 크기와 색은 그대로이고, 동작 줄이기를 켠 기기에서는 바로 바뀐다
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)'), GROUP = '#tabs, .tg2, .path, .seg, #rqs', T = { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' };
  const on = g => g && g.querySelector(':scope > button[aria-pressed=true]');
  addEventListener('click', e => {
    const b = e.target instanceof Element && e.target.closest('button, #cards [data-i], #cards [data-s], .dps a'); if (!b || b.disabled) return;
    if (e.isTrusted) navigator.vibrate?.(8);
    const g = b.parentElement.closest(GROUP), a = on(g); if (!a || a === b || b.parentElement !== g || still.matches) return;
    const key = g.id ? '#' + g.id : '.' + g.classList[0], nth = [...document.querySelectorAll(key)].indexOf(g);
    const at = [...g.children].indexOf(b), was = [...g.children].indexOf(a), r0 = a.getBoundingClientRect(), s0 = getComputedStyle(a);
    const fill = s0.backgroundColor, ink = s0.color, off = getComputedStyle(b).color, line = s0.borderBottomColor, thick = parseFloat(s0.borderBottomWidth);
    requestAnimationFrame(() => {
      const G = document.querySelectorAll(key)[nth], n = on(G); if (!n || [...G.children].indexOf(n) !== at) return;
      const r1 = n.getBoundingClientRect(), o = G.children[was];
      if (G.id === 'tabs') {   // 밑줄 하나가 미끄러진다
        const l = document.createElement('i'); l.setAttribute('aria-hidden', 'true'); n.style.borderColor = 'transparent';
        l.style.cssText = `position:fixed;z-index:60;pointer-events:none;height:${thick}px;top:${r1.bottom - thick}px;left:0;background:${line}`; document.body.append(l);
        const done = () => { l.remove(); n.style.borderColor = ''; };
        l.animate([{ left: r0.left + 'px', width: r0.width + 'px' }, { left: r1.left + 'px', width: r1.width + 'px' }], T).finished.then(done, done);
      } else if (fill !== 'rgba(0, 0, 0, 0)') {   // 채운 색이 옛 칸에서 새 칸으로 밀려 들어간다
        const d = r0.left - r1.left, img = `linear-gradient(${fill},${fill})`, k = (x, c) => ({ backgroundImage: img, backgroundRepeat: 'no-repeat', backgroundPosition: `${x}px 0`, color: c });
        const rest = getComputedStyle(n).backgroundColor; if (rest !== fill) return;
        n.animate([{ ...k(d, off), backgroundColor: 'transparent' }, { ...k(0, ink), backgroundColor: 'transparent' }], T);
        o?.animate([k(0, off), k(-d, off)], T);
      }
    });
  }, true);
})();
// (1) 과목을 누르면 가려진 만큼만 0.22초 동안 부드럽게 올라간다(동작 줄이기면 바로). 손을 대면 멈춘다
// (2) 뒤로 가기로 창을 닫을 때, 사파리가 화면을 옛 높이로 옮기면 보던 높이로 되돌린다
(() => {
  let raf = 0, y = scrollY, t = 0, push = 0;
  const to = v => scrollTo({ top: v, behavior: 'instant' }), flush = () => { const p = push; push = 0; p && p(); }, stop = () => { cancelAnimationFrame(raf); raf = 0; flush(); };
  addEventListener('touchstart', stop, { passive: true });
  window.GLIDE = d => {
    stop(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { scrollBy({ top: d, behavior: 'instant' }); window.PEND && PEND(); return; }
    const a = scrollY; let t0 = 0;
    // 방문 기록은 다 올라간 뒤(또는 손을 댄 순간)에 남긴다: 뒤로 가기로 닫을 때 사파리가 그 높이로 옮긴다. 먼저 갔다가 되돌아오면 그 한 장면이 실제 기기에서 보인다
    push = window.PEND; window.PEND = 0;
    const f = n => { t0 = t0 || n; const k = Math.min(1, (n - t0) / 220); to(a + d * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(f); else { raf = 0; flush(); } };
    raf = requestAnimationFrame(f);
  };
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { y = scrollY; }, 90); }, { passive: true });
  window.KEEPY = () => { clearTimeout(t); const k = y; window.KEEPING = 1; const f = () => { if (Math.abs(scrollY - k) > 2) to(k); }; queueMicrotask(f); requestAnimationFrame(f); setTimeout(f, 60); setTimeout(() => { f(); window.KEEPING = 0; }, 220); };
})();
// 아이폰 햅틱. 아이폰 웹에는 진동 기능이 없고, 손가락이 「켬/끔 스위치」를 직접 누를 때만 시스템 햅틱이 난다.
// 그래서 보이는 단추마다 투명한 스위치 덮개를 씌우고, 누름(click)은 덮개에서 단추로 그대로 올라가 평소처럼 처리된다. 화면 읽기 도구와 자판에는 덮개가 없는 것과 같다.
(() => {
  // 스위치가 켜지며 뒤따라 내는 두 번째 click·change는 앱이 보지 못하게 막는다 (한 번 눌러 두 번 처리되지 않게). major.js보다 먼저 걸어야 한다
  for (const n of ['click', 'input', 'change']) addEventListener(n, e => { if (e.target.matches?.('.tap > input')) e.stopImmediatePropagation(); }, true);
  if (navigator.vibrate || !navigator.maxTouchPoints || !('switch' in HTMLInputElement.prototype)) return;
  const st = document.createElement('style');
  st.textContent = '.tap{position:absolute;inset:0;overflow:hidden;z-index:2;margin:0;padding:0;border-radius:inherit;-webkit-tap-highlight-color:transparent;-webkit-user-select:none}.tap input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}';
  document.head.append(st);
  const has = b => b.querySelector(':scope > .tap');
  const cover = b => {
    if (has(b)) return; const l = document.createElement('label'); l.className = 'tap'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    // 앱이 누르자마자 단추를 새로 그리면 스위치가 켜지기 전에 화면에서 빠진다. 켜질 때까지만 화면 밖에 붙여 둔다
    const keep = () => { if (l.isConnected) return; l.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px'; document.body.append(l); setTimeout(() => l.remove(), 400); };
    l.addEventListener('click', e => { if (e.target === l) { keep(); addEventListener('click', keep, { once: true }); } });
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.append(l);
  };
  // 보이는 단추에만 씌운다. 다시 그려지면 새 단추에 씌운다
  const io = new IntersectionObserver(L => L.forEach(x => x.isIntersecting ? cover(x.target) : has(x.target)?.remove()), { rootMargin: '150px' });
  const seen = new WeakSet(), scan = () => document.querySelectorAll('button').forEach(b => { if (!seen.has(b)) { seen.add(b); io.observe(b); } else if (!has(b) && b.getClientRects().length) { io.unobserve(b); io.observe(b); } });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('DOMContentLoaded', scan); scan();
})();
// 과목 창 위를 밀 때 뒤 화면이 따라 움직이지 않게 한다. 사파리는 창 안에 스크롤할 것이 없으면 overscroll-behavior를 듣지 않아, 뒤 화면이 밀리고 아래 막대가 접혀 창이 위아래로 튄다.
// 창 안이 스크롤되면 그대로 두고, 두 손가락 확대는 막지 않는다
addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('d');
  d?.addEventListener('touchmove', e => { if (e.touches.length === 1 && e.cancelable && d.scrollHeight <= d.clientHeight + 1) e.preventDefault(); }, { passive: false });
});
