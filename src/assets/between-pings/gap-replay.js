const replay = document.querySelector('.gap-replay');
const captureChoices = replay.querySelector('[data-gap-options]');
const status = replay.querySelector('[data-gap-status]');
const captures = replay.querySelectorAll('[data-gap-capture]');
let activeCapture;

function announceResult() {
  if (activeCapture.querySelector('.gap-details').open) {
    status.textContent = activeCapture.querySelector('[data-gap-pair]:not([hidden]) .gap-outcome').textContent.trim();
  } else {
    status.textContent = '';
  }
}

function selectCapture() {
  const next = document.getElementById(`capture-${captureChoices.querySelector(':checked').value}`);
  if (activeCapture === next) return;
  if (activeCapture) {
    for (const selector of ['.gap-details', '.gap-raw']) {
      next.querySelector(selector).open = activeCapture.querySelector(selector).open;
    }
  }
  for (const capture of captures) {
    capture.hidden = capture !== next;
  }
  activeCapture = next;
}

for (const capture of captures) {
  const choices = capture.querySelector('[data-pair-options]');
  if (!choices) continue;
  const pairs = capture.querySelectorAll('[data-gap-pair]');
  const selectPair = () => {
    const value = choices.querySelector(':checked').value;
    for (const pair of pairs) {
      pair.hidden = pair.dataset.gapPair !== value;
    }
  };
  choices.addEventListener('change', () => {
    selectPair();
    announceResult();
  });
  selectPair();
  choices.hidden = false;
}

captureChoices.addEventListener('change', () => {
  selectCapture();
  announceResult();
});
selectCapture();
captureChoices.hidden = false;
