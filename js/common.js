(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // тут азбивается текст элементов с data-split на слова
  function splitWords(root) {
    let n = 0;
    root.querySelectorAll('[data-split]').forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach((word, k) => {
        const outer = document.createElement('span');
        outer.className = 'w';
        const inner = document.createElement('span');
        inner.textContent = word;
        inner.style.setProperty('--i', n++);
        outer.appendChild(inner);
        el.appendChild(outer);
        if (k < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    });
  }

  window.CardKit = { reduce, splitWords };
})();
