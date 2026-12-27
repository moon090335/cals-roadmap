addEventListener('DOMContentLoaded', () => {
  const mh = document.getElementById('mh'), tabs = document.getElementById('tabs'); if (!mh || !tabs) return;
  const s = document.createElement('span'); s.className = 'tmj'; tabs.append(s);
  new IntersectionObserver(([x]) => { s.textContent = document.getElementById('mn').textContent; tabs.classList.toggle('stuck', !x.isIntersecting && x.boundingClientRect.top < 60); }).observe(mh);
});
(() => {
  let p = null;
  addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; }, true);
  addEventListener('click', e => {
    const x = document.querySelector('#side:not([hidden]) [data-shut]'), t = e.target;
    if (!x || !e.isTrusted || !(t instanceof Element) || t.closest('#side, button, a, input, select, label, summary') || t === document.documentElement) return;
    if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) > 10 || String(getSelection())) return;
    e.stopPropagation(); x.click();
  }, true);
})();
