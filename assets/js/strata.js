/* Strata: lines of code in a repository's main branch over time, split into
 * bands by who wrote them and in which release, commit or month. Bands stack
 * oldest at the bottom; a band appears when its code lands and thins as later
 * work replaces or deletes it. Data comes from trowel (export.py).
 */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const ME = '#000', OTHER = '#a3acb1';
  const fmt = n => n >= 10000 ? Math.round(n / 1000) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const date = (t, o) => new Date(t * 1000).toLocaleDateString('en-US', o || {year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'});
  const monthName = m => { const [y, mo] = m.split('-').map(Number); return date(Date.UTC(y, mo - 1, 15) / 1000, {year: 'numeric', month: 'short', timeZone: 'UTC'}); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  let tipEl;
  function showTip(ev, html) {
    const t = tipEl;
    t.innerHTML = html; t.hidden = false;
    const pad = 14, w = t.offsetWidth, h = t.offsetHeight;
    let x = ev.clientX + pad, y = ev.clientY + pad;
    if (x + w > innerWidth - 8) x = ev.clientX - w - pad;
    if (y + h > innerHeight - 8) y = ev.clientY - h - pad;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  const hideTip = () => { tipEl.hidden = true; };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function responsive(holder, draw) {
    let w = 0;
    const go = () => { const nw = holder.clientWidth; if (nw && nw !== w) { w = nw; holder.innerHTML = ''; draw(w); } };
    new ResizeObserver(go).observe(holder);
    go();
  }

  // what a band is, for the tooltip
  const bandLabel = (kind, b) => kind === 'month' ? `written ${monthName(b)}`
    : kind === 'commit' ? `commit ${b}`
    : b === 'unreleased' ? 'not yet released' : `released in ${b}`;

  // data: {name, strata: [{t, v: {"who|band": lines}}], kind: release | commit | month, until}
  function strata(holder, data, meName) {
    const MIN_SPAN = 14 * 86400;
    const last = data.strata[data.strata.length - 1];
    // run on to the repo's latest commit (or a short tail) so the newest band shows
    const span = last.t - data.strata[0].t;
    const tEnd = Math.max(last.t + 0.03 * span, data.until || 0, data.strata[0].t + MIN_SPAN);
    const pts = [...data.strata, {...last, t: tEnd}];
    const born = {};
    pts.forEach((p, j) => { for (const k in p.v) if (p.v[k] > 0 && !(k in born)) born[k] = j; });
    const keys = Object.keys(born).sort((a, b) => born[a] - born[b] || (a < b ? -1 : 1));
    const stacks = pts.map(p => { let acc = 0; return keys.map(k => (acc += Math.max(0, p.v[k] || 0))); });
    const maxTot = Math.max(...stacks.map(s => s[s.length - 1]));
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t;

    responsive(holder, W => {
      // plot height grows with log(size): a 1k-line repo is short, a 300k-line one is tall
      const top = 8, bot = 22;
      const f = Math.min(1, Math.max(0, (Math.log10(maxTot) - 2) / (Math.log10(3e5) - 2)));
      const ph = Math.round(22 + 70 * f), H = top + ph + bot;
      const x = t => (t1 > t0 ? (t - t0) / (t1 - t0) : 0) * W;
      const y = v => top + ph - (v / maxTot) * ph;
      const xe = j => (j + 1 < pts.length ? x(pts[j + 1].t) : W).toFixed(1);
      const svg = el('svg', {width: W, height: H, role: 'img',
        'aria-label': `${data.name}: lines of code by who wrote them and when, over time`}, holder);

      const gridLabels = [];
      const nice = niceStep(maxTot);
      for (let v = nice; v <= maxTot; v += nice) {
        el('line', {x1: 0, x2: W, y1: y(v), y2: y(v), stroke: '#eef0f1'}, svg);
        gridLabels.push([y(v), fmt(v)]);
      }

      const layers = el('g', {}, svg);
      const paths = keys.map((k, i) => {
        const below = s => (i ? s[i - 1] : 0);
        let d = stepLine(pts, j => stacks[j][i], x, y);
        for (let j = pts.length - 1; j >= 0; j--) {
          const yb = y(below(stacks[j])).toFixed(1);
          d += `L${xe(j)},${yb}L${x(pts[j].t).toFixed(1)},${yb}`;
        }
        return el('path', {d: d + 'Z', fill: k.startsWith('me|') ? ME : OTHER}, layers);
      });
      const seams = el('g', {fill: 'none', stroke: '#fff', 'stroke-width': .8, 'stroke-linejoin': 'round'}, svg);
      keys.forEach((k, i) => { if (i < keys.length - 1) el('path', {d: stepLine(pts, j => stacks[j][i], x, y)}, seams); });
      el('line', {x1: 0, x2: W, y1: top + ph, y2: top + ph, stroke: '#000', 'stroke-width': .75}, svg);
      // value labels sit in a small white box at the left, above their gridline
      // (or just below it when the line is at the top edge)
      const valueLabel = (yy, text) => {
        const t = el('text', {x: 4, y: yy, class: 'gl'}, svg);
        t.textContent = text;
        const b = t.getBBox();
        svg.insertBefore(el('rect', {x: b.x - 3, y: b.y - 1, width: b.width + 6, height: b.height + 2, fill: '#fff'}), t);
      };
      for (const [gy, label] of gridLabels) valueLabel(gy - 3 < 11 ? gy + 11 : gy - 4, label);
      if (!gridLabels.length) valueLabel(top + 10, fmt(maxTot));
      ticks(svg, t0, t1, x, top + ph, W);

      const guide = el('line', {y1: top, y2: top + ph, stroke: '#000', 'stroke-width': .5, 'stroke-dasharray': '2 2', visibility: 'hidden'}, svg);
      const hit = el('rect', {x: 0, y: top, width: W, height: ph, fill: 'transparent'}, svg);
      hit.addEventListener('mousemove', ev => {
        const r = svg.getBoundingClientRect();
        const mx = ev.clientX - r.left, my = ev.clientY - r.top;
        let j = 0;
        while (j + 1 < pts.length && x(pts[j + 1].t) <= mx) j++;
        const v = maxTot * (top + ph - my) / ph;
        const i = stacks[j].findIndex(s => s >= v);
        guide.setAttribute('x1', x(pts[j].t)); guide.setAttribute('x2', x(pts[j].t));
        guide.setAttribute('visibility', 'visible');
        paths.forEach((p, n) => p.setAttribute('opacity', i < 0 || n === i ? 1 : .35));
        if (i < 0) { hideTip(); return; }
        const [who, band] = keys[i].split('|');
        const now = Math.max(0, pts[j].v[keys[i]] || 0);
        const peak = Math.max(...pts.map(p => p.v[keys[i]] || 0));
        showTip(ev, `<b>${esc(who === 'me' ? meName : who === 'others' ? 'Collaborators' : who)}</b>, ${esc(bandLabel(data.kind, band))}<div>${fmt(now)} lines` +
          (peak > now ? ` <span class="m">of ${fmt(peak)}</span>` : '') +
          `</div><div class="m">as of ${date(pts[j].t)}</div>`);
      });
      hit.addEventListener('mouseleave', () => {
        hideTip(); guide.setAttribute('visibility', 'hidden');
        paths.forEach(p => p.removeAttribute('opacity'));
      });
    });
  }

  function stepLine(pts, val, x, y) {
    let d = '';
    pts.forEach((p, j) => {
      const xx = x(p.t).toFixed(1), yy = y(val(j)).toFixed(1);
      d += j ? `L${xx},${y(val(j - 1)).toFixed(1)}L${xx},${yy}` : `M${xx},${yy}`;
    });
    const last = pts.length - 1;
    return d + `L${x(pts[last].t).toFixed(1)},${y(val(last)).toFixed(1)}`;
  }

  function niceStep(max) {
    const raw = max / 2, p = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw) || raw;
  }

  function ticks(svg, t0, t1, x, yb, W) {
    const d = new Date(t0 * 1000);
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
    const months = [];
    for (; m.getTime() / 1000 <= t1; m.setUTCMonth(m.getUTCMonth() + 1)) months.push(new Date(m));
    const label = (xm, text, anchor) => { const t = el('text', {x: xm, y: yb + 16, 'text-anchor': anchor}, svg); t.textContent = text; return t; };
    if (months.length < 2) {   // under a month or so: label the two ends by day instead
      const day = t => date(t, {month: 'short', day: 'numeric', timeZone: 'UTC'});
      label(0, day(t0), 'start');
      label(W, day(t1), 'end');
      return;
    }
    const step = Math.max(1, Math.ceil(months.length / 6));
    let lastEnd = -1e9;
    months.forEach((mm, i) => {
      const xm = x(mm.getTime() / 1000);
      el('line', {x1: xm, x2: xm, y1: yb, y2: yb + 4, stroke: '#999'}, svg);
      if (i % step) return;
      const text = mm.toLocaleDateString('en-US', {month: 'short', timeZone: 'UTC'}) +
        (mm.getUTCMonth() === 0 || i === 0 ? ' ' + mm.getUTCFullYear() : '');
      const t = label(xm, text, 'middle');
      const w = t.getComputedTextLength();   // measure, then keep it inside the chart and off its neighbour
      const anchor = xm < w / 2 ? 'start' : xm > W - w / 2 ? 'end' : 'middle';
      const left = anchor === 'start' ? Math.max(xm, 0) : anchor === 'end' ? Math.min(xm, W) - w : xm - w / 2;
      if (left < lastEnd + 10) { t.remove(); return; }
      lastEnd = left + w;
      t.setAttribute('text-anchor', anchor);
      t.setAttribute('x', anchor === 'start' ? Math.max(xm, 0) : anchor === 'end' ? Math.min(xm, W) : xm);
    });
  }

  // repos: {name: {into, title, desc, url?}} in display order; `into` is the id of
  // the element the card goes in. Repos missing from the data are skipped.
  // toggle: optional element holding buttons with data-view="default" / "month".
  async function mount({src, repos, toggle}) {
    const data = await (await fetch(src)).json();
    // labels are measured as they're drawn, so wait for web fonts to settle
    try { await document.fonts.ready; } catch (e) {}
    tipEl = document.createElement('div');
    tipEl.className = 'strata-tip'; tipEl.hidden = true;
    document.body.appendChild(tipEl);
    const span = (pts, until) => [pts[0].t, Math.max(pts[pts.length - 1].t, until || 0)]
      .map(t => date(t, {month: 'short', year: 'numeric', timeZone: 'UTC'}))
      .filter((v, i, a) => a.indexOf(v) === i).join(' – ');
    const byName = Object.fromEntries(data.repos.map(r => [r.name, r]));

    const grids = {}, charts = [];
    for (const [name, meta] of Object.entries(repos)) {
      const r = byName[name];
      if (!r) continue;
      let grid = grids[meta.into];
      if (!grid) {   // one grid per target section, created on first use
        grid = grids[meta.into] = document.createElement('div');
        grid.className = 'strata-grid';
        document.getElementById(meta.into).appendChild(grid);
      }
      const card = document.createElement('section');
      card.className = 'strata-repo';
      const href = meta.url || r.url;
      const title = href ? `<a href="${esc(href)}">${esc(meta.title || r.name)}</a>` : esc(meta.title || r.name);
      const pts = r.views.default.strata;
      card.innerHTML = `<div class="strata-head"><span class="strata-name">${title}</span>` +
        `<span class="strata-span">${span(pts, r.until)}</span></div>` +
        (meta.desc ? `<div class="strata-desc">${esc(meta.desc)}</div>` : '') + '<div></div>';
      grid.appendChild(card);
      charts.push({card, r, meta});
    }

    function show(view) {
      for (const {card, r, meta} of charts) {
        // a page can pin a repo's default view, e.g. {view: 'month'}
        const v = r.views[view === 'default' && meta.view || view] || r.views.default;
        const holder = document.createElement('div');   // fresh holder: drops the old resize observer
        card.lastElementChild.replaceWith(holder);
        strata(holder, {name: r.name, strata: v.strata, kind: v.kind, until: r.until}, data.me);
      }
      if (toggle) toggle.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    }
    if (toggle) toggle.addEventListener('click', ev => {
      const b = ev.target.closest('[data-view]');
      if (b) show(b.dataset.view);
    });
    show('default');
  }

  window.Strata = {mount};
})();
