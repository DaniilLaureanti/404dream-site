const prefix = '404dream.brain.v1.';
const resume = document.getElementById('resume');
try {
  const saved = localStorage.getItem(prefix + 'place');
  if (!location.hash && /^para-\d+$/.test(saved) && document.getElementById(saved)) {
    resume.href = '#' + saved;
    resume.hidden = false;
  }
} catch { /* The reader can run without local storage. */ }

for (const journal of document.querySelectorAll('.journal')) {
  const field = journal.querySelector('textarea');
  const summary = journal.querySelector('summary');
  const save = journal.querySelector('.save');
  const remove = journal.querySelector('.remove');
  const status = journal.querySelector('[role=status]');
  const key = prefix + field.id;

  function displaySavedState(saved) {
    summary.textContent = saved ? 'Моя запись · сохранена' : 'Моя запись';
    remove.hidden = !saved;
  }
  journal.hidden = false;
  try {
    field.value = localStorage.getItem(key) || '';
    displaySavedState(Boolean(field.value));
  } catch { status.textContent = 'Хранилище недоступно. Скопируй ответ в заметки.'; }

  field.addEventListener('input', () => {
    summary.textContent = 'Моя запись · есть изменения';
    status.textContent = 'Изменения пока не сохранены.';
  });
  save.addEventListener('click', () => {
    if (!field.value.trim()) {
      status.textContent = 'Сначала напиши ответ.';
      field.focus();
      return;
    }
    try {
      localStorage.setItem(key, field.value);
      displaySavedState(true);
      status.textContent = 'Сохранено в этом браузере.';
    } catch { status.textContent = 'Сохранить не удалось. Скопируй ответ в заметки.'; }
  });
  remove.addEventListener('click', () => {
    if (!confirm('Удалить эту запись из браузера?')) return;
    try {
      localStorage.removeItem(key);
      field.value = '';
      displaySavedState(false);
      status.textContent = 'Запись удалена.';
      field.focus();
    } catch { status.textContent = 'Не удалось удалить запись.'; }
  });
}

