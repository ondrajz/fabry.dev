const panel = document.querySelector('.cutoff');
const slider = panel.querySelector('#delay');
const packets = panel.querySelectorAll('[data-ns]');
const trials = JSON.parse(panel.querySelector('#arrivals').textContent);

function update() {
  const ns = Math.round(slider.valueAsNumber * 1e6);
  const label = `${slider.value} ms`;
  panel.querySelector('#ms').value = label;
  slider.setAttribute('aria-valuetext', label);
  let single = 0;
  for (const packet of packets) {
    const accepted = Number(packet.dataset.ns) <= ns;
    packet.classList.toggle('accepted', accepted);
    packet.querySelector('small').textContent = accepted ? '✓ Accept' : '× Reject';
    if (!accepted) single++;
  }
  const counts = trials.map(row => row.ns.filter(t => t > ns).length);
  panel.querySelector('#single').textContent = `${single} rejected`;
  panel.querySelector('#total').textContent = `${counts.reduce((a, b) => a + b, 0)} rejected`;
  panel.querySelector('#affected').textContent = `${counts.filter(Boolean).length} of ${trials.length}`;
}

slider.addEventListener('input', update);
for (const button of panel.querySelectorAll('button[data-ms]')) {
  button.addEventListener('click', () => {
    slider.value = button.dataset.ms;
    update();
  });
}
update();
panel.hidden = false;
