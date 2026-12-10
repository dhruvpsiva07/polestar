/* ==================================================================
   POLESTAR — transition effects and ambient fields

   Two things live here:

   1. FX.transition(name, dir, onMidpoint)
      Draws a full-stage effect on one canvas and resolves when done.
      The pane swap happens at the midpoint, when the canvas is fully
      opaque, so the swap itself is never seen.

        "film" — header <-> season 1. A film strip advancing, moving
                 in discrete sprocket steps rather than smoothly,
                 for the start-of-the-series feel.
        "warp" — season 1 <-> season 2. Stars streaking outward, for
                 travelling forward into the year ahead.

   2. FX.ascii(el, opts)
      Fills a <pre> with a slow drifting character field. Runs at
      12fps, only while its pane is on screen.
   ================================================================== */

window.POLESTAR_FX = (function () {
  "use strict";

  var BG = "#0A0B10";

  function reduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ease out cubic */
  function outCubic(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------------------------------------------------------------
     canvas plumbing
     --------------------------------------------------------------- */

  var cv, ctx, W = 0, H = 0, dpr = 1;

  function attach(canvas) {
    cv = canvas;
    ctx = cv.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!cv) return;
    var r = cv.parentNode.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------------------------------------------------------------
     effect: film strip
     --------------------------------------------------------------- */

  var STEPS = 14;         /* sprocket advances across the whole move */
  var MECH = 0.20;        /* how much of the motion is stepped vs smooth */
  var HOLE_PITCH = 44;
  var FRAME_PITCH = 132;

  function inOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function drawFilm(p, dir) {
    ctx.clearRect(0, 0, W, H);

    /* The strip is a finite length that rolls fully across and off.
       It is 1.8 stage-heights tall, so it starts just off one edge,
       covers the stage at the midpoint, and clears the far edge at
       the end — the roll-in and roll-out are both visible. */
    var SH = H * 1.8;
    var travel = H + SH;

    var e = inOutCubic(p);

    /* a hint of sprocket advance blended over the smooth motion,
       rather than the whole move being quantised */
    var stepped = Math.round(e * STEPS) / STEPS;
    var ee = e * (1 - MECH) + stepped * MECH;

    var withinStep = Math.abs(e * STEPS - Math.round(e * STEPS));
    var jitter = (1 - withinStep * 2) * 0.7;

    /* going down: the strip travels upward, and vice versa */
    var top = dir > 0
      ? H - ee * travel + jitter
      : -SH + ee * travel - jitter;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, W, SH);
    ctx.clip();

    ctx.fillStyle = "#07080C";
    ctx.fillRect(0, top, W, SH);

    /* frame dividers */
    ctx.strokeStyle = "rgba(255,255,255,.07)";
    ctx.lineWidth = 2;
    for (var fy = top; fy < top + SH; fy += FRAME_PITCH) {
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.lineTo(W, fy);
      ctx.stroke();
    }

    /* sprocket holes down both edges */
    var hw = 11, hh = 15, inset = 11;
    ctx.fillStyle = "rgba(235,240,250,.80)";
    for (var hy = top + 8; hy < top + SH; hy += HOLE_PITCH) {
      roundRect(inset, hy, hw, hh, 3);
      ctx.fill();
      roundRect(W - inset - hw, hy, hw, hh, 3);
      ctx.fill();
    }

    /* grain, so the strip does not read as flat vector art */
    ctx.fillStyle = "rgba(255,255,255,.028)";
    for (var i = 0; i < 26; i++) {
      ctx.fillRect(Math.random() * W, top + Math.random() * SH, 1.5, 1.5);
    }

    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------------------------------------------------------------
     effect: star warp
     --------------------------------------------------------------- */

  var stars = null;

  function makeStars() {
    stars = [];
    for (var i = 0; i < 150; i++) {
      stars.push({
        a: Math.random() * Math.PI * 2,
        d: 0.06 + Math.random() * 0.5,
        w: 0.7 + Math.random() * 1.6,
        hue: Math.random() < 0.22 ? "#F0B86E" : "#CFE6FA"
      });
    }
  }

  function drawWarp(p, dir) {
    if (!stars) makeStars();

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    var cx = W / 2, cy = H / 2;
    var reach = Math.sqrt(W * W + H * H) * 0.62;

    /* going down = pushing outward; going up = pulling back in */
    var t = dir > 0 ? p : 1 - p;
    var grow = outCubic(t) * 3.1 + 0.18;
    var prev = outCubic(clamp(t - 0.085, 0, 1)) * 3.1 + 0.18;

    /* brightest through the middle of the move */
    var energy = Math.sin(Math.PI * p);

    ctx.lineCap = "round";
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var r1 = s.d * prev * reach;
      var r2 = s.d * grow * reach;
      var ca = Math.cos(s.a), sa = Math.sin(s.a);

      ctx.strokeStyle = s.hue;
      ctx.globalAlpha = clamp(energy * 0.9, 0, 1);
      ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.moveTo(cx + ca * r1, cy + sa * r1);
      ctx.lineTo(cx + ca * r2, cy + sa * r2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* core glow */
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.5);
    g.addColorStop(0, "rgba(206,230,250," + (energy * 0.5).toFixed(3) + ")");
    g.addColorStop(1, "rgba(206,230,250,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* opaque right at the midpoint so the pane swap is hidden */
    var cover = clamp(1 - Math.abs(p - 0.5) / 0.17, 0, 1);
    if (cover > 0) {
      ctx.fillStyle = BG;
      ctx.globalAlpha = cover;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------------------------------------------------------------
     runner
     --------------------------------------------------------------- */

  /* "warp" is no longer wired to any boundary — the film roll covers
     every transition now. Kept here so it can be put back later. */
  var DURATION = { film: 950, warp: 1150 };

  function transition(name, dir, onMidpoint) {
    return new Promise(function (resolve) {
      if (!cv || reduced()) {
        if (onMidpoint) onMidpoint();
        resolve();
        return;
      }

      resize();
      var draw = name === "warp" ? drawWarp : drawFilm;
      var dur = DURATION[name] || 1200;
      var start = performance.now();
      var swapped = false;

      cv.classList.add("is-live");

      function frame(now) {
        var p = clamp((now - start) / dur, 0, 1);
        draw(p, dir);

        if (!swapped && p >= 0.5) {
          swapped = true;
          if (onMidpoint) onMidpoint();
        }

        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          cv.classList.remove("is-live");
          resolve();
        }
      }

      requestAnimationFrame(frame);
    });
  }

  /* ---------------------------------------------------------------
     ambient ASCII field
     --------------------------------------------------------------- */

  var RAMP = " .,:;~=+*oO#%@";
  var FPS = 12;

  function ascii(el, opts) {
    opts = opts || {};
    var seed = opts.seed || 0;
    var speed = opts.speed || 1;

    var cols = 0, rows = 0, raf = 0, last = 0, running = false;
    var measure = document.createElement("canvas").getContext("2d");

    function layout() {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      var cs = window.getComputedStyle(el);
      measure.font = cs.fontSize + " " + cs.fontFamily;
      var cw = measure.measureText("M").width || 7;
      var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.15;
      cols = Math.max(8, Math.ceil(r.width / cw) + 1);
      rows = Math.max(6, Math.ceil(r.height / lh) + 1);
      return true;
    }

    function render(t) {
      var out = [];
      for (var y = 0; y < rows; y++) {
        var line = "";
        for (var x = 0; x < cols; x++) {
          var v =
            Math.sin(x * 0.22 + t * 0.7 + seed) +
            Math.sin(y * 0.33 - t * 0.5 + seed * 1.7) +
            Math.sin((x + y) * 0.16 + t * 0.33);
          var n = (v + 3) / 6;                 /* 0..1 */
          n = Math.pow(n, 2.1);                /* keep it mostly sparse */
          line += RAMP[Math.min(RAMP.length - 1, Math.floor(n * RAMP.length))];
        }
        out.push(line);
      }
      el.textContent = out.join("\n");
    }

    function loop(now) {
      if (!running) return;
      if (now - last > 1000 / FPS) {
        last = now;
        render((now / 1000) * speed);
      }
      raf = requestAnimationFrame(loop);
    }

    return {
      start: function () {
        if (running || reduced()) {
          if (reduced() && layout()) render(0);   /* one static frame */
          return;
        }
        if (!layout()) return;
        running = true;
        raf = requestAnimationFrame(loop);
      },
      stop: function () {
        running = false;
        cancelAnimationFrame(raf);
      },
      relayout: layout
    };
  }

  return { attach: attach, resize: resize, transition: transition, ascii: ascii };
})();
