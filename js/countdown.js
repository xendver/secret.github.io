(() => {
  'use strict';

  /*
  fixedTarget: null 
  fixedTarget: '2026-12-21T00:00:00'
  */
  const CONFIG = {
    fixedTarget: null,
  };

  const { reduce, splitWords } = window.CardKit;
  const $ = (id) => document.getElementById(id);

  const waiting = $('waiting');
  const arrived = $('arrived');
  const clock = $('clock');
  const track = $('track');
  const eta = $('eta');

  const units = ['days', 'hours', 'minutes', 'seconds'];
  const forms = {
    days: ['день', 'дня', 'дней'],
    hours: ['час', 'часа', 'часов'],
    minutes: ['минута', 'минуты', 'минут'],
    seconds: ['секунда', 'секунды', 'секунд'],
  };
  const nums = {};
  const labs = {};
  units.forEach((u) => {
    nums[u] = clock.querySelector(`[data-unit="${u}"]`);
    labs[u] = clock.querySelector(`[data-lab="${u}"]`);
  });

  const dateFmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  let current = null;     // 'waiting' | 'arrived'
  let ready = false;
  let lastMinute = -1;

  splitWords(arrived);

  function plural(n, f) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return f[0];
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return f[1];
    return f[2];
  }

  // состояние на момент now 
  function getState(now) {
    if (CONFIG.fixedTarget) {
      const t = new Date(CONFIG.fixedTarget);
      return { arrived: now >= t, target: t };
    }
    const dow = now.getDay(); // 0 = воскресенье, 1 = понедельник
    if (dow === 1) return { arrived: true };
    const add = (8 - dow) % 7 || 7;
    return {
      arrived: false,
      target: new Date(now.getFullYear(), now.getMonth(), now.getDate() + add),
    };
  }

  /* анимка цифр */
  function renderDigits(el, text, animate) {
    if (el.children.length !== text.length) {
      el.textContent = '';
      for (const ch of text) {
        const d = document.createElement('span');
        d.className = 'd';
        d.dataset.v = ch;
        const s = document.createElement('span');
        s.textContent = ch;
        d.appendChild(s);
        el.appendChild(d);
      }
      return;
    }
    Array.from(el.children).forEach((d, k) => {
      const ch = text[k];
      if (d.dataset.v === ch) return;
      d.dataset.v = ch;
      const old = d.lastElementChild;
      const s = document.createElement('span');
      s.textContent = ch;
      d.appendChild(s);
      if (!animate || reduce.matches) {
        old.remove();
        return;
      }
      s.className = 'in';
      old.className = 'out';
      old.addEventListener('animationend', () => old.remove(), { once: true });
      setTimeout(() => old.remove(), 900);
    });
  }

  function update(now, target) {
    const s = Math.max(0, Math.floor((target - now) / 1000));
    const v = {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
    units.forEach((u) => {
      renderDigits(nums[u], String(v[u]).padStart(2, '0'), ready);
      labs[u].textContent = plural(v[u], forms[u]);
    });

    // путь от прошлого понедельника до цели
    const start = new Date(target.getFullYear(), target.getMonth(), target.getDate() - 7);
    const p = Math.min(100, Math.max(0, ((now - start) / (target - start)) * 100));
    track.style.setProperty('--p', p.toFixed(3));
    eta.textContent = dateFmt.format(target);

    if (v.minutes !== lastMinute) {
      lastMinute = v.minutes;
      clock.setAttribute('aria-label',
        `Осталось ${v.days} ${plural(v.days, forms.days)}, ${v.hours} ${plural(v.hours, forms.hours)}, ` +
        `${v.minutes} ${plural(v.minutes, forms.minutes)}`);
    }
    ready = true;
  }

  function show(mode) {
    if (mode === current) return;
    const prev = current;
    current = mode;
    const inEl = mode === 'arrived' ? arrived : waiting;
    const outEl = mode === 'arrived' ? waiting : arrived;
    const animate = prev !== null;

    const swap = () => {
      outEl.hidden = true;
      outEl.classList.remove('on', 'leaving');
      inEl.hidden = false;
      void inEl.offsetWidth;
      inEl.classList.add('on');
      if (animate) {
        const h = inEl.querySelector('[tabindex]');
        if (h) h.focus({ preventScroll: true });
      }
    };

    if (animate && !reduce.matches) {
      outEl.classList.add('leaving');
      setTimeout(swap, 650);
    } else {
      swap();
    }
  }

  function tick() {
    const now = new Date();
    const st = getState(now);
    if (st.arrived) {
      show('arrived');
    } else {
      show('waiting');
      update(now, st.target);
    }
    /* следующий тик точно на границе секунды, время берётся из часов 
    устройства при каждом тике (чтобы ничего не сбивало его)
    */
    setTimeout(tick, 1000 - (Date.now() % 1000) + 10);
  }

  tick();
})();
