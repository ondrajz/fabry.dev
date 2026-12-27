const topology = document.querySelector('[data-topology]');
const surface = topology.querySelector('[data-surface]');
const announcement = topology.querySelector('[data-announcement]');
const motionToggle = topology.querySelector('[data-motion-toggle]');
const nodes = [...surface.querySelectorAll('[data-node]')];
const details = new Map([...topology.querySelectorAll('.detail')].map(panel => [panel.id, panel]));
const compact = matchMedia('(max-width: 900px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const views = [...surface.querySelectorAll('svg.graph')].map(svg => ({
  svg, world: svg.querySelector('[data-world]'), scale: 1, x: 0, y: 0,
  vertices: new Map([...svg.querySelectorAll('[data-node], [data-satellite]')]
    .map(vertex => [vertex.dataset.node ?? vertex.dataset.satellite, vertex])),
  connections: [...svg.querySelectorAll('.connection')]
}));

const neighbors = new Map([...views[0].vertices.keys()].map(id => [id, []]));
for (const { dataset: { from, to } } of views[0].connections) {
  neighbors.get(from).push(to);
  neighbors.get(to).push(from);
}

const arrivals = new Map();
const packetLength = 5;
let drag;

function select(id) {
  const depths = new Map([[id, 0]]);
  const queue = [id];
  for (const vertex of queue) {
    const depth = depths.get(vertex);
    if (depth === 2) continue;
    for (const neighbor of neighbors.get(vertex)) {
      if (depths.has(neighbor)) continue;
      depths.set(neighbor, depth + 1);
      queue.push(neighbor);
    }
  }

  for (const [key, panel] of details) panel.hidden = key !== id;
  for (const node of nodes) {
    if (node.dataset.node === id) node.setAttribute('aria-current', 'location');
    else node.removeAttribute('aria-current');
  }
  for (const view of views) {
    for (const [key, vertex] of view.vertices) vertex.dataset.depth = depths.get(key) ?? 3;
    for (const connection of view.connections) {
      const { from, to } = connection.dataset;
      const fromDepth = depths.get(from) ?? 3;
      const toDepth = depths.get(to) ?? 3;
      const depth = Math.max(fromDepth, toDepth);
      connection.dataset.depth = depth;
      connection.classList.toggle('is-linked', Math.min(fromDepth, toDepth) === 0);
      connection.classList.toggle('has-flow', depth <= 2 && fromDepth !== toDepth);
      connection.classList.toggle('is-reversed', fromDepth > toDepth);
    }
  }
  syncPackets();
}

function clearArrivals() {
  for (const animation of arrivals.values()) animation.cancel();
  arrivals.clear();
}

function syncPackets() {
  clearArrivals();
  const view = activeView();
  const inset = id => view.vertices.get(id).querySelector('.node-orbit, .satellite-ring')?.r.baseVal.value
    ?? (compact.matches ? 19 : 24);
  for (const connection of view.connections) {
    if (!connection.classList.contains('has-flow')) continue;
    const { from, to } = connection.dataset;
    const length = connection.querySelector('.wire').getTotalLength();
    const start = 100 * inset(from) / length;
    const end = 100 * inset(to) / length;
    const reversed = connection.classList.contains('is-reversed');
    // Stop the leading edge at the receiving node rather than its hidden center.
    connection.style.setProperty('--packet-start', reversed ? end - 100 : packetLength - start);
    connection.style.setProperty('--packet-end', reversed ? -start : end + packetLength - 100);
  }
}

function syncLocation() {
  const id = location.hash.slice(1);
  if (details.has(id)) select(id);
  else if (!id) select('about');
}

function setMotion(playing) {
  topology.dataset.motion = playing ? 'playing' : 'paused';
  if (!playing) clearArrivals();
  const label = playing ? 'Pause animation' : 'Play animation';
  motionToggle.setAttribute('aria-label', label);
  motionToggle.title = label;
}

surface.addEventListener('animationiteration', event => {
  if (event.animationName !== 'packets' || topology.dataset.motion !== 'playing') return;
  const view = activeView();
  const connection = event.target.parentElement;
  if (!view.svg.contains(connection) || !connection.classList.contains('has-flow')) return;
  const { from, to } = connection.dataset;
  const target = connection.classList.contains('is-reversed') ? from : to;
  const mark = view.vertices.get(target).querySelector('.node-mark');
  arrivals.get(mark)?.cancel();
  arrivals.set(mark, mark.animate(
    [{ filter: 'brightness(1.28)' }, { filter: 'brightness(1)' }],
    { duration: 260, easing: 'ease-out' }
  ));
});

for (const node of nodes) {
  const id = node.dataset.node;
  node.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
    select(id);

    const title = details.get(id).querySelector('h1, h2');
    announcement.textContent = `Details below: ${title.textContent.replace(/\s+/g, ' ').trim()}`;
  });

  node.addEventListener('focus', () => {
    const view = activeView();
    const bounds = surface.getBoundingClientRect();
    const target = node.querySelector('.node-disc, .node-portrait').getBoundingClientRect();
    if (target.left < bounds.left || target.right > bounds.right ||
        target.top < bounds.top || target.bottom > bounds.bottom) reset(view);
  });
}

function activeView() {
  return views[compact.matches ? 1 : 0];
}

function render(view) {
  view.world.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.scale})`);
}

function reset(view) {
  view.scale = 1;
  view.x = 0;
  view.y = 0;
  render(view);
}

function zoom(view, factor) {
  const box = view.svg.viewBox.baseVal;
  const scale = Math.max(.8, Math.min(2.5, view.scale * factor));
  const ratio = scale / view.scale;
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  view.x = centerX + (view.x - centerX) * ratio;
  view.y = centerY + (view.y - centerY) * ratio;
  view.scale = scale;
  render(view);
}

for (const button of topology.querySelectorAll('[data-zoom]')) {
  button.addEventListener('click', () => {
    const view = activeView();
    if (button.dataset.zoom === 'fit') reset(view);
    else zoom(view, button.dataset.zoom === 'in' ? 1.25 : .8);
  });
}

surface.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('[data-node]')) return;
  const view = activeView();
  const coordinates = view.svg.getScreenCTM();
  if (!coordinates?.a) return;
  drag = { view, pixelsPerUnit: coordinates.a, x: event.clientX, y: event.clientY };
  surface.dataset.dragging = '';
  surface.setPointerCapture(event.pointerId);
});

surface.addEventListener('pointermove', event => {
  if (!drag || !surface.hasPointerCapture(event.pointerId)) return;
  const { view, pixelsPerUnit } = drag;
  view.x += (event.clientX - drag.x) / pixelsPerUnit;
  view.y += (event.clientY - drag.y) / pixelsPerUnit;
  drag.x = event.clientX;
  drag.y = event.clientY;
  render(view);
});

surface.addEventListener('lostpointercapture', () => {
  drag = undefined;
  delete surface.dataset.dragging;
});

motionToggle.addEventListener('click', () => setMotion(topology.dataset.motion === 'paused'));
reducedMotion.addEventListener('change', event => setMotion(!event.matches));
compact.addEventListener('change', syncPackets);
addEventListener('hashchange', syncLocation);
select('about');
syncLocation();
setMotion(!reducedMotion.matches);
topology.dataset.enhanced = '';
topology.querySelector('[data-controls]').hidden = false;
