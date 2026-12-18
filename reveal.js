/* Scroll reveals, after the card reveal in the film: a card blurs up, fills with its colour,
   the colour pulls back to the left, then its contents arrive one by one.
   Everything else gets the same blur-up without colour. Each element reveals once. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('rv-on') || !('IntersectionObserver' in window)) { root.classList.remove('rv-on'); return; }
  window.__rv = 1;

  var DOTS = ['#EC333C', '#FDBB1A', '#0DAE52', '#A04A93', '#0BA7DB'];
  var GREYS = ['#6B6B72', '#26262B', '#8A8F99', '#5E5E66', '#74747C'];
  var cycle = 0;
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function nearest(h) {   // closest logo colour (RGB distance)
    var c = rgb(h), best = DOTS[0], bd = 1e9;
    DOTS.forEach(function (d) { var e = rgb(d), dist = Math.pow(c[0] - e[0], 2) + Math.pow(c[1] - e[1], 2) + Math.pow(c[2] - e[2], 2); if (dist < bd) { bd = dist; best = d; } });
    return best;
  }
  var CARD = '.card, .cc, .lcard';
  var all = [];

  // cards: the outermost card elements only
  [].slice.call(document.querySelectorAll('main ' + CARD.split(', ').join(', main '))).forEach(function (c) {
    if (c.parentElement.closest(CARD)) return;
    var tile = c.querySelector('.tile [stroke]');
    var col = tile ? tile.getAttribute('stroke').toUpperCase() : '';
    if (!col || GREYS.indexOf(col) > -1) col = DOTS[cycle++ % DOTS.length];
    else col = nearest(col);   // only the five logo colours
    c.style.setProperty('--c', col);
    c.style.setProperty('--rr', getComputedStyle(c).borderTopLeftRadius || '22px');
    c.classList.add('rv', 'rv-card');
    var kids = [].slice.call(c.children);
    var glow = document.createElement('i');
    glow.className = 'rv-glow'; glow.setAttribute('aria-hidden', 'true');
    c.insertBefore(glow, c.firstChild);
    kids.forEach(function (k, i) { k.style.setProperty('--i', i); });
    all.push(c);
  });

  // everything else: plain reveal (never inside a card or a timeline beat)
  var PLAIN = 'h2, .bubble, .ai, .greet, .note, .hyp, .legend, .btn, .media, .beat, .screens, .thinking, .appbar, .intro > svg';
  [].slice.call(document.querySelectorAll(PLAIN.split(', ').map(function (s) { return 'main ' + s; }).join(', '))).forEach(function (el) {
    if (el.classList.contains('rv') || el.closest('.rv-card') || (el.parentElement && el.parentElement.closest('.beat'))) return;
    el.classList.add('rv', 'rv-plain');
    all.push(el);
  });

  // reveal on first sight, one after another when several arrive together
  var next = 0;
  var io = new IntersectionObserver(function (entries) {
    var now = performance.now();
    entries.filter(function (e) { return e.isIntersecting; })
      .map(function (e) { return e.target; })
      .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })
      .forEach(function (el) {
        io.unobserve(el);
        var start = Math.min(Math.max(now, next), now + 500);   // stagger, but never lag far behind fast scrolling
        el.style.setProperty('--d', ((start - now) / 1000).toFixed(3) + 's');
        el.classList.add('in');
        next = start + (el.classList.contains('rv-card') ? 120 : 70);
      });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0 });
  all.forEach(function (el) { io.observe(el); });
})();
