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

  // Vidéos boucle background (hero + 04 À propos) : fichiers directs
  // WebM/MP4 (pas de Blob, bloqué par la CSP et fragile sur iOS).
  // Poster statique si reduced-motion / économie de données, pause hors viewport.
  var bgVideos = Array.prototype.slice.call(document.querySelectorAll('.bg-video'));
  if (bgVideos.length) {
    var saveData = navigator.connection && navigator.connection.saveData;
    var playVideo = function (v) {
      v.muted = true;
      var pr = v.play();
      if (pr) pr.catch(function () {});
    };
    var inView = function (v) {
      var r = v.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    if (reduced || saveData) {
      bgVideos.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
    } else {
      bgVideos.forEach(function (v) {
        v.muted = true;
        if (v.id === 'about-video') {
          v.addEventListener('loadedmetadata', function () {
            if (v.duration && isFinite(v.duration)) v.currentTime = v.duration / 2;
          }, { once: true });
        }
        v.addEventListener('canplay', function () {
          if (!document.hidden && inView(v)) playVideo(v);
        });
        if (!document.hidden && inView(v)) playVideo(v);
      });
      if ('IntersectionObserver' in window) {
        var videoIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !document.hidden) playVideo(entry.target);
            else entry.target.pause();
          });
        }, { threshold: 0.05 });
        bgVideos.forEach(function (v) { videoIo.observe(v); });
      }
      document.addEventListener('visibilitychange', function () {
        bgVideos.forEach(function (v) {
          if (document.hidden) v.pause();
          else if (inView(v)) playVideo(v);
        });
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
