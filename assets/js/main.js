(function () {
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var navMobile = document.getElementById('navMobile');
  var yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function onScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger) {
    burger.addEventListener('click', function () {
      burger.classList.toggle('open');
      navMobile.classList.toggle('open');
    });
    navMobile.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        burger.classList.remove('open');
        navMobile.classList.remove('open');
      });
    });
  }

  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  var heroVideo = document.querySelector('.hero-media video');
  if (heroVideo) {
    // Stille achtergrondvideo: altijd starten.
    heroVideo.muted = true;
    var tryPlay = function () { heroVideo.play().catch(function () {}); };
    tryPlay();
    heroVideo.addEventListener('canplay', tryPlay, { once: true });
    heroVideo.addEventListener('loadeddata', tryPlay, { once: true });
    // Sommige apps (en de spaarstand) starten pas na een eerste aanraking.
    document.addEventListener('touchstart', tryPlay, { once: true, passive: true });
  }
  var heroImg = document.querySelector('.hero-media img, .hero-media video');
  if (heroImg && !window.matchMedia('(max-width: 640px)').matches) {
    document.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight) {
        heroImg.style.transform = 'scale(1.08) translateY(' + (y * 0.12) + 'px)';
      }
    }, { passive: true });
  }

  // Contactformulier: verstuurt rechtstreeks naar de mailbox (via FormSubmit).
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    var ontvanger = 'info@clean-x.be';
    var knop = contactForm.querySelector('button[type="submit"]');
    var nota = contactForm.querySelector('.veld-nota');
    var meld = function (tekst, soort) {
      nota.textContent = tekst;
      nota.className = 'veld-nota' + (soort ? ' veld-nota--' + soort : '');
      nota.setAttribute('role', 'status');
    };
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(contactForm);
      if (data.get('_honey')) return; // ingevuld door een spamrobot
      var bericht = {
        Naam: data.get('name') || '',
        Bedrijf: data.get('company') || '',
        email: data.get('email') || '',
        Telefoon: data.get('phone') || '',
        Dienst: data.get('service') || '',
        Vraag: data.get('message') || ''
      };
      var onderwerp = 'Aanvraag via de website: ' + bericht.Dienst;
      knop.disabled = true;
      meld('Uw aanvraag wordt verstuurd…');
      fetch('https://formsubmit.co/ajax/' + ontvanger, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.assign({ _subject: onderwerp, _template: 'table' }, bericht))
      })
        .then(function (r) { return r.json(); })
        .then(function (antwoord) {
          if (String(antwoord.success) !== 'true') throw new Error(antwoord.message);
          contactForm.reset();
          meld('Bedankt, uw aanvraag is verstuurd. We nemen snel contact met u op.', 'goed');
        })
        .catch(function () {
          // Lukt het niet, dan kan de bezoeker het ingevulde bericht zelf mailen.
          var regels = Object.keys(bericht).map(function (k) { return k + ': ' + bericht[k]; });
          var link = document.createElement('a');
          link.href = 'mailto:' + ontvanger + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));
          link.textContent = 'mail uw aanvraag';
          meld('Versturen lukte niet. Bel 0468 35 28 69 of ', 'fout');
          nota.appendChild(link);
          nota.appendChild(document.createTextNode('.'));
        })
        .then(function () { knop.disabled = false; });
    });
  }

  // Dienstkaart aangeklikt: die dienst staat al gekozen in het formulier.
  var dienstKeuze = document.querySelector('#contactForm select[name="service"]');
  if (dienstKeuze) {
    document.querySelectorAll('.dienst-card').forEach(function (kaart) {
      kaart.addEventListener('click', function () {
        dienstKeuze.value = kaart.getAttribute('data-dienst') || kaart.querySelector('h3').textContent.trim();
      });
    });
  }

  // "Vertrouwd door": logo's lopen eindeloos door.
  var logoRij = document.querySelector('.trusted--hero .trusted-row');
  if (logoRij) {
    var logos = Array.prototype.slice.call(logoRij.children);
    // Op de gsm drie rijen onder elkaar, op grotere schermen een lange band.
    var gsm = window.matchMedia('(max-width: 640px)').matches;
    var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var groepen = gsm ? [logos.slice(0, 3), logos.slice(3, 7), logos.slice(7)] : [logos];
    var vorige = logoRij;
    groepen.forEach(function (groep, nr) {
      var rij = logoRij;
      if (nr) {
        rij = logoRij.cloneNode(false);
        vorige.parentNode.insertBefore(rij, vorige.nextSibling);
        vorige = rij;
      }
      groep.forEach(function (li) { rij.appendChild(li); });
      // Vier keer dezelfde reeks, zodat er geen gat valt.
      for (var k = 0; k < 3; k++) {
        groep.forEach(function (li) {
          var kopie = li.cloneNode(true);
          kopie.setAttribute('aria-hidden', 'true');
          kopie.querySelector('img').alt = '';
          rij.appendChild(kopie);
        });
      }
      if (gsm && !rustig) rij.style.animationDuration = (groep.length * 11) + 's';
      rij.classList.add('loopt');
    });
  }

  // Van drive-in animation, tied to scroll progress through the intro section.
  var van = document.getElementById('introVan');
  if (van) {
    if (!window.gsap || !window.ScrollTrigger) {
      van.style.transform = 'none';
    } else {
      gsap.registerPlugin(ScrollTrigger);
      var isMobile = window.matchMedia('(max-width: 860px)').matches;
      var startX = isMobile ? 70 : 130;

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.why .intro-van-wrap',
          start: 'top 100%',
          end: 'top 65%',
          scrub: 0.6
        }
      });

      tl.fromTo(van,
        { xPercent: startX, y: 0 },
        { xPercent: -2, y: 0, ease: 'power2.out', duration: 0.85 }
      ).to(van,
        { xPercent: 0, y: 0, ease: 'power1.out', duration: 0.15 }
      );
    }
  }

  // ---- Finishing touches ----
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svgArrowUp = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  var svgPhone = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>';

  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  var toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Terug naar boven');
  toTop.innerHTML = svgArrowUp;
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  document.body.appendChild(toTop);

  var quoteHref = document.getElementById('contact') ? '#contact' : 'index.html#contact';
  var mobileCta = document.createElement('div');
  mobileCta.className = 'mobile-cta';
  mobileCta.innerHTML = '<a class="mc-call" href="tel:+32468352869">' + svgPhone + 'Bellen</a><a class="mc-quote" href="' + quoteHref + '">Plan bezoek</a>';
  document.body.appendChild(mobileCta);

  function onScrollExtras() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = 'scaleX(' + p + ')';
    toTop.classList.toggle('show', window.scrollY > 700);
    // Bij het contactformulier en de voettekst staan nummer en knop er al.
    var contact = document.getElementById('contact');
    var bijContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.75;
    mobileCta.classList.toggle('show', window.scrollY > 500 && !bijContact && !navMobile.classList.contains('open'));
  }
  document.addEventListener('scroll', onScrollExtras, { passive: true });
  onScrollExtras();

  // Cookiemelding, verdwijnt na een klik op Akkoord.
  var akkoord = false;
  try { akkoord = localStorage.getItem('cx-cookies') === 'ok'; } catch (e) {}
  if (!akkoord) {
    var melding = document.createElement('div');
    melding.className = 'cookie-melding';
    melding.setAttribute('role', 'region');
    melding.setAttribute('aria-label', 'Cookies');
    melding.innerHTML = '<p>Deze website gebruikt geen tracking- of advertentiecookies. <a href="privacy.html">Privacyverklaring</a></p><button type="button">Akkoord</button>';
    melding.querySelector('button').addEventListener('click', function () {
      try { localStorage.setItem('cx-cookies', 'ok'); } catch (e) {}
      melding.remove();
      document.body.classList.remove('cookie-open');
    });
    document.body.appendChild(melding);
    document.body.classList.add('cookie-open');
  }

  // Active nav link while scrolling through sections on the homepage.
  var spyLinks = [];
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var m = (a.getAttribute('href') || '').match(/#([\w-]+)$/);
    if (m && document.getElementById(m[1])) spyLinks.push({ a: a, el: document.getElementById(m[1]) });
  });
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        spyLinks.forEach(function (s) { s.a.classList.toggle('is-active', s.el === entry.target); });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    spyLinks.forEach(function (s) { spy.observe(s.el); });
    var firstEl = document.getElementById('top');
    if (firstEl) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) spyLinks.forEach(function (s) { s.a.classList.remove('is-active'); });
      }, { rootMargin: '-40% 0px -50% 0px' }).observe(firstEl);
    }
  }

  // Pointer parallax on the hero portrait (desktop only).
  var heroWoman = document.querySelector('.hero-woman img');
  var heroSection = document.querySelector('.hero');
  if (heroWoman && heroSection && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    heroSection.addEventListener('mousemove', function (e) {
      var r = heroSection.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      heroWoman.style.transform = 'translate(' + (x * -18).toFixed(1) + 'px,' + (y * -10).toFixed(1) + 'px)';
    });
    heroSection.addEventListener('mouseleave', function () { heroWoman.style.transform = ''; });
  }

  // Toast after the contact form is submitted.
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var toastTimer;
  window.xgToast = function (msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 5200);
  };

  // Tekstblokken als een mooi geheel: ook de laatste regel staat vol.
  // De letterafstand schuift heel licht tot het precies uitkomt, op elke schermbreedte.
  var blokken = document.querySelectorAll('.hero-sub, .why .why-lead, .ov-tekst p:not(.x-label):not(.ov-slot), .reach-intro, .project-detail .about-copy');
  var laatsteRegel = function (el) {
    var bereik = document.createRange();
    bereik.selectNodeContents(el);
    var stukken = Array.prototype.filter.call(bereik.getClientRects(), function (r) { return r.width > 0; });
    var onder = Math.max.apply(null, stukken.map(function (r) { return r.bottom; }));
    var regel = stukken.filter(function (r) { return r.bottom > onder - 6; });
    return Math.max.apply(null, regel.map(function (r) { return r.right; })) - Math.min.apply(null, regel.map(function (r) { return r.left; }));
  };
  var vulBlok = function (el) {
    var st = el.style;
    st.textAlign = st.textAlignLast = st.letterSpacing = st.wordSpacing = st.paddingRight = st.textWrap = st.fontSize = '';
    // Staan de regels al vast ingedeeld (brede schermen), dan niets doen.
    var vast = el.querySelector('.regel');
    if (vast && getComputedStyle(vast).display === 'block') return;
    st.textAlign = 'justify';
    st.textWrap = 'wrap';
    st.hyphens = 'auto';
    var stappen = [0];
    for (var i = 1; i <= 30; i++) { stappen.push(i); if (i <= 14) stappen.push(-i); }
    var basis = parseFloat(getComputedStyle(el).fontSize);
    var zet = function (s, rand, maat) {
      st.fontSize = maat ? (basis + maat) + 'px' : '';
      st.letterSpacing = (s * 0.016) + 'px';
      st.wordSpacing = (s * 0.08) + 'px';
      st.paddingRight = rand ? rand + 'px' : '';
    };
    // Eerst alleen de letterafstand; lukt dat niet, dan een fractie groter of kleiner. Het blok blijft even breed als de knoppen.
    var beste = null;
    [0, -0.25, 0.25, -0.5, 0.5, -0.75, 0.75].some(function (maat) {
      return [0, 6].some(function (rand) {
        return stappen.some(function (s) {
          zet(s, rand, maat);
          var deel = laatsteRegel(el) / (el.clientWidth - rand);
          if (!beste || deel > beste.deel + 0.005) beste = { deel: deel, s: s, rand: rand, maat: maat };
          return deel >= 0.93;
        });
      });
    });
    zet(beste.s, beste.rand, beste.maat);
    if (beste.deel >= 0.84) st.textAlignLast = 'justify';
  };
  if (blokken.length && document.createRange) {
    var vulAlles = function () { Array.prototype.forEach.call(blokken, vulBlok); };
    vulAlles();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(vulAlles);
    var breedte = window.innerWidth, wachten;
    window.addEventListener('resize', function () {
      if (window.innerWidth === breedte) return;
      breedte = window.innerWidth;
      clearTimeout(wachten);
      wachten = setTimeout(vulAlles, 150);
    });
  }

  // Nette adresbalk: geen "index.html" of "#..." na een tik op een link.
  if (location.protocol.indexOf('http') === 0) {
    // Online kan ook ".html" weg, de lokale testserver heeft dat wel nodig.
    var online = /(^|\.)clean-x\.be$/.test(location.hostname);
    var kort = function (pad) {
      pad = pad.replace(/index(\.html)?$/, '');
      return online ? pad.replace(/\.html$/, '') : pad;
    };
    document.querySelectorAll('a[href]').forEach(function (a) {
      var delen = a.getAttribute('href').match(/^([\w-]+)\.html(#.*)?$/);
      if (!delen) return;
      var hash = delen[2] && delen[2] !== '#top' ? delen[2] : '';
      if (delen[1] === 'index') a.setAttribute('href', './' + hash);
      else if (online) a.setAttribute('href', delen[1] + hash);
    });
    var schoon = function () { history.replaceState(history.state, '', kort(location.pathname) + location.search); };
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a');
      if (!a || a.target === '_blank' || !a.hash) return;
      if (a.host !== location.host || kort(a.pathname) !== kort(location.pathname)) return;
      var doel = document.getElementById(a.hash.slice(1));
      if (!doel) return;
      e.preventDefault();
      var hoe = reduceMotion ? 'auto' : 'smooth';
      if (a.hash === '#top') window.scrollTo({ top: 0, behavior: hoe });
      else doel.scrollIntoView({ behavior: hoe });
    });
    // Kom je van een andere pagina met "#...", dan eerst daarheen en dan opruimen.
    window.addEventListener('load', function () {
      var doel = location.hash && document.getElementById(location.hash.slice(1));
      if (doel) doel.scrollIntoView();
      schoon();
    });
  }
})();
