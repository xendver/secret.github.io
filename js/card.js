(() => {
  'use strict';

  const { reduce, splitWords } = window.CardKit;

  const card = document.getElementById('card');
  const cover = document.getElementById('cover');
  const ask = document.getElementById('ask');
  const again = document.getElementById('again');
  const headline = document.getElementById('headline');
  const inside = document.getElementById('inside');
  const toPhotos = document.getElementById('to-photos');
  const toText = document.getElementById('to-text');
  const prints = Array.from(document.querySelectorAll('.print'));
  const front = cover.querySelector('.front');
  const back = cover.querySelector('.back');
  const wide = window.matchMedia('(min-width: 960px)');

  let busy = false;

  splitWords(card);

  /* закрыта только обложка и открыты на широком экране обе страницы
     на узком экране открыта одна из двух страниц, в зависимости от того, куда сдвинут разворот */
  function syncInert() {
    const open = card.classList.contains('is-open');
    const narrow = !wide.matches;
    const left = card.classList.contains('show-left');
    front.inert = open;
    back.inert = !open || (narrow && !left);
    inside.inert = narrow && left;
  }
  syncInert();

  wide.addEventListener('change', () => {
    if (wide.matches) card.classList.remove('show-left');
    syncInert();
  });

  /* стрелки для узкого экрана сдвигает разворот к фотографиям и обратно к тексту */
  function flip(toLeft) {
    card.classList.toggle('show-left', toLeft);
    syncInert();
    (toLeft ? toText : toPhotos).focus({ preventScroll: true });
  }
  toPhotos.addEventListener('click', () => flip(true));
  toText.addEventListener('click', () => flip(false));

  // отдельное раскрытие каждой фотки из под спойлера
  prints.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-revealed')) return;
      btn.classList.add('is-revealed');
      btn.removeAttribute('aria-label'); // следуещее имя картинки из alt картинки
    });
  });

  // при новом раскрытии открытки фотографии снова под спойлером
  function hidePrints() {
    prints.forEach((btn, k) => {
      btn.classList.remove('is-revealed');
      btn.setAttribute('aria-label', `Показать фотографию ${k + 1}`);
    });
  }

  function open() {
    if (busy || card.classList.contains('is-open')) return;
    busy = true;
    hidePrints();

    // 1. Печать трескается
    ask.classList.add('is-cracked');
    ask.setAttribute('aria-expanded', 'true');

    // 2. Обложка распахивается
    setTimeout(() => {
      card.classList.add('is-open');
      syncInert();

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

    card.classList.remove('is-open', 'show-left');
    syncInert();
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
