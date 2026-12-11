(() => {
  'use strict';

  const { reduce, splitWords } = window.CardKit;

  const card = document.getElementById('card');
  const cover = document.getElementById('cover');
  const ask = document.getElementById('ask');
  const again = document.getElementById('again');
  const headline = document.getElementById('headline');

  let busy = false;

  splitWords(card);

  function open() {
    if (busy || card.classList.contains('is-open')) return;
    busy = true;

    // 1. Печать трескается
    ask.classList.add('is-cracked');
    ask.setAttribute('aria-expanded', 'true');

    // 2. Обложка распахивается
    setTimeout(() => {
      card.classList.add('is-open');
      cover.inert = true;

      // 3. Фокус переходит к тексту послания
      setTimeout(() => {
        headline.focus({ preventScroll: true });
        busy = false;
      }, reduce.matches ? 0 : 1900);
    }, reduce.matches ? 0 : 520);
  }

  function close() {
    if (busy || !card.classList.contains('is-open')) return;
    busy = true;

    card.classList.remove('is-open');
    cover.inert = false;
    ask.classList.remove('is-cracked');
    ask.setAttribute('aria-expanded', 'false');

    setTimeout(() => {
      ask.focus({ preventScroll: true });
      busy = false;
    }, reduce.matches ? 0 : 1100);
  }

  ask.addEventListener('click', open);
  again.addEventListener('click', close);
})();
