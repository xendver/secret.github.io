(() => {
  'use strict';

  const { reduce, splitWords } = window.CardKit;

  const card = document.getElementById('card');
  const cover = document.getElementById('cover');
  const ask = document.getElementById('ask');
  const again = document.getElementById('again');
  const headline = document.getElementById('headline');
  const stage = card.closest('.stage');
  const prints = Array.from(document.querySelectorAll('.print'));
  const printsBox = document.getElementById('prints');
  const below = document.getElementById('below');
  const front = cover.querySelector('.front');
  const back = cover.querySelector('.back');
  const wide = window.matchMedia('(min-width: 960px)');

  let busy = false;

  splitWords(card);

  // пока открытка закрыта, левая страница недоступна с клавиатуры
  back.inert = true;

  // расположение картинок на узком и широком экране
  function placePrints() {
    const host = wide.matches ? back : below;
    if (printsBox.parentElement !== host) host.appendChild(printsBox);
  }
  placePrints();
  wide.addEventListener('change', placePrints);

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
      stage.classList.add('opened');
      front.inert = true;
      back.inert = false;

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
    stage.classList.remove('opened');
    front.inert = false;
    back.inert = true;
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
