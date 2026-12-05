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
    link.href = "fitting.html?shoe=" + encodeURIComponent(shoe.id);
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

    if (!hasAnswers) {
      document.querySelector("[data-results-sub]").textContent = "Answer a few questions to make these yours";
      var retake = document.querySelector("[data-retake]");
      retake.textContent = "Take the questionnaire";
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
      var why = hasAnswers ? whyChosen(shoe, answers) : "A customer favorite. Take the questionnaire and we will explain which shoes suit you and why.";
      var whyColumn = el("div", "card-why");
      whyColumn.appendChild(makeHeart(shoe));
      whyColumn.appendChild(el("p", "card-why-text", noRunt(why + " This shoe has been automatically added to your saved items.")));
      card.appendChild(whyColumn);
      recHost.appendChild(card);
    });

    var query = (params.get("q") || "").trim().toLowerCase();
    // A search looks through every shoe, including the top three.
    var pool = query ? DATA.shoes.filter(function (shoe) {
      return (shoe.brand + " " + shoe.name).toLowerCase().indexOf(query) > -1;
    }) : rest;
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

  initHeader();
  initMenus();
  initInputs();
  initQuestion();
  initResults();
  initSaved();
  initBooking();
  initConfirmation();
})();
