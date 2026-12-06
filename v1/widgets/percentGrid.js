// 100칸 칠하기: 전체를 100칸으로 보고 목표만큼 칠하면 분수·소수·%가 한 번에 — 기준을 100으로
// params: { target: 25 }
import { h } from './index.js';
export function mount(el, { target = 25 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, `100칸 중 ${target}칸을 칠해 봐. (줄을 누르면 10칸씩)`);
  const grid = h('div'), out = h('div', { class: 'wz-goal' });
  root.append(msg, grid, out); el.append(root);
  let on = new Set();
  const draw = () => {
    let s = '';
    for (let i = 0; i < 100; i++) s += `<rect data-i="${i}" x="${10 + (i % 10) * 26}" y="${10 + Math.floor(i / 10) * 26}" width="24" height="24" rx="3" fill="${on.has(i) ? '#ff8aa8' : '#fff'}" stroke="#1b1f3b" stroke-width="1.2" style="cursor:pointer"/>`;
    for (let r = 0; r < 10; r++) s += `<text data-row="${r}" x="278" y="${28 + r * 26}" font-size="14" style="cursor:pointer">◀ 10</text>`;
    grid.innerHTML = `<svg viewBox="0 0 320 272" width="100%" style="max-width:320px">${s}</svg>`;
    const n = on.size;
    out.innerHTML = `${n}칸 = <b>${n}/100</b> = <b>${(n / 100).toString()}</b> = <b>${n}%</b>`;
    grid.querySelectorAll('[data-i]').forEach((c) => (c.onclick = () => { const i = +c.dataset.i; on.has(i) ? on.delete(i) : on.add(i); check(); }));
    grid.querySelectorAll('[data-row]').forEach((c) => (c.onclick = () => { const r = +c.dataset.row; const full = [...Array(10)].every((_, j) => on.has(r * 10 + j)); for (let j = 0; j < 10; j++) full ? on.delete(r * 10 + j) : on.add(r * 10 + j); check(); }));
  };
  const check = () => { draw(); if (on.size === target) { msg.textContent = `${target}% = ${target}/100 = ${target / 100}. 기준을 100으로 보면 %가 바로 보여!`; speak(`${target} 퍼센트`); onDone(); } };
  draw();
  return { destroy() { root.remove(); } };
}
