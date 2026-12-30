const panel = document.querySelector('.route-replay');
const trials = JSON.parse(document.querySelector('#route-data').textContent);
const selector = panel.querySelector('select');
const body = panel.querySelector('tbody');

function time(us) {
  if (us === null) return '—';
  return (us < 0 ? '−' : '+') + Math.abs(us).toLocaleString('en-US');
}

function showTrial() {
  const trial = trials.find(t => t.id === Number(selector.value));
  const [end, add, added] = trial.calls;
  const timing = trial.method === 'replace'
    ? `Replace: 0 to ${time(end)} µs.`
    : `Delete: 0 to ${time(end)} µs. Add B: ${time(add)} to ${time(added)} µs.`;
  panel.querySelector('output').textContent = `Trial ${trial.id} · ${timing}`;

  body.replaceChildren();
  trial.packets.forEach(([ingress, egress], index) => {
    const seq = trial.firstB - 3 + index;
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = seq;
    row.append(heading);
    row.insertCell().textContent = time(ingress);
    row.insertCell().textContent = time(egress);
    row.insertCell().textContent = egress === null ? 'Missing' : seq < trial.firstB ? 'A' : 'B';
    if (egress === null) row.className = 'negative';
    if (seq === trial.firstB) row.className = 'positive';
  });
}

selector.addEventListener('change', showTrial);
for (const button of panel.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    selector.value = button.dataset.trial;
    showTrial();
  });
}
showTrial();
panel.hidden = false;
