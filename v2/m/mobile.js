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
  const cred = r => r.querySelectorAll('.info dd').forEach(e => {
    const t = e.firstChild; if (e.dataset.br || !t || t.nodeType !== 3 || e.children.length !== 1 || e.lastChild.className !== 'num') return; e.dataset.br = 1;
    t.data = t.data.trim().split(', ').map(glue).join(', ') + NB + WJ;
  });
  const go = i => { const r = document.getElementById(i); if (r) { const f = () => { run(r); cred(r); }; f(); new MutationObserver(f).observe(r, { childList: true, subtree: true }); } };
  addEventListener('DOMContentLoaded', () => { go('pane'); go('d'); });
})();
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
window.FK = 1;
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
(() => {
  if (self !== top || !/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytime/i.test(navigator.userAgent)) return;
  addEventListener('click', e => { const a = e.target.closest?.('a[target=_blank]'); if (!a) return; a.removeAttribute('target');
    const y = scrollY; addEventListener('pageshow', () => { scrollTo({ top: y, behavior: 'instant' }); setTimeout(() => scrollTo({ top: y, behavior: 'instant' }), 60); }, { once: true }); }, true);   // 보던 높이로
})();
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
(() => {
  let raf = 0, y = scrollY, t = 0, push = 0;
  const to = v => scrollTo({ top: v, behavior: 'instant' }), flush = () => { const p = push; push = 0; p && p(); }, stop = () => { cancelAnimationFrame(raf); raf = 0; flush(); };
  addEventListener('touchstart', stop, { passive: true });
  window.GLIDE = d => {
    stop(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { scrollBy({ top: d, behavior: 'instant' }); window.PEND && PEND(); return; }
    const a = scrollY; let t0 = 0;
    push = window.PEND; window.PEND = 0;
    const f = n => { t0 = t0 || n; const k = Math.min(1, (n - t0) / 220); to(a + d * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(f); else { raf = 0; flush(); } };
    raf = requestAnimationFrame(f);
  };
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { y = scrollY; }, 90); }, { passive: true });
  window.KEEPY = () => { clearTimeout(t); const k = y; window.KEEPING = 1; const f = () => { if (Math.abs(scrollY - k) > 2) to(k); }; queueMicrotask(f); requestAnimationFrame(f); setTimeout(f, 60); setTimeout(() => { f(); window.KEEPING = 0; }, 220); };
})();
(() => {
  for (const n of ['click', 'input', 'change']) addEventListener(n, e => { if (e.target.matches?.('.tap > input')) e.stopImmediatePropagation(); }, true);
  if (navigator.vibrate || !navigator.maxTouchPoints || !('switch' in HTMLInputElement.prototype)) return;
  const st = document.createElement('style');
  st.textContent = '.tap{position:absolute;inset:0;overflow:hidden;z-index:2;margin:0;padding:0;border-radius:inherit;-webkit-tap-highlight-color:transparent;-webkit-user-select:none}.tap input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}';
  document.head.append(st);
  const has = b => b.querySelector(':scope > .tap');
  const cover = b => {
    if (has(b)) return; const l = document.createElement('label'); l.className = 'tap'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    const keep = () => { if (l.isConnected) return; l.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px'; document.body.append(l); setTimeout(() => l.remove(), 400); };
    l.addEventListener('click', e => { if (e.target === l) { keep(); addEventListener('click', keep, { once: true }); } });
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.append(l);
  };
  const io = new IntersectionObserver(L => L.forEach(x => x.isIntersecting ? cover(x.target) : has(x.target)?.remove()), { rootMargin: '150px' });
  const seen = new WeakSet(), scan = () => document.querySelectorAll('button').forEach(b => { if (!seen.has(b)) { seen.add(b); io.observe(b); } else if (!has(b) && b.getClientRects().length) { io.unobserve(b); io.observe(b); } });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('DOMContentLoaded', scan); scan();
})();
addEventListener('DOMContentLoaded', () => {
  const d = document.getElementById('d');
  d?.addEventListener('touchmove', e => { if (e.touches.length === 1 && e.cancelable && d.scrollHeight <= d.clientHeight + 1) e.preventDefault(); }, { passive: false });
});
window.TAGS = L => {
  for (const [e, w0, w1] of L) {
    const t = e.querySelector('.tgs'); if (!t || t.children.length < 2) continue;
    t.style.removeProperty('--tg'); const a = [...t.children], fs = parseFloat(getComputedStyle(a[0]).fontSize), t0 = parseFloat(getComputedStyle(t).getPropertyValue('--t')) || 8, em = a.reduce((s, i) => s + i.getBoundingClientRect().width, 0) / t0, n = a.reduce((s, i) => s + i.textContent.length, 0);
    const over = Math.max(em - (w0 + 6) / (7.4 * FK), em - (w1 + 6) / (9 * FK)) * t0 / fs; if (over > 0) t.style.setProperty('--tg', (over / n).toFixed(4) + 'em');
  }
};
window.DASH = (d, h) => {
  const m = d.match(/^M(-?[\d.]+)[ ,]-?[\d.]+[HL](-?[\d.]+)/); if (!m || /[LQ].*[LQ]/.test(d)) return '1.8 1.6';
  const v = m[2] - m[1] - 2 * h, n = Math.max(1, Math.floor((v - 1.5) / 3.3)), g = (v - n * 1.8) / (n + 1); if (g < .8) return '1.2 1';
  return `0 ${(h + g).toFixed(2)} ` + Array(n).fill(`1.8 ${g.toFixed(2)}`).join(' ') + ' 0 99';
};
