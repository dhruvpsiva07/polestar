/* ==================================================================
   POLESTAR — interactions

   The page does not scroll. Nav and footer are fixed bars of equal
   height; between them is a stage holding one pane per section.
   Moving between panes takes deliberate input (an accumulated wheel
   delta or a real swipe), is locked while a transition runs, and is
   covered by a themed effect from fx.js.
   ================================================================== */

(function () {
  "use strict";

  var data = window.POLESTAR || POLESTAR;
  var FX = window.POLESTAR_FX;

  var stage      = document.getElementById("stage");
  var seasonSlot = document.getElementById("seasonSlot");
  var dotsEl     = document.getElementById("dots");
  var modal      = document.getElementById("modal");
  var sheet      = modal.querySelector(".modal__sheet");
  var modalBody  = document.getElementById("modalBody");
  var modalTitle = document.getElementById("modalTitle");

  var lastFocused = null;

  /* ------------------------------------------------------------- */
  /* helpers                                                        */
  /* ------------------------------------------------------------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function svg(markup) {
    var wrap = document.createElement("span");
    wrap.innerHTML = markup;
    return wrap.firstElementChild;
  }

  /* An episode is a string, or an object carrying a description
     and a mini-arc id. Everything downstream works on this shape. */
  function normEp(ep) {
    if (typeof ep === "string") ep = { t: ep };
    return {
      t: ep.t || "", d: ep.d || "", m: ep.m || "", date: ep.date || "",
      top: !!ep.top, collab: ep.collab || "", nv: !!ep.nv, num: !!ep.num,
      lost: !!ep.lost
    };
  }

  /* title -> where that episode sits, and its running number */
  var epIndex = {};

  function buildIndex() {
    epIndex = {};
    (data.seasons || []).forEach(function (season) {
      var n = 1;
      (season.arcs || []).forEach(function (arc) {
        (arc.subArcs || []).forEach(function (sub) {
          (sub.episodes || []).forEach(function (raw) {
            var e = normEp(raw);
            var numbered = !e.nv || e.num === true;
            if (e.t && !epIndex[e.t]) {
              epIndex[e.t] = {
                num: numbered ? n : null, title: e.t, desc: e.d,
                season: season.title, arc: arc.title, sub: sub.title
              };
            }
            if (numbered) n++;
          });
        });
      });
    });
  }

  /* Fills a cover that has no photo yet with the p-star mark, for
     seasons that are announced but unshot and arcs not planned out. */
  function fillCover(cover, src, cls) {
    if (src) {
      var img = el("img", cls);
      img.src = src;
      img.alt = "";
      img.decoding = "async";
      cover.appendChild(img);
      return;
    }
    cover.classList.add("is-placeholder");
    var mark = el("img", "cover__mark");
    mark.src = "assets/logo.png";
    mark.alt = "";
    mark.decoding = "async";
    cover.appendChild(mark);
  }

  var ICON_X    = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var ICON_STAR    = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9z"/></svg>';
  var ICON_COLLAB  = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="9" cy="8" r="3.1"/><circle cx="16.6" cy="9" r="2.4"/><path d="M3.4 19.2c0-3.1 2.5-5.1 5.6-5.1s5.6 2 5.6 5.1"/><path d="M16.3 14.4c2.5.2 4.3 2 4.3 4.8"/></svg>';
  var ICON_LOST    = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.2a9.2 9.2 0 1 1 9.2-9.2 7.2 7.2 0 0 1-7.2 7.2 5.3 5.3 0 0 1-5.3-5.3 3.5 3.5 0 0 1 3.5-3.5 2 2 0 0 1 2 2"/></svg>';
  var ICON_NOTVLOG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.8" y="6" width="13.4" height="12" rx="2.4"/><path d="M16.2 10.6l5-2.9v8.6l-5-2.9"/><path d="M3.4 20.6L20.6 3.4"/></svg>';
  var ICON_UP   = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6"/></svg>';

  function prefersReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function countEpisodes(arc) {
    var n = 0;
    (arc.subArcs || []).forEach(function (sa) { n += (sa.episodes || []).length; });
    return n;
  }

  /* ------------------------------------------------------------- */
  /* popover — a small box with an arrow touching its trigger       */
  /* ------------------------------------------------------------- */

  var pop = null, popArrow = null, popBody = null, popFor = null;
  var popAt = 0;

  function buildPop() {
    pop = el("div", "pop");
    pop.setAttribute("role", "tooltip");
    pop.hidden = true;
    popBody = el("div", "pop__body");
    popArrow = el("span", "pop__arrow");
    pop.appendChild(popBody);
    pop.appendChild(popArrow);
    document.body.appendChild(pop);
  }

  var GAP = 9;        /* arrow length — the box just touches the trigger */
  var EDGE = 12;      /* keep the box this far off the screen edges */

  function openPop(trigger, content) {
    if (!pop) buildPop();
    if (popFor === trigger) { closePop(); return; }   /* tap again to close */

    popBody.textContent = "";
    if (typeof content === "string") popBody.textContent = content;
    else popBody.appendChild(content);
    popFor = trigger;
    pop.hidden = false;
    pop.classList.remove("is-above", "is-below", "is-in");
    pop.style.maxWidth = Math.min(300, window.innerWidth - EDGE * 2) + "px";
    /* measure before placing */
    pop.style.left = "0px";
    pop.style.top = "0px";

    var r = trigger.getBoundingClientRect();
    var pw = pop.offsetWidth;
    var ph = pop.offsetHeight;

    /* below unless it would not fit, then above */
    var below = r.bottom + GAP + ph + EDGE <= window.innerHeight;
    if (!below && r.top - GAP - ph - EDGE < 0) below = true;   /* neither fits */

    var top = below ? r.bottom + GAP : r.top - GAP - ph;

    /* centre on the trigger, then pull inside the screen */
    var wanted = r.left + r.width / 2 - pw / 2;
    var left = Math.max(EDGE, Math.min(wanted, window.innerWidth - EDGE - pw));

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
    pop.classList.add(below ? "is-below" : "is-above");

    /* the arrow stays on the trigger even when the box was pulled in */
    var ax = r.left + r.width / 2 - left;
    ax = Math.max(16, Math.min(ax, pw - 16));
    pop.style.setProperty("--arrow-x", Math.round(ax) + "px");

    trigger.setAttribute("aria-expanded", "true");
    popAt = performance.now();
    requestAnimationFrame(function () { pop.classList.add("is-in"); });
  }

  function closePop() {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    pop.classList.remove("is-in");
    if (popFor) popFor.setAttribute("aria-expanded", "false");
    popFor = null;
  }

  /* dismiss on an outside tap, on any scroll, and on resize */
  document.addEventListener("pointerdown", function (e) {
    if (!pop || pop.hidden) return;
    if (pop.contains(e.target) || (popFor && popFor.contains(e.target))) return;
    closePop();
  }, true);

  /* Focusing a part-visible button makes the browser scroll it into
     view, which would otherwise close the popover the tap just
     opened. Ignore scrolls for a moment after opening. */
  document.addEventListener("scroll", function () {
    if (performance.now() - popAt < 250) return;
    closePop();
  }, true);
  window.addEventListener("resize", closePop);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePop();
  });

  /* An episode can be several things at once — Day 77 is a
     favourite and a collab. This is the hierarchy:

        favourite  >  collab  >  not a vlog / lost

     The highest one present sets the row colour, and the icons sit
     after the title in the same order, each keeping its own colour. */
  function epKinds(e) {
    var out = [];
    if (e.top) out.push({ cls: "ep--top", mark: "ep__mark--top", icon: ICON_STAR, label: "Favourite of the sub-arc" });
    if (e.collab) out.push({ cls: "ep--collab", mark: "ep__mark--collab", icon: ICON_COLLAB, label: "Collaboration" });
    if (e.nv) out.push({ cls: "ep--nv", mark: "ep__mark--nv", icon: ICON_NOTVLOG, label: "Not a vlog" });
    if (e.lost) out.push({ cls: "ep--lost", mark: "ep__mark--lost", icon: ICON_LOST, label: "Lost video" });
    return out;
  }

  /* the box for an episode in an arc list */
  function epPopContent(e) {
    var box = el("div", "pc");

    if (e.collab) {
      box.appendChild(el("p", "pc__collab", "Collab W/ " + e.collab));
      box.appendChild(el("hr", "pc__rule"));
    }
    if (e.lost) box.appendChild(el("p", "pc__flag pc__flag--lost", "LOST VIDEO"));
    if (e.nv) box.appendChild(el("p", "pc__flag", "NOT A VLOG"));

    box.appendChild(el("p", "pc__desc", e.d || "Description"));
    box.appendChild(el("span", "pc__date", e.date || "DATE"));
    return box;
  }

  /* turns a title into a button that opens its popover */
  function epButton(cls, label, contentFor, kinds) {
    var b = el("button", cls, label);
    b.type = "button";
    b.setAttribute("aria-expanded", "false");
    (kinds || []).forEach(function (k) {
      var mark = svg(k.icon);
      /* each icon keeps its own colour, so a favourite stays a blue
         star even on a row the collab colour has claimed */
      mark.setAttribute("class", "ep__mark " + k.mark);
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", k.label);
      b.appendChild(mark);
    });
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      openPop(b, contentFor());
    });
    return b;
  }

  /* ------------------------------------------------------------- */
  /* daily top three                                                */
  /* ------------------------------------------------------------- */

  /* Same ranking for everyone all day, a new one at midnight: the
     seed is the local date, so nothing is stored and nothing drifts
     between visitors. */
  function daySeed() {
    var d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickN(list, n, rnd) {
    var pool = list.slice();
    var out = [];
    while (out.length < n && pool.length) {
      out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    }
    return out;
  }

  function renderRanking() {
    var host = document.getElementById("rank");
    if (!host) return;
    host.textContent = "";

    var cats = ((data.rankings || {}).categories || []).filter(function (c) {
      return (c.episodes || []).filter(function (t) { return epIndex[t]; }).length >= 3;
    });
    if (!cats.length) return;

    var rnd = mulberry32(daySeed());
    var cat = cats[Math.floor(rnd() * cats.length)];
    var known = cat.episodes.filter(function (t) { return epIndex[t]; });
    var three = pickN(known, 3, rnd);

    host.appendChild(el("h2", "rank__title", cat.title));

    var list = el("ol", "rank__list");
    three.forEach(function (title, i) {
      var info = epIndex[title];
      var row = el("li", "rank__row");
      row.appendChild(el("span", "rank__n", i + 1));
      row.appendChild(epButton("rank__ep", title, function () {
        return info.season + " · " + info.arc;
      }));
      list.appendChild(row);
    });
    host.appendChild(list);
  }

  /* ------------------------------------------------------------- */
  /* site chrome                                                    */
  /* ------------------------------------------------------------- */

  function renderSite() {
    var s = data.site || {};

    /* the title art slot: the real image once it exists, the mark
       on a dashed plate until then */
    var slot = document.getElementById("titleSlot");
    if (slot) {
      var art = el("img", "titleslot__img");
      art.alt = "Polestar";
      art.decoding = "async";
      if (s.titleImage) {
        art.src = s.titleImage;
      } else {
        slot.classList.add("is-placeholder");
        art.className = "titleslot__mark";
        art.src = "assets/logo.png";
        art.alt = "";
      }
      slot.appendChild(art);
    }


    if (s.instagram) {
      [].forEach.call(document.querySelectorAll('a[href*="instagram.com"]'), function (a) {
        a.href = s.instagram;
      });
    }
  }

  /* ------------------------------------------------------------- */
  /* season panes — display logic B                                 */
  /* ------------------------------------------------------------- */

  function buildSeasonPane(season) {
    var pane = el("section", "pane pane--season");
    pane.id = "section-" + season.id;
    pane.setAttribute("aria-label", "Season " + season.number);

    /* ambient field filling the space around the card */
    var field = el("pre", "ascii");
    field.setAttribute("aria-hidden", "true");
    pane.appendChild(field);

    var inner = el("div", "pane__inner");

    var card = el("button", "card");
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", "Open season " + season.number);
    card.dataset.season = season.id;

    var cover = el("div", "card__cover");
    if (season.coverColor) cover.style.setProperty("--cover", season.coverColor);

    fillCover(cover, season.cover, "card__coverimg");

    /* The season mark is knocked out of a dimmed copy of the photo,
       so the image shows through the glyphs at full brightness.
       Without a cover there is nothing to knock out, so the mark is
       left off entirely and the pill below carries the season. */
    if (season.cover) {
      var big = el("span", "card__big is-knockout", "S" + season.number);
      big.setAttribute("aria-hidden", "true");
      big.style.backgroundImage = "url(" + season.cover + ")";
      cover.appendChild(big);
    }

    card.appendChild(cover);
    card.addEventListener("click", function () { openSeason(season, card); });

    inner.appendChild(card);
    pane.appendChild(inner);

    pane._field = FX.ascii(field, { seed: season.number * 2.4, speed: 0.8 });
    return pane;
  }

  function renderSeasons() {
    seasonSlot.textContent = "";
    (data.seasons || []).forEach(function (season) {
      seasonSlot.appendChild(buildSeasonPane(season));
    });
  }

  /* ------------------------------------------------------------- */
  /* arcs inside the modal                                          */
  /* ------------------------------------------------------------- */

  function buildArc(arc, startNumber) {
    var box = el("div", "arc");
    box.dataset.arc = arc.id;

    var total = countEpisodes(arc);

    var head = el("button", "arc__head");
    head.type = "button";
    head.setAttribute("aria-expanded", "false");

    var cover = el("span", "arc__cover");
    if (arc.coverColor) cover.style.setProperty("--cover", arc.coverColor);

    fillCover(cover, arc.cover, "arc__coverimg");

    var cap = el("span", "arc__caption");
    cap.appendChild(el("span", "arc__title", arc.title));

    cap.appendChild(el("span", "arc__count",
      total + (total === 1 ? " episode" : " episodes")));
    cover.appendChild(cap);

    /* top-centre close pill. A span, not a button — it sits inside
       the head button, which already toggles. */
    var pill = el("span", "arc__closepill");
    pill.setAttribute("aria-hidden", "true");
    pill.appendChild(svg(ICON_X));
    pill.appendChild(el("span", null, "Close"));
    cover.appendChild(pill);

    head.appendChild(cover);
    box.appendChild(head);

    var wrap  = el("div", "arc__wrap");
    var inner = el("div", "arc__inner");
    var pad   = el("div", "arc__pad");

    var n = startNumber;
    (arc.subArcs || []).forEach(function (sa) {
      var panel = el("div", "subarc");
      panel.appendChild(el("span", "subarc__label", sa.title));

      var list = el("ul", "eps");
      var miniId = null;     /* mini-arc currently being collected */
      var target = list;     /* where the next row goes */

      (sa.episodes || []).forEach(function (raw) {
        var e = normEp(raw);

        /* consecutive episodes sharing an id sit in one outlined box */
        if (e.m !== miniId) {
          miniId = e.m;
          if (e.m) {
            var holder = el("li", "mini");
            var sub = el("ul", "eps eps--mini");
            holder.appendChild(sub);
            list.appendChild(holder);
            target = sub;
          } else {
            target = list;
          }
        }

        /* a non-vlog takes no number unless it is forced to */
        var numbered = !e.nv || e.num === true;
        var kinds = epKinds(e);

        var li = el("li", "ep" + (kinds.length ? " " + kinds[0].cls : ""));
        li.appendChild(el("span", "ep__n", numbered ? n : ""));
        li.appendChild(epButton("ep__t", e.t, function () {
          return epPopContent(e);
        }, kinds));
        target.appendChild(li);
        if (numbered) n++;
      });

      panel.appendChild(list);
      pad.appendChild(panel);
    });

    inner.appendChild(pad);
    wrap.appendChild(inner);
    box.appendChild(wrap);

    var foot = el("button", "arc__foot");
    foot.type = "button";
    foot.setAttribute("aria-label", "Close " + arc.title);
    foot.appendChild(svg(ICON_UP));
    foot.appendChild(el("span", null, "Close"));
    box.appendChild(foot);

    head.addEventListener("click", function () { toggleArc(box); });
    foot.addEventListener("click", function () {
      closeArc(box);
      box.scrollIntoView({ block: "nearest", behavior: prefersReduced() ? "auto" : "smooth" });
    });

    return { node: box, next: n };
  }

  function closeArc(box) {
    box.classList.remove("is-open");
    box.querySelector(".arc__head").setAttribute("aria-expanded", "false");
  }

  function toggleArc(box) {
    var willOpen = !box.classList.contains("is-open");
    [].forEach.call(modalBody.querySelectorAll(".arc.is-open"), closeArc);
    if (willOpen) {
      box.classList.add("is-open");
      box.querySelector(".arc__head").setAttribute("aria-expanded", "true");
    }
  }

  /* ------------------------------------------------------------- */
  /* modal                                                          */
  /* ------------------------------------------------------------- */

  function buildSoon(season) {
    var panel = el("div", "soon");
    panel.appendChild(el("p", "soon__title", "COMING SOON"));
    panel.appendChild(el("p", "soon__sub", season.soonNote || "JANUARY 2027"));
    return panel;
  }

  /* The footnote lines live here now, behind the footer info icon.
     Same sheet, same animation, just small and centred. */
  function openInfo(trigger) {
    lastFocused = trigger || document.activeElement;

    modalTitle.textContent = "";
    modalBody.textContent = "";

    var note = el("div", "note");
    ((data.rankings || {}).notes || []).forEach(function (t) {
      note.appendChild(el("p", "note__line", t));
    });
    if ((data.site || {}).lastUpdated) {
      var stamp = "Last Updated " + data.site.lastUpdated;
      if (data.site.build) stamp += "  ·  Build " + data.site.build;
      note.appendChild(el("p", "note__line", stamp));
    }
    modalBody.appendChild(note);

    modal.classList.add("is-mini");
    showModal();
  }

  function showModal() {
    modal.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.add("is-open"); });
    });
    var x = modal.querySelector(".modal__x");
    if (x) x.focus({ preventScroll: true });
  }

  function openSeason(season, trigger) {
    lastFocused = trigger || document.activeElement;

    modalTitle.textContent = season.title;
    modalBody.textContent = "";
    modalBody.scrollTop = 0;

    if (season.status === "soon" || !(season.arcs || []).length) {
      modalBody.appendChild(buildSoon(season));
    } else {
      var arcs = el("div", "arcs");
      var n = 1;
      season.arcs.forEach(function (arc) {
        var built = buildArc(arc, n);
        n = built.next;
        arcs.appendChild(built.node);
      });
      modalBody.appendChild(arcs);
    }

    modal.classList.remove("is-mini");
    showModal();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");

    var done = function () {
      modal.hidden = true;
      modal.classList.remove("is-mini");
      modalBody.textContent = "";
      sheet.removeEventListener("transitionend", done);
    };

    if (prefersReduced()) {
      done();
    } else {
      sheet.addEventListener("transitionend", done);
      setTimeout(function () { if (!modal.hidden) done(); }, 520);
    }

    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  document.addEventListener("focusin", function (e) {
    if (modal.hidden) return;
    if (!sheet.contains(e.target)) {
      var x = modal.querySelector(".modal__x");
      if (x) x.focus({ preventScroll: true });
    }
  });

  /* ------------------------------------------------------------- */
  /* the pager                                                      */
  /* ------------------------------------------------------------- */

  var panes = [];
  var index = 0;
  var locked = false;

  function collectPanes() {
    panes = [].slice.call(stage.querySelectorAll(".pane"));
  }

  /* every boundary uses the film roll */
  function effectFor() { return "film"; }

  function buildDots() {
    dotsEl.textContent = "";
    panes.forEach(function (_, i) {
      var d = el("span", "dot" + (i === index ? " is-on" : ""));
      dotsEl.appendChild(d);
    });
  }

  function syncDots() {
    [].forEach.call(dotsEl.children, function (d, i) {
      d.classList.toggle("is-on", i === index);
    });
  }

  function activate(i, dir) {
    panes.forEach(function (p, j) {
      var on = j === i;
      p.classList.toggle("is-active", on);
      if (p._field) { on ? p._field.start() : p._field.stop(); }
    });

    var pane = panes[i];
    pane.classList.remove("is-in-below", "is-in-above");
    /* force reflow so the entry animation replays */
    void pane.offsetWidth;
    if (dir) pane.classList.add(dir > 0 ? "is-in-below" : "is-in-above");

    index = i;
    syncDots();
  }

  function clearMotion(pane) {
    pane.classList.remove("is-out-up", "is-out-down", "is-in-below", "is-in-above");
  }

  function go(to, instant) {
    if (locked) return;
    to = Math.max(0, Math.min(panes.length - 1, to));
    if (to === index) return;

    var dir = to > index ? 1 : -1;
    locked = true;
    closePop();

    if (instant || prefersReduced()) {
      panes.forEach(clearMotion);
      stage.classList.add("is-fading");
      setTimeout(function () {
        activate(to, 0);
        stage.classList.remove("is-fading");
        locked = false;
      }, prefersReduced() ? 0 : 220);
      return;
    }

    /* the outgoing pane fades as the roll comes in; the incoming one
       fades up and settles as the roll clears */
    var from = panes[index];
    clearMotion(from);
    void from.offsetWidth;
    from.classList.add(dir > 0 ? "is-out-up" : "is-out-down");

    FX.transition(effectFor(), dir, function () {
      activate(to, dir);
    }).then(function () {
      clearMotion(from);
      locked = false;
    });
  }

  /* --- is the header pane mid-scroll? ---------------------------- */

  function scrollerOf(pane) {
    return (pane && pane.querySelector(".hscroll")) || pane;
  }

  function headerAtEdge(dir) {
    var pane = panes[index];
    if (!pane || !pane.classList.contains("pane--header")) return true;
    var sc = scrollerOf(pane);
    if (sc.scrollHeight <= sc.clientHeight + 1) return true;
    return dir > 0
      ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1
      : sc.scrollTop <= 1;
  }

  /* --- wheel: needs accumulated intent, not a nudge -------------- */

  var WHEEL_THRESHOLD = 140;
  var accum = 0;
  var accumAt = 0;

  stage.addEventListener("wheel", function (e) {
    if (!modal.hidden) return;

    var dir = e.deltaY > 0 ? 1 : -1;
    if (!headerAtEdge(dir)) return;        /* let the header scroll first */

    e.preventDefault();
    if (locked) return;

    var now = performance.now();
    if (now - accumAt > 220) accum = 0;    /* decay between gestures */
    accumAt = now;
    accum += e.deltaY;

    if (Math.abs(accum) >= WHEEL_THRESHOLD) {
      go(index + (accum > 0 ? 1 : -1));
      accum = 0;
    }
  }, { passive: false });

  /* --- touch: needs a real swipe --------------------------------- */

  var SWIPE_THRESHOLD = 64;
  var touchY = null;
  var touchT = 0;

  stage.addEventListener("touchstart", function (e) {
    if (!modal.hidden || e.touches.length !== 1) { touchY = null; return; }
    touchY = e.touches[0].clientY;
    touchT = performance.now();
  }, { passive: true });

  stage.addEventListener("touchmove", function (e) {
    if (touchY === null || locked) return;
    var dy = touchY - e.touches[0].clientY;
    var dir = dy > 0 ? 1 : -1;
    if (!headerAtEdge(dir)) return;

    if (Math.abs(dy) >= SWIPE_THRESHOLD) {
      touchY = null;
      go(index + dir);
    }
  }, { passive: true });

  stage.addEventListener("touchend", function () { touchY = null; }, { passive: true });

  /* --- keyboard: always available, and the accessible fallback --- */

  document.addEventListener("keydown", function (e) {
    if (!modal.hidden || locked) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowUp"   || e.key === "PageUp")   { e.preventDefault(); go(index - 1); }
    if (e.key === "Home") { e.preventDefault(); go(0, true); }
    if (e.key === "End")  { e.preventDefault(); go(panes.length - 1); }
  });

  /* --- nav bar: straight back to the header, no effect ----------- */

  var footInfo = document.getElementById("footInfo");
  if (footInfo) {
    footInfo.addEventListener("click", function () { openInfo(footInfo); });
  }

  var navTop = document.getElementById("navTop");
  if (navTop) {
    navTop.addEventListener("click", function () {
      if (!modal.hidden) closeModal();
      if (index === 0) {
        scrollerOf(panes[0]).scrollTo({ top: 0, behavior: prefersReduced() ? "auto" : "smooth" });
      } else {
        go(0, true);
      }
    });
  }

  /* ------------------------------------------------------------- */

  window.addEventListener("resize", function () {
    panes.forEach(function (p) { if (p._field) p._field.relayout(); });
  });

  buildIndex();
  renderSite();
  renderRanking();
  renderSeasons();
  FX.attach(document.getElementById("fx"));
  collectPanes();

  /* the header pane gets the same ambient field as the seasons */
  var headerField = panes[0] && panes[0].querySelector(".ascii");
  if (headerField) panes[0]._field = FX.ascii(headerField, { seed: 0.9, speed: 0.8 });

  buildDots();
  activate(0, 0);
})();
