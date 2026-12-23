/*
 * Beatdeck figures: a small SVG chart kit for evidence pages. No dependencies; works with either engine.
 *
 * Every function returns an SVG fragment (a string). A plot fixes the size and the scales once, so pages that
 * share a plot share their axes: give the axes and each series their own text key and a click adds one series
 * while everything else stays where it is.
 *
 *   const p = Beatdeck.plot({ w: 1240, h: 620, x: { domain: [1990, 2020] }, y: { domain: [0, 40], unit: '%' } });
 *   { k: 'axes',  at: 'left:120px;top:300px', html: p.svg(p.axes()) },
 *   { k: 'north', at: 'left:120px;top:300px', html: p.svg(p.line(north, { color: 'var(--north)' }), p.note(2009, 31, 'New rule\nin May 2009')) },
 *
 * Look: set --fig-ink, --fig-muted, --fig-rule and --fig-paper on #stage, and `size` (label size in px, default 30;
 * about 26 on a page people read alone).
 */
(() => {
  const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n1 = (v) => Math.round(v * 10) / 10;
  const plain = (v) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 100) / 100)).replace('-', '\u2212');

  const signed = (t) => String(t).replace(/^([+]?)-/, '$1\u2212');

  /** Round tick values covering lo..hi, about `count` of them. */
  function ticks(lo, hi, count = 4) {
    const raw = (hi - lo) / Math.max(1, count);
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(Number(v.toPrecision(12)));
    return out;
  }

  /** Text on a page-coloured halo, so it stays readable over marks. `text` may hold several lines (\n). */
  function text(x, y, value, { size = 28, color = 'var(--fig-ink,#1b1f24)', anchor = 'start', weight = 400, halo = true } = {}) {
    const rows = String(value).split('\n');
    return `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" style="fill:${color};${halo ? 'paint-order:stroke;stroke:var(--fig-paper,#fff);stroke-width:7px;stroke-linejoin:round' : ''}">`
      + rows.map((t, i) => `<tspan x="${n1(x)}" dy="${i ? size * 1.28 : 0}">${esc(t)}</tspan>`).join('') + '</text>';
  }

  function plot(o) {
    const { w, h, size = 30 } = o;
    const pad = { l: 96, r: 40, t: 24, b: 60, ...o.pad };
    const ax = o.x || {};
    const ay = o.y || {};
    const left = pad.l; const right = w - pad.r; const top = pad.t; const bottom = h - pad.b;
    const bands = Array.isArray(ax.bands) ? ax.bands : null;
    const X = bands
      ? (v) => left + (bands.indexOf(v) + 0.5) * ((right - left) / bands.length)
      : (v) => left + ((v - ax.domain[0]) / (ax.domain[1] - ax.domain[0])) * (right - left);
    const Y = (v) => bottom - ((v - ay.domain[0]) / (ay.domain[1] - ay.domain[0])) * (bottom - top);
    const muted = 'var(--fig-muted,#5c6670)';
    const rule = 'var(--fig-rule,#d5dadf)';
    const clean = (pts) => pts.filter((q) => q && q[1] !== null && q[1] !== undefined && !Number.isNaN(q[1]));

    /** Axes and light gridlines. The unit is written once, on the top tick. */
    function axes({ grid = true, x = true, y = true } = {}) {
      const fy = ay.format || plain; const fx = ax.format || (bands ? String : (v) => String(v));
      const ty = ay.ticks || ticks(ay.domain[0], ay.domain[1], 4);
      const tx = bands || ax.ticks || ticks(ax.domain[0], ax.domain[1], 5);
      const zero = ay.domain[0] <= 0 && ay.domain[1] >= 0 ? Y(0) : bottom;
      return (y ? ty.map((v, i) => `${grid ? `<line x1="${left}" x2="${right}" y1="${n1(Y(v))}" y2="${n1(Y(v))}" style="stroke:${rule};stroke-width:1.5"/>` : ''}`
          + text(left - 14, Y(v) + size * 0.34, `${fy(v)}${i === ty.length - 1 && ay.unit ? ay.unit : ''}`, { size, color: muted, anchor: 'end', halo: false })).join('') : '')
        + (x ? `<line x1="${left}" x2="${right}" y1="${n1(zero)}" y2="${n1(zero)}" style="stroke:${muted};stroke-width:2"/>`
          + tx.map((v) => text(X(v), bottom + size * 1.45, fx(v), { size, color: muted, anchor: 'middle', halo: false })).join('') : '')
        + (ay.label ? text(left - 14 - (ay.labelShift || 0), top - size * 0.9, ay.label, { size, color: muted, halo: false }) : '')
        + (ax.label ? text(right, bottom + size * 2.7, ax.label, { size, color: muted, anchor: 'end', halo: false }) : '');
    }
    /** Points are [x, y]; a missing y breaks the line. `draw: true` draws it on when it enters. */
    function line(pts, { color = 'var(--fig-ink,#1b1f24)', width = 5, dash = '', opacity = 1, draw = false } = {}) {
      let d = ''; let pen = false;
      pts.forEach((q) => { const ok = q && q[1] !== null && q[1] !== undefined && !Number.isNaN(q[1]); if (ok) d += `${pen ? 'L' : 'M'}${n1(X(q[0]))} ${n1(Y(q[1]))}`; pen = ok; });
      return `<path d="${d}"${draw && !dash ? ' pathLength="1" class="fig-draw"' : ''} style="fill:none;stroke:${color};stroke-width:${width};stroke-linejoin:round;stroke-linecap:round;opacity:${opacity}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;
    }
    /** Filled range between two values, for uncertainty, a normal range or a target zone: [x, low, high]. */
    function band(rows, { color = 'var(--fig-ink,#1b1f24)', opacity = 0.14 } = {}) {
      const up = rows.map((r) => `${n1(X(r[0]))} ${n1(Y(r[2]))}`); const down = [...rows].reverse().map((r) => `${n1(X(r[0]))} ${n1(Y(r[1]))}`);
      return `<path d="M${up.join('L')}L${down.join('L')}Z" style="fill:${color};opacity:${opacity}"/>`;
    }
    const area = (pts, opts = {}) => band(clean(pts).map(([x, y]) => [x, opts.from ?? 0, y]), { opacity: 0.85, ...opts });
    /** Bars from zero. `color` may be a function of (row, i); `value` writes the number on the bar's end. */
    function bars(rows, { color = 'var(--fig-ink,#1b1f24)', share = 0.68, value = null, shift = 0, of = 1 } = {}) {
      const step = bands ? (right - left) / bands.length : (right - left) / Math.max(1, ax.domain[1] - ax.domain[0] + 1);
      const bw = (step * share) / of;
      return rows.map((r, i) => {
        const x = X(r[0]) - (step * share) / 2 + shift * bw; const from = Y(Math.max(ay.domain[0], 0)); const to = Y(r[1]);
        return `<rect x="${n1(x)}" y="${n1(Math.min(from, to))}" width="${n1(Math.max(1, bw - (of > 1 ? 3 : 0)))}" height="${n1(Math.max(0.5, Math.abs(from - to)))}" style="fill:${typeof color === 'function' ? color(r, i) : color}"/>`
          + (value ? text(x + bw / 2, to + (r[1] < 0 ? size * 1.05 : -size * 0.4), signed(value(r[1], r, i)), { size, anchor: 'middle', weight: 600 }) : '');
      }).join('');
    }
    const dots = (rows, { color = 'var(--fig-ink,#1b1f24)', r = 7, opacity = 0.8 } = {}) => rows.map((q, i) => `<circle cx="${n1(X(q[0]))}" cy="${n1(Y(q[1]))}" r="${r}" style="fill:${typeof color === 'function' ? color(q, i) : color};opacity:${opacity}"/>`).join('');
    /** A reference line with its name: a target, an average, a date. */
    function level({ x, y, label = '', color = muted, dash = '8 8', at = 'end' } = {}) {
      const vertical = x !== undefined;
      const [x1, y1, x2, y2] = vertical ? [X(x), top, X(x), bottom] : [left, Y(y), right, Y(y)];
      return `<line x1="${n1(x1)}" x2="${n1(x2)}" y1="${n1(y1)}" y2="${n1(y2)}" style="stroke:${color};stroke-width:2.5;stroke-dasharray:${dash}"/>`
        + (label ? (vertical ? text(x1 + 12, top + size * 0.9, label, { size, color }) : text(at === 'end' ? right : left + 8, y1 - size * 0.45, label, { size, color, anchor: at === 'end' ? 'end' : 'start' })) : '');
    }
    /** A remark tied to one point: a ring on the point, a thin leader, the words beside it. */
    function note(x, y, words, { dx = 40, dy = -60, color = 'var(--fig-ink,#1b1f24)', anchor = dx < 0 ? 'end' : 'start' } = {}) {
      const px = X(x); const py = Y(y); const rows = String(words).split('\n').length;
      return `<line x1="${n1(px)}" y1="${n1(py)}" x2="${n1(px + dx)}" y2="${n1(py + dy)}" style="stroke:${color};stroke-width:2"/><circle cx="${n1(px)}" cy="${n1(py)}" r="9" style="fill:var(--fig-paper,#fff);stroke:${color};stroke-width:4"/>`
        + text(px + dx + (anchor === 'end' ? -10 : 10), py + dy + (dy < 0 ? -(rows - 1) * size * 1.28 : 0) + size * 0.3, words, { size, color, anchor, weight: 600 });
    }
    /** A stretch of the x axis that matters, with its name: a period, a safe range, the part the headline is about. */
    function zone({ from, to, label = '', color = 'var(--focus,#c2452d)', opacity = 0.12, big = false } = {}) {
      const [a, b] = [X(from), X(to)]; const s = big ? size * 1.5 : size;
      return `<rect x="${n1(Math.min(a, b))}" y="${top}" width="${n1(Math.abs(b - a))}" height="${n1(bottom - top)}" style="fill:${color};opacity:${opacity}"/>`
        + (label ? text((a + b) / 2, top + s, label, { size: s, color, anchor: 'middle', weight: 700 }) : '');
    }
    /** The distance the page is about, measured on the chart: an arrow between two values with its size beside it. */
    function gap({ x, y1, y2, label = '', color = 'var(--focus,#c2452d)', dx = 18, big = true } = {}) {
      const px = X(x); const [a, b] = [Y(y1), Y(y2)]; const down = b > a ? 1 : -1; const s = big ? size * 1.7 : size; const t = size * 0.42;
      return `<path d="M${n1(px)} ${n1(a)}V${n1(b - down * t)}" style="stroke:${color};stroke-width:5;fill:none"/><path d="M${n1(px - t)} ${n1(b - down * t * 1.5)}L${n1(px)} ${n1(b)}L${n1(px + t)} ${n1(b - down * t * 1.5)}Z" style="fill:${color}"/>`
        + (label ? text(px + dx, (a + b) / 2 + s * 0.34 - (String(label).split('\n').length - 1) * s * 0.64, label, { size: s, color, weight: 700, anchor: dx < 0 ? 'end' : 'start' }) : '');
    }
    /** Names at the line ends instead of a legend: [{ y, label, color }], pushed apart where they would touch. */
    function names(list, { x = null, weight = 700 } = {}) {
      const gap = size * 1.25; const at = x === null ? right : X(x);
      const rows = list.map((q) => ({ ...q, py: Y(q.y) })).sort((a, b) => a.py - b.py);
      const lines = (q) => String(q.label).split('\n').length;
      for (let pass = 0; pass < 40; pass += 1) {
        for (let i = 1; i < rows.length; i += 1) {
          const need = gap * lines(rows[i - 1]); const short = need - (rows[i].py - rows[i - 1].py);
          if (short > 0.5) { rows[i - 1].py -= short / 2; rows[i].py += short / 2; }
        }
      }
      return rows.map((q) => `${Math.abs(q.py - Y(q.y)) > 12 ? `<path d="M${n1(at + 4)} ${n1(Y(q.y))}L${n1(at + 14)} ${n1(q.py)}" style="fill:none;stroke:${q.color};stroke-width:2"/>` : ''}${text(at + 18, q.py + size * 0.34, q.label, { size, color: q.color, weight })}`).join('');
    }
    const svg = (...parts) => `<svg class="fig" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible;display:block">${parts.join('')}</svg>`;
    return { w, h, X, Y, left, right, top, bottom, axes, line, band, area, bars, dots, level, zone, gap, note, names, text, svg };
  }

  /** Sorted horizontal bars with their names on the left: rows [{ label, value, color, note }]. */
  function ranking({ w, rows, size = 30, row = 62, labels = 260, max = null, format = plain, color = 'var(--fig-ink,#1b1f24)', mark = null, room = 130 }) {
    const top = mark ? size * 1.5 : 0; const h = top + rows.length * row; const hi = max ?? Math.max(...rows.map((r) => Math.abs(r.value)));
    const lo = Math.min(0, ...rows.map((r) => r.value)); const k = (w - labels - room) / (hi - lo); const x0 = labels - lo * k;
    const at = (r, i) => { const len = Math.abs(r.value) * k; return { len, x: r.value < 0 ? x0 - len : x0, y: top + i * row }; };
    const muted = 'var(--fig-muted,#5c6670)';
    return `<svg class="fig" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible;display:block">`
      + rows.map((r, i) => { const q = at(r, i); return `<rect x="${n1(q.x)}" y="${n1(q.y + row * 0.14)}" width="${n1(Math.max(1, q.len))}" height="${n1(row * 0.72)}" style="fill:${r.color || color}"/>`; }).join('')
      + (mark ? `<line x1="${n1(x0 + mark.value * k)}" x2="${n1(x0 + mark.value * k)}" y1="${n1(top - 6)}" y2="${h}" style="stroke:${muted};stroke-width:2.5;stroke-dasharray:8 8"/>${text(x0 + mark.value * k, size * 0.9, mark.label, { size, anchor: 'middle', color: muted })}` : '')
      + rows.map((r, i) => { const q = at(r, i); const base = q.y + row / 2 + size * 0.34; return text(labels - 16, base, r.label, { size, anchor: 'end', halo: false }) + text(r.value < 0 ? x0 + 10 : q.x + q.len + 12, base, `${signed(format(r.value))}${r.note ? `  ${r.note}` : ''}`, { size, weight: 600 }); }).join('')
      + '</svg>';
  }

  /** How a total got from one value to another: rows [{ label, value }] are steps, { label, total } are levels. */
  function bridge({ w, h, rows, size = 30, format = plain, up = '#2f7d5b', down = '#c2452d', level = 'var(--fig-ink,#1b1f24)', from = 0, pad = 96 }) {
    const step = w / rows.length; let run = 0; const spans = rows.map((r) => { const a = r.total !== undefined ? from : run; run = r.total !== undefined ? r.total : run + r.value; return [a, run]; });
    const hi = Math.max(...spans.flat()); const Y = (v) => h - pad - ((v - from) / (hi - from)) * (h - pad - size * 1.9);
    return `<svg class="fig" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible;display:block">${rows.map((r, i) => {
      const [a, b] = spans[i]; const x = i * step + step * 0.12; const bw = step * 0.76; const total = r.total !== undefined; const c = r.color || (total ? level : b >= a ? up : down);
      return `<rect x="${n1(x)}" y="${n1(Math.min(Y(a), Y(b)))}" width="${n1(bw)}" height="${n1(Math.max(2, Math.abs(Y(a) - Y(b))))}" style="fill:${c}"/>`
        + (i < rows.length - 1 ? `<line x1="${n1(x + bw)}" x2="${n1(x + step)}" y1="${n1(Y(b))}" y2="${n1(Y(b))}" style="stroke:var(--fig-muted,#5c6670);stroke-width:2"/>` : '')
        + text(x + bw / 2, Math.min(Y(a), Y(b)) - size * 0.45, total ? format(r.total) : signed(`${r.value > 0 ? '+' : ''}${format(r.value)}`), { size: size * 1.1, anchor: 'middle', weight: 700, color: c })
        + text(x + bw / 2, h - pad + size * 1.35, r.label, { size, anchor: 'middle', halo: false });
    }).join('')}<line x1="0" x2="${w}" y1="${n1(h - pad)}" y2="${n1(h - pad)}" style="stroke:var(--fig-muted,#5c6670);stroke-width:2"/></svg>`;
  }

  const css = document.createElement('style');
  css.textContent = ':where(.fig text){font-family:inherit;font-variant-numeric:tabular-nums}.fig-draw{stroke-dasharray:1;stroke-dashoffset:0}.bd-enter .fig-draw{animation:fig-draw var(--bd-move,.6s) cubic-bezier(.3,.1,.2,1) both;animation-delay:calc(var(--bd-base,0ms) + var(--bd-d,0ms))}@keyframes fig-draw{from{stroke-dashoffset:1}}';
  document.head.appendChild(css);
  window.Beatdeck = Object.assign(window.Beatdeck || {}, { plot, ranking, bridge, ticks });
})();
