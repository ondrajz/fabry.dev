const topology = document.querySelector('[data-topology]');
const surface = topology.querySelector('[data-surface]');
const announcement = topology.querySelector('[data-announcement]');
const mapReturn = topology.querySelector('[data-map-return]');
const motionToggle = topology.querySelector('[data-motion-toggle]');
const nodes = [...surface.querySelectorAll('[data-node]')];
const connections = surface.querySelectorAll('[data-from]');
const details = new Map([...topology.querySelectorAll('.detail')].map(panel => [panel.id, panel]));
const compact = matchMedia('(max-width: 900px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const views = [...surface.querySelectorAll('svg.graph')].map(svg => ({
  svg, world: svg.querySelector('[data-world]'), scale: 1, x: 0, y: 0
}));

let drag;

function select(id) {
  for (const [key, panel] of details) panel.hidden = key !== id;
  for (const node of nodes) {
    if (node.dataset.node === id) node.setAttribute('aria-current', 'location');
    else node.removeAttribute('aria-current');
  }
  for (const connection of connections) {
    const { from, to } = connection.dataset;
    connection.classList.toggle('is-linked', from === id || to === id);
    connection.classList.toggle('is-reversed', to === id);
  }
  mapReturn.hidden = id === 'about';
}

function syncLocation() {
  const id = location.hash.slice(1);
  if (details.has(id)) select(id);
  else if (!id) select('about');
}

function setMotion(playing) {
  topology.dataset.motion = playing ? 'playing' : 'paused';
  const label = playing ? 'Pause animation' : 'Play animation';
  motionToggle.setAttribute('aria-label', label);
  motionToggle.title = label;
}

for (const node of nodes) {
  const id = node.dataset.node;
  node.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
    select(id);

    const title = details.get(id).querySelector('h1, h2');
    if (compact.matches) {
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'nearest' });
    } else {
      announcement.textContent = `Now inspecting ${title.textContent.replace(/\s+/g, ' ').trim()}.`;
    }
  });

  node.addEventListener('focus', () => {
    const view = activeView();
    const bounds = surface.getBoundingClientRect();
    const target = node.querySelector('.node-disc').getBoundingClientRect();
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
  view.x = box.width / 2 + (view.x - box.width / 2) * ratio;
  view.y = box.height / 2 + (view.y - box.height / 2) * ratio;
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

mapReturn.addEventListener('click', () => topology.querySelector('#map').focus({ preventScroll: true }));
motionToggle.addEventListener('click', () => setMotion(topology.dataset.motion === 'paused'));
reducedMotion.addEventListener('change', event => setMotion(!event.matches));
addEventListener('hashchange', syncLocation);
select('about');
syncLocation();
setMotion(!reducedMotion.matches);
topology.dataset.enhanced = '';
topology.querySelector('[data-controls]').hidden = false;
