/* ПШИК: появление блоков, карусель коллекции, перетаскивание галереи трендов,
   проверка формы подписки; на странице гайда — «Сохранить» и «Поделиться»;
   в гиде по стилю — копирование цветов и масштаб превью обложки.
   Каждый блок работает, только если его разметка есть на странице. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Появление блоков при прокрутке ---------- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Карусель «Коллекция вайбов» ----------
     У каждого флакона слот от -2 до 2, 0 — по центру.
     Шаг вперёд сдвигает все слоты на один влево по кругу. */
  var carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    var bottles = Array.prototype.slice.call(carousel.querySelectorAll('[data-slot]'));
    var total = bottles.length;
    var half = Math.floor(total / 2);
    var nameEl = carousel.querySelector('[data-carousel-name]');
    var countEl = carousel.querySelector('[data-carousel-count]');
    var notesEl = carousel.querySelector('[data-carousel-notes]');
    var textEl = carousel.querySelector('[data-carousel-text]');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var current = bottles.findIndex(function (b) { return b.dataset.slot === '0'; });
    var first = current; /* счёт «01 из 05» начинается с флакона, стоящего в центре при загрузке */
    var timer;

    var render = function () {
      bottles.forEach(function (bottle, i) {
        var slot = ((i - current + total + half) % total) - half;
        bottle.dataset.slot = String(slot);
        bottle.setAttribute('aria-hidden', slot === 0 ? 'false' : 'true');
      });
      var active = bottles[current];
      carousel.classList.add('is-switching');
      clearTimeout(timer);
      timer = setTimeout(function () {
        nameEl.textContent = active.dataset.name;
        notesEl.textContent = active.dataset.notes;
        textEl.textContent = active.dataset.text;
        countEl.textContent = pad(((current - first + total) % total) + 1) + ' из ' + pad(total);
        carousel.classList.remove('is-switching');
      }, 250);
    };

    var go = function (step) {
      current = (current + step + total) % total;
      render();
    };

    carousel.querySelector('[data-carousel-prev]').addEventListener('click', function () { go(-1); });
    carousel.querySelector('[data-carousel-next]').addEventListener('click', function () { go(1); });
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    /* Клик по боковому флакону делает его центральным, по центральному — открывает его страницу.
       Страниц ароматов коллекции пока нет, поэтому ссылка из data-href ведёт на 404 */
    var open = function () { window.location.href = carousel.dataset.href || '404.html'; };
    bottles.forEach(function (bottle, i) {
      bottle.addEventListener('click', function () {
        if (i !== current) { current = i; render(); } else { open(); }
      });
    });
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target === carousel) open();
    });
    /* Свайп на телефоне */
    var startX = null;
    carousel.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      startX = null;
    });
  }

  /* ---------- Галерея трендов: можно тянуть мышью ---------- */
  var gallery = document.querySelector('.o-trends');
  if (gallery) {
    var dragStart = 0;
    var scrollStart = 0;
    var moved = false;
    var down = false;
    gallery.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false;
      dragStart = e.clientX; scrollStart = gallery.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - dragStart;
      if (!moved && Math.abs(dx) > 5) { moved = true; gallery.classList.add('is-dragging'); }
      if (moved) gallery.scrollLeft = scrollStart - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      gallery.classList.remove('is-dragging');
    });
    /* После перетаскивания клик не должен открывать карточку */
    gallery.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; }
    }, true);
    gallery.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------- Подписка ----------
     Бэкенда пока нет: проверяем адрес и показываем ответ на месте. */
  var form = document.querySelector('[data-subscribe]');
  if (form) {
    var note = document.querySelector('[data-subscribe-note]');
    var input = form.querySelector('input[type="email"]');
    var defaultNote = note.textContent;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.classList.remove('is-invalid');
      note.classList.remove('is-error', 'is-success');
      if (!input.value.trim() || !input.checkValidity()) {
        void form.offsetWidth; /* перезапуск анимации покачивания */
        form.classList.add('is-invalid');
        note.classList.add('is-error');
        note.textContent = 'Проверь адрес — кажется, в нём опечатка';
        input.focus();
        return;
      }
      note.classList.add('is-success');
      note.textContent = 'Готово! Первый пшик прилетит в понедельник';
      form.reset();
    });
    input.addEventListener('input', function () {
      if (!note.classList.contains('is-error')) return;
      form.classList.remove('is-invalid');
      note.classList.remove('is-error');
      note.textContent = defaultNote;
    });
  }

  /* ---------- Гайд: кнопки «Сохранить» (закладки) ---------- */
  document.querySelectorAll('[data-save]').forEach(function (button) {
    var label = button.querySelector('[data-save-label]');
    button.addEventListener('click', function () {
      var saved = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(saved));
      if (label) label.textContent = saved ? 'Сохранено' : 'Сохранить';
    });
  });

  /* ---------- Гайд: «Поделиться» — системное меню или копирование ссылки ---------- */
  var shareButton = document.querySelector('[data-share]');
  if (shareButton) {
    var shareNote = document.querySelector('[data-share-note]');
    var noteTimer;
    var showNote = function (text) {
      if (!shareNote) return;
      shareNote.textContent = text;
      shareNote.classList.add('is-shown');
      clearTimeout(noteTimer);
      noteTimer = setTimeout(function () { shareNote.classList.remove('is-shown'); }, 2200);
    };
    shareButton.addEventListener('click', function () {
      var data = { title: document.title, url: location.href };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url).then(
          function () { showNote('Ссылка скопирована'); },
          function () { showNote('Не получилось скопировать ссылку'); }
        );
      } else {
        showNote(data.url);
      }
    });
  }

  /* ---------- Гид по стилю: клик по цвету копирует HEX ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (button) {
    var label = button.querySelector('[data-copy-label]');
    var value = button.dataset.copy;
    var timer;
    button.setAttribute('aria-label', 'Скопировать цвет ' + value);
    button.addEventListener('click', function () {
      var done = function (text) {
        if (!label) return;
        label.textContent = text;
        button.classList.remove('is-copied');
        void button.offsetWidth; /* перезапуск анимации */
        button.classList.add('is-copied');
        clearTimeout(timer);
        timer = setTimeout(function () { label.textContent = value; button.classList.remove('is-copied'); }, 1400);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(value).then(function () { done('Скопировано'); }, function () { done(value); });
      } else {
        done(value);
      }
    });
  });

  /* ---------- Гид по стилю: превью обложки = настоящая обложка 1280px в масштабе ---------- */
  var previews = document.querySelectorAll('[data-cover-preview]');
  if (previews.length) {
    var fit = function (preview) { preview.style.setProperty('--k', preview.clientWidth / 1280); };
    if ('ResizeObserver' in window) {
      var previewObserver = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) { fit(entry.target); });
      });
      previews.forEach(function (preview) { previewObserver.observe(preview); });
    } else {
      previews.forEach(fit);
      window.addEventListener('resize', function () { previews.forEach(fit); });
    }
  }
})();
