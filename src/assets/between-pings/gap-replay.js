const replay = document.querySelector('.gap-replay');
const choices = replay.querySelector('[data-gap-options]');
const captures = replay.querySelectorAll('[data-gap-capture]');

function selectCapture() {
  const value = choices.querySelector(':checked').value;
  for (const section of captures) {
    section.hidden = section.id !== `capture-${value}`;
  }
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
  choices.addEventListener('change', selectPair);
  selectPair();
  choices.hidden = false;
}

choices.addEventListener('change', selectCapture);
selectCapture();
choices.hidden = false;
