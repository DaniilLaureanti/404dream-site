const dialog = document.querySelector('#sales');
if (dialog.showModal) {
  for (const link of document.querySelectorAll('[data-buy]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      dialog.showModal();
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
const choices = document.querySelector('.perspectives');
const buttons = choices.querySelectorAll('button');
function select(choice) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === choice));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
  }
}
choices.hidden = false;
select(buttons[0]);
for (const button of buttons) button.addEventListener('click', () => select(button));

function refreshReadingLinks() {
  try {
    const isEnglish = document.documentElement.lang === 'en';
    const saved = isEnglish ? null : localStorage.getItem('404dream.relationships.v1.place');
    const active = /^para-\d+$/.test(saved || '');
    for (const link of document.querySelectorAll('[data-read]')) {
      link.hash = active ? saved : '';
      link.querySelector('[lang="ru"]').textContent = active ? 'Продолжить чтение' : 'Читать бесплатно';
      link.querySelector('[lang="en"]').textContent = active ? 'Resume reading' : 'Read in English';
    }
  } catch { /* Reading also works when storage is disabled. */ }
}
refreshReadingLinks();
window.addEventListener('pageshow', refreshReadingLinks);

