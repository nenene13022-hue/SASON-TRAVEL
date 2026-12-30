/* בורר תאריכים בעברית: יציאה וחזרה בלוח אחד.
   הלוח נפתח בחודש הנוכחי, החודש והשנה כתובים בראש הלוח, ימים שעברו חסומים,
   והטווח המלא (כולל שנה ומספר לילות) מוצג על הכפתור. כך קשה לבחור שנה לא נכונה.
   הערכים נשמרים בשדות hidden בפורמט YYYY-MM-DD. */
var DatePicker = (function () {
  var MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
  var DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
  var DAY_SHORT = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
  var MAX_MONTHS_AHEAD = 18;
  var FAR_DAYS = 300;
  var open = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function parts(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    return m ? { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) } : null;
  }
  function utc(value) {
    var p = parts(value);
    return p ? Date.UTC(p.y, p.m, p.d) : NaN;
  }
  function weekday(value) {
    var p = parts(value);
    return new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay();
  }
  function nights(from, to) { return Math.round((utc(to) - utc(from)) / 86400000); }
  function today() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (err) {
      var d = new Date();
      return iso(d.getFullYear(), d.getMonth(), d.getDate());
    }
  }
  function addMonths(y, m, n) {
    var t = y * 12 + m + n;
    return { y: Math.floor(t / 12), m: t % 12 };
  }
  function longDate(value) {
    var p = parts(value);
    return "יום " + DAYS[weekday(value)] + ", " + p.d + " ב" + MONTHS[p.m] + " " + p.y;
  }
  function rangeText(from, to) {
    var a = parts(from);
    if (!a) return "";
    if (!to) return "יציאה " + a.d + " ב" + MONTHS[a.m] + " " + a.y;
    var b = parts(to);
    var n = nights(from, to);
    var text;
    if (a.y === b.y && a.m === b.m) text = a.d + "-" + b.d + " ב" + MONTHS[a.m] + " " + a.y;
    else if (a.y === b.y) text = a.d + " ב" + MONTHS[a.m] + " עד " + b.d + " ב" + MONTHS[b.m] + " " + a.y;
    else text = a.d + " ב" + MONTHS[a.m] + " " + a.y + " עד " + b.d + " ב" + MONTHS[b.m] + " " + b.y;
    return text + " · " + (n === 1 ? "לילה אחד" : n + " לילות");
  }
  function farNote(from) {
    if (!from) return "";
    var days = Math.round((utc(from) - utc(today())) / 86400000);
    if (days < FAR_DAYS) return "";
    return "שימו לב: היציאה בעוד " + Math.round(days / 30) + " חודשים, ב" + MONTHS[parts(from).m] + " " + parts(from).y + ". אם התכוונתם לתאריך קרוב יותר, תקנו כאן.";
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function attach(opts) {
    var trigger = opts.trigger;
    var fromInput = opts.fromInput;
    var toInput = opts.toInput;
    var label = trigger.querySelector(".dp-value") || trigger;
    var placeholder = opts.placeholder || "בחרו תאריכים";
    var state = { from: fromInput.value || "", to: toInput.value || "", view: null, pending: false, focus: "" };
    var panel = null;
    var scrim = null;
    var live = null;

    function sheet() { return window.matchMedia && window.matchMedia("(max-width: 700px)").matches; }

    /* The panel lives under <body>: the hero clips overflow and the form's
       backdrop-filter would trap a fixed panel inside it. */
    function place() {
      if (!panel) return;
      if (sheet()) {
        panel.classList.add("is-sheet");
        panel.style.top = "";
        panel.style.left = "";
        return;
      }
      panel.classList.remove("is-sheet");
      var r = trigger.getBoundingClientRect();
      var width = panel.offsetWidth;
      var left = Math.min(Math.max(8, r.right - width), document.documentElement.clientWidth - width - 8);
      panel.style.left = (left + window.scrollX) + "px";
      panel.style.top = (r.bottom + window.scrollY + 6) + "px";
    }

    function render() {
      var text = rangeText(state.from, state.to);
      label.textContent = text || placeholder;
      trigger.classList.toggle("has-value", !!text);
      trigger.setAttribute("aria-label", (opts.name || "תאריכים") + ": " + (text || "לא נבחרו"));
      var note = opts.noteEl;
      if (note) {
        var far = farNote(state.from);
        note.textContent = far;
        note.hidden = !far;
      }
    }

    function commit() {
      fromInput.value = state.from;
      toInput.value = state.to;
      fromInput.dispatchEvent(new Event("input", { bubbles: true }));
      toInput.dispatchEvent(new Event("input", { bubbles: true }));
      render();
      if (opts.onChange) opts.onChange(state.from, state.to);
    }

    function minDate() { return (opts.min && opts.min()) || today(); }

    function maxDate() {
      var t = parts(today());
      var end = addMonths(t.y, t.m, MAX_MONTHS_AHEAD);
      return iso(end.y, end.m, 28);
    }

    function isBlocked(value) { return value < minDate() || value > maxDate(); }

    function close(returnFocus) {
      if (!panel) return;
      panel.remove();
      if (scrim) scrim.remove();
      scrim = null;
      panel = null;
      document.documentElement.classList.remove("dp-lock");
      window.removeEventListener("resize", place);
      open = null;
      trigger.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", outside, true);
      if (returnFocus) trigger.focus();
    }

    function outside(event) {
      if (panel && !panel.contains(event.target) && !trigger.contains(event.target)) close(false);
    }

    function announce(text) { if (live) live.textContent = text; }

    function pick(value) {
      if (!state.pending || !state.from || value <= state.from) {
        state.from = value;
        state.to = "";
        state.pending = true;
        announce("יציאה: " + longDate(value) + ". עכשיו בחרו תאריך חזרה.");
      } else {
        state.to = value;
        state.pending = false;
        announce("חזרה: " + longDate(value) + ". " + rangeText(state.from, state.to));
      }
      state.focus = value;
      draw();
    }

    function draw() {
      var p = state.view;
      var first = iso(p.y, p.m, 1);
      var lead = weekday(first);
      var count = new Date(Date.UTC(p.y, p.m + 1, 0)).getUTCDate();
      var title = panel.querySelector(".dp-title");
      title.textContent = MONTHS[p.m] + " " + p.y;
      var t = parts(today());
      panel.querySelector(".dp-prev").disabled = p.y * 12 + p.m <= t.y * 12 + t.m;
      panel.querySelector(".dp-next").disabled = p.y * 12 + p.m >= t.y * 12 + t.m + MAX_MONTHS_AHEAD;
      var step = panel.querySelector(".dp-step");
      step.textContent = state.pending ? "בחרו תאריך חזרה" : (state.from && state.to ? "התאריכים נבחרו. לחצו אישור, או בחרו יציאה חדשה" : "בחרו תאריך יציאה");
      var grid = panel.querySelector(".dp-grid");
      while (grid.firstChild) grid.removeChild(grid.firstChild);
      var row = null;
      for (var i = 0; i < lead + count; i++) {
        if (i % 7 === 0) {
          row = el("div", "dp-row");
          row.setAttribute("role", "row");
          grid.appendChild(row);
        }
        var cell = el("div", "dp-cell");
        cell.setAttribute("role", "gridcell");
        row.appendChild(cell);
        if (i < lead) continue;
        var day = i - lead + 1;
        var value = iso(p.y, p.m, day);
        var btn = el("button", "dp-day", String(day));
        btn.type = "button";
        btn.setAttribute("data-date", value);
        btn.setAttribute("aria-label", longDate(value));
        btn.tabIndex = -1;
        var blocked = isBlocked(value);
        if (blocked) {
          btn.disabled = true;
          btn.classList.add("is-blocked");
        }
        var isStart = value === state.from;
        var isEnd = value === state.to;
        if (isStart) btn.classList.add("is-start");
        if (isEnd) btn.classList.add("is-end");
        if (state.from && state.to && value > state.from && value < state.to) btn.classList.add("is-between");
        if (value === today()) btn.classList.add("is-today");
        btn.setAttribute("aria-pressed", isStart || isEnd ? "true" : "false");
        cell.appendChild(btn);
      }
      var summary = panel.querySelector(".dp-summary");
      summary.textContent = state.from ? rangeText(state.from, state.to) + (state.to ? "" : " · חזרה עדיין לא נבחרה") : "לא נבחרו תאריכים";
      panel.querySelector(".dp-done").disabled = !state.from;
      var target = grid.querySelector('[data-date="' + state.focus + '"]:not(:disabled)') ||
        grid.querySelector(".is-start:not(:disabled)") ||
        grid.querySelector(".dp-day:not(:disabled)");
      if (target) target.tabIndex = 0;
      return target;
    }

    function focusDay(value) {
      var p = parts(value);
      if (!p || isBlocked(value)) return;
      if (p.y !== state.view.y || p.m !== state.view.m) state.view = { y: p.y, m: p.m };
      state.focus = value;
      var target = draw();
      if (target) target.focus();
    }

    function move(days) {
      var current = state.focus || state.from || minDate();
      var p = parts(current);
      var d = new Date(Date.UTC(p.y, p.m, p.d + days));
      focusDay(iso(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    }

    function build() {
      panel = el("div", "dp-panel");
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "בחירת תאריכי נסיעה");
      var head = el("div", "dp-head");
      var prev = el("button", "dp-nav dp-prev", "›");
      prev.type = "button";
      prev.setAttribute("aria-label", "החודש הקודם");
      var title = el("p", "dp-title");
      title.setAttribute("aria-live", "polite");
      var next = el("button", "dp-nav dp-next", "‹");
      next.type = "button";
      next.setAttribute("aria-label", "החודש הבא");
      head.appendChild(prev);
      head.appendChild(title);
      head.appendChild(next);
      var step = el("p", "dp-step");
      var week = el("div", "dp-week");
      week.setAttribute("aria-hidden", "true");
      DAY_SHORT.forEach(function (d) { week.appendChild(el("span", "", d)); });
      var grid = el("div", "dp-grid");
      grid.setAttribute("role", "grid");
      var foot = el("div", "dp-foot");
      var summary = el("p", "dp-summary");
      var actions = el("div", "dp-actions");
      var clear = el("button", "dp-clear", "ניקוי");
      clear.type = "button";
      var done = el("button", "btn dp-done", "אישור");
      done.type = "button";
      actions.appendChild(clear);
      actions.appendChild(done);
      foot.appendChild(summary);
      foot.appendChild(actions);
      live = el("p", "dp-live");
      live.setAttribute("aria-live", "polite");
      [head, step, week, grid, foot, live].forEach(function (n) { panel.appendChild(n); });

      prev.addEventListener("click", function () { state.view = addMonths(state.view.y, state.view.m, -1); state.focus = ""; draw(); });
      next.addEventListener("click", function () { state.view = addMonths(state.view.y, state.view.m, 1); state.focus = ""; draw(); });
      clear.addEventListener("click", function () {
        state.from = "";
        state.to = "";
        state.pending = false;
        announce("התאריכים נוקו");
        commit();
        var t = draw();
        if (t) t.focus();
      });
      done.addEventListener("click", function () { state.pending = false; commit(); close(true); });
      grid.addEventListener("click", function (event) {
        var btn = event.target.closest(".dp-day");
        if (!btn || btn.disabled) return;
        pick(btn.getAttribute("data-date"));
        var again = grid.querySelector('[data-date="' + state.focus + '"]');
        if (again) again.focus();
        if (state.from && state.to) commit();
      });
      grid.addEventListener("keydown", function (event) {
        var key = event.key;
        var map = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 };
        if (map[key] !== undefined) {
          event.preventDefault();
          move(map[key]);
        } else if (key === "PageDown" || key === "PageUp") {
          event.preventDefault();
          var p = parts(state.focus || state.from || minDate());
          var t = addMonths(p.y, p.m, key === "PageDown" ? 1 : -1);
          var last = new Date(Date.UTC(t.y, t.m + 1, 0)).getUTCDate();
          focusDay(iso(t.y, t.m, Math.min(p.d, last)));
        }
      });
      panel.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          event.stopPropagation();
          state.pending = false;
          close(true);
          return;
        }
        if (event.key !== "Tab") return;
        var items = Array.prototype.filter.call(panel.querySelectorAll("button"), function (b) {
          return !b.disabled && (b.tabIndex >= 0);
        });
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
      return panel;
    }

    function show() {
      if (open && open !== api) open.close(false);
      state.from = fromInput.value || "";
      state.to = toInput.value || "";
      state.pending = false;
      var start = parts(state.from) || parts(minDate());
      state.view = { y: start.y, m: start.m };
      state.focus = state.from || "";
      build();
      if (sheet()) {
        scrim = el("div", "dp-scrim");
        document.body.appendChild(scrim);
        document.documentElement.classList.add("dp-lock");
      }
      document.body.appendChild(panel);
      panel.setAttribute("aria-modal", sheet() ? "true" : "false");
      place();
      window.addEventListener("resize", place);
      trigger.setAttribute("aria-expanded", "true");
      open = api;
      document.addEventListener("pointerdown", outside, true);
      var target = draw();
      if (target) target.focus({ preventScroll: true });
      if (!sheet()) {
        var r = panel.getBoundingClientRect();
        if (r.bottom > window.innerHeight) window.scrollBy({ top: r.bottom - window.innerHeight + 16, behavior: "smooth" });
      }
    }

    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", function () {
      if (panel) close(false);
      else show();
    });

    var api = {
      set: function (from, to) {
        state.from = from || "";
        state.to = to || "";
        state.pending = false;
        commit();
      },
      clear: function () { api.set("", ""); },
      close: close,
      text: function () { return rangeText(state.from, state.to); }
    };
    render();
    return api;
  }

  return { attach: attach, rangeText: rangeText, longDate: longDate, today: today };
})();
