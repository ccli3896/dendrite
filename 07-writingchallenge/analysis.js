// Shared by analysis.html, compares.html and revisions.html.
// Data: analysis.json (exercises, compares, weekly ideas) and revisions.json (made by Publish from the vault).
var A = (function () {
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function para(text) {
    // Plain text with *italics* or _italics_ shown as italics.
    var p = document.createElement('p');
    var safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    p.innerHTML = safe.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[^\w_])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
    return p;
  }

  function nice(iso) {
    var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var p = iso.split('-'); return +p[2] + ' ' + m[+p[1] - 1];
  }

  function getJSON(url) {
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function load() {
    return Promise.all([getJSON('analysis.json'), getJSON('revisions.json')]).then(function (x) {
      return { data: x[0] || { exercises: [], compares: [], weeks: [] }, revs: Array.isArray(x[1]) ? x[1] : [] };
    });
  }

  function exercise(box, ex) {
    if (!ex) { box.appendChild(el('p', 'empty', 'Nothing yet.')); return; }
    box.appendChild(el('h3', null, 'Optional \u00b7 from ' + nice(ex.fromIso)));
    if (ex.setup) box.appendChild(el('p', 'small', ex.setup));
    if (ex.before) box.appendChild(el('p', 'ctx', ex.before));
    var o = para(ex.text); o.className = 'orig'; box.appendChild(o);
    if (ex.after) box.appendChild(el('p', 'ctx', ex.after));
    var ul = el('ul', 'task'); ex.task.forEach(function (t) { ul.appendChild(el('li', null, t)); }); box.appendChild(ul);
  }

  function compare(box, c) {
    if (!c) { box.appendChild(el('p', 'empty', 'Nothing yet.')); return; }
    var g = el('div', 'sbs');
    var a = el('div', 'col'); a.appendChild(el('h4', null, 'You \u00b7 ' + nice(c.fromIso)));
    c.mine.forEach(function (t) { a.appendChild(para(t)); }); g.appendChild(a);
    var b = el('div', 'col'); b.appendChild(el('h4', null, c.theirs.h));
    if (c.theirs.text) c.theirs.text.forEach(function (t) { b.appendChild(para(t)); });
    if (c.theirs.quote) b.appendChild(el('p', 'q', '\u201c' + c.theirs.quote + '\u201d'));
    if (c.theirs.cite) b.appendChild(el('p', 'small', c.theirs.cite));
    if (c.theirs.para) b.appendChild(el('p', null, c.theirs.para));
    if (c.full) { var fp = el('p', 'small'); var fa = el('a', null, c.full.t); fa.href = c.full.u; fa.target = '_blank'; fa.rel = 'noopener'; fp.appendChild(fa); b.appendChild(fp); }
    g.appendChild(b); box.appendChild(g);
    box.appendChild(el('h3', null, 'Notice'));
    var ul = el('ul', 'plain'); c.notes.forEach(function (n) { ul.appendChild(el('li', null, n)); }); box.appendChild(ul);
  }

  function revision(box, r, data) {
    var orig = r.o || '';
    if (!orig) data.exercises.forEach(function (x) { if (x.fromIso === r.from) orig = x.text; });
    var d = el('div', 'rev');
    if (orig) {
      var o = el('div', 'rev-orig'); o.appendChild(el('div', 'rev-label', 'Original' + (r.from ? ' \u00b7 ' + nice(r.from) : '')));
      orig.split(/\n\s*\n/).forEach(function (p) { o.appendChild(para(p)); });
      d.appendChild(o);
    }
    var n = el('div', 'rev-new'); n.appendChild(el('div', 'rev-label', 'My revision \u00b7 ' + nice(r.d)));
    r.t.split(/\n\s*\n/).forEach(function (p) { n.appendChild(para(p)); });
    d.appendChild(n); box.appendChild(d);
  }

  return { el: el, para: para, nice: nice, load: load, exercise: exercise, compare: compare, revision: revision };
})();
