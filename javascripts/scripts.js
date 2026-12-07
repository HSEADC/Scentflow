/* Главная BEzNot: подсветка пункта меню по разделу, который сейчас на экране. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  if (!links.length || !('IntersectionObserver' in window)) return;

  function setActive(id) {
    links.forEach(function (link) {
      var on = link.getAttribute('data-nav') === id;
      link.classList.toggle('a-nav-link--active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  links.forEach(function (link) {
    var section = document.getElementById(link.getAttribute('data-nav'));
    if (section) observer.observe(section);
  });
})();
