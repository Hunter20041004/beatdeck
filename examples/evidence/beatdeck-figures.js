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
 * table() and rating() return HTML for the text layer: the pages of a report that recommends something.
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
    const ay = { domain: [0, 1], ...o.y }; // a timeline has no values of its own
    const left = pad.l; const right = w - pad.r; const top = pad.t; const bottom = h - pad.b;
    const bands = Array.isArray(ax.bands) ? ax.bands : null;
    if (bands && new Set(bands).size < bands.length) console.error('Beatdeck: two bands of a plot have the same name, so they would stand in one place; give each its own (25Q3, 26Q3) and write the label with x.format');
    const X = bands
      ? (v) => left + (bands.indexOf(v) + 0.5) * ((right - left) / bands.length)
      : (v) => left + ((v - ax.domain[0]) / (ax.domain[1] - ax.domain[0])) * (right - left);
    const Y = (v) => bottom - ((v - ay.domain[0]) / (ay.domain[1] - ay.domain[0])) * (bottom - top);
    const muted = 'var(--fig-muted,#5c6670)';
    const rule = 'var(--fig-rule,#d5dadf)';
    const clean = (pts) => pts.filter((q) => q && q[1] !== null && q[1] !== undefined && !Number.isNaN(q[1]));

    /** Axes and light gridlines. The unit is written once, on the top tick. `above: true` puts the x axis over the lanes of a timeline, where a year is
     *  a stretch and not a point: x.spans [[2026, 2027, '2026'], …] writes each name over its stretch, with a rule between them. */
    function axes({ grid = true, x = true, y = true, above = false } = {}) {
      const fy = ay.format || plain; const fx = ax.format || (bands ? String : (v) => String(v));
      const ty = ay.ticks || ticks(ay.domain[0], ay.domain[1], 4);
      const tx = bands || ax.ticks || ticks(ax.domain[0], ax.domain[1], 5);
      const zero = above ? top : ay.domain[0] <= 0 && ay.domain[1] >= 0 ? Y(0) : bottom; const words = above ? top - size * 0.6 : bottom + size * 1.45;
      const names = ax.spans ? ax.spans.map(([a, b, label], i) => (i ? `<line x1="${n1(X(a))}" x2="${n1(X(a))}" y1="${n1(above ? top - size * 1.5 : top)}" y2="${n1(above ? bottom : bottom + size * 1.5)}" style="stroke:${rule};stroke-width:2"/>` : '') + text((X(a) + X(b)) / 2, words, label, { size, color: muted, anchor: 'middle', halo: false }))
        : tx.map((v) => text(X(v), words, fx(v), { size, color: muted, anchor: 'middle', halo: false }));
      return (y ? ty.map((v, i) => `${grid ? `<line x1="${left}" x2="${right}" y1="${n1(Y(v))}" y2="${n1(Y(v))}" style="stroke:${rule};stroke-width:1.5"/>` : ''}`
          + text(left - 14, Y(v) + size * 0.34, `${fy(v)}${i === ty.length - 1 && ay.unit ? ay.unit : ''}`, { size, color: muted, anchor: 'end', halo: false })).join('') : '')
        + (x ? `<line x1="${left}" x2="${right}" y1="${n1(zero)}" y2="${n1(zero)}" style="stroke:${muted};stroke-width:2"/>${names.join('')}` : '')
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
    /** Bars built up from parts: rows [x, [v1, v2, …]] from the base upward. `value(v, k, row)` writes a part's number inside it, where it fits;
     *  `names`, strings or { label, color }, stand beside the last bar, each at the height of its part. What the page is about goes at the base: only
     *  there can the bars be compared. */
    function stack(rows, { colors, share = 0.68, value = null, inks = [], names: list = null } = {}) {
      const bw = ((right - left) / (bands ? bands.length : Math.max(1, ax.domain[1] - ax.domain[0] + 1))) * share; const mids = [];
      const drawn = rows.map((r) => { let run = 0; return r[1].map((v, k) => {
        const a = Y(run); mids[k] = run + v / 2; run += v; const b = Y(run); const words = value && v ? value(v, k, r) : '';
        return `<rect x="${n1(X(r[0]) - bw / 2)}" y="${n1(b)}" width="${n1(bw)}" height="${n1(Math.max(0, a - b - 2))}" style="fill:${colors[k]}"/>`
          + (words && a - b >= size * 1.1 ? text(X(r[0]), (a + b) / 2 + size * 0.34, words, { size, anchor: 'middle', weight: 600, halo: false, color: inks[k] || 'var(--fig-paper,#fff)' }) : '');
      }).join(''); }).join('');
      return drawn + (list ? names(list.map((q, k) => ({ color: 'var(--fig-ink,#1b1f24)', ...(typeof q === 'string' ? { label: q } : q), y: mids[k] })).filter((q) => q.label), { x: rows[rows.length - 1][0], shift: bw / 2 - 4 }) : '');
    }
    /** What comes next, drawn unlike what is known: dashes from the last known point `last` [x, y], inside a range that opens up.
     *  rows [[x, low, middle, high], …]; `words` ['worse', 'likely', 'better'] name the three ends with their values. The end is hollow, as every
     *  plan and estimate is: it has not happened. */
    function forecast(last, rows, { color = 'var(--fig-ink,#1b1f24)', width = 6, opacity = 0.16, words = null, format = ay.format || plain } = {}) {
      const all = [[last[0], last[1], last[1], last[1]], ...rows]; const end = all[all.length - 1];
      return band(all.map(([x, lo, , hi]) => [x, lo, hi]), { color, opacity }) + line(all.map(([x, , mid]) => [x, mid]), { color, width, dash: `${width * 0.2} ${width * 2.4}` })
        + `<circle cx="${n1(X(end[0]))}" cy="${n1(Y(end[2]))}" r="${n1(width * 1.6)}" style="fill:var(--fig-paper,#fff);stroke:${color};stroke-width:${n1(width * 0.8)}"/>`
        + (words ? names([1, 2, 3].map((k) => ({ y: end[k], label: `${words[k - 1]} ${format(end[k])}${ay.unit || ''}`, color: k === 2 ? color : muted })), { x: end[0] }) : '');
    }
    /** Several makers, countries or teams on the plot's own x axis, one lane each: rows [{ label, color, items }]. An item is a date { at, label },
     *  a stretch { from, to, label } or a date that moved { was, at, label }. `plan: true` draws it hollow: it has not happened yet. `up: true`
     *  puts the words above the lane. Under a chart of the same plot (`top: p.bottom + 90`) the dates line up with the marks above them.
     *  `joins` ties the same step on every lane together, so who is ahead can be seen: [{ at: [2028.5, 2029.5, null], label, color }], one x a lane. */
    function lanes(rows, { top: from = top, row = size * 4, joins = [] } = {}) {
      const at = (i) => from + row * (i + 0.42);
      return joins.map((j) => { const pts = j.at.map((v, i) => (v === null ? null : [X(v), at(i)])).filter(Boolean); const c = j.color || muted;
        return `<path d="M${pts.map((q) => `${n1(q[0])} ${n1(q[1])}`).join('L')}" style="fill:none;stroke:${c};stroke-width:${n1(size * 1.5)};stroke-linejoin:round;stroke-linecap:round;opacity:.13"/>`
          + (j.label ? text(pts[0][0], pts[0][1] - size * 1.25, j.label, { size, color: c, anchor: 'middle', weight: 600 }) : ''); }).join('') + rows.map((r, i) => {
        const y = at(i); const c = r.color || 'var(--fig-ink,#1b1f24)'; const xs = r.items.flatMap((q) => (q.was === undefined ? [q.at, q.from, q.to].filter((v) => v !== undefined) : [q.was])).map(X);
        const say = (q, x) => (q.label ? text(x, y + (q.up ? -size * (0.95 + 1.28 * (String(q.label).split('\n').length - 1)) : size * 1.5), q.label, { size, color: q.color || c, anchor: q.anchor || 'middle', weight: q.plan ? 400 : 600, halo: false }) : '');
        const mark = (q) => { const k = q.color || c; const x = X(q.at);
          const moved = q.was === undefined ? '' : `<circle cx="${n1(X(q.was))}" cy="${n1(y)}" r="${n1(size * 0.3)}" style="fill:var(--fig-paper,#fff);stroke:${k};stroke-width:3;stroke-dasharray:4 5"/>`
            + `<path d="M${n1(X(q.was) + size * 0.5)} ${n1(y)}H${n1(x - size * 0.95)}" style="fill:none;stroke:${k};stroke-width:5;stroke-dasharray:10 8"/><path d="M${n1(x - size * 1)} ${n1(y - size * 0.34)}L${n1(x - size * 0.5)} ${n1(y)}L${n1(x - size * 1)} ${n1(y + size * 0.34)}Z" style="fill:${k}"/>`;
          return `${moved}<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(size * 0.38)}" style="fill:${q.plan ? 'var(--fig-paper,#fff)' : k};stroke:${k};stroke-width:5"/>${say(q, x)}`; };
        const stretch = (q) => { const [a, b] = [X(q.from), X(q.to)]; const k = q.color || c;
          return `<rect x="${n1(a)}" y="${n1(y - size * 0.36)}" width="${n1(b - a)}" height="${n1(size * 0.72)}" rx="4" style="fill:${q.plan ? 'var(--fig-paper,#fff)' : k};stroke:${k};stroke-width:4"/>${say(q, (a + b) / 2)}`; };
        return `<line x1="${n1(Math.min(...xs))}" x2="${n1(Math.max(...xs))}" y1="${n1(y)}" y2="${n1(y)}" style="stroke:${c};stroke-width:4;opacity:.35"/>`
          + r.items.map((q) => (q.at === undefined ? stretch(q) : mark(q))).join('') + text(left - 28, y + size * 0.34, r.label, { size, color: c, anchor: 'end', weight: 700, halo: false });
      }).join('');
    }
    const dots = (rows, { color = 'var(--fig-ink,#1b1f24)', r = 7, opacity = 0.8 } = {}) => rows.map((q, i) => `<circle cx="${n1(X(q[0]))}" cy="${n1(Y(q[1]))}" r="${r}" style="fill:${typeof color === 'function' ? color(q, i) : color};opacity:${opacity}"/>`).join('');
    /** A reference line with its name: a target, an average, a date. The name of an upright line stands at its head, or with at: 'foot' at its foot. */
    function level({ x, y, label = '', color = muted, dash = '8 8', at = 'end' } = {}) {
      const vertical = x !== undefined;
      const [x1, y1, x2, y2] = vertical ? [X(x), top, X(x), bottom] : [left, Y(y), right, Y(y)];
      return `<line x1="${n1(x1)}" x2="${n1(x2)}" y1="${n1(y1)}" y2="${n1(y2)}" style="stroke:${color};stroke-width:2.5;stroke-dasharray:${dash}"/>`
        + (label ? (vertical ? text(x1 + 12, at === 'foot' ? bottom - size * 0.3 : top + size * 0.9, label, { size, color }) : text(at === 'end' ? right : left + 8, y1 - size * 0.45, label, { size, color, anchor: at === 'end' ? 'end' : 'start' })) : '');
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
    function names(list, { x = null, weight = 700, shift = 0 } = {}) {
      const gap = size * 1.25; const at = (x === null ? right : X(x)) + shift;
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
    return { w, h, X, Y, left, right, top, bottom, axes, line, band, area, bars, stack, forecast, lanes, dots, level, zone, gap, note, names, text, svg };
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

  /** A table that is an exhibit: every candidate in the same rows, three cases side by side, reported years next to estimated ones.
   *  cols ['', 'North', { label: 'South', note: 'since 2019', w: 300 }]; rows [[name, cell, …]] or { cells, strong: true } for a total. A cell is a
   *  number or HTML, a rating() too. `pick` marks the column that is chosen and `pickRow` the row (1 is the first after the names); from the column
   *  `from` on, the figures are estimates and are set apart. `names` is the width of the first column. */
  function table({ w = null, cols, rows, size = 30, names = null, pick = null, pickRow = null, from = null, align = 'left' }) {
    const col = cols.map((c) => (c && typeof c === 'object' ? c : { label: c ?? '' }));
    const mark = (i) => [i === pick && 'is-pick', from !== null && i >= from && 'is-est', i === from && 'is-from'].filter(Boolean).join(' ');
    const cell = (c) => (typeof c === 'number' ? plain(c) : c ?? '');
    const wide = col.map((c, i) => c.w ?? (i === 0 ? names : null));
    return `<table class="fig-table" style="font-size:${size}px;${w ? `width:${w}px;` : ''}--fig-align:${align}"><colgroup>${wide.map((v) => `<col${v ? ` style="width:${v}px"` : ''}>`).join('')}</colgroup>`
      + `<thead><tr>${col.map((c, i) => `<th scope="col" class="${mark(i)}">${c.label}${c.note ? `<small>${c.note}</small>` : ''}</th>`).join('')}</tr></thead><tbody>`
      + rows.map((r, k) => { const list = Array.isArray(r) ? r : r.cells; const cls = [!Array.isArray(r) && r.strong && 'is-total', pickRow === k + 1 && 'is-pick'].filter(Boolean).join(' ');
        return `<tr class="${cls}">${list.map((c, i) => (i ? `<td class="${mark(i)}">${cell(c)}</td>` : `<th scope="row">${cell(c)}</th>`)).join('')}</tr>`; }).join('')
      + '</tbody></table>';
  }

  /** Where something stands between two ends, −1 … 1, small enough for a cell of a table: against, neutral, in favour. `labels` writes the ends (and
   *  the middle) under it; in a table they stand once, in the head of the column: rating(null, { labels }). Two candidates are compared best on one
   *  scale: rating([{ at: -0.6, label: '12-inch', color }, { at: 0.6, label: '8-inch' }]) also draws the distance between them. */
  function rating(v, { w = 260, size = 24, labels = null, color = 'var(--bd-accent,#c2452d)' } = {}) {
    const marks = (Array.isArray(v) ? [...v] : v === null || v === undefined ? [] : [{ at: v }]).sort((a, b) => a.at - b.at);
    const r = 13; const X = (t) => r + 3 + ((t + 1) / 2) * (w - 2 * r - 6); const muted = 'var(--fig-muted,#5c6670)';
    const y = marks.length ? 18 + (marks.some((m) => m.label) ? size * 1.15 : 0) : 0; const h = (marks.length ? y + 18 : 4) + (labels ? size * 1.2 : 0);
    const near = marks.length === 2 && X(marks[1].at) - X(marks[0].at) < size * 4;
    const words = labels ? (labels.length === 2 ? [[labels[0], -1], [labels[1], 1]] : [[labels[0], -1], [labels[1], 0], [labels[2], 1]]) : [];
    const rail = (a, b, c, k) => `<line x1="${n1(X(a))}" x2="${n1(X(b))}" y1="${n1(y)}" y2="${n1(y)}" style="stroke:${c};stroke-width:${k};stroke-linecap:round"/>`;
    return `<svg class="fig" width="${w}" height="${n1(h)}" viewBox="0 0 ${w} ${n1(h)}" style="overflow:visible;display:block">`
      + (marks.length ? rail(-1, 1, 'var(--fig-rule,#d5dadf)', 8) + [-1, 0, 1].map((t) => `<line x1="${n1(X(t))}" x2="${n1(X(t))}" y1="${n1(y - 11)}" y2="${n1(y + 11)}" style="stroke:${muted};stroke-width:2.5"/>`).join('') : '')
      + (marks.length === 2 ? rail(marks[0].at, marks[1].at, muted, 8) : '')
      + marks.map((m, i) => `<circle cx="${n1(X(m.at))}" cy="${n1(y)}" r="${r}" style="fill:${m.color || color}"/>${m.label ? text(X(m.at) + (near ? (i ? -r : r) : 0), y - r - size * 0.35, m.label, { size, weight: 600, anchor: near ? (i ? 'start' : 'end') : 'middle', halo: false }) : ''}`).join('')
      + words.map(([t, p]) => text(p < 0 ? 0 : p > 0 ? w : w / 2, h - size * 0.25, t, { size, anchor: p < 0 ? 'start' : p > 0 ? 'end' : 'middle', halo: false, color: muted })).join('') + '</svg>';
  }

  const css = document.createElement('style');
  css.textContent = `:where(.fig-table){border-collapse:collapse;table-layout:fixed;font-variant-numeric:tabular-nums;line-height:1.35;color:var(--fig-ink,#1b1f24)}
:where(.fig-table) :where(th,td){padding:.5em .7em;text-align:var(--fig-align,left);vertical-align:top;font-weight:400;border-bottom:1.5px solid var(--fig-rule,#d5dadf)}
:where(.fig-table) :where(th:first-child){text-align:left;padding-left:0;font-weight:700}
:where(.fig-table) :where(thead th){font-weight:700;vertical-align:bottom;border-bottom:3px solid var(--fig-ink,#1b1f24)}
:where(.fig-table) :where(small){display:block;font-weight:400;font-size:.82em;color:var(--fig-muted,#5c6670)}
:where(.fig-table) :where(.is-from){border-left:3px dashed var(--fig-muted,#5c6670)}
:where(.fig-table) :where(.is-total>*){font-weight:700;border-top:3px solid var(--fig-ink,#1b1f24)}
:where(.fig-table) :where(td.is-pick,tr.is-pick>*){background:color-mix(in srgb,var(--bd-accent,#c2452d) 11%,transparent)}
:where(.fig-table) :where(thead .is-pick){background:color-mix(in srgb,var(--bd-accent,#c2452d) 11%,transparent);color:var(--bd-accent,#c2452d);box-shadow:inset 0 9px 0 var(--bd-accent,#c2452d)}
` + ':where(.fig text){font-family:inherit;font-variant-numeric:tabular-nums}.fig-draw{stroke-dasharray:1;stroke-dashoffset:0}.bd-enter .fig-draw{animation:fig-draw var(--bd-move,.6s) cubic-bezier(.3,.1,.2,1) both;animation-delay:calc(var(--bd-base,0ms) + var(--bd-d,0ms))}@keyframes fig-draw{from{stroke-dashoffset:1}}';
  document.head.appendChild(css);
  window.Beatdeck = Object.assign(window.Beatdeck || {}, { plot, ranking, bridge, table, rating, ticks });
})();
