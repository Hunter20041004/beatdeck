/*!
 * Beatdeck stage runtime v2.2 — persistent-cast engine + window.__beatdeck v1.0 contract.
 * MIT License. Copy this file next to your deck (or inline it); bundle-share.mjs inlines it automatically.
 *
 * The idea: one stage, one cast. Actors live inside #world for the whole talk. Each beat only
 * declares where every actor stands (x, y, scale, rotation, opacity, classes, size); the browser
 * tweens them there from wherever they were. Text lives on a separate layer and is keyed, so a
 * line that does not change stays put and numbers roll on from their previous value.
 */
(function () {
  'use strict';

  const W = 1920;
  const H = 1080;
  const params = new URLSearchParams(location.search);
  const MODE = { still: params.has('still'), video: params.has('video'), bare: params.has('bare') };
  const LIVE = !MODE.still && !MODE.video && !MODE.bare;

  const BASE_CSS = `
:root{--bd-ease:cubic-bezier(.16,1,.3,1);--bd-move:.6s;--bd-fade:.15s;--bd-cam:.7s;--bd-accent:#E8452C;--bd-paper:#FFFFFF;--bd-ink:#15171A;--bd-chrome-font:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang TC","Noto Sans TC",sans-serif}
html,body{margin:0;height:100%;overflow:hidden;background:var(--bd-viewport,#0E0F11)}
#viewport{position:fixed;inset:0;overflow:hidden}
#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:center center;overflow:hidden;background:var(--bd-paper);color:var(--bd-ink);transition:background-color .2s ease}
#world{position:absolute;left:0;top:0;width:1px;height:1px;transform-origin:0 0;transition:transform var(--bd-cam) var(--bd-ease);will-change:transform}
.cast{position:absolute;left:0;top:0;opacity:var(--bd-o,0);
  transform:translate(var(--bd-x,960px),var(--bd-y,540px)) translate(-50%,-50%) rotate(var(--bd-r,0deg)) scale(var(--bd-s,1));
  transition:transform var(--bd-move) var(--bd-ease) var(--bd-d,0ms),opacity var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),
    width var(--bd-move) var(--bd-ease) var(--bd-d,0ms),height var(--bd-move) var(--bd-ease) var(--bd-d,0ms),
    border-radius var(--bd-move) var(--bd-ease) var(--bd-d,0ms),background-color var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),
    color var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),border-color var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),
    box-shadow var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),filter var(--bd-fade) var(--bd-ease) var(--bd-d,0ms),
    clip-path var(--bd-move) var(--bd-ease) var(--bd-d,0ms);
  will-change:transform,opacity}
/* What leaves is out of the way at once, or it ghosts over the new page. What leaves by going somewhere is seen going. */
.cast.bd-off{--bd-fade:.15s}
.cast.bd-away{--bd-fade:var(--bd-move)}
#bd-text,#bd-text-out{position:absolute;inset:0;pointer-events:none}
.bd-tx [data-goto]{pointer-events:auto;cursor:pointer}
.bd-tx :is([data-set],[data-bind],[data-run],button,input,select,label){pointer-events:auto}
[data-set],[data-run]{cursor:pointer}
#bd-text-out *,.cast.bd-off,.cast.bd-off *{pointer-events:none!important}
.bd-tx.bd-live *{animation:none!important}
.bd-slider{display:grid;grid-template-columns:1fr auto;align-items:end;column-gap:24px;font-weight:700;font-size:38px;line-height:1.25;touch-action:manipulation}
.bd-slider output{font-size:2.2em;line-height:1;font-weight:800;font-variant-numeric:tabular-nums}
.bd-slider input{-webkit-appearance:none;appearance:none;color:inherit;grid-column:1/-1;width:100%;height:84px;margin:0;background:none;cursor:grab;touch-action:none}
.bd-slider input::-webkit-slider-runnable-track{height:16px;border-radius:8px;background:linear-gradient(90deg,currentColor var(--bd-at,50%),color-mix(in srgb,currentColor 20%,transparent) var(--bd-at,50%))}
.bd-slider input::-moz-range-track{height:16px;border-radius:8px;background:color-mix(in srgb,currentColor 20%,transparent)}
.bd-slider input::-moz-range-progress{height:16px;border-radius:8px;background:currentColor}
.bd-slider input::-webkit-slider-thumb{-webkit-appearance:none;width:64px;height:64px;margin-top:-24px;border-radius:50%;background:var(--bd-accent,var(--bd-paper));border:7px solid currentColor;box-sizing:border-box}
.bd-slider input::-moz-range-thumb{width:64px;height:64px;border-radius:50%;background:var(--bd-accent,var(--bd-paper));border:7px solid currentColor;box-sizing:border-box}
.bd-slider small{grid-column:1/-1;display:flex;justify-content:space-between;font-size:28px;font-weight:500;opacity:.72}
.bd-choices{display:inline-flex}
.bd-choices button{font:inherit;font-weight:700;font-size:34px;line-height:1.3;color:inherit;background:none;border:3px solid currentColor;margin-left:-3px;padding:12px 28px;min-height:72px;cursor:pointer;white-space:nowrap}
.bd-choices button:first-child{margin-left:0;border-radius:14px 0 0 14px}
.bd-choices button:last-child{border-radius:0 14px 14px 0}
.bd-choices button:only-child{border-radius:14px}
.bd-choices button[aria-pressed=true]{background:var(--bd-ink);color:var(--bd-paper);border-color:var(--bd-ink)}
:is([data-set],[data-bind],[data-run]):focus-visible{outline:6px solid var(--bd-accent);outline-offset:4px}
.bd-tx{position:absolute;transition:left var(--bd-move) var(--bd-ease),top var(--bd-move) var(--bd-ease),opacity var(--bd-fade) ease}
/* Text stands in its place at once, whole: it does not slide, and it does not come line by line. */
.bd-tx.bd-enter{animation:bd-fade var(--bd-fade) ease both;animation-delay:calc(var(--bd-base,0ms) + var(--bd-d,0ms))}
.bd-tx.bd-swap{animation:bd-fade var(--bd-fade) ease both;animation-delay:var(--bd-base,0ms)}
#bd-text-out>.bd-tx{animation:bd-out .15s var(--bd-ease) both}
#bd-text-out>.bd-tx *{animation:none!important}
.bd-ln{display:block}
.bd-ln.bd-up{overflow:hidden;padding-bottom:.06em}
.bd-ln.bd-up>span{display:block;animation:bd-mask var(--bd-move) var(--bd-ease) both;animation-delay:calc(var(--bd-base,0ms) + var(--bd-d,0ms) + var(--bd-ld,0ms))}
@keyframes bd-fade{from{opacity:0}}
@keyframes bd-mask{from{transform:translateY(105%)}}
@keyframes bd-out{to{opacity:0}}
#stage.bd-snap,#stage.bd-snap .cast,.cast.bd-place,#stage.bd-snap #world,#stage.bd-snap .bd-tx{transition:none!important}
#bd-veil{position:absolute;inset:0;background:var(--bd-paper);opacity:0;pointer-events:none;transition:opacity .2s ease;z-index:50}
#bd-veil.on{opacity:1;transition-duration:.18s}
#bd-progress{position:absolute;left:0;bottom:0;width:100%;height:4px;background:var(--bd-accent);transform-origin:left;transform:scaleX(0);transition:transform var(--bd-move) var(--bd-ease);z-index:40}
#subtitle{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);max-width:1500px;padding:14px 28px;border-radius:10px;background:rgba(10,10,12,.78);color:#fff;font:500 34px/1.45 var(--bd-chrome-font);text-align:center;display:none;z-index:45}
#subtitle.on{display:block}
#cam-safe{position:absolute;right:0;bottom:0;width:400px;height:300px;border:3px dashed var(--bd-accent);background:rgba(232,69,44,.08);display:none;z-index:46;box-sizing:border-box}
#cam-safe.on{display:block}
#cam-safe::after{content:"camera";position:absolute;left:14px;top:10px;font:600 18px var(--bd-chrome-font);color:var(--bd-accent);letter-spacing:.08em;text-transform:uppercase}
#hud{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);font:13px var(--bd-chrome-font);color:#cfd2d8;background:rgba(14,15,17,.82);padding:7px 14px;border-radius:999px;opacity:0;transition:opacity .6s;z-index:60;pointer-events:none;white-space:nowrap}
#hud.on{opacity:1}
#notes{position:fixed;right:0;top:0;bottom:0;width:min(440px,40vw);background:#121316;color:#e8e9ec;font:16px/1.6 var(--bd-chrome-font);padding:26px 28px;box-sizing:border-box;transform:translateX(100%);transition:transform .35s var(--bd-ease);z-index:70;overflow:auto}
#notes.on{transform:none}
#notes .bd-meta{font-size:13px;color:#9aa0aa;letter-spacing:.04em}
#notes .bd-say{font-size:21px;line-height:1.6;margin-top:14px}
#notes .bd-note{font-size:15px;color:#b8bcc4;margin-top:18px;border-top:1px solid #2a2c31;padding-top:14px}
#notes .bd-next{font-size:14px;color:#80868f;margin-top:18px}
#bd-blank{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .4s;z-index:80}
#bd-blank.on{opacity:1}
#bd-turn{position:fixed;left:50%;bottom:9vh;transform:translateX(-50%);font:15px/1.4 var(--bd-chrome-font);color:#e8e9ec;pointer-events:none;display:none;z-index:60}
@media (orientation:portrait) and (pointer:coarse){#bd-turn{display:block}}
#bd-sheets{display:none}
@page{size:A4 landscape;margin:10mm}
@media print{
  html,body{height:auto!important;overflow:visible!important;background:#fff!important}
  /* No size, but still there and not hidden: gradients and clip paths are found by id in the original, and a hidden clip path
     clips everything away. Contained, or the stage's own width makes the browser shrink every sheet. */
  body>*:not(#bd-sheets){position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;min-width:0!important;min-height:0!important;padding:0!important;border:0!important;box-shadow:none!important;overflow:hidden!important;contain:strict!important}
  #bd-sheets{display:block}
  .bd-paper{height:188mm;display:flex;align-items:center;justify-content:center;break-inside:avoid;break-after:page}
  .bd-paper:last-child{break-after:auto}
  .bd-sheet{position:relative;flex:none;width:1920px;height:1080px;overflow:hidden;background:var(--bd-paper);color:var(--bd-ink);zoom:.545;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .bd-sheet *{transition:none!important;animation:none!important}
}
body.still *,body.still *::before,body.still *::after{transition:none!important;animation:none!important}
body.still #hud,body.still #notes,body.still #cam-safe,body.still #subtitle,body.still #bd-progress,body.still #bd-blank,
body.video #hud,body.video #notes,body.video #cam-safe,body.video #bd-blank,body.video #bd-progress,
body.bare #hud,body.bare #notes,body.bare #cam-safe,body.bare #subtitle,body.bare #bd-progress,body.bare #bd-blank{display:none!important}
`;

  const $ = (sel, root = document) => root.querySelector(sel);
  const make = (tag, attrs = {}, parent) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  /** How long a move takes for this element (--bd-move), so figures and numbers keep the pace of the actors around them. */
  const moveMs = (el) => {
    const v = getComputedStyle(el).getPropertyValue('--bd-move').trim();
    const ms = parseFloat(v) * (/ms$/.test(v) ? 1 : 1000);
    return Number.isFinite(ms) ? ms : 600;
  };

  function injectBaseCss() {
    if (document.getElementById('beatdeck-base')) return;
    const style = document.createElement('style');
    style.id = 'beatdeck-base';
    style.textContent = BASE_CSS;
    document.head.insertBefore(style, document.head.firstChild);
  }

  /** Create `n` children inside `container` (an element or selector) and mark it as a cast group. */
  function spawn(container, n, className = '') {
    const host = typeof container === 'string' ? $(container) : container;
    if (!host) throw new Error(`Beatdeck.spawn: container not found: ${container}`);
    if (!host.dataset.group) throw new Error('Beatdeck.spawn: container needs data-group="name"');
    for (let i = 0; i < n; i += 1) make('div', className ? { class: className } : {}, host);
    return host;
  }

  /**
   * A headline set line by line. The lines stand there together. With a `step` (ms) they rise out of a mask one after
   * another instead, for the rare headline whose order is the point.
   */
  function lines(list, delay = 0, step = 0) {
    const arr = Array.isArray(list) ? list : String(list).split(/<br\s*\/?>/i);
    const up = delay > 0 || step > 0;
    return arr.map((t, k) => `<span class="bd-ln${up ? ' bd-up' : ''}"><span${up ? ` style="--bd-ld:${delay + k * step}ms"` : ''}>${t}</span></span>`).join('');
  }

  /** A number. New on the page, it stands there at once; already showing (same text key), it rolls on from what it said. `from` makes it roll in. */
  function count(to, opts = {}) {
    const dec = opts.dec ?? 0;
    const attrs = [`data-count="${to}"`, `data-dec="${dec}"`];
    if (opts.from !== undefined) attrs.push(`data-from="${opts.from}"`);
    if (opts.plain) attrs.push('data-plain="1"');
    return `<span ${attrs.join(' ')}>${format(to, dec, opts.plain)}</span>`;
  }

  function format(v, dec, plain) {
    const n = Number(v);
    if (plain) return n.toFixed(dec);
    return n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  const attr = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const decimals = (step) => (String(step).split('.')[1] || '').length;
  /** A slider for one of the page's `values`. `low` and `high` name its two ends. A range of years prints 2005, not 2,005. */
  function slider({ name, label, min, max, step = 1, unit = '', low = '', high = '', plain = min >= 1000 && max < 3000 }) {
    return `<label class="bd-slider"><span>${label}</span><output data-out="${attr(name)}" data-dec="${decimals(step)}" data-unit="${attr(unit)}"${plain ? ' data-plain="1"' : ''}></output>`
      + `<input type="range" data-bind="${attr(name)}" min="${min}" max="${max}" step="${step}" aria-label="${attr(String(label).replace(/<[^>]*>/g, ''))}">${low || high ? `<small><span>${low}</span><span>${high}</span></small>` : ''}</label>`;
  }
  /** Two to five answers side by side, for one of the page's `values`: options [[value, 'words'], …]. */
  function choices({ name, options, label = '' }) {
    return `<span class="bd-choices" role="group"${label ? ` aria-label="${attr(label)}"` : ''}>${options.map(([v, words]) => `<button type="button" data-set="${attr(name)}=${attr(v)}">${words}</button>`).join('')}</span>`;
  }

  const figures = new Map(); // actor id -> draw(numbers, element, values)
  /**
   * A picture drawn from numbers. `draw(s, el)` returns markup (or updates `el` itself); a beat names the numbers in the
   * actor's `draw: {…}` and the runtime moves them there from wherever they were: a radius grows, a cursor runs along the
   * time axis, a line bends, a scale changes. Call it before Beatdeck.stage(). On a page people can operate, `draw` in
   * the beat may be a function of the page's values, and they also arrive here as the third argument.
   */
  function figure(id, draw) { figures.set(id, draw); }
  const mix = (a, b, p) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * p
    : Array.isArray(a) && Array.isArray(b) && a.length === b.length ? b.map((v, i) => mix(a[i], v, p)) : b);

  function stage(config) {
    if (!config || !Array.isArray(config.beats) || config.beats.length === 0) {
      throw new Error('Beatdeck.stage: config.beats must be a non-empty array');
    }
    injectBaseCss();
    if (MODE.still) document.body.classList.add('still');
    if (MODE.video) document.body.classList.add('video');
    if (MODE.bare) document.body.classList.add('bare');

    const stageEl = $('#stage');
    if (!stageEl) throw new Error('Beatdeck.stage: #stage not found');
    let viewport = $('#viewport');
    if (!viewport) {
      viewport = make('div', { id: 'viewport' });
      stageEl.parentNode.insertBefore(viewport, stageEl);
      viewport.appendChild(stageEl);
    }
    const world = $('#world') || make('div', { id: 'world' }, stageEl);
    const textOut = $('#bd-text-out') || make('div', { id: 'bd-text-out' }, stageEl);
    const textLayer = $('#bd-text') || make('div', { id: 'bd-text' }, stageEl);
    const veil = make('div', { id: 'bd-veil' }, stageEl);
    const progress = make('div', { id: 'bd-progress' }, stageEl);
    const subtitle = $('#subtitle') || make('div', { id: 'subtitle' }, stageEl);
    const camSafe = $('#cam-safe') || make('div', { id: 'cam-safe' }, stageEl);
    const hud = make('div', { id: 'hud' }, document.body);

    const notes = make('aside', { id: 'notes' }, document.body);
    const blank = make('div', { id: 'bd-blank' }, document.body);

    const beats = config.beats;
    const meta = Object.assign({ title: document.title || 'Beatdeck', width: W, height: H, speechRate: 3.6 }, config.meta || {});
    const zh = /^zh/i.test(meta.lang || document.documentElement.lang || '');
    const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
    // A reader needs to know how to turn the page; a speaker also gets the keys for notes, camera box and blank screen.
    hud.textContent = touch ? (zh ? '左右滑動，或點畫面兩側翻頁' : 'Swipe, or tap either side to turn the page')
      : meta.format === 'read' ? (zh ? '→ 下一頁　← 上一頁　F 全螢幕' : '→ next   ← back   F fullscreen')
        : zh ? '→ 下一頁　← 上一頁　F 全螢幕　P 講稿視窗　N 講稿　C 鏡頭框　B 黑畫面'
          : '→ / Space next   ← back   F fullscreen   P speaker window   N notes on stage   C camera box   B blank';
    if (LIVE) make('div', { id: 'bd-turn', 'aria-hidden': 'true' }, document.body).textContent = zh ? '手機轉成橫向，字會大一倍' : 'Turn your phone sideways for the full page';

    // ---------- cast registry ----------
    const actors = new Map(); // id -> element
    const groups = new Map(); // group name -> [ids]
    world.querySelectorAll('[data-cast]').forEach((el) => {
      el.classList.add('cast');
      actors.set(el.dataset.cast, el);
    });
    world.querySelectorAll('[data-group]').forEach((host) => {
      const name = host.dataset.group;
      const ids = [];
      Array.from(host.children).forEach((el, i) => {
        const id = `${name}.${i}`;
        el.classList.add('cast');
        el.dataset.member = id;
        actors.set(id, el);
        ids.push(id);
      });
      groups.set(name, ids);
    });

    const own = new WeakMap(); // classes the author wrote in HTML; the engine never removes these
    actors.forEach((el) => own.set(el, new Set(el.classList)));

    const initialOf = (el) => ({
      x: Number(el.dataset.x ?? W / 2),
      y: Number(el.dataset.y ?? H / 2),
      s: 1, r: 0, o: 0, cls: '', d: 0, w: null, h: null, vars: {}, draw: {}, seen: false,
    });
    // data-stay: once on stage, an actor holds its last state when a beat doesn't mention it
    // (protagonists, props a character has collected). It still exits on an explicit null.
    const stays = (id) => {
      const el = actors.get(id);
      if (el.hasAttribute('data-stay')) return true;
      const host = el.parentElement && el.parentElement.closest('[data-group]');
      return Boolean(el.dataset.member && host && host.hasAttribute('data-stay'));
    };
    const RESERVED = new Set(['--bd-x', '--bd-y', '--bd-s', '--bd-r', '--bd-o', '--bd-d']);
    const mergeVars = (prev, next) => {
      if (!next) return prev;
      const out = { ...prev };
      for (const [k, v] of Object.entries(next)) {
        if (RESERVED.has(k)) { console.error(`Beatdeck: vars cannot set the engine's own "${k}"; use the state field instead`); continue; }
        if (v === null) delete out[k]; else out[k] = String(v);
      }
      return out;
    };

    // `cast` may be a function of the page's values; group functions get them as their third argument.
    const castOf = (beat, values) => (typeof beat.cast === 'function' ? beat.cast(values) : beat.cast) || {};
    function specFor(beat, id, cast, values) {
      if (Object.prototype.hasOwnProperty.call(cast, id)) return cast[id];
      const dot = id.lastIndexOf('.');
      if (dot > 0) {
        const name = id.slice(0, dot);
        const fn = beat.groups && beat.groups[name];
        if (typeof fn === 'function') {
          const i = Number(id.slice(dot + 1));
          return fn(i, groups.get(name).length, values); // undefined = not mentioned this beat; null = exit
        }
      }
      return undefined;
    }

    function keeps(beat, id) {
      if (beat.keep === true) return true;
      if (!Array.isArray(beat.keep)) return false;
      const dot = id.lastIndexOf('.');
      return beat.keep.includes(id) || (dot > 0 && beat.keep.includes(id.slice(0, dot)));
    }

    figures.forEach((_, id) => { if (!actors.has(id)) console.error(`Beatdeck: figure "${id}" has no actor (add <div data-cast="${id}"> to #world)`); });
    // Validate beat specs once: unknown actor or group names are authoring bugs.
    beats.forEach((b, i) => {
      Object.keys(castOf(b, b.values || {})).forEach((id) => {
        if (!actors.has(id)) console.error(`Beatdeck: beat ${i + 1} sets unknown actor "${id}"`);
      });
      Object.keys(b.groups || {}).forEach((g) => {
        if (!groups.has(g)) console.error(`Beatdeck: beat ${i + 1} sets unknown group "${g}"`);
      });
      (b.text || []).forEach((t) => {
        for (const [, id] of String((t && (typeof t.html === 'function' ? t.html(b.values || {}) : t.html)) || '').matchAll(/data-goto="([^"]*)"/g)) {
          if (!beats.some((x) => x.id === id)) console.error(`Beatdeck: beat ${i + 1} links to unknown beat "${id}"`);
        }
      });
    });

    // ---------- values: what people can change on the page that is showing ----------
    let live = {}; // starts from the beat's `values` every time the page is entered
    let liveOn = -1;
    const valuesOf = (k) => (k === liveOn ? live : beats[k].values || {});
    const drawOf = (st, k) => (typeof st.draw === 'function' ? st.draw(valuesOf(k)) : st.draw);
    const htmlOf = (t) => (typeof t.html === 'function' ? t.html(live) : t.html);

    /** Fold beats 0..n so any beat resolves to the same state no matter how we got there. */
    function resolve(n) {
      let prev = new Map();
      actors.forEach((el, id) => prev.set(id, initialOf(el)));
      for (let k = 0; k <= n; k += 1) {
        const b = beats[k];
        const next = new Map();
        const values = valuesOf(k);
        const cast = castOf(b, values);
        actors.forEach((el, id) => {
          const pv = { ...prev.get(id), seen: prev.get(id).seen || prev.get(id).o > 0, from: undefined, over: undefined, stays: false };
          const st = specFor(b, id, cast, values);
          if (st === null) {
            next.set(id, { ...pv, o: 0, d: 0, stays: true }); // explicit exit, even when the group is kept
          } else if (st) {
            next.set(id, {
              x: st.x ?? pv.x, y: st.y ?? pv.y,
              // w/h carry over when omitted (or undefined); pass null to return to the CSS size.
              w: st.w !== undefined ? st.w : pv.w, h: st.h !== undefined ? st.h : pv.h,
              s: st.s ?? 1, r: st.r ?? 0, o: st.o ?? 1, cls: st.cls ?? '', d: st.d ?? 0,
              vars: mergeVars(pv.vars, st.vars), // CSS custom properties carry over; null removes one
              draw: { ...pv.draw, ...drawOf(st, k) }, from: st.from, over: st.over, seen: pv.seen, // a figure's numbers carry over too
            });
          } else if (keeps(b, id) || stays(id)) {
            next.set(id, { ...pv, d: 0 });
          } else {
            next.set(id, { ...pv, o: 0, d: 0, stays: true }); // exit in place; re-enters from here later
          }
        });
        prev = next;
      }
      return prev;
    }

    const applied = new WeakMap(); // el -> classes the engine added
    const appliedVars = new WeakMap(); // el -> CSS custom properties the engine set
    function applyActor(el, st, was) {
      el.style.setProperty('--bd-x', `${st.x}px`);
      el.style.setProperty('--bd-y', `${st.y}px`);
      el.style.setProperty('--bd-s', String(st.s));
      el.style.setProperty('--bd-r', `${st.r}deg`);
      el.style.setProperty('--bd-o', String(st.o));
      const gone = !(st.o > 0.01);
      el.classList.toggle('bd-off', gone); // what cannot be seen cannot be clicked
      const travels = () => ['x', 'y', 'w', 'h'].some((k) => Math.abs((st[k] ?? 0) - (was[k] ?? 0)) > 1) || Math.abs(st.s - was.s) > 0.01;
      el.classList.toggle('bd-away', Boolean(gone && !instant && was && was.o > 0.01 && travels())); // leaving by going somewhere
      el.style.setProperty('--bd-d', `${st.d}ms`);
      const prevVars = appliedVars.get(el) || {};
      Object.keys(prevVars).forEach((k) => { if (!(k in st.vars)) el.style.removeProperty(k); });
      Object.entries(st.vars).forEach(([k, v]) => el.style.setProperty(k, v));
      appliedVars.set(el, st.vars);
      el.style.width = st.w != null ? `${st.w}px` : '';
      el.style.height = st.h != null ? `${st.h}px` : '';
      const want = String(st.cls || '').split(/\s+/).filter(Boolean);
      const had = applied.get(el) || [];
      const mine = own.get(el);
      had.forEach((c) => { if (!want.includes(c) && !(mine && mine.has(c))) el.classList.remove(c); });
      want.forEach((c) => el.classList.add(c));
      applied.set(el, want);
    }

    function camOf(b) {
      const c = b.cam || [W / 2, H / 2, 1];
      const [x, y, z] = Array.isArray(c) ? c : [c.x ?? W / 2, c.y ?? H / 2, c.z ?? 1];
      return `translate(${W / 2}px,${H / 2}px) scale(${z}) translate(${-x}px,${-y}px)`;
    }

    // ---------- figures: the numbers on screen now, and the run that is moving them ----------
    const shown = new Map();
    const running = new Map();
    let pressing = false; // while a mark is held down its figure waits, or the press would lose the mark it began on
    function drawFigure(id, numbers) {
      shown.set(id, numbers);
      const el = actors.get(id);
      if (pressing && el.querySelector('[data-set]')) return;
      const markup = figures.get(id)(numbers, el, live);
      if (typeof markup !== 'string') return;
      el.innerHTML = markup;
      if (/data-bind=/.test(markup)) console.error(`Beatdeck: figure "${id}" draws its own slider or input, which is replaced while it is being used; put it in the text layer`);
      if (/data-(set|out)=/.test(markup)) reflect(el);
    }
    function moveFigure(id, st, forward, wasHidden, { speed = 1 } = {}) {
      cancelAnimationFrame(running.get(id));
      const now = shown.get(id);
      const to = st.draw;
      const entersMoving = forward && Boolean(st.from);
      if (instant || MODE.still || ((!now || wasHidden) && !entersMoving)) { drawFigure(id, to); return; }
      const timed = forward && st.over > 0; // `over` seconds at an even pace: a process running to scale
      const clock = timed && entersMoving; // with a start named, only what `from` names runs; the rest is as this page says at once
      const start = { ...(!now || wasHidden || clock ? to : now), ...(entersMoving ? st.from : null) };
      if (JSON.stringify(start) === JSON.stringify(to)) { if (!now || wasHidden || clock) drawFigure(id, to); return; }
      const ms = timed ? (st.over * 1000) / speed : moveMs(actors.get(id));
      const t0 = performance.now();
      const step = () => {
        const t = ms > 0 ? clamp((performance.now() - t0) / ms, 0, 1) : 1;
        const p = timed ? t : expoOut(t);
        drawFigure(id, Object.fromEntries(Object.entries(to).map(([k, v]) => [k, start[k] === undefined ? v : mix(start[k], v, p)])));
        if (t < 1 || pressing) running.set(id, requestAnimationFrame(step));
      };
      step();
    }

    /**
     * Somebody moved a control. Figures glide to their new numbers (at once while a slider is being dragged), a figure
     * that runs for a while starts again, and text that depends on the values is written anew where it stands.
     */
    function change(next, { dragging = false, rerun = false, speed = 1 } = {}) {
      const known = beats[cur].values || {};
      const wanted = {};
      Object.entries(next).forEach(([k, v]) => {
        if (!(k in known)) { console.error(`Beatdeck: a control on beat ${cur + 1} sets "${k}", which is not one of its values`); return; }
        wanted[k] = typeof known[k] === 'number' ? Number(v) : typeof known[k] === 'boolean' ? v === true || v === 'true' : String(v);
      });
      const same = Object.keys(wanted).every((k) => live[k] === wanted[k]);
      if (same && !rerun) return;
      live = { ...live, ...wanted };
      const states = resolve(cur);
      const hidden = placeHidden(states);
      states.forEach((st, id) => {
        const was = onStage.get(id);
        if (['x', 'y', 's', 'r', 'o', 'w', 'h', 'cls'].some((k) => was[k] !== st[k]) || JSON.stringify(was.vars) !== JSON.stringify(st.vars)) {
          applyActor(actors.get(id), st, was);
        }
        onStage.set(id, st);
        if (!figures.has(id) || !(st.o > 0)) return;
        if (hidden.has(id)) { drawFigure(id, st.draw); return; }
        const timed = st.over > 0;
        if (timed) { moveFigure(id, st, true, false, { speed }); return; }
        if (dragging) { cancelAnimationFrame(running.get(id)); drawFigure(id, st.draw); return; }
        if (JSON.stringify(shown.get(id)) === JSON.stringify(st.draw)) drawFigure(id, st.draw); // only the values differ
        else moveFigure(id, st, false, false);
      });
      (beats[cur].text || []).forEach((t, i) => {
        if (!t || typeof t.html !== 'function') return;
        const el = Array.from(textLayer.children).find((q) => q.dataset.k === String(t.k || `_${i}`));
        const html = t.html(live);
        if (!el || el.dataset.h === hash({ html }) || el.contains(document.activeElement)) return;
        el.classList.add('bd-live');
        el.innerHTML = html;
        el.dataset.h = hash({ html });
      });
      reflect();
    }
    /** Controls show the values: pressed buttons, slider positions, numbers beside them. */
    function reflect(root = stageEl) {
      root.querySelectorAll('[data-set]').forEach((el) => {
        if (el.closest('.bd-off,#bd-text-out')) return;
        const on = pairsOf(el).every(([k, v]) => String(live[k]) === v);
        if (el instanceof HTMLElement) el.setAttribute('aria-pressed', String(on));
        el.classList.toggle('is-on', on);
      });
      root.querySelectorAll('[data-bind]').forEach((el) => {
        const v = live[el.dataset.bind];
        if (v === undefined || el.closest('.bd-off,#bd-text-out')) return;
        if (el.type === 'checkbox') el.checked = Boolean(v); else if (el.value !== String(v)) el.value = String(v);
        if (el.type === 'range') el.style.setProperty('--bd-at', `${((v - el.min) / (el.max - el.min)) * 100}%`);
      });
      root.querySelectorAll('[data-out]').forEach((el) => {
        const v = live[el.dataset.out];
        if (v !== undefined && !el.closest('.bd-off,#bd-text-out')) el.textContent = `${typeof v === 'number' ? format(v, Number(el.dataset.dec || 0), Boolean(el.dataset.plain)) : v}${el.dataset.unit || ''}`;
      });
    }
    const pairsOf = (el) => el.dataset.set.split(';').filter(Boolean).map((q) => { const i = q.indexOf('='); return [q.slice(0, i).trim(), q.slice(i + 1).trim()]; });

    let instant = false; // inside snap(): everything lands at once
    const onStage = new Map(); // id -> the state it was last given
    // A hidden actor appears where it now belongs. Only one that has never been on stage and was given a start
    // (data-x / data-y) travels in from it.
    function placeHidden(states) {
      const hidden = new Set();
      const placed = [];
      states.forEach((st, id) => {
        const was = onStage.get(id);
        if (was && was.o > 0) return;
        hidden.add(id);
        const el = actors.get(id);
        if (instant || !(st.o > 0) || (!st.seen && (el.dataset.x !== undefined || el.dataset.y !== undefined))) return;
        el.classList.add('bd-place');
        applyActor(el, { ...st, o: 0 });
        placed.push(el);
      });
      if (placed.length) { void stageEl.offsetWidth; placed.forEach((el) => el.classList.remove('bd-place')); }
      return hidden;
    }
    function applyWorld(n, forward = false) {
      const states = resolve(n);
      const hidden = placeHidden(states);
      states.forEach((st, id) => {
        const was = onStage.get(id);
        if (st.stays && was && was.o > 0 && !instant) st = { ...was, o: 0, d: 0 };
        applyActor(actors.get(id), st, was);
        if (figures.has(id) && st.o > 0) moveFigure(id, st, forward, hidden.has(id));
        onStage.set(id, st);
      });
      world.style.transform = camOf(beats[n]);
      // A beat may name its ground; the deck styles [data-ground=paper] and [data-ground=…]. Leaving text keeps the old one.
      textOut.dataset.ground = stageEl.dataset.ground || 'paper';
      stageEl.dataset.ground = beats[n].ground || 'paper';
    }

    function snap(fn) {
      stageEl.classList.add('bd-snap');
      instant = true;
      fn();
      instant = false;
      void stageEl.offsetWidth;
      stageEl.classList.remove('bd-snap');
    }

    // ---------- intra-beat timeline (rare: most motion should be actors moving) ----------
    let timers = [];
    let rafs = [];
    function clearTimeline() {
      timers.forEach(clearTimeout);
      rafs.forEach(cancelAnimationFrame);
      timers = [];
      rafs = [];
    }
    function at(ms, fn, { liveOnly = false } = {}) {
      if (MODE.still) { if (!liveOnly) fn(); return; }
      if (ms <= 0) { fn(); return; }
      timers.push(setTimeout(fn, ms));
    }
    function animateValue(ms, onFrame, { liveOnly = false, ease = expoOut } = {}) {
      if (MODE.still) { if (!liveOnly) onFrame(1); return; }
      // Read performance.now() each frame instead of the rAF timestamp: under the recorder's
      // CDP Animation.setPlaybackRate the rAF timestamp follows a differently-scaled timeline.
      const t0 = performance.now();
      const tick = () => {
        const t = ms > 0 ? clamp((performance.now() - t0) / ms, 0, 1) : 1;
        onFrame(ease(t));
        if (t < 1) rafs.push(requestAnimationFrame(tick));
      };
      rafs.push(requestAnimationFrame(tick));
    }

    // ---------- keyed text layer ----------
    function hash(item) { return `${item.html.length}:${item.html}`; }
    // The same markup with every counter blanked out: equal shapes mean only numbers changed.
    const shape = (h) => String(h || '').replace(/^\d+:/, '')
      .replace(/(<span[^>]*data-count=")[^"]*("[^>]*>)[^<]*(<\/span>)/g, '$1#$2#$3');
    // A number that is new on the page stands there at once; one that was showing rolls on, in step with the actors.
    function rollCounters(host, previousValues, delay) {
      const ms = moveMs(host);
      host.querySelectorAll('[data-count]').forEach((el, idx) => {
        const to = Number(el.dataset.count);
        const dec = Number(el.dataset.dec || 0);
        const plain = Boolean(el.dataset.plain);
        const from = el.dataset.from !== undefined ? Number(el.dataset.from) : previousValues[idx];
        if (MODE.still || !Number.isFinite(from) || from === to) { el.textContent = format(to, dec, plain); return; }
        el.textContent = format(from, dec, plain);
        at(delay, () => animateValue(ms, (p) => { el.textContent = format(from + (to - from) * p, dec, plain); }));
      });
    }
    const readCounters = (el) => Array.from(el.querySelectorAll('[data-count]')).map((c) => Number(c.textContent.replace(/,/g, '')));

    let clearOutTimer = null;
    function renderText(b) {
      const seen = new Set();
      const items = (b.text || [])
        .map((t, i) => (t ? { ...t, html: htmlOf(t), k: t.k || `_${i}` } : null))
        .filter((t) => {
          if (!t) return false;
          if (seen.has(t.k)) { console.error(`Beatdeck: duplicate text key "${t.k}" in one beat (only the first is used)`); return false; }
          seen.add(t.k);
          return true;
        });
      const existing = new Map();
      Array.from(textLayer.children).forEach((el) => {
        if (existing.has(el.dataset.k)) el.remove(); // stray duplicate from an older render
        else existing.set(el.dataset.k, el);
      });
      const wanted = new Set(items.map((t) => t.k));

      if (!MODE.still) {
        clearTimeout(clearOutTimer);
        textOut.innerHTML = '';
      }
      let exits = 0;
      existing.forEach((el, k) => {
        if (wanted.has(k)) return;
        if (MODE.still) { el.remove(); return; }
        el.classList.remove('bd-enter', 'bd-swap');
        textOut.appendChild(el);
        exits += 1;
      });
      if (!MODE.still && exits) clearOutTimer = setTimeout(() => { textOut.innerHTML = ''; }, 300);
      const base = exits && !MODE.still ? 80 : 0; // the old words are gone before the new ones can be read
      textLayer.style.setProperty('--bd-base', `${base}ms`);

      items.forEach((t) => {
        const style = `${t.at || ''};--bd-d:${t.d || 0}ms`;
        const cls = `bd-tx${t.cls ? ` ${t.cls}` : ''}`;
        const h = hash(t);
        let el = existing.get(t.k);
        if (el && wanted.has(t.k)) {
          el.setAttribute('style', style);
          if (el.dataset.h === h) {
            el.className = `${cls} bd-stay`;
            // A roll from the previous beat may have been cancelled mid-way: settle it.
            el.querySelectorAll('[data-count]').forEach((c) => {
              c.textContent = format(Number(c.dataset.count), Number(c.dataset.dec || 0), Boolean(c.dataset.plain));
            });
            return;
          }
          const prevValues = readCounters(el);
          if (shape(el.dataset.h) === shape(h)) {
            // Only the numbers changed: keep the block still and roll each number on from its value.
            const probe = document.createElement('div');
            probe.innerHTML = t.html;
            const targets = Array.from(probe.querySelectorAll('[data-count]'));
            el.querySelectorAll('[data-count]').forEach((c, idx) => {
              const nt = targets[idx];
              if (!nt) return;
              c.dataset.count = nt.dataset.count;
              c.dataset.dec = nt.dataset.dec || '0';
            });
            el.className = `${cls} bd-stay`;
            el.dataset.h = h;
            rollCounters(el, prevValues, 0);
            return;
          }
          el.className = cls; // drop old animation class so the swap animation restarts
          void el.offsetWidth;
          el.className = `${cls} bd-swap`;
          el.innerHTML = t.html;
          el.dataset.h = h;
          rollCounters(el, prevValues, base);
          return;
        }
        el = make('div', { class: `${cls} bd-enter`, style, 'data-k': t.k }, textLayer);
        el.innerHTML = t.html;
        el.dataset.h = h;
        rollCounters(el, [], base + (t.d || 0));
      });
    }

    // ---------- chrome ----------
    const estimate = (b) => {
      if (typeof b.duration === 'number') return b.duration;
      const s = String(b.say || '');
      // Same counting as estimateBeatSeconds() in scripts/lib/browser.mjs, so notes and script.md agree.
      const cjkRe = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff]/g;
      let cjk = (s.match(cjkRe) || []).length;
      let rest = s.replace(cjkRe, ' ');
      if (cjk) { cjk += (rest.match(/\d/g) || []).length; rest = rest.replace(/\d+(?:[.,]\d+)*/g, ' '); } // 1951 is four syllables in Chinese
      const words = (rest.match(/[A-Za-z0-9]+(?:[._'-][A-Za-z0-9]+)*/g) || []).length;
      if (!s.trim()) return 1.5;
      return Math.max(1.5, cjk / (meta.speechRate || 3.6) + words / 2.5);
    };
    function renderNotes(n) {
      const b = beats[n];
      const nx = beats[n + 1];
      const esc = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
      notes.innerHTML = `<div class="bd-meta">${n + 1} / ${beats.length}${b.chapter ? ` · ${esc(b.chapter)}` : ''} · ~${estimate(b).toFixed(1)}s</div>`
        + `<div class="bd-say">${esc(b.say) || '<em>(no line)</em>'}</div>`
        + (b.note ? `<div class="bd-note">${esc(b.note)}</div>` : '')
        + (nx ? `<div class="bd-next">Next: ${esc(nx.say).slice(0, 90)}</div>` : '');
      if (speaker && !speaker.closed) speaker.document.getElementById('now').innerHTML = notes.innerHTML;
    }

    // ---------- speaker window (P): the notes on your own screen, nothing extra on the projector ----------
    let speaker = null;
    let startedAt = 0;
    function openSpeaker(onKey) {
      if (speaker && !speaker.closed) { speaker.focus(); return; }
      speaker = window.open('', 'beatdeck-speaker', 'width=900,height=620');
      if (!speaker) { notes.classList.add('on'); return; } // pop-up blocked: use the drawer instead
      const doc = speaker.document;
      doc.title = `${meta.title || document.title} · notes`;
      doc.body.innerHTML = '<div id="clock"></div><div id="now"></div>';
      const css = doc.createElement('style');
      css.textContent = 'body{margin:0;padding:28px 36px;background:#15171A;color:#F3F1EC;font:28px/1.6 -apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif}'
        + '#clock{font-size:22px;color:#9AA0A8;font-variant-numeric:tabular-nums}.bd-meta,.bd-next{font-size:20px;color:#9AA0A8;margin:14px 0}.bd-note{font-size:22px;color:#F0C27A;margin-top:18px}';
      doc.head.appendChild(css);
      speaker.addEventListener('keydown', onKey);
      startedAt = startedAt || Date.now();
      const tick = () => {
        if (!speaker || speaker.closed) return;
        const t = Math.floor((Date.now() - startedAt) / 1000);
        doc.getElementById('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}${meta.targetMinutes ? ` / ${meta.targetMinutes}:00` : ''}`;
        setTimeout(tick, 500);
      };
      tick();
      renderNotes(cur);
    }

    // Put every actor at its declared starting point (data-x / data-y), hidden, before the first beat.
    snap(() => actors.forEach((el) => applyActor(el, initialOf(el))));

    // ---------- render ----------
    let cur = -1;
    function render(index) {
      const n = clamp(Math.round(Number(index) || 0), 0, beats.length - 1);
      const b = beats[n];
      clearTimeline();
      const first = cur < 0;
      const forward = first || n === cur + 1;
      live = { ...(b.values || {}) };
      liveOn = n;
      const finish = () => {
        renderText(b);
        reflect();
        if (typeof b.enter === 'function') {
          b.enter({ at, animateValue, isStill: MODE.still, index: n, beat: b, actor: (id) => actors.get(id), stage: stageEl });
        }
      };
      const doWorld = () => {
        if (first && !MODE.still) {
          // Give actors somewhere to come from: settle the previous beat silently, then move.
          snap(() => { if (n > 0) applyWorld(n - 1); });
        }
        if (MODE.still) snap(() => applyWorld(n));
        else applyWorld(n, forward);
      };
      if (b.cut && !MODE.still && !first) {
        veil.classList.add('on');
        at(200, () => {
          snap(() => applyWorld(n));
          finish();
          // Behind the veil the old captions are already gone: drop their exit animation and the
          // exit delay, so nothing from the previous chapter ghosts back in as the veil lifts.
          clearTimeout(clearOutTimer);
          textOut.innerHTML = '';
          textLayer.style.setProperty('--bd-base', '0ms');
          veil.classList.remove('on');
        });
      } else {
        veil.classList.remove('on'); // a quick click during a previous cut must not leave the veil up
        doWorld();
        finish();
      }
      const talk = beats.filter((x) => !x.appendix).length; // the appendix is not part of the way to go
      progress.style.transform = `scaleX(${talk > 1 ? Math.min(1, n / (talk - 1)) : 1})`;
      renderNotes(n);
      cur = n;
      reflect();
      if (LIVE) {
        const q = new URLSearchParams(location.search);
        q.set('p', String(n + 1));
        try {
          history.replaceState(null, '', `${location.pathname}?${q.toString()}${location.hash}`);
        } catch (err) {
          // Opaque origins (data: URLs, sandboxed iframes) and Safari's rate limit can refuse this; navigation still works.
        }
      }
    }

    function setSubtitle(text) {
      subtitle.textContent = text || '';
      subtitle.classList.toggle('on', Boolean(text) && !MODE.still && !MODE.bare);
    }

    function fit() {
      const k = Math.min(innerWidth / W, innerHeight / H);
      stageEl.style.transform = `translate(-50%,-50%) scale(${k})`;
    }
    addEventListener('resize', fit);
    fit();

    // ---------- live controls ----------
    const CONTROL = '[data-set],[data-bind],[data-run]';
    if (LIVE) {
      const next = () => { if (cur < beats.length - 1) render(cur + 1); };
      const prev = () => { if (cur > 0) render(cur - 1); };
      // Ignore the first click only when the presenter comes back to a window they had left
      // (alt-tab, another app): that click is meant to focus, not to advance. A page that was
      // never left (fresh load, an embedded preview being clicked into) advances on the first click.
      let focusAt = -Infinity;
      let wasAway = false;
      addEventListener('blur', () => { wasAway = true; });
      document.addEventListener('visibilitychange', () => { if (document.hidden) wasAway = true; });
      const comeBack = () => { if (wasAway) { focusAt = performance.now(); wasAway = false; } };
      addEventListener('focus', comeBack);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) comeBack(); });
      const onKey = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target;
        const k = e.key;
        if (k === 'Escape' && t && t.closest && t.closest(CONTROL)) { t.blur(); return; } // back to turning pages
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if ((k === 'Enter' || k === ' ') && t && t.closest && t.closest('button,a')) return; // presses the button
        if (['ArrowRight', ' ', 'PageDown', 'ArrowDown', 'Enter'].includes(k)) { e.preventDefault(); if (!e.repeat) next(); }
        else if (['ArrowLeft', 'PageUp', 'Backspace', 'ArrowUp'].includes(k)) { e.preventDefault(); if (!e.repeat) prev(); }
        else if (k === 'Home') render(0);
        else if (k === 'End') render(beats.length - 1);
        else if (k === 'f' || k === 'F') {
          if (document.fullscreenElement) document.exitFullscreen();
          else document.documentElement.requestFullscreen?.();
        } else if (k === 'p' || k === 'P') openSpeaker(onKey);
        else if (k === 'n' || k === 'N') notes.classList.toggle('on');
        else if (k === 'c' || k === 'C') camSafe.classList.toggle('on');
        else if (k === 'b' || k === 'B' || k === '.') blank.classList.toggle('on');
      };
      addEventListener('keydown', onKey);
      const controls = () => Array.from(stageEl.querySelectorAll(CONTROL)).filter((el) => !el.closest('.bd-off,#bd-text-out'));
      const nearControl = (x, y) => controls().some((el) => { const r = el.getBoundingClientRect(); return x > r.left - 44 && x < r.right + 44 && y > r.top - 44 && y < r.bottom + 44; });
      stageEl.addEventListener('pointerdown', (e) => { pressing = Boolean(e.target.closest('.cast [data-set]')); });
      ['pointerup', 'pointercancel'].forEach((k) => addEventListener(k, () => setTimeout(() => { pressing = false; })));
      stageEl.addEventListener('input', (e) => {
        const el = e.target.closest('[data-bind]');
        if (el) change({ [el.dataset.bind]: el.type === 'checkbox' ? el.checked : el.value }, { dragging: el.type === 'range' });
      });
      stageEl.addEventListener('pointerup', (e) => { const el = e.target.closest('input[type=range][data-bind]'); if (el) el.blur(); });
      viewport.addEventListener('click', (e) => {
        if (performance.now() - focusAt < 350) return; // first click after switching back to the window
        const link = e.target.closest('[data-goto]'); // contents page, "back to contents", "see page 12"
        if (link) { const to = beats.findIndex((b) => b.id === link.dataset.goto); if (to >= 0) render(to); return; }
        const control = e.target.closest('[data-set],[data-run]');
        pressing = false; // the press has arrived; its figure may be drawn again
        if (control) {
          if (control.dataset.set) change(Object.fromEntries(pairsOf(control)));
          if (control.dataset.run !== undefined) change({}, { rerun: true, speed: Number(control.dataset.run) || 1 });
          if (e.detail && control.blur) control.blur(); // after a mouse or finger the arrow keys turn pages again
          return;
        }
        if (e.target.closest('a,button,input,textarea,select,label,[data-no-advance]')) return;
        if (beats[cur].values && nearControl(e.clientX, e.clientY)) return; // a near miss is not "next page"
        if (e.clientX < innerWidth * 0.25) prev(); else next();
      });
      // Swipe to turn the page, unless the reader has zoomed in.
      let from = null;
      addEventListener('touchstart', (e) => { from = e.touches.length === 1 && !(e.target.closest && e.target.closest(CONTROL)) && !(window.visualViewport && window.visualViewport.scale > 1.05) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
      addEventListener('touchend', (e) => {
        if (!from) return;
        const [dx, dy] = [e.changedTouches[0].clientX - from[0], e.changedTouches[0].clientY - from[1]];
        from = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) { if (dx < 0) next(); else prev(); }
      }, { passive: true });
      hud.classList.add('on');
      setTimeout(() => hud.classList.remove('on'), 3500);

      // The browser's own Print: every page settled, one sheet of paper each.
      const sheets = make('div', { id: 'bd-sheets' }, document.body);
      addEventListener('beforeprint', () => {
        const here = cur;
        MODE.still = true;
        sheets.innerHTML = '';
        beats.forEach((b, i) => {
          if (b.pdfSkip) return;
          render(i);
          const sheet = make('div', { class: `bd-sheet ${stageEl.className}`, 'data-ground': stageEl.dataset.ground, style: `font-family:${getComputedStyle(stageEl).fontFamily.replace(/"/g, "'")}` }, make('div', { class: 'bd-paper' }, sheets));
          [world, textLayer].forEach((layer) => {
            const copy = layer.cloneNode(true);
            copy.style.cssText = layer === world ? `position:absolute;left:0;top:0;width:1px;height:1px;transform-origin:0 0;transform:${world.style.transform}` : 'position:absolute;inset:0';
            sheet.appendChild(copy);
            const drawn = layer.querySelectorAll('canvas');
            copy.querySelectorAll('canvas').forEach((c, k) => { if (drawn[k].width && drawn[k].height) c.getContext('2d').drawImage(drawn[k], 0, 0); });
          });
        });
        MODE.still = false;
        render(here);
      });
      addEventListener('afterprint', () => { sheets.innerHTML = ''; });
    }

    const api = {
      version: '1.0',
      meta,
      list: () => beats.map((b, index) => ({
        index, id: b.id, chapter: b.chapter, speaker: b.speaker, say: b.say || '',
        duration: b.duration, note: b.note, pdfSkip: Boolean(b.pdfSkip), cut: Boolean(b.cut), appendix: Boolean(b.appendix),
        runs: Math.max(0, ...Object.values(castOf(b, b.values || {})).map((st) => (st && st.over) || 0)), // seconds a figure on this beat keeps running
        values: b.values ? { ...b.values } : null, // what people can change on this page
      })),
      values: () => ({ ...live }),
      set: (next) => { const was = instant; instant = true; change(next, { dragging: true }); instant = was; }, // lands at once
      /** Every setting the controls on this page can reach: both ends of a slider, each answer of a choice. */
      reach: () => {
        const out = new Map();
        const add = (label, set) => out.set(JSON.stringify(set), { label, set });
        stageEl.querySelectorAll(CONTROL).forEach((el) => {
          if (el.closest('.bd-off,#bd-text-out')) return;
          if (el.dataset.set) { const set = Object.fromEntries(pairsOf(el)); add(el.dataset.set, set); return; }
          const name = el.dataset.bind;
          if (!name) return;
          if (el.type === 'range' || el.type === 'number') ['min', 'max'].forEach((k) => { if (el[k] !== '') add(`${name}=${el[k]}`, { [name]: el[k] }); });
          else if (el.type === 'checkbox') [true, false].forEach((v) => add(`${name}=${v}`, { [name]: v }));
          else if (el.tagName === 'SELECT') Array.from(el.options).forEach((o) => add(`${name}=${o.value}`, { [name]: o.value }));
        });
        return Array.from(out.values());
      },
      current: () => cur,
      goTo: (i) => render(i),
      setSubtitle,
    };
    window.__beatdeck = api;

    const initial = clamp((parseInt(params.get('p') || '1', 10) || 1) - 1, 0, beats.length - 1);
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      render(initial);
      requestAnimationFrame(() => { document.body.dataset.ready = '1'; });
    });
    return api;
  }

  window.Beatdeck = Object.assign(window.Beatdeck || {}, { version: '2.2', stage, spawn, lines, count, figure, slider, choices });
})();
