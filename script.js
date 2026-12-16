/* Aneela Mehboob portfolio: project filter tabs and image lightbox.
   Vanilla JS, no dependencies. Loaded with `defer` from index.html. */
(function () {
  'use strict';

  /* ---------- Theme switch (dark / light), remembered on this device ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    var rootEl = document.documentElement, metaTheme = document.querySelector('meta[name="theme-color"]');
    var paintTheme = function () {
      var light = rootEl.getAttribute('data-theme') === 'light';
      themeBtn.setAttribute('aria-pressed', String(light));
      themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
      if (metaTheme) metaTheme.setAttribute('content', light ? '#F6F8FB' : '#0B0F17');
    };
    themeBtn.addEventListener('click', function () {
      var next = rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      rootEl.setAttribute('data-theme', next);
      try { localStorage.setItem('portfolio-theme', next); } catch (e) {}
      paintTheme();
    });
    paintTheme();
  }

  /* ---------- Page-style navigation (one section at a time) ---------- */
  var mainEl = document.getElementById('main');
  var pageSecs = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));
  if (document.body.getAttribute('data-nav') !== 'scroll' && pageSecs.length) {
    document.body.classList.add('nav-pages');
    var navLinks = document.querySelectorAll('.nav__link');
    var showPage = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (id === 'main') return;
      var target = id ? document.getElementById(id) : null;
      var sec = target ? target.closest('main > section[id]') : null;
      if (!sec) sec = pageSecs[0];
      pageSecs.forEach(function (s) { s.classList.toggle('is-active', s === sec); });
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + sec.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (target && target !== sec) target.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', showPage);
    showPage();
  }

  /* ---------- Project category filter (accessible tabs) ---------- */
  var tablist = document.querySelector('.filter-tabs');
  var panel = document.getElementById('projects-panel');
  var status = document.getElementById('projects-status');

  if (tablist && panel) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var cards = Array.prototype.slice.call(panel.querySelectorAll('.project-card'));

    function applyFilter(tab, moveFocus) {
      var filter = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      var shown = 0;
      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
        if (match) shown++;
      });
      panel.setAttribute('aria-labelledby', tab.id);
      if (status) {
        status.textContent = 'Showing ' + shown + (shown === 1 ? ' project' : ' projects') +
          ' in ' + tab.textContent.trim() + '.';
      }
      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { applyFilter(tab, false); });
    });

    tablist.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); applyFilter(next, true); }
    });
  }

  /* ---------- Missing-image fallback ---------- */
  document.querySelectorAll('.project-figure__frame img').forEach(function (img) {
    var frame = img.closest('.project-figure__frame');
    function markMissing() { frame.classList.add('is-missing'); }
    img.addEventListener('error', markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();
  });

  /* ---------- Credentials tabs (separate panels) ---------- */
  var credList = document.querySelector('.cred-tabs');
  if (credList) {
    var credTabs = Array.prototype.slice.call(credList.querySelectorAll('[role="tab"]'));

    function selectCred(tab, moveFocus) {
      credTabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (moveFocus) tab.focus();
    }
    credTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectCred(tab, false); });
    });
    credList.addEventListener('keydown', function (e) {
      var i = credTabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = credTabs[(i + 1) % credTabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = credTabs[(i - 1 + credTabs.length) % credTabs.length];
      else if (e.key === 'Home') next = credTabs[0];
      else if (e.key === 'End') next = credTabs[credTabs.length - 1];
      if (next) { e.preventDefault(); selectCred(next, true); }
    });
  }

  /* ---------- One-click email copy ---------- */
  var copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    var copyStatus = document.getElementById('copy-status');
    var copyLabel = copyBtn.textContent;
    var copyTimer;

    function showCopied(ok) {
      clearTimeout(copyTimer);
      copyBtn.textContent = ok ? 'Copied!' : 'Press Ctrl+C to copy';
      copyBtn.classList.toggle('is-copied', ok);
      if (copyStatus) copyStatus.textContent = ok ? 'Email address copied to clipboard.' : 'Copy failed. Select the address and copy it manually.';
      copyTimer = setTimeout(function () {
        copyBtn.textContent = copyLabel;
        copyBtn.classList.remove('is-copied');
        if (copyStatus) copyStatus.textContent = '';
      }, 2000);
    }

    function legacyCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy-email');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { showCopied(true); },
          function () { showCopied(legacyCopy(text)); });
      } else {
        showCopied(legacyCopy(text));
      }
    });
  }

  /* ---------- Avatar fallback (initials if the photo file is missing) ---------- */
  var avatar = document.querySelector('.hero__avatar');
  if (avatar) {
    var av = avatar.querySelector('img');
    function avatarMissing() { avatar.classList.add('is-missing'); }
    av.addEventListener('error', avatarMissing);
    if (av.complete && av.naturalWidth === 0) avatarMissing();
  }

  /* ---------- Hero: typed roles + cursor spotlight ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var typedEl = document.getElementById('typed');
  if (typedEl) {
    var roles = ['Web Developer', 'AI Frontend Developer', 'Technical SEO & GEO Specialist'];
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      var ri = 0, ci = 0, deleting = false;
      (function tick() {
        var word = roles[ri];
        ci += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, ci);
        var delay = deleting ? 28 : 60;
        if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
        setTimeout(tick, delay);
      })();
    }
  }
  var heroEl = document.querySelector('.hero');
  if (heroEl && !reduceMotion) {
    heroEl.addEventListener('pointermove', function (e) {
      var r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      heroEl.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- GitHub: live stats, recent repos, chart fallback ---------- */
  var ghUser = 'aneelamehboob';
  var ghSection = document.getElementById('github');
  if (ghSection) {
    var chart = ghSection.querySelector('.gh-chart');
    var chartFallback = ghSection.querySelector('.gh-chart__fallback');
    function chartFailed() { chart.hidden = true; chartFallback.hidden = false; }
    chart.addEventListener('error', chartFailed);
    if (chart.complete && chart.naturalWidth === 0) chartFailed();

    fetch('https://api.github.com/users/' + ghUser)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (u) {
        ghSection.querySelectorAll('[data-gh]').forEach(function (el) {
          var v = u[el.getAttribute('data-gh')];
          if (typeof v === 'number') el.textContent = v;
        });
      }).catch(function () {});

    fetch('https://api.github.com/users/' + ghUser + '/repos?sort=updated&per_page=8')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (repos) {
        repos = repos.filter(function (r) { return !r.fork; }).slice(0, 5);
        if (!repos.length) return;
        var list = document.getElementById('repo-list');
        list.textContent = '';
        repos.forEach(function (r) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = r.name;
          li.appendChild(a);
          if (r.description) {
            var d = document.createElement('span');
            d.className = 'repo-list__desc'; d.textContent = r.description; li.appendChild(d);
          }
          if (r.language) {
            var m = document.createElement('span');
            m.className = 'repo-list__meta'; m.textContent = r.language; li.appendChild(m);
          }
          list.appendChild(li);
        });
      }).catch(function () {});
  }

  /* ---------- Contact form: opens the visitor's email app ---------- */
  var cform = document.getElementById('contact-form');
  if (cform) {
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = cform.elements.name.value.trim();
      var email = cform.elements.email.value.trim();
      var msg = cform.elements.message.value.trim();
      var subject = 'Portfolio enquiry from ' + name;
      var body = msg + '\n\n' + name + '\n' + email;
      window.location.href = 'mailto:am9000332@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  /* ---------- Lightbox ---------- */
  var box = document.getElementById('lightbox');
  if (!box) return;

  var boxImg = document.getElementById('lightbox-img');
  var boxFallback = document.getElementById('lightbox-fallback');
  var boxTitle = document.getElementById('lightbox-title');
  var boxCaption = document.getElementById('lightbox-caption');

  function openLightbox(card) {
    var img = card.querySelector('.project-figure__frame img');
    var frame = card.querySelector('.project-figure__frame');
    var caption = card.querySelector('.project-figure__caption');
    var title = card.querySelector('.card__title');

    boxTitle.textContent = title ? title.textContent : 'Project visual';
    boxCaption.textContent = caption ? caption.textContent : '';

    if (frame.classList.contains('is-missing')) {
      boxImg.hidden = true;
      boxImg.removeAttribute('src');
      boxFallback.hidden = false;
    } else {
      boxFallback.hidden = true;
      boxImg.hidden = false;
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
    }

    document.body.classList.add('lightbox-open');
    if (typeof box.showModal === 'function') box.showModal();
    else box.setAttribute('open', '');
  }

  function closeLightbox() {
    if (typeof box.close === 'function') box.close();
    else box.removeAttribute('open');
  }

  // Native <dialog> restores focus to the opener and handles Esc.
  box.addEventListener('close', function () { document.body.classList.remove('lightbox-open'); });
  box.querySelector('[data-close]').addEventListener('click', closeLightbox);
  // Clicking the dark area around the image (not the image, caption or button) closes it.
  box.addEventListener('click', function (e) {
    var t = e.target;
    if (t === box || t.classList.contains('lightbox__inner') || t.classList.contains('lightbox__media')) closeLightbox();
  });

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-zoom], [data-zoom-trigger]');
    if (!trigger) return;
    var card = trigger.closest('.project-card, .cred-item');
    if (card) openLightbox(card);
  });
})();
