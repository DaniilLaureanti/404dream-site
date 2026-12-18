const root = document.documentElement;
const byId = id => document.getElementById(id);
const article = document.querySelector('article');
const paragraphs = Array.from(article.querySelectorAll('p.text'));
const bar = document.querySelector('.toolbar');
function save(key, value) {
  try {
    const book = root.dataset.book || 'relationships';
    localStorage.setItem('404dream.' + book + '.v1.' + key, value);
  } catch { /* Optional on private browsers. */ }
}

const toc = byId('contents');
const opener = document.querySelector('.contents-trigger');
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const panel = document.createElement('dialog');
  panel.setAttribute('aria-label', 'Оглавление');
  const close = document.createElement('button');
  close.className = 'close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Закрыть');
  panel.append(close, toc);
  document.body.append(panel);
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.addEventListener('click', event => {
    event.preventDefault();
    panel.showModal();
  });
  close.addEventListener('click', () => panel.close());
  toc.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    panel.close();
    const target = byId(link.hash.slice(1));
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView();
    history.replaceState(null, '', link.hash);
  });
}

function updateThemeButton() {
  const isDark = getComputedStyle(root).colorScheme === 'dark';
  byId('theme').setAttribute('aria-label', isDark ? 'Светлая тема' : 'Тёмная тема');
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).backgroundColor;
}
byId('theme').addEventListener('click', () => {
  root.dataset.theme = getComputedStyle(root).colorScheme === 'dark' ? 'light' : 'dark';
  save('theme', root.dataset.theme);
  updateThemeButton();
});
updateThemeButton();

function currentParagraph() {
  const y = bar.getBoundingClientRect().bottom + 15;
  return paragraphs.find(p => p.getBoundingClientRect().bottom > y) || paragraphs.at(-1);
}

function changeSize(step) {
  const anchor = currentParagraph();
  const before = anchor.getBoundingClientRect().top;
  const size = Math.min(30, Math.max(16, parseFloat(getComputedStyle(article).fontSize) + step));
  root.style.setProperty('--reading-size', size + 'px');
  if (step) {
    save('size', size);
    if (scrollY > 50) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  }
  byId('bigger').disabled = size >= 30;
  byId('smaller').disabled = size <= 16;
  progress();
}
let pending = false;
let timer;
function progress() {
  pending = false;
  const distance = Math.max(1, article.getBoundingClientRect().bottom + scrollY - innerHeight);
  const fraction = Math.max(0, Math.min(1, scrollY / distance));
  byId('progress').style.transform = 'scaleX(' + fraction + ')';
}
function remember() {
  save('place', scrollY < 120 ? '' : currentParagraph().id);
}
window.addEventListener('scroll', () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(progress);
  }
  clearTimeout(timer);
  timer = setTimeout(remember, 240);
}, {passive:true});
window.addEventListener('pagehide', remember);
window.addEventListener('resize', progress);
window.addEventListener('pageshow', progress);
byId('options').hidden = false;
byId('bigger').addEventListener('click', () => changeSize(2));
byId('smaller').addEventListener('click', () => changeSize(-2));
changeSize(0);
