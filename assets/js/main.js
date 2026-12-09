/* Gazelle Sports: plain JavaScript, no libraries.
   Answers and booking details travel between pages in the URL, so the site
   runs from a double-clicked file with no server. The prototype collects no
   personal information and sends no data anywhere. Saved shoes stay in the
   visitor's own browser (localStorage). */
(function () {
  "use strict";

  var DATA = window.GS_DATA;
  var params = new URLSearchParams(window.location.search);
  var ANSWER_KEYS = ["run", "color", "gait", "cushion", "toe"];
  var MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function answersQuery(extra) {
    var out = new URLSearchParams();
    ANSWER_KEYS.forEach(function (key) {
      if (params.get(key)) out.set(key, params.get(key));
    });
    Object.keys(extra || {}).forEach(function (key) {
      if (extra[key]) out.set(key, extra[key]);
    });
    var text = out.toString();
    return text ? "?" + text : "";
  }

  function findShoe(id) {
    return DATA.shoes.filter(function (s) { return s.id === id; })[0] || null;
  }

  /* Saved items: shoe ids, newest first, kept in this browser. If the browser
     blocks storage, they last until the page is closed. */
  var memorySaved = [];
  var storageOk = true;
  function getSaved() {
    if (storageOk) {
      try {
        var raw = window.localStorage.getItem("gs-saved");
        return (raw ? JSON.parse(raw) : []).filter(function (id) { return !!findShoe(id); });
      } catch (e) { storageOk = false; }
    }
    return memorySaved.slice();
  }
  function setSaved(list) {
    memorySaved = list.slice();
    if (storageOk) {
      try { window.localStorage.setItem("gs-saved", JSON.stringify(list)); } catch (e) { storageOk = false; }
    }
  }
  function isSaved(id) { return getSaved().indexOf(id) > -1; }
  // Returns true when the shoe is saved after the click.
  function toggleSaved(id) {
    var list = getSaved();
    var at = list.indexOf(id);
    if (at > -1) list.splice(at, 1);
    else list.unshift(id);
    setSaved(list);
    return at === -1;
  }

  // The heart on a card. Pressed means the shoe is on the Saved Items page.
  function makeHeart(shoe, onToggle) {
    var button = el("button", "heart-btn");
    button.type = "button";
    button.setAttribute("aria-label", "Save " + shoe.brand + " " + shoe.name + " to saved items");
    button.setAttribute("aria-pressed", String(isSaved(shoe.id)));
    var icon = el("i", "icon fa-heart");
    icon.setAttribute("aria-hidden", "true");
    button.appendChild(icon);
    button.addEventListener("click", function () {
      var nowSaved = toggleSaved(shoe.id);
      button.setAttribute("aria-pressed", String(nowSaved));
      if (onToggle) onToggle(shoe, nowSaved, button);
    });
    return button;
  }

  function shoeImage(shoe) {
    return "assets/images/shoes/" + shoe.photo;
  }

  // Ties the last two words together so a line never ends on a single word.
  function noRunt(text) {
    return text.replace(/\s+(\S+)\s*$/, "\u00A0$1");
  }

  function specs(shoe) {
    if (shoe.description) return noRunt(shoe.description);
    if (shoe.specs) return shoe.specs;
    var support = shoe.support === "stability" ? "Stability" : "Neutral";
    var cushion = DATA.words.cushion[shoe.cushion];
    return support + " support, " + cushion + " cushioning, " + shoe.toe.join(" or ") + " toe box.";
  }

  /* Header bar: rotates messages and collapses on scroll ----------------- */
  function initHeader() {
    var top = document.documentElement;
    function onScroll() { top.classList.toggle("is-scrolled", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var bar = document.querySelector(".header-messages");
    if (!bar) return;
    var messages = bar.querySelectorAll(".header-message");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (messages.length < 2 || reduce) return;
    var index = 0;
    var paused = false;
    bar.addEventListener("mouseenter", function () { paused = true; });
    bar.addEventListener("mouseleave", function () { paused = false; });
    bar.addEventListener("focusin", function () { paused = true; });
    bar.addEventListener("focusout", function () { paused = false; });
    window.setInterval(function () {
      if (paused) return;
      messages[index].classList.remove("is-active");
      index = (index + 1) % messages.length;
      messages[index].classList.add("is-active");
    }, 6000);
  }

  /* Mega menus: open on hover, click or keyboard ------------------------- */
  function initMenus() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-menu]"));
    var nav = document.querySelector(".nav-bar");
    if (!nav) return;
    var closeTimer = null;

    function closeAll() {
      triggers.forEach(function (t) {
        t.setAttribute("aria-expanded", "false");
        document.getElementById(t.dataset.menu).hidden = true;
      });
    }
    function open(trigger) {
      closeAll();
      trigger.setAttribute("aria-expanded", "true");
      document.getElementById(trigger.dataset.menu).hidden = false;
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var wasOpen = trigger.getAttribute("aria-expanded") === "true";
        if (wasOpen && !trigger.dataset.hoverOpened) closeAll();
        else open(trigger);
        delete trigger.dataset.hoverOpened;
      });
      if (trigger.classList.contains("nav-section")) {
        trigger.addEventListener("mouseenter", function () {
          window.clearTimeout(closeTimer);
          if (trigger.getAttribute("aria-expanded") !== "true") trigger.dataset.hoverOpened = "1";
          open(trigger);
        });
      }
    });

    nav.addEventListener("mouseleave", function () {
      closeTimer = window.setTimeout(closeAll, 200);
    });
    nav.addEventListener("mouseenter", function () { window.clearTimeout(closeTimer); });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var openTrigger = triggers.filter(function (t) { return t.getAttribute("aria-expanded") === "true"; })[0];
      closeAll();
      if (openTrigger) openTrigger.focus();
    });
    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target)) closeAll();
    });
  }

  /* Input "clicked" state: clicked differs from keyboard focus ----------- */
  function initInputs() {
    document.addEventListener("pointerdown", function (event) {
      if (event.target.matches && event.target.matches("input[type=text], input[type=email], input[type=search]")) {
        event.target.classList.add("is-clicked");
      }
    });
    document.addEventListener("focusout", function (event) {
      if (event.target.classList) event.target.classList.remove("is-clicked");
    });
  }

  /* Questionnaire -------------------------------------------------------- */
  function initQuestion() {
    var form = document.querySelector("[data-question]");
    if (!form) return;
    var key = form.dataset.question;
    var next = form.querySelector("[type=submit]");
    var radios = form.querySelectorAll("input[type=radio]");

    // Carry earlier answers forward as hidden fields.
    ANSWER_KEYS.forEach(function (answer) {
      if (answer === key || !params.get(answer)) return;
      var hidden = document.createElement("input");
      hidden.type = "hidden";
      hidden.name = answer;
      hidden.value = params.get(answer);
      form.appendChild(hidden);
    });

    radios.forEach(function (radio) {
      if (radio.value === params.get(key)) radio.checked = true;
      radio.addEventListener("change", update);
    });

    var back = document.querySelector("[data-back]");
    if (back) back.href = back.getAttribute("href") + answersQuery();

    function update() {
      next.disabled = !form.querySelector("input[type=radio]:checked");
    }
    update();
    // Returning with the browser's Back button can restore a checked radio.
    window.addEventListener("pageshow", update);
  }

  /* Recommendation scoring ----------------------------------------------- */
  function scoreShoe(shoe, a) {
    var score = 0;
    if (a.run && shoe.run.indexOf(a.run) > -1) score += 4;
    if (a.gait) {
      var wants = a.gait === "inward" ? "stability" : "neutral";
      if (shoe.support === wants) score += 3;
    }
    if (a.cushion) {
      var order = ["minimal", "light", "balanced", "max"];
      var distance = Math.abs(order.indexOf(a.cushion) - order.indexOf(shoe.cushion));
      score += Math.max(0, 3 - distance);
    }
    if (a.toe && shoe.toe.indexOf(a.toe) > -1) score += 2;
    // A shoe's color is fixed, so color only favors shoes that come in that color.
    if (a.color && shoe.color === a.color) score += 2;
    return score;
  }

  function whyChosen(shoe, a) {
    var w = DATA.words;
    var reasons = [];
    if (a.run && shoe.run.indexOf(a.run) > -1) reasons.push("it is built for " + w.run[a.run] + " running");
    if (a.gait) {
      if (a.gait === "inward" && shoe.support === "stability") reasons.push("its stability support helps a " + w.gait[a.gait]);
      // "Not sure" still scores neutral shoes, but we don't claim a stride the shopper never gave us.
      if ((a.gait === "neutral" || a.gait === "outward") && shoe.support === "neutral") reasons.push("its neutral support suits a " + w.gait[a.gait]);
    }
    if (a.cushion && a.cushion === shoe.cushion) reasons.push("it has the " + w.cushion[a.cushion] + " cushioning you prefer");
    if (a.toe && shoe.toe.indexOf(a.toe) > -1) reasons.push("it comes with a " + w.toe[a.toe] + " toe box");
    if (a.color && shoe.color === a.color) reasons.push("it comes in " + w.color[a.color]);
    var text;
    if (!reasons.length) {
      text = "This is the closest match to your answers. A fitting will show how it feels on your foot.";
    } else if (reasons.length === 1) {
      text = "We chose this shoe because " + reasons[0] + ".";
    } else {
      text = "We chose this shoe because " + reasons.slice(0, -1).join(", ") + " and " + reasons[reasons.length - 1] + ".";
    }
    return text;
  }

  // Cards link to the fitting page through the shoe name; its link stretches over
  // the whole card, so the heart can be a separate button on top of it.
  function fillCardMain(container, shoe, options) {
    options = options || {};
    var img = el("img", "card-image");
    img.src = shoeImage(shoe);
    img.alt = "Side view of the " + shoe.brand + " " + shoe.name + " running shoe";
    img.width = 200;
    img.height = 200;
    container.appendChild(img);
    container.appendChild(el("p", "card-brand", shoe.brand));
    var title = el("h3", "card-title");
    var link = el("a", "card-link", shoe.name);
    // Shoes with extra photos have a product page; the rest still go to booking.
    link.href = (shoe.views ? "product.html" : "fitting.html") + "?shoe=" + encodeURIComponent(shoe.id);
    title.appendChild(link);
    if (options.heartInTitle) {
      var row = el("div", "card-title-row");
      row.appendChild(title);
      row.appendChild(makeHeart(shoe, options.onToggle));
      container.appendChild(row);
    } else {
      container.appendChild(title);
    }
    container.appendChild(el("p", "card-price", "$" + shoe.price.toFixed(2)));
    container.appendChild(el("p", "card-specs", specs(shoe)));
  }

  /* Results page --------------------------------------------------------- */
  function initResults() {
    var recHost = document.querySelector("[data-recommendations]");
    if (!recHost) return;

    var answers = {};
    var hasAnswers = false;
    ANSWER_KEYS.forEach(function (key) {
      answers[key] = params.get(key) || "";
      if (answers[key]) hasAnswers = true;
    });
    // Ignore a color from an old or edited link that is not one of the six.
    if (!DATA.words.color[answers.color]) answers.color = "";

    var ranked = DATA.shoes.map(function (shoe, i) {
      return { shoe: shoe, score: scoreShoe(shoe, answers), order: i };
    }).sort(function (a, b) { return b.score - a.score || a.order - b.order; });

    var top = ranked.slice(0, 3).map(function (r) { return r.shoe; });
    var rest = ranked.map(function (r) { return r.shoe; }).filter(function (shoe) { return top.indexOf(shoe) === -1; });

    // Without answers this is the browse page: a prompt to take the
    // questionnaire, then every shoe. Nothing is recommended or auto-saved.
    var query = (params.get("q") || "").trim().toLowerCase();
    if (!hasAnswers) {
      document.title = "Browse Shoes | Gazelle Sports";
      [".results-head", "[data-recommendations]", ".results-links"].forEach(function (selector) {
        document.querySelector(selector).remove();
      });
      document.querySelector("[data-browse-hero]").hidden = !!query;
      document.querySelector("[data-also-like]").textContent = "All Shoes";
      showListing(DATA.shoes, query);
      return;
    }

    // Recommended shoes are saved automatically the first time these results
    // are shown, so removing one with its heart sticks until the answers change.
    var firstVisit = true;
    try {
      firstVisit = window.sessionStorage.getItem("gs-autosaved") !== window.location.search;
      window.sessionStorage.setItem("gs-autosaved", window.location.search);
    } catch (e) { /* session storage blocked: save every time */ }
    if (firstVisit) {
      var current = getSaved();
      var added = top.map(function (s) { return s.id; }).filter(function (id) { return current.indexOf(id) === -1; });
      setSaved(added.concat(current));
    }

    top.forEach(function (shoe) {
      var card = el("div", "recommendation-card");
      var main = el("div", "card-main");
      fillCardMain(main, shoe);
      card.appendChild(main);
      var why = whyChosen(shoe, answers);
      var whyColumn = el("div", "card-why");
      whyColumn.appendChild(makeHeart(shoe));
      whyColumn.appendChild(el("p", "card-why-text", noRunt(why + " This shoe has been automatically added to your saved items.")));
      card.appendChild(whyColumn);
      recHost.appendChild(card);
    });

    showListing(rest, query);
  }

  // The grid under the results: a search looks through every shoe.
  function showListing(shoes, query) {
    var pool = query ? DATA.shoes.filter(function (shoe) {
      return (shoe.brand + " " + shoe.name).toLowerCase().indexOf(query) > -1;
    }) : shoes;
    if (query) document.querySelector("[data-also-like]").textContent = "Search results for “" + params.get("q").trim() + "”";

    initListing(function () { return pool; }, { query: query });
  }

  /* Listing and filters, shared by the results and saved items pages ------- */
  function initListing(getPool, opts) {
    var grid = document.querySelector("[data-listing]");
    var empty = document.querySelector("[data-listing-empty]");
    var status = document.querySelector("[data-filter-status]");
    var savedEmpty = document.querySelector("[data-saved-empty]");
    var groupHost = document.querySelector("[data-filter-groups]");
    var clearLink = document.querySelector("[data-clear-all]");
    var query = opts.query || "";

    // Selected options per group. A link can preselect them, like ?price=low.
    var chosen = {};
    DATA.filters.forEach(function (group) {
      var wanted = params.getAll(group.key);
      chosen[group.key] = group.options.map(function (o) { return o.id; }).filter(function (id) {
        return wanted.indexOf(id) > -1;
      });
    });

    // Options in one group widen the results; separate groups narrow them.
    function matches(shoe, skipKey) {
      return DATA.filters.every(function (group) {
        if (group.key === skipKey || !chosen[group.key].length) return true;
        return chosen[group.key].some(function (id) { return group.test(shoe, id); });
      });
    }

    function renderGrid() {
      grid.textContent = "";
      var pool = getPool();
      var shoes = pool.filter(function (s) { return matches(s); });
      var activeCount = 0;
      DATA.filters.forEach(function (group) {
        activeCount += chosen[group.key].length;
        groupHost.querySelectorAll('[data-group="' + group.key + '"] .btn-secondary').forEach(function (button) {
          var id = button.dataset.option;
          var pressed = chosen[group.key].indexOf(id) > -1;
          var count = pool.filter(function (s) { return matches(s, group.key) && group.test(s, id); }).length;
          button.setAttribute("aria-pressed", String(pressed));
          // An option with no matches is disabled, unless it is already on.
          button.disabled = !pressed && count === 0;
        });
      });
      shoes.forEach(function (shoe) {
        var card = el("div", "listing-card");
        fillCardMain(card, shoe, { heartInTitle: true, onToggle: opts.onToggle });
        grid.appendChild(card);
      });
      grid.hidden = !shoes.length;
      // On the saved items page, nothing saved at all gets its own message.
      if (savedEmpty) savedEmpty.hidden = pool.length > 0;
      empty.hidden = !!shoes.length || (!!savedEmpty && !pool.length);
      status.textContent = shoes.length + (shoes.length === 1 ? " shoe" : " shoes") + " shown" +
        (activeCount ? ", " + activeCount + (activeCount === 1 ? " filter" : " filters") + " on" : "");
      clearLink.hidden = !activeCount;
    }

    DATA.filters.forEach(function (group) {
      var wrap = el("div");
      wrap.dataset.group = group.key;
      var panelId = "filter-" + group.key;

      var toggle = el("button", "filter-toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-controls", panelId);
      toggle.appendChild(el("span", "", group.label));
      var icon = el("i", "icon fa-angle-down");
      icon.setAttribute("aria-hidden", "true");
      toggle.appendChild(icon);

      var panel = el("div", "filter-options" + (group.grid ? " is-grid" : ""));
      panel.id = panelId;
      group.options.forEach(function (option) {
        var button = el("button", "btn-secondary", option.label);
        button.type = "button";
        button.dataset.option = option.id;
        button.addEventListener("click", function () {
          var list = chosen[group.key];
          var at = list.indexOf(option.id);
          if (at > -1) list.splice(at, 1);
          else list.push(option.id);
          renderGrid();
        });
        panel.appendChild(button);
      });

      function setOpen(open) {
        toggle.setAttribute("aria-expanded", String(open));
        panel.hidden = !open;
      }
      toggle.addEventListener("click", function () {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
      });
      setOpen(chosen[group.key].length > 0);

      wrap.appendChild(toggle);
      wrap.appendChild(panel);
      groupHost.appendChild(wrap);
    });

    function clearFilters() {
      // A search with no matches clears by returning to the full results page.
      if (query && !getPool().length) {
        window.location.href = "results.html" + answersQuery();
        return;
      }
      DATA.filters.forEach(function (group) { chosen[group.key] = []; });
      renderGrid();
    }
    clearLink.addEventListener("click", clearFilters);
    document.querySelector("[data-clear-filters]").addEventListener("click", clearFilters);

    renderGrid();
    return renderGrid;
  }

  /* Saved items page ----------------------------------------------------- */
  function initSaved() {
    if (!document.querySelector("[data-saved-page]")) return;
    var render;
    // Unsaving a shoe takes it off this page, then focus moves to the next heart.
    function onToggle(shoe, nowSaved, button) {
      if (nowSaved) return;
      var hearts = Array.prototype.slice.call(document.querySelectorAll("[data-listing] .heart-btn"));
      var index = hearts.indexOf(button);
      render();
      var left = document.querySelectorAll("[data-listing] .heart-btn");
      if (left.length) left[Math.min(index, left.length - 1)].focus();
      else document.querySelector("[data-saved-title]").focus();
    }
    render = initListing(function () {
      return getSaved().map(findShoe).filter(function (shoe) { return !!shoe; });
    }, { onToggle: onToggle });
  }

  /* Booking page --------------------------------------------------------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function monthInfo(y, m) {
    return DATA.months.filter(function (x) { return x.year === y && x.month === m; })[0] || null;
  }
  function isBooked(y, m, d) {
    var info = monthInfo(y, m);
    return !info || info.booked.indexOf(d) > -1;
  }
  // Days before today can't be booked.
  function isPast(y, m, d) { return new Date(y, m, d) < DATA.today; }
  function isUnavailable(y, m, d) { return isPast(y, m, d) || isBooked(y, m, d); }
  // The wireframe's example appointment (the 29th) if it is still ahead, else the next open day.
  function defaultDate() {
    var first = DATA.months[0];
    if (!isUnavailable(first.year, first.month, 29)) return { y: first.year, m: first.month, d: 29 };
    for (var i = 0; i < DATA.months.length; i++) {
      var info = DATA.months[i];
      var total = new Date(info.year, info.month + 1, 0).getDate();
      for (var d = 1; d <= total; d++) {
        if (!isUnavailable(info.year, info.month, d)) return { y: info.year, m: info.month, d: d };
      }
    }
    return null;
  }
  // Slots that are already taken on a given day (sample availability).
  function timeTaken(day, time) {
    if (time === "9:00am" && day % 7 === 0) return true;
    if (time === "12:00pm" && day % 5 === 0) return true;
    return false;
  }
  function parseDate(text) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
    if (!m) return null;
    var y = +m[1], mo = +m[2] - 1, d = +m[3];
    if (!monthInfo(y, mo) || d < 1 || d > new Date(y, mo + 1, 0).getDate()) return null;
    return { y: y, m: mo, d: d };
  }
  function longDate(date) { return MONTH_NAMES[date.m] + " " + date.d + ", " + date.y; }

  function initBooking() {
    var form = document.querySelector("[data-booking]");
    if (!form) return;

    var view = { y: DATA.months[0].year, m: DATA.months[0].month };
    var selected = parseDate(params.get("date"));
    var time = DATA.times.indexOf(params.get("time")) > -1 ? params.get("time") : "";
    if (selected) {
      view = { y: selected.y, m: selected.m };
      if (isUnavailable(selected.y, selected.m, selected.d)) selected = null;
    } else if (!params.get("date")) {
      // Opens on the wireframe's example appointment.
      selected = defaultDate();
      if (selected) {
        view = { y: selected.y, m: selected.m };
        time = time || "2:00pm";
      }
    }

    var shoe = findShoe(params.get("shoe"));
    var shoeNote = document.querySelector("[data-booking-shoe]");
    if (shoe) {
      shoeNote.textContent = "You’re booking a fitting for the " + shoe.brand + " " + shoe.name + ".";
      shoeNote.hidden = false;
    }

    var days = document.querySelector("[data-days]");
    var monthTitle = document.querySelector("[data-month-title]");
    var monthToggle = document.querySelector("[data-month-toggle]");
    var monthMenu = document.getElementById("month-menu");
    var dateToggle = document.querySelector("[data-date-toggle]");
    var dateLabel = document.querySelector("[data-date-label]");
    var dateMenu = document.getElementById("date-menu");
    var timeGroup = document.querySelector("[data-times]");
    var submit = form.querySelector("[type=submit]");
    var fields = form.querySelectorAll(".input-field");

    // Below 1200px the calendar is a pop-up opened from the date button.
    var calendarEl = document.querySelector(".booking .calendar");
    var compact = window.matchMedia("(max-width: 1199px)");
    var backdrop = el("div", "calendar-backdrop");
    backdrop.hidden = true;
    document.body.appendChild(backdrop);
    function openCalendar() {
      calendarEl.classList.add("is-open");
      calendarEl.setAttribute("role", "dialog");
      calendarEl.setAttribute("aria-modal", "true");
      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      dateToggle.setAttribute("aria-expanded", "true");
      var first = days.querySelector('[aria-pressed="true"]') || days.querySelector(".calendar-square:not(:disabled)");
      if (first) first.focus();
    }
    function closeCalendar(refocus) {
      if (!calendarEl.classList.contains("is-open")) return;
      calendarEl.classList.remove("is-open");
      calendarEl.removeAttribute("role");
      calendarEl.removeAttribute("aria-modal");
      backdrop.hidden = true;
      document.body.style.overflow = "";
      dateToggle.setAttribute("aria-expanded", "false");
      if (refocus) dateToggle.focus();
    }
    backdrop.addEventListener("click", function () { closeCalendar(true); });
    calendarEl.querySelector("[data-calendar-close]").addEventListener("click", function () { closeCalendar(true); });
    compact.addEventListener("change", function () { closeCalendar(false); });

    function closeMenus() {
      monthMenu.hidden = true;
      dateMenu.hidden = true;
      monthToggle.setAttribute("aria-expanded", "false");
      dateToggle.setAttribute("aria-expanded", "false");
    }

    function renderCalendar() {
      monthTitle.textContent = MONTH_NAMES[view.m].toUpperCase() + " " + view.y;
      days.textContent = "";
      var firstDay = new Date(view.y, view.m, 1).getDay();
      var total = new Date(view.y, view.m + 1, 0).getDate();
      // Most months fit five rows; the calendar grows taller when a month needs a sixth.
      days.parentElement.classList.toggle("is-six-rows", Math.ceil((firstDay + total) / 7) > 5);
      for (var blank = 0; blank < firstDay; blank++) days.appendChild(el("span"));
      for (var d = 1; d <= total; d++) {
        var square = el("button", "calendar-square", String(d));
        square.type = "button";
        var isSelected = selected && selected.y === view.y && selected.m === view.m && selected.d === d;
        square.setAttribute("aria-pressed", String(!!isSelected));
        var past = isPast(view.y, view.m, d);
        var unavailable = past || isBooked(view.y, view.m, d);
        square.disabled = unavailable;
        square.setAttribute("aria-label", MONTH_NAMES[view.m] + " " + d + (past ? ", date has passed" : unavailable ? ", fully booked" : ""));
        square.dataset.day = d;
        days.appendChild(square);
      }
    }

    function renderDateButton() {
      dateLabel.textContent = selected ? longDate(selected) : "Choose a date";
    }

    function renderTimes() {
      timeGroup.textContent = "";
      DATA.times.forEach(function (t) {
        var button = el("button", "btn-primary btn-time", t);
        button.type = "button";
        var taken = !selected || timeTaken(selected.d, t);
        var active = t === time && !taken;
        button.disabled = taken;
        if (!active) button.classList.add("is-unselected");
        button.setAttribute("aria-pressed", String(active));
        if (taken && selected) button.setAttribute("aria-label", t + ", already booked");
        button.addEventListener("click", function () {
          time = t;
          renderAll();
          timeGroup.querySelector("[aria-pressed=true]").focus();
        });
        timeGroup.appendChild(button);
      });
      if (selected && timeTaken(selected.d, time)) time = "";
    }

    function renderFormState() {
      var ready = !!selected && !!time;
      submit.disabled = !ready;
      fields.forEach(function (input) { input.disabled = !selected; });
    }

    function renderDateMenu() {
      dateMenu.textContent = "";
      var total = new Date(view.y, view.m + 1, 0).getDate();
      var shown = 0;
      var start = selected && selected.m === view.m && selected.y === view.y ? selected.d : 1;
      function add(d) {
        var b = el("button", "", MONTH_NAMES[view.m] + " " + d + ", " + view.y);
        b.type = "button";
        if (selected && selected.d === d && selected.m === view.m) b.setAttribute("aria-current", "true");
        b.addEventListener("click", function () { pick(d); closeMenus(); dateToggle.focus(); });
        dateMenu.appendChild(b);
        shown++;
      }
      for (var d = start; d <= total && shown < 5; d++) {
        if (!isUnavailable(view.y, view.m, d)) add(d);
      }
      for (var e = start - 1; e >= 1 && shown < 5; e--) {
        if (!isUnavailable(view.y, view.m, e)) add(e);
      }
    }

    function renderMonthMenu() {
      monthMenu.textContent = "";
      DATA.months.forEach(function (info) {
        var b = el("button", "", MONTH_NAMES[info.month] + " " + info.year);
        b.type = "button";
        if (info.month === view.m && info.year === view.y) b.setAttribute("aria-current", "true");
        b.addEventListener("click", function () {
          view = { y: info.year, m: info.month };
          closeMenus();
          renderAll();
          monthToggle.focus();
        });
        monthMenu.appendChild(b);
      });
    }

    function pick(day) {
      selected = { y: view.y, m: view.m, d: day };
      if (time && timeTaken(day, time)) time = "";
      renderAll();
    }

    function renderAll() {
      renderCalendar();
      renderDateButton();
      renderTimes();
      renderFormState();
      renderDateMenu();
      renderMonthMenu();
    }

    days.addEventListener("click", function (event) {
      var square = event.target.closest ? event.target.closest(".calendar-square") : null;
      if (!square || square.disabled) return;
      var day = +square.dataset.day;
      pick(day);
      if (compact.matches) { closeCalendar(true); return; }
      var again = days.querySelector('[data-day="' + day + '"]');
      if (again) again.focus();
    });

    monthToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var willOpen = monthMenu.hidden;
      closeMenus();
      monthMenu.hidden = !willOpen;
      monthToggle.setAttribute("aria-expanded", String(willOpen));
    });
    dateToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      if (compact.matches) {
        closeMenus();
        if (calendarEl.classList.contains("is-open")) closeCalendar(true); else openCalendar();
        return;
      }
      var willOpen = dateMenu.hidden;
      closeMenus();
      dateMenu.hidden = !willOpen;
      dateToggle.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".picker-menu")) closeMenus();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (calendarEl.classList.contains("is-open") && monthMenu.hidden) { closeCalendar(true); return; }
      if (!monthMenu.hidden) monthToggle.focus();
      if (!dateMenu.hidden) dateToggle.focus();
      closeMenus();
    });

    function showError(input, message) {
      var error = document.getElementById(input.id + "-error");
      error.textContent = message;
      error.hidden = !message;
      if (message) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", error.id);
      } else {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
      }
    }
    function validate(input) {
      var value = input.value.trim();
      var message = "";
      if (!value) message = "Please enter your " + input.dataset.label + ".";
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Please enter a valid email address.";
      showError(input, message);
      return !message;
    }
    fields.forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") validate(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstBad = null;
      fields.forEach(function (input) {
        if (!validate(input) && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }
      if (!selected || !time) return;
      var out = new URLSearchParams();
      out.set("date", isoDate(selected.y, selected.m, selected.d));
      out.set("time", time);
      if (shoe) out.set("shoe", shoe.id);
      window.location.href = "confirmation.html?" + out.toString();
    });

    renderAll();
  }

  /* Confirmation page ---------------------------------------------------- */
  function initConfirmation() {
    var page = document.querySelector("[data-confirmation]");
    if (!page) return;
    var date = parseDate(params.get("date"));
    var time = params.get("time");
    var valid = date && DATA.times.indexOf(time) > -1;

    document.querySelector("[data-booked]").hidden = !valid;
    document.querySelector("[data-booked-card]").hidden = !valid;
    document.querySelector("[data-not-booked]").hidden = !!valid;
    document.querySelector("[data-not-booked-action]").hidden = !!valid;
    if (!valid) return;

    setAppt({ date: params.get("date"), time: time, shoe: params.get("shoe") || "" });
    var shortDate = (date.m + 1) + "/" + date.d + "/" + String(date.y).slice(2);
    document.querySelector("[data-appointment]").textContent = shortDate + " at " + time;
    var shoe = findShoe(params.get("shoe"));
    if (shoe) {
      document.querySelector("[data-bring-shoe]").textContent = "The pair of shoes you want fitted (" + shoe.brand + " " + shoe.name + ")";
    }
    var reschedule = new URLSearchParams();
    reschedule.set("date", params.get("date"));
    reschedule.set("time", time);
    if (shoe) reschedule.set("shoe", shoe.id);
    document.querySelector("[data-reschedule]").href = "fitting.html?" + reschedule.toString();
  }

  /* ---- Smaller screens: menu drawer, search, filter bar ---- */
  function initMobileNav() {
    var nav = document.querySelector(".nav-bar");
    var burger = document.querySelector("[data-mobile-menu]");
    var drawer = document.getElementById("mobile-menu");
    var searchToggle = document.querySelector("[data-search-toggle]");
    if (!nav || !burger || !drawer) return;

    // Build the drawer from the same sections as the desktop mega menus.
    document.querySelectorAll(".nav-section").forEach(function (section, i) {
      var panel = document.getElementById(section.dataset.menu);
      if (!panel) return;
      var item = el("div", "mm-item");
      var trigger = el("button", "mm-trigger", section.textContent.trim());
      trigger.type = "button";
      trigger.setAttribute("aria-expanded", "false");
      trigger.id = "mm-trigger-" + i;
      trigger.appendChild(el("i", "icon fa-angle-down"));
      trigger.lastChild.setAttribute("aria-hidden", "true");
      var body = el("div", "mm-panel");
      body.id = "mm-panel-" + i;
      body.hidden = true;
      trigger.setAttribute("aria-controls", body.id);
      var copy = panel.querySelector("p");
      if (copy) body.appendChild(el("p", "", copy.textContent));
      panel.querySelectorAll(".mega-links a").forEach(function (link) { body.appendChild(link.cloneNode(true)); });
      trigger.addEventListener("click", function () {
        var open = trigger.getAttribute("aria-expanded") !== "true";
        trigger.setAttribute("aria-expanded", String(open));
        body.hidden = !open;
      });
      item.appendChild(trigger);
      item.appendChild(body);
      drawer.appendChild(item);
    });

    function setMenu(open) {
      drawer.hidden = !open;
      burger.setAttribute("aria-expanded", String(open));
      burger.querySelector(".icon").className = "icon " + (open ? "fa-xmark" : "fa-bars");
    }
    function setSearch(open) {
      nav.classList.toggle("is-search-open", open);
      searchToggle.setAttribute("aria-expanded", String(open));
      if (open) document.getElementById("site-search").focus();
    }
    burger.addEventListener("click", function () {
      var open = drawer.hidden;
      setMenu(open);
      if (open) setSearch(false);
    });
    if (searchToggle) {
      searchToggle.addEventListener("click", function () {
        var open = !nav.classList.contains("is-search-open");
        setSearch(open);
        if (open) setMenu(false);
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { setMenu(false); if (searchToggle) setSearch(false); }
    });
    window.matchMedia("(min-width: 1200px)").addEventListener("change", function (e) {
      if (e.matches) { setMenu(false); if (searchToggle) setSearch(false); }
    });

    var filterBar = document.querySelector("[data-filter-bar]");
    if (filterBar) {
      filterBar.addEventListener("click", function () {
        var open = filterBar.getAttribute("aria-expanded") !== "true";
        filterBar.setAttribute("aria-expanded", String(open));
        filterBar.parentElement.classList.toggle("is-open", open);
      });
    }
  }

  /* ---- The appointment the visitor just booked (kept only in this tab's session) ---- */
  var APPT_KEY = "gs-appointment";
  var STORE = { name: "Sample Store Riverside", address: "10 Placeholder Avenue, Sampleville" };
  var RESCHEDULE_TIMES = ["1:30pm", "2:30pm", "3:00pm", "3:30pm", "4:00pm", "4:30pm"];

  function todayIso() { var t = DATA.today; return isoDate(t.getFullYear(), t.getMonth(), t.getDate()); }
  function dateParts(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
  }
  function getAppt() {
    try {
      var raw = JSON.parse(window.sessionStorage.getItem(APPT_KEY) || "null");
      if (raw && dateParts(raw.date) && /^\d{1,2}:\d{2}(am|pm)$/.test(raw.time || "")) return raw;
    } catch (e) { /* storage blocked: use the sample */ }
    return { date: todayIso(), time: "2:00pm", shoe: "" };
  }
  function setAppt(appt) {
    try { window.sessionStorage.setItem(APPT_KEY, JSON.stringify(appt)); } catch (e) { /* ignore */ }
  }
  function minutesOf(time) {
    var m = /^(\d{1,2}):(\d{2})(am|pm)$/.exec(time);
    var h = +m[1] % 12 + (m[3] === "pm" ? 12 : 0);
    return h * 60 + +m[2];
  }
  function timeText(mins) {
    var h = Math.floor(mins / 60), mm = mins % 60;
    return ((h + 11) % 12 + 1) + ":" + pad(mm) + (h >= 12 ? "pm" : "am");
  }
  function weekdayDate(iso) {
    var p = dateParts(iso);
    return new Date(p.y, p.m, p.d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }
  function whenText(appt) { return appt.date === todayIso() ? "today" : "on " + longDate(dateParts(appt.date)); }

  function apptCard(appt, status) {
    var card = el("div", "appt-card");
    card.appendChild(el("p", "appt-status", status));
    card.appendChild(el("p", "appt-time", appt.time));
    card.appendChild(el("p", "appt-date", weekdayDate(appt.date)));
    card.appendChild(el("hr", "appt-divider"));
    var where = el("div", "appt-where");
    var pin = el("i", "icon fa-location-dot");
    pin.setAttribute("aria-hidden", "true");
    var text = el("div");
    text.appendChild(el("p", "appt-store", STORE.name));
    text.appendChild(el("p", "appt-address", STORE.address));
    where.appendChild(pin);
    where.appendChild(text);
    card.appendChild(where);
    return card;
  }
  function bringList(appt) {
    var card = el("div", "bring-card");
    card.appendChild(el("h2", "", "Make sure to bring the following to your appointment:"));
    var ol = el("ol");
    var shoe = findShoe(appt.shoe);
    ol.appendChild(el("li", "", "The pair of shoes you want fitted" + (shoe ? " (" + shoe.brand + " " + shoe.name + ")" : "")));
    ol.appendChild(el("li", "", "A pair of socks you normally run in or plan to run in"));
    ol.appendChild(el("li", "", "Any insoles or orthotics you currently use"));
    card.appendChild(ol);
    return card;
  }
  function linkBtn(cls, text, href) {
    var a = el("a", cls, text);
    a.href = href;
    return a;
  }
  function routeMap() {
    var wrap = el("div", "route-map");
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", "Illustration of a route from your location to the store");
    wrap.innerHTML = '<svg viewBox="0 0 338 240" aria-hidden="true" focusable="false">' +
      '<rect width="338" height="240" fill="#f2f2f2"/>' +
      '<path d="M0 60 H338 M0 150 H338 M70 0 V240 M200 0 V240 M290 0 V240" stroke="#ffffff" stroke-width="14" fill="none"/>' +
      '<path d="M36 206 C36 150 70 150 70 104 S200 104 200 60 S290 60 290 34" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="36" cy="206" r="8" fill="#fff" stroke="#000" stroke-width="4"/>' +
      '<circle cx="290" cy="34" r="10" fill="#000"/></svg>';
    return wrap;
  }

  function initMobilePages() {
    var page = document.querySelector("[data-mobile-page]");
    if (!page) return;
    var kind = page.dataset.mobilePage;
    var appt = getAppt();
    var isToday = appt.date === todayIso();
    var title = el("h1", "", "");
    var sub = null;
    var body = el("div", "screen-body");
    var status = isToday ? "TODAY" : "UPCOMING";

    if (kind === "details") {
      title.textContent = isToday ? "Your fitting is today" : "Your fitting is coming up";
      body.appendChild(apptCard(appt, status));
      body.appendChild(linkBtn("btn-primary", "Get directions", "directions.html"));
      body.appendChild(linkBtn("btn-secondary", "Reschedule", "reschedule.html"));
      body.appendChild(bringList(appt));
      body.appendChild(linkBtn("btn-secondary", "Keep browsing shoes", "results.html"));
    } else if (kind === "directions") {
      title.textContent = "Head to your fitting";
      body.appendChild(routeMap());
      var card = el("div", "appt-card");
      [["Drive time", "42 min drive"], ["Distance", "27 miles"], ["Arrive by", timeText(minutesOf(appt.time) - 15)]].forEach(function (row, i) {
        if (i) card.appendChild(el("hr", "appt-divider"));
        card.appendChild(el("p", "appt-status", row[0].toUpperCase()));
        card.appendChild(el("p", "appt-time", row[1]));
      });
      body.appendChild(card);
      var note = el("p", "demo-note", "");
      note.setAttribute("role", "status");
      var maps = el("button", "btn-primary", "Open in Maps");
      maps.type = "button";
      maps.addEventListener("click", function () { note.textContent = "Demo only: this prototype does not open a maps app."; });
      body.appendChild(maps);
      body.appendChild(note);
      body.appendChild(linkBtn("btn-secondary", "Back to my fitting", "fitting-details.html"));
    } else if (kind === "reschedule") {
      var chosenDate = dateParts(params.get("date")) ? params.get("date") : appt.date;
      title.textContent = "Reschedule your fitting";
      sub = el("p", "", "Your fitting is currently " + whenText(appt) + " at " + appt.time + ".");
      var form = el("div", "appt-card");
      form.appendChild(el("p", "appt-status", "NEW DATE"));
      var dateBtn = linkBtn("btn-secondary date-field", weekdayDate(chosenDate), "pick-date.html?date=" + chosenDate);
      var cal = el("i", "icon fa-calendar");
      cal.setAttribute("aria-hidden", "true");
      dateBtn.appendChild(cal);
      form.appendChild(dateBtn);
      form.appendChild(el("p", "appt-status", chosenDate === todayIso() ? "CHOOSE A NEW TIME TODAY" : "CHOOSE A NEW TIME"));
      var group = el("div", "time-group");
      var chosenTime = "";
      var confirm = el("button", "btn-primary", "Confirm new time");
      confirm.type = "button";
      confirm.disabled = true;
      RESCHEDULE_TIMES.forEach(function (t) {
        var b = el("button", "btn-primary btn-time is-unselected", t);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.disabled = chosenDate === appt.date && t === appt.time;
        b.addEventListener("click", function () {
          chosenTime = t;
          group.querySelectorAll("button").forEach(function (o) {
            var on = o === b;
            o.classList.toggle("is-unselected", !on);
            o.setAttribute("aria-pressed", String(on));
          });
          confirm.disabled = false;
        });
        group.appendChild(b);
      });
      form.appendChild(group);
      body.appendChild(form);
      confirm.addEventListener("click", function () {
        if (!chosenTime) return;
        setAppt({ date: chosenDate, time: chosenTime, shoe: appt.shoe || "" });
        window.location.href = "fitting-updated.html";
      });
      body.appendChild(confirm);
      body.appendChild(linkBtn("btn-secondary", "Keep my " + appt.time + " fitting", "fitting-details.html"));
    } else if (kind === "updated") {
      title.textContent = "You’re all set!";
      sub = el("p", "", "Your fitting has been moved to " + appt.time + " " + whenText(appt) + ".");
      body.appendChild(apptCard(appt, (isToday ? "TODAY" : "UPCOMING") + " · TIME UPDATED"));
      body.appendChild(linkBtn("btn-primary", "Get directions", "directions.html"));
      body.appendChild(bringList(appt));
      body.appendChild(linkBtn("btn-secondary", "Keep browsing shoes", "results.html"));
    } else if (kind === "pick-date") {
      initPickDate(page, appt);
      return;
    }
    page.appendChild(title);
    if (sub) page.appendChild(sub);
    page.appendChild(body);
  }

  function initPickDate(page, appt) {
    var start = dateParts(params.get("date")) || dateParts(appt.date);
    var selected = start;
    var view = { y: start.y, m: start.m };
    if (!monthInfo(view.y, view.m)) view = { y: DATA.months[0].year, m: DATA.months[0].month };
    page.appendChild(el("h1", "", "Pick a new date"));
    var head = el("div", "pick-head");
    var prev = el("button", "nav-icon");
    var next = el("button", "nav-icon");
    var label = el("h2", "pick-month");
    label.setAttribute("aria-live", "polite");
    [[prev, "fa-angle-left", "Previous month"], [next, "fa-angle-right", "Next month"]].forEach(function (x) {
      x[0].type = "button";
      x[0].setAttribute("aria-label", x[2]);
      var i = el("i", "icon " + x[1]);
      i.setAttribute("aria-hidden", "true");
      x[0].appendChild(i);
    });
    head.appendChild(prev); head.appendChild(label); head.appendChild(next);
    page.appendChild(head);
    var cal = el("section", "calendar");
    cal.setAttribute("aria-label", "Choose a new date");
    var week = el("div", "calendar-week");
    week.setAttribute("aria-hidden", "true");
    ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].forEach(function (d) { week.appendChild(el("span", "", d)); });
    var days = el("div", "calendar-days");
    cal.appendChild(week); cal.appendChild(days);
    page.appendChild(cal);

    function render() {
      label.textContent = MONTH_NAMES[view.m] + " " + view.y;
      days.textContent = "";
      var firstDay = new Date(view.y, view.m, 1).getDay();
      var total = new Date(view.y, view.m + 1, 0).getDate();
      cal.classList.toggle("is-six-rows", Math.ceil((firstDay + total) / 7) > 5);
      for (var b = 0; b < firstDay; b++) days.appendChild(el("span"));
      for (var d = 1; d <= total; d++) {
        var sq = el("button", "calendar-square", String(d));
        sq.type = "button";
        var on = selected && selected.y === view.y && selected.m === view.m && selected.d === d;
        sq.setAttribute("aria-pressed", String(!!on));
        sq.disabled = isUnavailable(view.y, view.m, d);
        sq.dataset.day = d;
        days.appendChild(sq);
      }
      var idx = DATA.months.map(function (x) { return x.year * 12 + x.month; }).indexOf(view.y * 12 + view.m);
      prev.disabled = idx <= 0;
      next.disabled = idx >= DATA.months.length - 1;
    }
    function step(delta) {
      var n = new Date(view.y, view.m + delta, 1);
      if (monthInfo(n.getFullYear(), n.getMonth())) { view = { y: n.getFullYear(), m: n.getMonth() }; render(); }
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    days.addEventListener("click", function (event) {
      var sq = event.target.closest(".calendar-square");
      if (!sq || sq.disabled) return;
      selected = { y: view.y, m: view.m, d: +sq.dataset.day };
      render();
      use.disabled = false;
    });
    var use = el("button", "btn-primary", "Use this date");
    use.type = "button";
    use.addEventListener("click", function () {
      window.location.href = "reschedule.html?date=" + isoDate(selected.y, selected.m, selected.d);
    });
    page.appendChild(use);
    page.appendChild(linkBtn("btn-secondary", "Back to reschedule", "reschedule.html"));
    render();
  }

  /* ---- No single-word last lines (orphans/widows) in any text ---- */
  var TIE_SELECTOR = "p, li, h1, h2, h3, h4, legend, .card-why-text, .card-title, .type-subheading, .type-heading, .field-error, .selection-desc";
  function tieElement(node) {
    // Shoe names must be able to wrap beside the heart in narrow cards
    if (node.classList.contains("card-title")) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    var last = null;
    while (walker.nextNode()) { if (walker.currentNode.nodeValue.trim()) last = walker.currentNode; }
    if (!last) return;
    var text = last.nodeValue;
    var match = /(\S+)(\s+)(\S+)(\s*)$/.exec(text);
    if (!match || match[2] === "\u00A0") return;
    if (match[1].length + match[3].length > 26) return;
    var before = text.slice(0, match.index);
    // The first of the two words must also be a word, not a bare symbol
    if (!/\w/.test(match[1])) return;
    last.nodeValue = before + match[1] + "\u00A0" + match[3] + match[4];
  }
  function tieAll(root) {
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches(TIE_SELECTOR)) tieElement(root);
    root.querySelectorAll(TIE_SELECTOR).forEach(tieElement);
  }
  function initRunts() {
    tieAll(document.body);
    var queued = false;
    new MutationObserver(function (records) {
      var roots = [];
      records.forEach(function (r) {
        if (r.type === "characterData") { if (r.target.parentElement) roots.push(r.target.parentElement.closest(TIE_SELECTOR) || r.target.parentElement); }
        else r.addedNodes.forEach(function (n) { roots.push(n.nodeType === 1 ? n : n.parentElement); });
      });
      if (queued || !roots.length) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        roots.forEach(function (r) { if (r && document.body.contains(r)) { tieAll(r); var c = r.closest && r.closest(TIE_SELECTOR); if (c) tieElement(c); } });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---- Swipe hint between the first two recommendation cards (tablet and mobile) ---- */
  function initSwipeHint() {
    var row = document.querySelector("[data-recommendations]");
    if (!row) return;
    var cards = row.querySelectorAll(".recommendation-card");
    if (cards.length < 2) return;
    var hint = el("span", "swipe-hint");
    hint.setAttribute("aria-hidden", "true");
    var icon = el("i", "icon fa-angle-right");
    hint.appendChild(icon);
    row.appendChild(hint);
    function place() {
      // Tablet: between the second and third cards, if that gap is on screen. Otherwise between the first and second.
      var tablet = window.matchMedia("(min-width: 768px) and (max-width: 1199px)").matches;
      var a = cards[0], b = cards[1];
      function middle(x, y) { return (x.offsetLeft + x.offsetWidth + y.offsetLeft) / 2; }
      var gapMiddle = middle(a, b);
      if (tablet && cards.length > 2 && middle(b, cards[2]) <= row.clientWidth - 24) {
        a = b;
        b = cards[2];
        gapMiddle = middle(a, b);
      }
      hint.style.left = gapMiddle + "px";
      hint.style.top = (a.offsetTop + Math.min(a.offsetHeight, 300) / 2) + "px";
      hint.classList.toggle("is-unneeded", row.scrollWidth <= row.clientWidth + 1);
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    row.addEventListener("scroll", function () {
      if (row.scrollLeft > 4) hint.classList.add("is-gone");
    }, { passive: true });
  }

  /* Demo checkout: every name, address, store and card here is invented, and
     the choices stay in this browser tab. ------------------------------- */
  function readSession(key) {
    try { return JSON.parse(window.sessionStorage.getItem(key)); } catch (e) { return null; }
  }
  function writeSession(key, value) {
    try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked: checkout shows the sample order */ }
  }
  var PICKUP = [
    { name: "Sample Store Riverside", address: "10 Placeholder Avenue, Sampleville" },
    { name: "Sample Store Hilltop", address: "250 Demo Road, Exampleton" }
  ];
  var SHIP_TO = "Sample User, 123 Example Lane, Sampleville, MI 00000";
  function currentOrder() {
    var cart = readSession("gs-cart");
    var shoe = cart && findShoe(cart.shoe);
    if (shoe) return { shoe: shoe, size: cart.size, width: cart.width, sample: false };
    return { shoe: findShoe("cloudrest-max"), size: "8", width: "standard", sample: true };
  }
  function money(n) { return "$" + n.toFixed(2); }
  function card(host, title) {
    var box = el("section", "checkout-card");
    if (title) box.appendChild(el("h2", "type-subheading", title));
    host.appendChild(box);
    return box;
  }
  function orderLine(host, order) {
    var box = card(host, order.sample ? "Sample order" : "Your order");
    var row = el("div", "checkout-item");
    var img = el("img");
    img.src = shoeImage(order.shoe);
    img.alt = "";
    var text = el("div");
    text.appendChild(el("p", "type-subheading", order.shoe.brand + " " + order.shoe.name));
    text.appendChild(el("p", "type-copy", "Size " + order.size + ", " + order.width + " width"));
    text.appendChild(el("p", "type-copy", money(order.shoe.price)));
    row.appendChild(img);
    row.appendChild(text);
    box.appendChild(row);
  }
  function choices(host, labels, selected, onPick) {
    var group = el("div", "checkout-choices");
    labels.forEach(function (label, i) {
      var b = el("button", "btn-secondary", label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(i === selected));
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(group.children, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        onPick(i);
      });
      group.appendChild(b);
    });
    host.appendChild(group);
    return group;
  }

  function initCheckout() {
    var done = document.querySelector("[data-complete]");
    if (done) { showComplete(done); return; }
    var page = document.querySelector("[data-checkout]");
    if (!page) return;
    var main = page.querySelector("[data-main]");
    var side = page.querySelector("[data-side]");
    var order = currentOrder();
    var state = { pickup: false, store: 0, promo: false };

    orderLine(main, order);

    var delivery = card(main, "Delivery");
    var detail = el("div", "checkout-detail");
    function paintDelivery() {
      detail.textContent = "";
      if (!state.pickup) {
        detail.appendChild(el("p", "type-copy", SHIP_TO));
        detail.appendChild(el("p", "type-copy", "Free standard shipping (sample)"));
      } else {
        choices(detail, PICKUP.map(function (s) { return s.name; }), state.store, function (i) { state.store = i; paintDelivery(); });
        detail.appendChild(el("p", "type-copy", PICKUP[state.store].address));
      }
    }
    choices(delivery, ["Ship to me", "Pick up in store"], 0, function (i) { state.pickup = i === 1; paintDelivery(); });
    delivery.appendChild(detail);
    paintDelivery();

    var pay = card(main, "Payment");
    var saved = el("div", "checkout-saved");
    var icon = el("i", "icon fa-bag-shopping");
    icon.setAttribute("aria-hidden", "true");
    saved.appendChild(icon);
    saved.appendChild(el("p", "type-copy", "Demo saved card ending 0000. Not a real card."));
    pay.appendChild(saved);

    var promo = card(main, "Promo code");
    var apply = el("button", "btn-secondary", "Apply SAMPLE10");
    apply.type = "button";
    apply.setAttribute("aria-pressed", "false");
    promo.appendChild(apply);

    var summary = card(side, "Order total");
    var rows = el("dl", "checkout-totals");
    summary.appendChild(rows);
    var bar = el("div", "checkout-bar");
    var barTotal = el("p", "type-heading");
    barTotal.setAttribute("role", "status");
    var place = el("button", "btn-primary", "Place demo order");
    place.type = "button";
    function totals() {
      var off = state.promo ? Math.round(order.shoe.price * 10) / 100 : 0;
      var tax = Math.round((order.shoe.price - off) * 6) / 100;
      return { off: off, tax: tax, total: order.shoe.price - off + tax };
    }
    function paintTotals() {
      var t = totals();
      rows.textContent = "";
      [["Subtotal", money(order.shoe.price)], ["Promo", "-" + money(t.off)], ["Delivery", "Free"], ["Sample tax (6%)", money(t.tax)], ["Total", money(t.total)]].forEach(function (r) {
        if (r[0] === "Promo" && !t.off) return;
        var line = el("div");
        line.appendChild(el("dt", "", r[0]));
        line.appendChild(el("dd", "", r[1]));
        rows.appendChild(line);
      });
      barTotal.textContent = money(t.total);
    }
    apply.addEventListener("click", function () {
      state.promo = !state.promo;
      apply.setAttribute("aria-pressed", String(state.promo));
      apply.textContent = state.promo ? "SAMPLE10 applied: 10% off" : "Apply SAMPLE10";
      paintTotals();
    });
    paintTotals();

    card(side, "Returns").appendChild(el("p", "type-copy", "Sample policy: return unworn shoes within 30 days. This is placeholder text, not a real store policy."));
    var fit = card(side, "Not sure about the fit?");
    var book = el("a", "btn-secondary", "Book an in-store fitting");
    book.href = "fitting.html?shoe=" + encodeURIComponent(order.shoe.id);
    fit.appendChild(book);

    place.addEventListener("click", function () {
      writeSession("gs-order", { pickup: state.pickup, store: state.store, total: totals().total });
      window.location.href = "checkout-complete.html";
    });
    bar.appendChild(barTotal);
    bar.appendChild(place);
    side.appendChild(bar);
  }

  function showComplete(page) {
    var main = page.querySelector("[data-main]");
    var order = currentOrder();
    var placed = readSession("gs-order") || { pickup: false, store: 0, total: order.shoe.price * 1.06 };
    var number = card(main, "Order DEMO-00482");
    number.appendChild(el("p", "type-copy", placed.pickup
      ? "Pick up at " + PICKUP[placed.store].name + ", " + PICKUP[placed.store].address + "."
      : "Shipping to " + SHIP_TO + "."));
    number.appendChild(el("p", "type-copy", "Total " + money(placed.total) + " on the demo card ending 0000."));
    orderLine(main, order);
    var next = el("a", "btn-primary", "Keep browsing shoes");
    next.href = "results.html";
    main.appendChild(next);
  }

  /* Product page --------------------------------------------------------- */
  function initProduct() {
    var host = document.querySelector("[data-product]");
    if (!host) return;
    var shoe = findShoe(params.get("shoe"));
    if (!shoe || !shoe.views) shoe = DATA.shoes.filter(function (s) { return s.views; })[0];
    document.title = shoe.brand + " " + shoe.name + " | Gazelle Sports";

    var photos = [{ src: shoeImage(shoe), label: "side view" }];
    var labels = { pair: "pair, angled view", top: "view from above", detail: "close-up of the upper and sole" };
    shoe.views.forEach(function (view) {
      photos.push({ src: "assets/images/shoes/views/" + shoe.id + "-" + view + ".jpg", label: labels[view], cover: view === "detail" });
    });

    var stage = host.querySelector("[data-stage]");
    var thumbs = host.querySelector("[data-thumbs]");
    var current = 0;
    function show(i) {
      current = (i + photos.length) % photos.length;
      stage.src = photos[current].src;
      stage.alt = shoe.brand + " " + shoe.name + ", " + photos[current].label;
      stage.classList.toggle("is-cover", !!photos[current].cover);
      Array.prototype.forEach.call(thumbs.children, function (b, n) { b.setAttribute("aria-pressed", String(n === current)); });
    }
    photos.forEach(function (photo, i) {
      var button = el("button", "product-thumb");
      button.type = "button";
      button.setAttribute("aria-label", "Show " + photo.label);
      var img = el("img", photo.cover ? "is-cover" : "");
      img.src = photo.src;
      img.alt = "";
      button.appendChild(img);
      button.addEventListener("click", function () { show(i); });
      thumbs.appendChild(button);
    });
    host.querySelector("[data-prev]").addEventListener("click", function () { show(current - 1); });
    host.querySelector("[data-next]").addEventListener("click", function () { show(current + 1); });
    show(0);

    var info = host.querySelector("[data-info]");
    info.appendChild(el("p", "card-brand", shoe.brand));
    info.appendChild(el("h1", "product-title", shoe.name));
    info.appendChild(el("p", "product-price", "$" + shoe.price.toFixed(2)));

    // US sizes in half steps up to 13, then 14 and 15.
    var sizeGroup = el("div", "product-group");
    sizeGroup.appendChild(el("h2", "type-subheading", "Select size (US women\u2019s)"));
    var grid = el("div", "product-sizes");
    var sizes = [];
    for (var n = shoe.sizes[0]; n <= shoe.sizes[1]; n += n < 13 ? 0.5 : 1) sizes.push(n);
    function choose(group, button) {
      Array.prototype.forEach.call(group.children, function (b) { b.setAttribute("aria-pressed", String(b === button)); });
    }
    function option(group, label) {
      var b = el("button", "btn-secondary", label);
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { choose(group, b); });
      group.appendChild(b);
      return b;
    }
    sizes.forEach(function (size) { option(grid, String(size)); });
    sizeGroup.appendChild(grid);
    info.appendChild(sizeGroup);

    var widthGroup = el("div", "product-group");
    widthGroup.appendChild(el("h2", "type-subheading", "Width"));
    var widths = el("div", "product-widths");
    shoe.widths.forEach(function (w) {
      var b = option(widths, w.charAt(0).toUpperCase() + w.slice(1));
      if (w === "standard") b.setAttribute("aria-pressed", "true");
    });
    widthGroup.appendChild(widths);
    info.appendChild(widthGroup);

    var actions = el("div", "product-actions");
    // Carries the choice to the demo checkout, in this browser tab only.
    var add = el("button", "btn-primary", "Add to cart");
    add.type = "button";
    var note = el("p", "type-copy");
    note.setAttribute("role", "status");
    add.addEventListener("click", function () {
      var size = grid.querySelector('[aria-pressed="true"]');
      if (!size) { note.textContent = "Choose a size first."; return; }
      var width = widths.querySelector('[aria-pressed="true"]');
      writeSession("gs-cart", { shoe: shoe.id, size: size.textContent, width: (width ? width.textContent : shoe.widths[0]).toLowerCase() });
      window.location.href = "checkout.html";
    });
    actions.appendChild(add);
    var save = el("button", "btn-secondary");
    save.type = "button";
    function paintSave() {
      var on = isSaved(shoe.id);
      save.textContent = on ? "Saved " : "Save ";
      var icon = el("i", "icon fa-heart" + (on ? " is-solid" : ""));
      icon.setAttribute("aria-hidden", "true");
      save.appendChild(icon);
    }
    save.addEventListener("click", function () { toggleSaved(shoe.id); paintSave(); });
    paintSave();
    actions.appendChild(save);
    actions.appendChild(note);
    info.appendChild(actions);

    var about = el("div", "product-group");
    about.appendChild(el("h2", "type-subheading", "About this shoe"));
    about.appendChild(el("p", "type-copy", shoe.description));
    var list = el("ul", "product-facts");
    [
      "Cushioning: " + DATA.words.cushion[shoe.cushion],
      "Support: " + shoe.support,
      "Toe box: " + shoe.toe.join(" or "),
      "Best for: " + shoe.run.map(function (r) { return DATA.words.run[r]; }).join(", ") + " running"
    ].forEach(function (fact) { list.appendChild(el("li", "", fact)); });
    about.appendChild(list);
    info.appendChild(about);

    var stores = DATA.filters.filter(function (f) { return f.key === "store"; })[0];
    if (stores) {
      var where = el("div", "product-group");
      where.appendChild(el("h2", "type-subheading", "In stock at"));
      where.appendChild(el("p", "type-copy", stores.options.filter(function (o) { return shoe.stores.indexOf(o.id) > -1; }).map(function (o) { return o.label; }).join(", ")));
      info.appendChild(where);
    }
  }

  /* Demo account: an invented person. Saved shoes, quiz answers, the booked
     fitting and a demo checkout order come from this browser if there are any;
     otherwise sample values are shown. ----------------------------------- */
  function initAccount() {
    var page = document.querySelector("[data-account]");
    if (!page) return;
    var host = page.querySelector("[data-cards]");

    function facts(box, rows) {
      var list = el("dl", "checkout-totals account-facts");
      rows.forEach(function (row) {
        var line = el("div");
        line.appendChild(el("dt", "", row[0]));
        line.appendChild(el("dd", "", row[1]));
        list.appendChild(line);
      });
      box.appendChild(list);
    }
    function shoeTiles(box, shoes) {
      var row = el("ul", "account-shoes");
      shoes.forEach(function (shoe) {
        var item = el("li");
        var link = linkBtn("account-shoe", "", "product.html?shoe=" + encodeURIComponent(shoe.id));
        var img = el("img");
        img.src = shoeImage(shoe);
        img.alt = "";
        link.appendChild(img);
        link.appendChild(el("span", "type-subheading", shoe.brand + " " + shoe.name));
        link.appendChild(el("span", "type-copy", money(shoe.price)));
        item.appendChild(link);
        row.appendChild(item);
      });
      var wrap = el("div", "account-swipe");
      var hint = el("span", "swipe-hint");
      hint.setAttribute("aria-hidden", "true");
      hint.appendChild(el("i", "icon fa-angle-right"));
      wrap.appendChild(row);
      wrap.appendChild(hint);
      box.appendChild(wrap);
      // Shown only while the row has more to scroll to, until the first swipe.
      function check() {
        var img = row.querySelector("img");
        if (img) hint.style.top = (img.offsetHeight / 2) + "px";
        hint.classList.toggle("is-unneeded", row.scrollWidth <= row.clientWidth + 1);
      }
      if (window.ResizeObserver) new ResizeObserver(check).observe(row);
      window.addEventListener("load", check);
      row.addEventListener("scroll", function () {
        if (row.scrollLeft > 4) hint.classList.add("is-gone");
      }, { passive: true });
    }

    var appt = getAppt();
    var fitting = card(host, "Upcoming Fitting");
    fitting.appendChild(apptCard(appt, appt.date === todayIso() ? "TODAY" : "UPCOMING"));
    fitting.appendChild(linkBtn("btn-primary", "Reschedule", "reschedule.html"));
    fitting.appendChild(linkBtn("btn-secondary account-phone", "Details and directions", "fitting-details.html"));

    var saved = getSaved().map(findShoe);
    var savedBox = card(host, "Saved Shoes");
    if (!saved.length) savedBox.appendChild(el("p", "type-copy", "Nothing saved yet, so here are some sample picks."));
    shoeTiles(savedBox, saved.length ? saved.slice(0, 6) : DATA.shoes.slice(0, 3));
    savedBox.appendChild(linkBtn("btn-secondary", "See all saved shoes", "saved.html"));

    var results = card(host, "Fitting Results");
    results.appendChild(el("p", "type-copy", "Notes from your sample fitter"));
    facts(results, [["Size", "8"], ["Width", "Standard"], ["Arch", "Medium"], ["Stride", "Neutral"]]);
    results.appendChild(el("p", "type-copy", "A neutral shoe with balanced cushioning should feel comfortable. Leave a thumb’s width at the toe."));
    var query = "";
    try { query = window.sessionStorage.getItem("gs-autosaved") || ""; } catch (e) { /* storage blocked: use the sample */ }
    var sample = !query;
    if (sample) query = "?run=road&gait=neutral&cushion=balanced&toe=standard";
    var given = new URLSearchParams(query);
    var answers = {};
    ANSWER_KEYS.forEach(function (key) { answers[key] = given.get(key) || ""; });
    var matches = DATA.shoes.map(function (shoe, i) { return { shoe: shoe, score: scoreShoe(shoe, answers), order: i }; })
      .sort(function (a, b) { return b.score - a.score || a.order - b.order; })
      .slice(0, 3).map(function (r) { return r.shoe; });
    results.appendChild(el("h3", "type-subheading", sample ? "Sample questionnaire matches" : "Your questionnaire matches"));
    shoeTiles(results, matches);
    results.appendChild(linkBtn("btn-secondary", "See why these match", "results.html" + query));
    results.appendChild(linkBtn("btn-secondary", "Retake the questionnaire", "questionnaire-1.html"));

    var orders = card(host, "Past Orders");
    var list = [
      { number: "DEMO-00317", shoe: "cloudrest-max", status: "Delivered September 14" },
      { number: "DEMO-00209", shoe: DATA.shoes[1].id, status: "Picked up April 2" }
    ];
    var placed = readSession("gs-order");
    if (placed) list.unshift({ number: "DEMO-00482", shoe: currentOrder().shoe.id, status: "Processing", total: placed.total });
    list.forEach(function (order) {
      var shoe = findShoe(order.shoe);
      var row = el("div", "checkout-item");
      var img = el("img");
      img.src = shoeImage(shoe);
      img.alt = "";
      var text = el("div", "account-order");
      text.appendChild(el("p", "type-subheading", shoe.brand + " " + shoe.name));
      text.appendChild(el("p", "type-copy", order.number + " · " + order.status));
      text.appendChild(el("p", "type-copy", money(order.total || shoe.price * 1.06)));
      var again = linkBtn("btn-secondary", "Buy again", "product.html?shoe=" + encodeURIComponent(shoe.id));
      again.setAttribute("aria-label", "Buy " + shoe.brand + " " + shoe.name + " again");
      text.appendChild(again);
      row.appendChild(img);
      row.appendChild(text);
      orders.appendChild(row);
    });

    var profile = card(host, "Profile");
    facts(profile, [
      ["Name", "Sample User"],
      ["Email", "user@example.com"],
      ["Address", "123 Example Lane, Sampleville, MI 00000"],
      ["Home store", PICKUP[0].name],
      ["Shoe size", "8, standard width"],
      ["Payment", "Demo saved card ending 0000"]
    ]);
    // The demo collects nothing, so editing only explains itself.
    var note = el("p", "demo-note", "");
    note.setAttribute("role", "status");
    var edit = el("button", "btn-secondary", "Edit profile");
    edit.type = "button";
    edit.addEventListener("click", function () { note.textContent = "Demo only: profile details can’t be changed."; });
    profile.appendChild(edit);
    profile.appendChild(note);

    // DOM order is the phone order; CSS puts the last column on the right.
    function column(boxes, name) {
      var wrap = el("div", "checkout-column " + name);
      boxes.forEach(function (box) { wrap.appendChild(box); });
      host.appendChild(wrap);
    }
    column([profile, results], "account-left");
    savedBox.classList.add("account-saved");
    host.appendChild(savedBox);
    column([fitting, orders], "account-right");
  }

  // Search on pages without forms: opens the browse page with the words typed.
  function initPlainSearch() {
    var box = document.querySelector("[data-search]");
    if (!box) return;
    var input = box.querySelector("input");
    function go() {
      var words = input.value.trim();
      window.location.href = "results.html" + (words ? "?q=" + encodeURIComponent(words) : "");
    }
    box.querySelector("button").addEventListener("click", go);
    input.addEventListener("keydown", function (event) { if (event.key === "Enter") go(); });
  }

  initPlainSearch();
  initAccount();
  initProduct();
  initCheckout();
  initHeader();
  initMenus();
  initMobileNav();
  initMobilePages();
  initInputs();
  initQuestion();
  initResults();
  initSwipeHint();
  initSaved();
  initBooking();
  initConfirmation();
  initRunts();
})();
