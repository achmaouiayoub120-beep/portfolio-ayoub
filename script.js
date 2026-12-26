// Atlas Noir — menu mobile, révélations orchestrées, parallaxe hero signature.
(function () {
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.hidden = true;
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var nav = document.querySelector('.nav');
  if (nav) {
    var onNav = function () { nav.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onNav, { passive: true }); onNav();
  }
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Moment signature : le portrait éditorial glisse lentement au scroll.
  if (!reduced) {
    var archi = document.querySelector('.hero-portrait');
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        if (archi) archi.style.transform = 'translateY(' + (y * 0.03) + 'px)';
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var caseStudy = document.querySelector('.case-study');
  if (caseStudy) {
    if (reduced || !('IntersectionObserver' in window)) {
      caseStudy.classList.add('in');
    } else {
      var caseIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            caseIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      caseIo.observe(caseStudy);
    }
  }

  // Vidéo boucle background hero : poster statique si reduced-motion / économie de données,
  // pause hors viewport et onglet masqué.
  var heroVideo = document.getElementById('hero-video');
  if (heroVideo) {
    var saveData = navigator.connection && navigator.connection.saveData;
    if (reduced || saveData) {
      heroVideo.removeAttribute('autoplay');
      heroVideo.pause();
    } else {
      // Vidéo HD livrée en parts <90 Ko (limite d'upload du connecteur),
      // réassemblée en Blob côté navigateur. Poster affiché en attendant.
      var useWebm = !!heroVideo.canPlayType('video/webm; codecs="vp9"');
      var ext = useWebm ? 'webm' : 'mp4';
      var count = parseInt(heroVideo.getAttribute('data-' + ext + '-parts'), 10);
      var urls = [];
      for (var i = 0; i < count; i++) {
        urls.push('assets/transition-parts/transition.' + ext + '.' + (i < 10 ? '0' : '') + i);
      }
      Promise.all(urls.map(function (u) {
        return fetch(u).then(function (r) {
          if (!r.ok) throw new Error(u);
          return r.arrayBuffer();
        });
      })).then(function (chunks) {
        heroVideo.src = URL.createObjectURL(new Blob(chunks, { type: 'video/' + ext }));
        if (!document.hidden) playHero();
      }).catch(function () { /* poster statique en secours */ });
      var playHero = function () { var p = heroVideo.play(); if (p) p.catch(function () {}); };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !document.hidden) playHero();
            else heroVideo.pause();
          });
        }, { threshold: 0.05 }).observe(heroVideo);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) heroVideo.pause(); else playHero();
      });
    }
  }

  var items = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, i) {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = (Math.min(i, 3) * 70) + 'ms';
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
