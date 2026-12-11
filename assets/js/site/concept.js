const studies = {
  missing: {
    number: '01 / 04',
    title: 'MISSING / A missing fragment',
    caption: 'The form continues. The data does not. One precise square changes how the entire object is perceived.'
  },
  misplaced: {
    number: '02 / 04',
    title: 'MISPLACED / A displaced detail',
    caption: 'The pocket is in place, but the place is wrong. One detail breaks away from the overall system.'
  },
  corrupted: {
    number: '03 / 04',
    title: 'CORRUPTED / Broken geometry',
    caption: 'The object is recognisable. But one section seems to have shifted while loading and now follows its own rules.'
  },
  unavailable: {
    number: '04 / 04',
    title: 'UNAVAILABLE / A function denied',
    caption: 'The pocket is visible and its construction is real. But the opening is deliberately sewn shut: an expected function meets a refusal.'
  }
};

const study = document.querySelector('#error-study');
const controls = [...document.querySelectorAll('[data-error-mode]')];

if (study && controls.length) {
  controls.forEach(button => {
    button.addEventListener('click', () => {
      const mode = button.dataset.errorMode;
      const content = studies[mode];
      if (!content) return;

      study.dataset.mode = mode;
      study.querySelector('[data-study-number]').textContent = content.number;
      study.querySelector('[data-study-title]').textContent = content.title;
      study.querySelector('[data-study-caption]').textContent = content.caption;
      controls.forEach(control => {
        control.setAttribute('aria-pressed', String(control === button));
      });
    });
  });
}

