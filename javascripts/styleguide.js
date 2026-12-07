/* Стайлгайд BEzNot: копирование цветов, активный раздел в оглавлении, демо табов пирамиды. */
(function () {
  'use strict';

  /* --- Копирование HEX по клику на образец цвета --- */
  var toast = document.querySelector('[data-toast]');
  var toastTimer;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 1600);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'u-visually-hidden';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) { /* ничего */ }
    document.body.removeChild(area);
    return Promise.resolve();
  }

  document.querySelectorAll('[data-hex]').forEach(function (swatch) {
    swatch.addEventListener('click', function () {
      var hex = swatch.getAttribute('data-hex');
      copy(hex)
        .then(function () { showToast('Скопировано ' + hex); })
        .catch(function () { showToast('Код цвета ' + hex); });
    });
  });


  /* --- Копирование шаблонного промпта для фото --- */
  document.querySelectorAll('[data-copy="prompt"]').forEach(function (button) {
    button.addEventListener('click', function () {
      var box = button.closest('.m-sg-prompt');
      var text = box ? box.querySelector('.m-sg-prompt__text').textContent.trim() : '';
      copy(text)
        .then(function () { showToast('Промпт скопирован'); })
        .catch(function () { showToast('Выдели текст промпта и скопируй'); });
    });
  });

  /* --- Подсветка текущего раздела в оглавлении --- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.m-sg-toc__link'));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* --- Табы пирамиды: показываем, как переключается активный уровень --- */
  document.querySelectorAll('[data-pyramid]').forEach(function (group) {
    var tabs = group.querySelectorAll('.a-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('a-tab--active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      });
    });
  });
})();
