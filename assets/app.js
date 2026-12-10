/* ==================================================================
   POLESTAR — interactions
   Renders season cards from assets/data.js, opens a season into a
   modal sheet of arcs, and runs the one-open-at-a-time arc accordion.
   ================================================================== */

(function () {
  "use strict";

  var data = window.POLESTAR || POLESTAR;

  var seasonList = document.getElementById("seasonList");
  var modal      = document.getElementById("modal");
  var sheet      = modal.querySelector(".modal__sheet");
  var modalBody  = document.getElementById("modalBody");
  var modalTitle = document.getElementById("modalTitle");
  var modalKick  = document.getElementById("modalKicker");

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

  var ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_CHEV  = '<svg class="arc__chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  var ICON_UP    = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6"/></svg>';

  function countEpisodes(arc) {
    var n = 0;
    (arc.subArcs || []).forEach(function (sa) {
      n += (sa.episodes || []).length;
    });
    return n;
  }

  function countSeasonEpisodes(season) {
    var n = 0;
    (season.arcs || []).forEach(function (arc) { n += countEpisodes(arc); });
    return n;
  }

  /* ------------------------------------------------------------- */
  /* site chrome                                                    */
  /* ------------------------------------------------------------- */

  function renderSite() {
    var s = data.site || {};
    var tagline = document.getElementById("tagline");
    if (tagline && s.tagline) tagline.textContent = s.tagline;

    var stamp = document.getElementById("lastUpdated");
    if (stamp && s.lastUpdated) stamp.textContent = s.lastUpdated;

    var handle = document.getElementById("footHandle");
    if (handle && s.instagramHandle) handle.textContent = s.instagramHandle;

    if (s.instagram) {
      [].forEach.call(document.querySelectorAll('a[href*="instagram.com"]'), function (a) {
        a.href = s.instagram;
      });
    }
  }

  /* ------------------------------------------------------------- */
  /* season cards                                                   */
  /* ------------------------------------------------------------- */

  function buildCard(season) {
    var card = el("button", "card");
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");
    card.dataset.season = season.id;

    /* cover */
    var cover = el("div", "card__cover");
    if (season.coverColor) cover.style.setProperty("--cover", season.coverColor);

    if (season.cover) {
      var img = el("img", "card__coverimg");
      img.src = season.cover;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      cover.appendChild(img);
    }

    cover.appendChild(el("span", "card__num", "Season " + season.number));

    var cap = el("div", "card__caption");
    cap.appendChild(el("h3", "card__title", season.title));
    if (season.blurb) cap.appendChild(el("p", "card__blurb", season.blurb));
    cover.appendChild(cap);

    card.appendChild(cover);

    /* meta row */
    var meta = el("div", "card__meta");
    var soon = season.status === "soon";

    if (soon) {
      meta.appendChild(el("span", "tag-soon", "Coming soon"));
    } else {
      meta.appendChild(el("span", null, (season.arcs || []).length + " arcs"));
      meta.appendChild(el("span", "sep"));
      meta.appendChild(el("span", null, countSeasonEpisodes(season) + " episodes"));
    }
    meta.appendChild(el("span", "sep"));
    meta.appendChild(el("span", null, season.years));

    var cta = el("span", "card__cta", soon ? "Preview" : "Open");
    cta.appendChild(svg(ICON_ARROW));
    meta.appendChild(cta);

    card.appendChild(meta);

    card.addEventListener("click", function () { openSeason(season, card); });
    return card;
  }

  function renderSeasons() {
    seasonList.textContent = "";
    (data.seasons || []).forEach(function (season) {
      seasonList.appendChild(buildCard(season));
    });
  }

  /* ------------------------------------------------------------- */
  /* arcs inside the modal                                          */
  /* ------------------------------------------------------------- */

  function buildArc(arc, startNumber) {
    var box = el("div", "arc");
    box.dataset.arc = arc.id;

    var total = countEpisodes(arc);

    /* --- top boundary: opens, and closes again when open --------- */
    var head = el("button", "arc__head");
    head.type = "button";
    head.setAttribute("aria-expanded", "false");
    head.appendChild(el("span", "arc__title", arc.title));

    var count = el("span", "arc__count", total + (total === 1 ? " ep" : " eps"));
    count.appendChild(svg(ICON_CHEV));
    head.appendChild(count);
    box.appendChild(head);

    /* --- animated body ------------------------------------------ */
    var wrap  = el("div", "arc__wrap");
    var inner = el("div", "arc__inner");
    var pad   = el("div", "arc__pad");

    var n = startNumber;
    (arc.subArcs || []).forEach(function (sa) {
      var panel = el("div", "subarc");
      panel.appendChild(el("span", "subarc__label", sa.title));

      var list = el("ul", "eps");
      (sa.episodes || []).forEach(function (title) {
        var li = el("li", "ep");
        li.appendChild(el("span", "ep__n", n));
        li.appendChild(el("span", "ep__t", title));
        list.appendChild(li);
        n++;
      });
      panel.appendChild(list);
      pad.appendChild(panel);
    });

    inner.appendChild(pad);
    wrap.appendChild(inner);
    box.appendChild(wrap);

    /* --- bottom boundary: closes -------------------------------- */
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

  function prefersReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function closeArc(box) {
    box.classList.remove("is-open");
    box.querySelector(".arc__head").setAttribute("aria-expanded", "false");
  }

  function toggleArc(box) {
    var willOpen = !box.classList.contains("is-open");

    /* one open at a time */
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
    panel.appendChild(el("p", "soon__sub", season.blurb || "Arcs and episodes land here once the season starts."));
    return panel;
  }

  function openSeason(season, trigger) {
    lastFocused = trigger || document.activeElement;

    modalKick.textContent = "Season " + season.number + " · " + season.years;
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

    modal.hidden = false;
    document.body.classList.add("is-locked");
    /* next frame so the transition runs */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.add("is-open"); });
    });

    var x = modal.querySelector(".modal__x");
    if (x) x.focus({ preventScroll: true });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("is-locked");

    var done = function () {
      modal.hidden = true;
      modalBody.textContent = "";
      sheet.removeEventListener("transitionend", done);
    };

    if (prefersReduced()) {
      done();
    } else {
      sheet.addEventListener("transitionend", done);
      setTimeout(function () { if (!modal.hidden) done(); }, 420);
    }

    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* keep tab focus inside the sheet while it is open */
  document.addEventListener("focusin", function (e) {
    if (modal.hidden) return;
    if (!sheet.contains(e.target)) {
      var x = modal.querySelector(".modal__x");
      if (x) x.focus({ preventScroll: true });
    }
  });

  /* ------------------------------------------------------------- */

  renderSite();
  renderSeasons();
})();
