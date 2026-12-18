const dialog = document.querySelector('#sales');
if (dialog.showModal) {
  for (const link of document.querySelectorAll('[data-buy]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  window.addEventListener('pageshow', () => dialog.close());
}
const stage = document.querySelector('.trial');
const start = stage.querySelector('[data-quiz=start]');
start.hidden = false;
function show(screen) {
  for (const item of stage.children) item.hidden = item.id !== screen;
  const target = screen === 'scene' ? start : stage.querySelector('#' + screen + ' h3');
  target.focus({preventScroll:true});
  if (target.getBoundingClientRect().top < 0) stage.scrollIntoView({block:'start'});
}
start.addEventListener('click', () => show('question'));
stage.querySelector('[data-quiz=reset]').addEventListener('click', () => show('scene'));
for (const button of stage.querySelectorAll('[data-answer]')) {
  button.addEventListener('click', () => {
    for (const result of stage.querySelectorAll('[data-result]')) {
      result.hidden = result.dataset.result !== button.dataset.answer;
    }
    show('answer');
  });
}
function refreshReadingLinks() {
  let saved;
  try { saved = localStorage.getItem('404dream.brain.v1.place'); } catch { return; }
  const active = /^para-\d+$/.test(saved || '');
  for (const link of document.querySelectorAll('[data-read]')) {
    link.hash = active ? saved : '';
    link.querySelector('[lang="ru"]').textContent = active ? 'Продолжить чтение' : 'Читать бесплатно';
    link.querySelector('[lang="en"]').textContent = active ? 'Resume reading' : 'Read in Russian';
  }
}
refreshReadingLinks();
window.addEventListener('pageshow', refreshReadingLinks);
