/* Kesar & Co. — small, no dependencies */
(function () {
  'use strict';

  /* year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* sticky header */
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-stuck', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* drawer */
  var drawer = document.querySelector('.drawer');
  var scrim = document.querySelector('.scrim');
  var menuBtn = document.querySelector('.menu-btn');
  var closeBtn = document.querySelector('.drawer-close');

  function setMenu(open) {
    if (!drawer) return;
    document.body.classList.toggle('menu-open', open);
    drawer.hidden = false;
    scrim.hidden = false;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = drawer.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
  });

  /* reveal on scroll */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* open now — salon hours are Delhi time, Tue–Sun 10:00–20:00 */
  function delhiParts() {
    try {
      var fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      });
      var out = {};
      fmt.formatToParts(new Date()).forEach(function (p) { out[p.type] = p.value; });
      return { day: out.weekday, hour: parseInt(out.hour, 10), minute: parseInt(out.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()], hour: d.getHours(), minute: d.getMinutes() };
    }
  }

  var line = document.querySelector('[data-open-line]');
  var dot = document.querySelector('[data-open-dot]');
  if (line) {
    var p = delhiParts();
    var mins = p.hour * 60 + p.minute;
    var closedMonday = p.day === 'Mon';
    var open = !closedMonday && mins >= 600 && mins < 1200;
    var status;
    if (closedMonday) {
      status = 'Closed today · back Tuesday at 10 am';
    } else if (open) {
      status = mins < 1140 ? 'Open now · till 8 pm' : 'Open now · last appointment at 7 pm';
    } else if (mins < 600) {
      status = 'Opens today at 10 am';
    } else {
      status = 'Closed now · opens tomorrow at 10 am';
    }
    line.textContent = status;
    if (dot) dot.setAttribute('data-open', open ? 'true' : 'false');
  }

  /* today row on the hours table */
  var dayIndex = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var todayRow = document.querySelector('[data-today-row]');
  if (todayRow) {
    var pd = delhiParts();
    if (todayRow.getAttribute('data-today-row') === pd.day) todayRow.classList.add('is-today');
  }

  /* booking form -> mail client */
  var form = document.querySelector('[data-book-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var get = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; };
      var name = get('name');
      var contact = get('contact');
      if (!name || !contact) {
        var missing = !name ? form.querySelector('[name="name"]') : form.querySelector('[name="contact"]');
        missing.focus();
        missing.style.borderColor = '#E7C9A6';
        return;
      }
      var body = [
        'Booking request from the Kesar & Co. site',
        '',
        'Name: ' + name,
        'Contact: ' + contact,
        'Service: ' + get('service'),
        'When: ' + (get('when') || 'any time that suits you'),
        '',
        'Notes: ' + (get('note') || '—')
      ].join('\n');
      window.location.href = 'mailto:hello@kesarandco.in?subject=' +
        encodeURIComponent('Booking request — ' + name) + '&body=' + encodeURIComponent(body);
    });
  }
})();

/* ---------- concept demo: forms do not send ---------- */
document.addEventListener('submit', function (e) {
  var form = e.target;
  if (!form || form.tagName !== 'FORM') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  var note = form.querySelector('.concept-note');
  if (!note) {
    note = document.createElement('div');
    note.className = 'concept-note';
    note.setAttribute('role', 'status');
    note.innerHTML = '<strong>This is a concept demo.</strong> The form is not connected and nothing is sent. ' +
      'If you want a site like this for your business, <a href="https://jdstudios-pages.github.io/" target="_blank" rel="noopener">talk to JD Studios &#8599;</a>.';
    form.appendChild(note);
  }
  note.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}, true);
