/* Label-aware, draggable knowledge map. No external dependencies. */
(function () {
  'use strict';
  const root = document.getElementById('knowledge-map');
  if (!root) return;
  const data = JSON.parse(document.getElementById('pi-map-data').textContent);
  const svg = document.getElementById('pi-map-svg'), viewport = document.getElementById('pi-map-viewport');
  const detail = document.getElementById('pi-map-detail'), search = document.getElementById('pi-map-search');
  const group = document.getElementById('pi-map-group'), view = document.getElementById('pi-map-view');
  const colors = { '机制基础': '#267e91', '工程验证': '#7656ab', '动手实践': '#b05b2b', '领域应用': '#287a56', '深入开发': '#a33e68' };
  const titles = ['全景导读', '会话与压缩', '工具契约', '扩展与技能', '模型与成本', '领域智能体', '持久化运行时', '评估流水线', 'SDK 与 RPC', '本地模型', '仿真助教', '循环源码', '完整扩展'];
  const nodes = data.nodes.map(n => {
    const index = data.articles.findIndex(a => a.id === n.article);
    return Object.assign({}, n, { x: 0, y: 0, width: 210, height: 76,
      short: n.kind === 'article' ? data.articles[index].number + ' ' + titles[index] : n.label });
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const edges = data.edges.map(e => Object.assign({}, e, { source: byId.get(e.source), target: byId.get(e.target) }));
  const neighbors = new Map(nodes.map(n => [n.id, new Set([n.id])]));
  edges.forEach(e => { neighbors.get(e.source.id).add(e.target.id); neighbors.get(e.target.id).add(e.source.id); });
  const overviewEdges = [], seen = new Set();
  data.articles.forEach(a => a.related.forEach(id => {
    const key = [a.id, id].sort().join(':');
    if (seen.has(key)) return;
    seen.add(key); overviewEdges.push({ source: byId.get('article-' + a.id), target: byId.get('article-' + id), label: '关联阅读' });
  }));
  const allEdges = edges.concat(overviewEdges);
  let selected = null, shown = new Set(), matches = new Set();
  let scale = 1, panX = 0, panY = 0, drag = null, suppressClickUntil = 0;
  let width = 900, height = 640, expanded = false, previousFocus = null, oldOverflow = '';
  function el(tag, attrs, parent, text) {
    const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(key => item.setAttribute(key, attrs[key]));
    if (text) item.textContent = text;
    if (parent) parent.appendChild(item);
    return item;
  }
  // Give blank SVG space a painted hit surface; handle drags across the whole card.
  const surface = el('rect', { x: 0, y: 0, fill: 'transparent', 'pointer-events': 'all', 'aria-hidden': 'true' });
  svg.insertBefore(surface, viewport);
  const lines = el('g', { 'aria-hidden': 'true', class: 'ml-map-lines', 'pointer-events': 'none' }, viewport);
  allEdges.forEach(e => { e.element = el('line', { stroke: '#a7bfce', 'stroke-width': '1.4' }, lines); });
  const points = el('g', {}, viewport);
  nodes.forEach(n => {
    n.element = el('g', { tabindex: '0', role: 'button', 'aria-label': n.label + '，查看解释与关联阅读', class: 'ml-map-node', 'data-node-id': n.id }, points);
    n.box = el('rect', { rx: '10', fill: '#fff', stroke: colors[n.group], 'stroke-width': '1.5' }, n.element);
    n.accent = el('rect', { width: '5', rx: '2', fill: colors[n.group], 'pointer-events': 'none' }, n.element);
    n.text = el('text', { fill: '#173c52', 'font-size': '15', 'font-weight': '600', 'pointer-events': 'none' }, n.element);
    n.meta = el('text', { fill: colors[n.group], 'font-size': '12', 'pointer-events': 'none' }, n.element);
    el('title', {}, n.element, n.label + '：' + n.description);
    n.element.addEventListener('click', event => {
      if (Date.now() < suppressClickUntil) { event.preventDefault(); return; }
      choose(n, true);
    });
    n.element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(n, true); }
      const directions = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };
      if (directions[event.key]) { event.preventDefault(); n.x += directions[event.key][0]; n.y += directions[event.key][1]; render(); }
    });
    n.element.addEventListener('pointerdown', event => beginDrag(event, n));
  });
  function append(tag, text, parent, className) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (className) e.className = className;
    parent.appendChild(e); return e;
  }
  function updateStatus() {
    const target = document.getElementById('pi-map-status');
    if (!target) return;
    const labels = { overview: '文章总览', focus: '局部关联', all: '完整网络' };
    target.textContent = (search.value.trim() ? '搜索匹配 ' + matches.size + ' 个节点。' : labels[view.value] + '。') +
      '当前显示 ' + shown.size + ' / ' + nodes.length + ' 个节点；缩放 ' + Math.round(scale * 100) + '%。拖动卡片移动节点，拖动空白处移动画布。';
  }
  function addStatus() { append('p', '', detail).setAttribute('id', 'pi-map-status'); document.getElementById('pi-map-status').setAttribute('role', 'status'); }
  function intro() {
    detail.replaceChildren();
    append('p', '先看结构，再展开概念', detail, 'ml-eyebrow');
    append('h3', '选择一篇文章', detail);
    append('p', '默认总览显示 13 篇文章。点击卡片展开该篇的概念与关联阅读；也可搜索概念，或切换到完整网络。', detail);
    append('p', '整张卡片均可拖动。滚轮缩放，拖动空白处平移；选中节点后也可用方向键微调。', detail);
    addStatus();
  }
  function choose(n, navigate) {
    selected = n;
    if (navigate) { view.value = 'focus'; search.value = ''; group.value = 'all'; }
    detail.replaceChildren();
    append('p', n.group + ' · ' + (n.kind === 'article' ? '专题文章' : '知识概念'), detail, 'ml-eyebrow');
    append('h3', n.label, detail); append('p', n.description, detail);
    const link = append('a', '阅读对应文章', detail, 'ml-primary-link'); link.href = n.url;
    append('h4', '直接关联', detail);
    const list = append('ul', '', detail, 'ml-map-connections');
    const connected = edges.filter(e => e.source.id === n.id || e.target.id === n.id);
    if (n.kind === 'article') overviewEdges.filter(e => e.source.id === n.id || e.target.id === n.id).forEach(e => connected.push(e));
    connected.forEach(e => {
      const other = e.source.id === n.id ? e.target : e.source;
      const li = append('li', '', list), button = append('button', other.label, li); button.type = 'button';
      button.addEventListener('click', () => choose(other, true));
      append('span', e.source.label + ' · ' + e.label + ' · ' + e.target.label, li);
    });
    addStatus(); refresh(true);
  }
  function visibleNodes() {
    const query = search.value.trim().toLowerCase(), pool = nodes.filter(n => group.value === 'all' || n.group === group.value);
    matches = new Set(pool.filter(n => !query || (n.label + n.description).toLowerCase().includes(query)).map(n => n.id));
    if (query) return nodes.filter(n => matches.has(n.id));
    if (view.value === 'overview') return pool.filter(n => n.kind === 'article');
    if (view.value === 'focus' && selected) {
      const ids = new Set(neighbors.get(selected.id));
      if (selected.kind === 'article') data.articles.find(a => a.id === selected.article).related.forEach(id => ids.add('article-' + id));
      else ids.add('article-' + selected.article);
      return pool.filter(n => ids.has(n.id));
    }
    return pool;
  }
  const canvas = document.createElement('canvas');
  const labelMeasurer = canvas.getContext ? canvas.getContext('2d') : null;
  function textWidth(text, size) {
    if (labelMeasurer) {
      labelMeasurer.font = '600 ' + size + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
      return labelMeasurer.measureText(text).width;
    }
    return Array.from(text).reduce((sum, c) => sum + (/[^\x00-\xff]/.test(c) ? size : /[MW@#]/.test(c) ? size : size * .65), 0);
  }
  function labelLines(text, maxWidth) {
    const result = []; let line = '';
    Array.from(text).forEach(c => {
      if (line && textWidth(line + c, 15) > maxWidth) { result.push(line); line = c; }
      else line += c;
    });
    if (line) result.push(line); return result;
  }
  function sizeNode(n, nodeWidth) {
    n.width = nodeWidth; n.labelLines = labelLines(n.short, nodeWidth - 30); n.height = Math.max(68, n.labelLines.length * 20 + 40);
    n.box.setAttribute('x', -n.width / 2); n.box.setAttribute('y', -n.height / 2); n.box.setAttribute('width', n.width); n.box.setAttribute('height', n.height);
    n.accent.setAttribute('x', -n.width / 2); n.accent.setAttribute('y', -n.height / 2 + 10); n.accent.setAttribute('height', n.height - 20);
    n.text.replaceChildren();
    n.labelLines.forEach((line, i) => el('tspan', { x: -n.width / 2 + 16, y: -n.height / 2 + 26 + i * 20 }, n.text, line));
    n.meta.setAttribute('x', -n.width / 2 + 16); n.meta.setAttribute('y', n.height / 2 - 13);
    n.meta.textContent = n.group;
  }
  function layout(list) {
    const complete = view.value === 'all' && !search.value.trim() && group.value === 'all';
    const columns = complete ? 5 : width < 480 ? (width >= 310 ? 2 : 1) : Math.max(1, Math.min(4, Math.floor((width - 36) / 185)));
    const nodeWidth = complete ? 205 : Math.max(120, Math.min(220, (width - 36 - (columns - 1) * 32) / columns));
    list.forEach(n => sizeNode(n, nodeWidth));
    const ordered = list.slice();
    if (view.value === 'focus' && selected && ordered.includes(selected)) { ordered.splice(ordered.indexOf(selected), 1); ordered.unshift(selected); }
    let y = 40;
    for (let i = 0; i < ordered.length; i += columns) {
      const row = ordered.slice(i, i + columns), rowHeight = Math.max(...row.map(n => n.height));
      row.forEach((n, j) => { n.x = 24 + nodeWidth / 2 + j * (nodeWidth + 32); n.y = y + rowHeight / 2; });
      y += rowHeight + 44;
    }
  }
  function refresh(rearrange) {
    const list = visibleNodes(); shown = new Set(list.map(n => n.id));
    nodes.forEach(n => {
      n.element.style.display = shown.has(n.id) ? '' : 'none';
      n.element.setAttribute('aria-pressed', String(!!selected && n.id === selected.id));
      n.element.classList.toggle('is-selected', !!selected && n.id === selected.id);
      n.box.setAttribute('stroke-width', selected && n.id === selected.id ? '3' : '1.5');
    });
    const overview = view.value === 'overview' && !search.value.trim();
    allEdges.forEach(e => {
      const isOverviewEdge = overviewEdges.includes(e), active = selected && (e.source.id === selected.id || e.target.id === selected.id);
      const show = shown.has(e.source.id) && shown.has(e.target.id) && (overview ? isOverviewEdge : !isOverviewEdge || !!active);
      e.element.style.display = show ? '' : 'none'; e.element.style.opacity = active ? '.7' : overview ? '.22' : '.27';
      e.element.setAttribute('stroke', active ? colors[selected.group] : '#9ab5c7');
    });
    if (rearrange) { layout(list); fit(false); }
    render(); updateStatus();
  }
  function transform() { viewport.setAttribute('transform', 'translate(' + panX + ' ' + panY + ') scale(' + scale + ')'); updateStatus(); }
  function render() {
    nodes.filter(n => shown.has(n.id)).forEach(n => n.element.setAttribute('transform', 'translate(' + n.x + ' ' + n.y + ')'));
    allEdges.forEach(e => {
      const dx = e.target.x - e.source.x, dy = e.target.y - e.source.y;
      function boundary(n, sign) {
        const factor = Math.min(Math.abs(dx) ? (n.width / 2 + 3) / Math.abs(dx) : Infinity, Math.abs(dy) ? (n.height / 2 + 3) / Math.abs(dy) : Infinity, .48);
        return [n.x + sign * dx * factor, n.y + sign * dy * factor];
      }
      const start = boundary(e.source, 1), end = boundary(e.target, -1);
      e.element.setAttribute('x1', start[0]); e.element.setAttribute('y1', start[1]); e.element.setAttribute('x2', end[0]); e.element.setAttribute('y2', end[1]);
    });
  }
  function fit(allowSmall) {
    const list = nodes.filter(n => shown.has(n.id));
    if (!list.length) { scale = 1; panX = panY = 0; transform(); return; }
    const minX = Math.min(...list.map(n => n.x - n.width / 2)), maxX = Math.max(...list.map(n => n.x + n.width / 2));
    const minY = Math.min(...list.map(n => n.y - n.height / 2)), maxY = Math.max(...list.map(n => n.y + n.height / 2));
    scale = Math.max(allowSmall ? .3 : .85, Math.min((width - 40) / (maxX - minX), (height - 80) / (maxY - minY), 1.1));
    panX = (width - (maxX - minX) * scale) / 2 - minX * scale;
    panY = Math.max(35 - minY * scale, (height - (maxY - minY) * scale) / 2 - minY * scale);
    if (view.value === 'all' && !allowSmall) { panX = 20 - minX * scale; panY = 35 - minY * scale; }
    transform();
  }
  function measure() {
    const rect = svg.getBoundingClientRect(); width = Math.max(rect.width || 900, 260); height = Math.max(rect.height || 640, 300);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height); surface.setAttribute('width', width); surface.setAttribute('height', height); refresh(true);
  }
  function point(event) {
    const matrix = svg.getScreenCTM();
    if (matrix) { const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY; return p.matrixTransform(matrix.inverse()); }
    const rect = svg.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function zoom(factor, x, y) {
    const next = Math.max(.3, Math.min(3.5, scale * factor)), ratio = next / scale;
    panX = x - (x - panX) * ratio; panY = y - (y - panY) * ratio; scale = next; transform();
  }
  function beginDrag(event, node) {
    if (event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
    event.preventDefault(); event.stopPropagation(); const p = point(event);
    drag = { node, pointerId: event.pointerId, startX: p.x, startY: p.y, clientX: event.clientX, clientY: event.clientY,
      ox: node ? node.x : panX, oy: node ? node.y : panY, moved: false };
    svg.classList.add('is-dragging');
    try { svg.setPointerCapture(event.pointerId); } catch (_error) { /* Window listeners also support capture-unavailable hosts. */ }
  }
  function moveDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (event.cancelable) event.preventDefault();
    const p = point(event), dx = p.x - drag.startX, dy = p.y - drag.startY;
    drag.moved = drag.moved || Math.hypot(event.clientX - drag.clientX, event.clientY - drag.clientY) > 4;
    if (!drag.moved) return;
    if (drag.node) { drag.node.x = drag.ox + dx / scale; drag.node.y = drag.oy + dy / scale; render(); }
    else { panX = drag.ox + dx; panY = drag.oy + dy; transform(); }
  }
  function endDrag(event) {
    if (!drag || (event.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
    const finished = drag; drag = null; svg.classList.remove('is-dragging');
    try { if (svg.hasPointerCapture(finished.pointerId)) svg.releasePointerCapture(finished.pointerId); } catch (_error) { /* Already released. */ }
    if (finished.moved) suppressClickUntil = Date.now() + 350;
    else if (finished.node && event.type === 'pointerup') { suppressClickUntil = Date.now() + 350; choose(finished.node, true); }
  }
  svg.addEventListener('pointerdown', event => beginDrag(event, null));
  window.addEventListener('pointermove', moveDrag, { passive: false });
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
  svg.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('blur', () => { if (drag) endDrag({ type: 'cancel' }); });
  svg.addEventListener('dragstart', event => event.preventDefault());
  svg.addEventListener('wheel', event => { event.preventDefault(); const p = point(event); zoom(event.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y); }, { passive: false });
  function expand(value) {
    expanded = value; const button = root.querySelector('[data-map-action="expand"]');
    if (value) { previousFocus = document.activeElement; oldOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    else { document.body.style.overflow = oldOverflow; if (previousFocus) previousFocus.focus(); }
    root.classList.toggle('is-expanded', value); button.textContent = value ? '收起大图' : '展开大图'; button.setAttribute('aria-expanded', String(value));
    if (value) button.focus(); requestAnimationFrame(measure);
  }
  root.querySelectorAll('[data-map-action]').forEach(button => button.addEventListener('click', () => {
    switch (button.dataset.mapAction) {
      case 'in': zoom(1.25, width / 2, height / 2); break;
      case 'out': zoom(.8, width / 2, height / 2); break;
      case 'fit': fit(true); break;
      case 'layout': refresh(true); break;
      case 'expand': expand(!expanded); break;
      case 'reset': selected = null; search.value = ''; group.value = 'all'; view.value = 'overview'; intro(); refresh(true); break;
    }
  }));
  search.addEventListener('input', () => {
    selected = null;
    if (!search.value.trim() && view.value === 'focus') view.value = 'overview';
    intro(); refresh(true);
  });
  group.addEventListener('change', () => { if (group.value !== 'all') view.value = 'all'; selected = null; intro(); refresh(true); });
  view.addEventListener('change', () => {
    if (view.value === 'focus' && !selected) selected = nodes.find(n => n.kind === 'article' && (group.value === 'all' || n.group === group.value));
    if (view.value === 'focus') choose(selected, false); else { selected = null; intro(); refresh(true); }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded) { expand(false); return; }
    if (event.key !== 'Tab' || !expanded) return;
    const focusable = Array.from(root.querySelectorAll('a, button, input, select, summary, [tabindex="0"]')).filter(e => e.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  intro(); measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(svg); else window.addEventListener('resize', measure);
}());
