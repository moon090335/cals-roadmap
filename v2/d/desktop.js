// 컴퓨터 화면에만 있는 동작 (공통 동작은 shell.js)
// 내려가서 전공 이름이 가려지면, 따라오는 탭 줄 오른쪽에 전공 이름을 보인다
addEventListener('DOMContentLoaded', () => {
  const mh = document.getElementById('mh'), tabs = document.getElementById('tabs'); if (!mh || !tabs) return;
  const s = document.createElement('span'); s.className = 'tmj'; tabs.append(s);
  new IntersectionObserver(([x]) => { s.textContent = document.getElementById('mn').textContent; tabs.classList.toggle('stuck', !x.isIntersecting && x.boundingClientRect.top < 60); }).observe(mh);
});
// 과목이나 학기 정보가 열려 있을 때 바깥의 빈 곳(학기 이름과 기호 설명 포함)을 누르면 닫는다. 휴대폰(mobile.js)과 같은 규칙이다.
// 다른 과목을 누르면 그 과목으로 바뀌고, 단추와 링크는 제 일을 한다. 10px 넘게 끌었거나 글을 골라 둔 때는 닫지 않는다.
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
