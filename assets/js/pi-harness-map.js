/* Local SVG knowledge map. No remote libraries, cookies, or network requests. */
(function () {
  'use strict';
  const root = document.getElementById('knowledge-map');
  if (!root) return;
  const data = JSON.parse(document.getElementById('pi-map-data').textContent);
  const svg = document.getElementById('pi-map-svg');
  const viewport = document.getElementById('pi-map-viewport');
  const detail = document.getElementById('pi-map-detail');
  const search = document.getElementById('pi-map-search');
  const group = document.getElementById('pi-map-group');
  const NS = 'http://www.w3.org/2000/svg';
  const colors = { '机制基础': '#267e91', '工程验证': '#7656ab', '动手实践': '#b05b2b', '领域应用': '#287a56', '深入开发': '#a33e68' };
  const titles = ['全景导读', '会话与压缩', '工具契约', '扩展与技能', '模型与成本', '领域智能体', '持久化运行时', '评估流水线', 'SDK 与 RPC', '本地模型', '仿真助教', '循环源码', '完整扩展'];
  const hubs = [[140,125],[420,125],[700,125],[985,125],[140,355],[985,355],[420,355],[700,355],[140,590],[420,590],[985,590],[420,810],[700,810]];
  const nodes = data.nodes.map((n, i) => {
    const index = data.articles.findIndex(a => a.id === n.article);
    const [cx, cy] = hubs[index];
    const siblings = data.nodes.filter(v => v.kind === 'concept' && v.article === n.article);
    const j = siblings.findIndex(v => v.id === n.id);
    const angle = (j / Math.max(siblings.length, 1)) * Math.PI * 2 - Math.PI / 2;
    const x = cx + (n.kind === 'article' ? 0 : Math.cos(angle) * 68);
    const y = cy + (n.kind === 'article' ? 0 : Math.sin(angle) * 68);
    return Object.assign({}, n, { index: i, x, y, homeX: x, homeY: y, vx: 0, vy: 0, short: n.kind === 'article' ? data.articles[index].number + ' ' + titles[index] : n.label });
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const edges = data.edges.map(e => Object.assign({}, e, { source: byId.get(e.source), target: byId.get(e.target) }));
  const neighbors = new Map(nodes.map(n => [n.id, new Set([n.id])]));
  edges.forEach(e => { neighbors.get(e.source.id).add(e.target.id); neighbors.get(e.target.id).add(e.source.id); });
  let selected = null, paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scale = 1, panX = 0, panY = 0, drag = null, frame = null, energy = 130, visible = true;
  let expanded = false, previousFocus = null, oldOverflow = '';
  function el(tag, attrs, parent, text) {
    const item = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(key => item.setAttribute(key, attrs[key]));
    if (text) item.textContent = text;
    if (parent) parent.appendChild(item);
    return item;
  }
  const lines = el('g', { 'aria-hidden': 'true', class: 'ml-map-lines' }, viewport);
  edges.forEach(e => {
    e.element = el('line', { stroke: '#a9bdc9', 'stroke-width': e.label === '讲解' ? '1.2' : '.9' }, lines);
    el('title', {}, e.element, e.source.label + ' · ' + e.label + ' · ' + e.target.label);
  });
  const points = el('g', {}, viewport);
  nodes.forEach(n => {
    n.element = el('g', { tabindex: '0', role: 'button', 'aria-label': n.label + '，查看解释与关联阅读', class: 'ml-map-node' }, points);
    el('circle', { r: n.kind === 'article' ? '13' : '7', fill: colors[n.group], stroke: '#fff', 'stroke-width': '2' }, n.element);
    el('text', { x: n.kind === 'article' ? '18' : '11', y: '4', 'font-size': n.kind === 'article' ? '17' : '14', 'font-weight': n.kind === 'article' ? '650' : '450', fill: '#213f52', 'paint-order': 'stroke', stroke: '#f5f9fc', 'stroke-width': '4', 'stroke-linejoin': 'round' }, n.element, n.short);
    el('title', {}, n.element, n.description);
    n.element.addEventListener('click', () => { if (!n.moved) choose(n); });
    n.element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(n); }
    });
    n.element.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.stopPropagation();
      n.moved = false;
      const p = point(event);
      drag = { node: n, startX: p.x, startY: p.y, ox: n.x, oy: n.y };
      svg.setPointerCapture(event.pointerId);
    });
  });
  function transform() { viewport.setAttribute('transform', 'translate(' + panX + ' ' + panY + ') scale(' + scale + ')'); }
  function render() {
    nodes.forEach(n => n.element.setAttribute('transform', 'translate(' + n.x.toFixed(2) + ' ' + n.y.toFixed(2) + ')'));
    edges.forEach(e => { e.element.setAttribute('x1', e.source.x); e.element.setAttribute('y1', e.source.y); e.element.setAttribute('x2', e.target.x); e.element.setAttribute('y2', e.target.y); });
  }
  function applyFilter() {
    const query = search.value.trim().toLowerCase();
    let matches = new Set(nodes.filter(n => (group.value === 'all' || n.group === group.value) && (!query || (n.label + n.description).toLowerCase().includes(query))).map(n => n.id));
    let shown = new Set(matches);
    if (query) matches.forEach(id => neighbors.get(id).forEach(id2 => { if (group.value === 'all' || byId.get(id2).group === group.value) shown.add(id2); }));
    nodes.forEach(n => {
      const show = shown.has(n.id);
      n.element.style.display = show ? '' : 'none';
      n.element.style.opacity = selected && !neighbors.get(selected.id).has(n.id) ? '.2' : '1';
      n.element.classList.toggle('is-selected', !!selected && selected.id === n.id);
      n.element.setAttribute('aria-pressed', selected && selected.id === n.id ? 'true' : 'false');
    });
    edges.forEach(e => {
      e.element.style.display = shown.has(e.source.id) && shown.has(e.target.id) ? '' : 'none';
      const active = selected && (e.source.id === selected.id || e.target.id === selected.id);
      e.element.style.opacity = selected ? (active ? '1' : '.09') : '.48';
      e.element.setAttribute('stroke', active ? colors[selected.group] : '#9db4c3');
      e.element.setAttribute('stroke-width', active ? '2' : '1');
    });
    const status = document.getElementById('pi-map-status');
    if (status) status.textContent = query ? '匹配 ' + matches.size + ' 个节点，显示相关节点共 ' + shown.size + ' 个。' : '当前显示 ' + shown.size + ' 个节点。选择节点查看直接关系。';
  }
  function append(tag, text, parent, className) {
    const e = document.createElement(tag); if (text) e.textContent = text; if (className) e.className = className; parent.appendChild(e); return e;
  }
  function choose(n) {
    selected = n;
    detail.replaceChildren();
    append('p', n.group + ' · ' + (n.kind === 'article' ? '专题文章' : '知识概念'), detail, 'ml-eyebrow');
    append('h3', n.label, detail);
    append('p', n.description, detail);
    const link = append('a', '阅读对应文章', detail, 'ml-primary-link'); link.href = n.url;
    append('h4', '直接关联', detail);
    const list = append('ul', '', detail, 'ml-map-connections');
    edges.filter(e => e.source.id === n.id || e.target.id === n.id).forEach(e => {
      const other = e.source.id === n.id ? e.target : e.source;
      const li = append('li', '', list);
      const button = append('button', other.label, li); button.type = 'button'; button.addEventListener('click', () => { search.value = ''; group.value = 'all'; choose(other); });
      append('span', e.source.label + ' · ' + e.label + ' · ' + e.target.label, li);
    });
    append('p', '', detail).setAttribute('id', 'pi-map-status');
    document.getElementById('pi-map-status').setAttribute('role', 'status');
    applyFilter();
  }
  function tick() {
    frame = null;
    if (paused || !visible || document.hidden || energy <= 0) return;
    // Mild repulsion keeps labels legible; home forces preserve the learning clusters.
    nodes.forEach((n, i) => {
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j], dx = n.x - m.x || .1, dy = n.y - m.y || .1;
        const d2 = Math.max(dx * dx + dy * dy, 120);
        const force = Math.min(100 / d2, .9);
        n.vx += dx * force; n.vy += dy * force; m.vx -= dx * force; m.vy -= dy * force;
      }
      n.vx += (n.homeX - n.x) * .035; n.vy += (n.homeY - n.y) * .035;
    });
    nodes.forEach(n => {
      if (drag && drag.node === n) { n.vx = n.vy = 0; return; }
      n.vx *= .65; n.vy *= .65;
      n.x = Math.max(28, Math.min(1070, n.x + n.vx)); n.y = Math.max(35, Math.min(875, n.y + n.vy));
    });
    energy--; render(); frame = requestAnimationFrame(tick);
  }
  function animate() { if (!frame && !paused && visible && !document.hidden && energy > 0) frame = requestAnimationFrame(tick); }
  function point(event) { const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function zoom(factor, cx, cy) {
    const next = Math.max(.45, Math.min(3.5, scale * factor)), ratio = next / scale;
    panX = cx - (cx - panX) * ratio; panY = cy - (cy - panY) * ratio; scale = next; transform();
  }
  svg.addEventListener('wheel', event => { event.preventDefault(); const p = point(event); zoom(event.deltaY < 0 ? 1.1 : 1 / 1.1, p.x, p.y); }, { passive: false });
  svg.addEventListener('pointerdown', event => { if (event.button !== 0) return; const p = point(event); drag = { startX: p.x, startY: p.y, ox: panX, oy: panY }; svg.setPointerCapture(event.pointerId); });
  svg.addEventListener('pointermove', event => {
    if (!drag) return;
    const p = point(event), dx = p.x - drag.startX, dy = p.y - drag.startY;
    if (drag.node) { drag.node.moved = Math.abs(dx) + Math.abs(dy) > 3; drag.node.x = drag.ox + dx / scale; drag.node.y = drag.oy + dy / scale; drag.node.homeX = drag.node.x; drag.node.homeY = drag.node.y; render(); }
    else { panX = drag.ox + dx; panY = drag.oy + dy; transform(); }
  });
  function endDrag(event) {
    if (!drag) return;
    const n = drag.node; const moved = n && n.moved;
    drag = null;
    if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
    if (n && !moved && event.type === 'pointerup') choose(n);
  }
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  const motion = root.querySelector('[data-map-action="motion"]');
  function syncMotion() { motion.textContent = paused ? '启用布局' : '暂停布局'; motion.setAttribute('aria-pressed', String(paused)); }
  function expand(value) {
    expanded = value;
    const button = root.querySelector('[data-map-action="expand"]');
    if (value) { previousFocus = document.activeElement; oldOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    else { document.body.style.overflow = oldOverflow; if (previousFocus) previousFocus.focus(); }
    root.classList.toggle('is-expanded', value); button.textContent = value ? '收起大图' : '展开大图'; button.setAttribute('aria-expanded', String(value));
    if (value) button.focus();
  }
  root.querySelectorAll('[data-map-action]').forEach(button => button.addEventListener('click', () => {
    switch (button.dataset.mapAction) {
      case 'in': zoom(1.25, 600, 460); break;
      case 'out': zoom(.8, 600, 460); break;
      case 'motion': paused = !paused; if (!paused) energy = 100; syncMotion(); animate(); break;
      case 'expand': expand(!expanded); break;
      case 'reset': scale = 1; panX = panY = 0; selected = null; search.value = ''; group.value = 'all'; nodes.forEach(n => { n.x = n.homeX; n.y = n.homeY; n.vx = n.vy = 0; }); transform(); render(); choose(byId.get('harness')); energy = 100; animate(); break;
    }
  }));
  search.addEventListener('input', () => { selected = null; applyFilter(); });
  group.addEventListener('change', () => { selected = null; applyFilter(); });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded) { expand(false); return; }
    if (event.key !== 'Tab' || !expanded) return;
    const focusable = Array.from(root.querySelectorAll('a, button, input, select, summary, [tabindex="0"]')).filter(e => e.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; animate(); }).observe(svg);
  document.addEventListener('visibilitychange', animate);
  render(); transform(); syncMotion(); applyFilter(); animate();
}());
