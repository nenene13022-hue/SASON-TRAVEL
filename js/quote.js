/* עמוד בקשת הצעה: טופס מהיר וטופס מפורט (7 שלבים).
   בשליחה נפתחת הודעת וואטסאפ עם כל הפרטים, ועותק נשלח במייל דרך EmailJS.
   וואטסאפ נפתח מיד בתוך הלחיצה (דפדפנים חוסמים חלון שנפתח אחרי המתנה לרשת),
   והמייל יוצא ברקע עם keepalive. בדפדפנים שבתוך אפליקציות (אינסטגרם, טיקטוק,
   פייסבוק) העמוד נעזב כשנפתח וואטסאפ, ולכן שם המייל מקבל כמה שניות לפני כן. */

var EMAILJS_SERVICE = "service_fz9q48h";
var EMAILJS_TEMPLATE = "template_cz6mcqi";
var EMAILJS_KEY = "dX1N7qdSYPAGsmx9i";
var EMAIL_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
var EMAIL_TIMEOUT_MS = 6000;
var TOTAL_STEPS = 7;

var quoteBusy = false;
var quickDates = null;
var fullDates = null;
var requestKind = "";
var cur = 0;
var fd = emptyLead();

function emptyLead() {
  return { trip: "", people: 2, isF: false, numKids: 0, kidsAges: [], dest: "", when: "", dateFrom: "", dateTo: "", nights: "", budget: "", lug: [], vibes: [], hotelStars: [] };
}

function $(id) { return document.getElementById(id); }

/* עזרים */
function isInAppBrowser() {
  var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  if (/TikTok|musical_ly|Bytedance|ByteDance|ByteLocale|trill_|aweme_|AppName\/trill/i.test(ua)) return true;
  if (/Instagram|FBAN|FBAV|FB_IAB|FB4A|Line\/|MicroMessenger|Snapchat|Twitter|LinkedInApp/i.test(ua)) return true;
  if (/; wv\)|WebView|WKWebView/i.test(ua)) return true;
  if (/iPhone|iPad|iPod/i.test(ua) && /AppleWebKit/i.test(ua) && !/Safari/i.test(ua)) return true;
  return false;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function isIsraeliPhone(value) {
  var digits = String(value || "").trim().replace(/[\s\-()]/g, "");
  if (digits.charAt(0) === "+") digits = digits.slice(1);
  if (digits.indexOf("00972") === 0) digits = "0" + digits.slice(5);
  else if (digits.indexOf("972") === 0) digits = "0" + digits.slice(3);
  if (!/^\d+$/.test(digits)) return false;
  return /^05\d{8}$/.test(digits) || /^0[23489]\d{7}$/.test(digits) || /^07[2-9]\d{7}$/.test(digits);
}

function formatDmyOrBlank(iso) {
  var p = isoParts(iso);
  if (!p) return "לא צוין";
  return "יום " + HE_DAYS[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()] + ", " + String(p.d).padStart(2, "0") + "/" + String(p.m).padStart(2, "0") + "/" + p.y;
}

function nightsLine(from, to) {
  var n = daysBetween(from, to);
  return n > 0 ? ["לילות: " + n] : [];
}

function blank(value) {
  return value && String(value).trim() ? String(value).trim() : "לא צוין";
}

function kindLabel() {
  return requestKind === "flights" ? "טיסה בלבד" : requestKind === "ski" ? "חופשת סקי" : "";
}

/* שליחת מייל */
function quoteTime() {
  try {
    return new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date());
  } catch (err) {
    return "";
  }
}

function buildTemplateParams(fields) {
  var name = fields.name || "";
  var phone = fields.phone || "";
  var email = fields.email || "";
  return {
    name: name,
    from_name: name,
    to_name: "SASON TRAVEL",
    phone: phone,
    tel: phone,
    email: email,
    from_email: email,
    reply_to: email,
    time: quoteTime(),
    message: fields.message || "",
    subject: "בקשת הצעה — " + (name || "לקוח מהאתר"),
    "g-recaptcha-response": fields.recaptcha || ""
  };
}

function waitAtMost(promise, ms) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      reject(new Error("timeout"));
    }, ms);
    promise.then(function (value) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(value);
    }, function (err) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(err);
    });
  });
}

function sendViaRest(params) {
  var body = JSON.stringify({ service_id: EMAILJS_SERVICE, template_id: EMAILJS_TEMPLATE, user_id: EMAILJS_KEY, template_params: params });
  function post(keepalive) {
    var opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: body, mode: "cors", credentials: "omit", cache: "no-store" };
    if (keepalive) opts.keepalive = true;
    return fetch(EMAIL_ENDPOINT, opts).then(function (res) {
      if (!res.ok) {
        var error = new Error("HTTP " + res.status);
        error.status = res.status;
        throw error;
      }
      return res;
    });
  }
  try {
    return post(true).catch(function (err) {
      if (err && err.status) throw err;
      return post(false);
    });
  } catch (err) {
    return post(false);
  }
}

function sendQuoteEmail(fields) {
  if (typeof fetch !== "function") return Promise.reject(new Error("no-fetch"));
  return waitAtMost(sendViaRest(buildTemplateParams(fields)), EMAIL_TIMEOUT_MS);
}

function goWhatsApp(url) {
  if (isInAppBrowser()) {
    window.location.href = url;
    return true;
  }
  var popup = null;
  try { popup = window.open(url, "_blank"); } catch (err) { popup = null; }
  if (popup) {
    try { popup.opener = null; } catch (err2) {}
  }
  return !!popup;
}

function deliverQuote(fields, url, show) {
  var emailDone = sendQuoteEmail(fields).then(function () { return true; }, function () { return false; });
  if (!isInAppBrowser()) {
    show(goWhatsApp(url) ? "opened" : "blocked");
    return emailDone;
  }
  show("leaving");
  return emailDone.then(function (ok) {
    goWhatsApp(url);
    return ok;
  });
}

function quoteText(state) {
  if (state === "opened") return "נפתחה הודעת וואטסאפ עם הפרטים. לחצו שם על שליחה כדי שהבקשה תגיע אלינו. לא נפתח? לחצו על הכפתור.";
  if (state === "leaving") return "מעבירים אתכם לוואטסאפ עם הפרטים. לחצו שם על שליחה. לא עבר? לחצו על הכפתור.";
  return "עוד צעד אחד: לחצו על הכפתור ושלחו את ההודעה בוואטסאפ.";
}

function armWhatsAppLink(link, url) {
  if (!link) return;
  link.href = url;
  if (isInAppBrowser()) {
    link.removeAttribute("target");
    link.removeAttribute("rel");
  } else {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
}

/* טופס מהיר */
function quickMessage(fields) {
  var lines = ["היי SASON TRAVEL, אשמח להצעה מהירה.", "", "שם: " + fields.name, "טלפון: " + fields.phone];
  if (kindLabel()) lines.push("סוג בקשה: " + kindLabel());
  lines.push("יעד: " + fields.dest, "תאריך יציאה: " + formatDmyOrBlank(fields.from), "תאריך חזרה: " + formatDmyOrBlank(fields.to));
  return lines.concat(nightsLine(fields.from, fields.to), ["נוסעים: " + (fields.people || "לא צוין")]).join("\n");
}

function showQuickStatus(state, url) {
  var box = $("q-status");
  box.innerHTML = "";
  var text = document.createElement("p");
  text.textContent = quoteText(state);
  var link = document.createElement("a");
  link.className = "btn btn-wa";
  link.innerHTML = icon("wa") + "שליחה בוואטסאפ";
  armWhatsAppLink(link, url);
  box.appendChild(text);
  box.appendChild(link);
  box.hidden = false;
}

function sendQuick(event) {
  if (event) event.preventDefault();
  if (quoteBusy) return false;
  var destEl = $("q-dest");
  var nameEl = $("q-name");
  var phoneEl = $("q-phone");
  var err = $("q-err");
  var dest = destEl.value.trim() || kindLabel();
  var name = nameEl.value.trim();
  var phone = phoneEl.value.trim();
  function fail(message, field) {
    err.textContent = message;
    if (field) {
      markInvalid(field, "q-err");
      field.focus();
    }
    return false;
  }
  if (!dest) return fail("כתבו יעד", destEl);
  if (!name) return fail("כתבו שם", nameEl);
  if (!phone) return fail("כתבו טלפון", phoneEl);
  if (!isIsraeliPhone(phone)) return fail("נא להזין מספר טלפון ישראלי תקין (לדוגמה 05X-XXXXXXX)", phoneEl);
  var token = window.SasonRecaptcha ? SasonRecaptcha.require("quick") : "";
  if (!token) {
    err.textContent = window.SasonRecaptcha ? "" : "יש לסמן \"אני לא רובוט\" לפני השליחה";
    return false;
  }
  err.textContent = "";
  var fields = { name: name, phone: phone, dest: dest, from: $("q-from").value || "", to: $("q-to").value || "", people: $("q-people").value };
  var text = quickMessage(fields);
  var url = waLink(text);
  var button = $("q-submit");
  quoteBusy = true;
  button.disabled = true;
  track("generate_lead", { form_type: "quick", destination: dest });
  deliverQuote({ name: name, phone: phone, email: "", message: text, recaptcha: token }, url, function (state) {
    showQuickStatus(state, url);
  }).then(function () {
    quoteBusy = false;
    button.disabled = false;
  });
  if (window.SasonRecaptcha) SasonRecaptcha.reset("quick");
  return false;
}

/* שדה שגוי מסומן גם לקוראי מסך, והסימון יורד כשמתחילים לתקן */
function markInvalid(field, errorId) {
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", errorId);
  if (field.dataset.invalidWatch) return;
  field.dataset.invalidWatch = "1";
  var clear = function () {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  };
  field.addEventListener("input", clear);
  field.addEventListener("change", clear);
}

/* טופס מפורט */
function showError(message, field) {
  $("ferr").textContent = message;
  if (field) {
    markInvalid(field, "ferr");
    field.focus();
  }
}

function clearError() {
  $("ferr").textContent = "";
}

function showStep(index) {
  for (var i = 0; i < TOTAL_STEPS; i++) {
    var step = $("s" + i);
    if (step) step.hidden = i !== index;
  }
  $("pf").style.width = ((index + 1) / TOTAL_STEPS * 100) + "%";
  $("step-label").textContent = "שלב " + (index + 1) + " מתוך " + TOTAL_STEPS;
  $("bb").hidden = index === 0;
  var next = $("bn");
  next.textContent = index === TOTAL_STEPS - 1 ? "שליחת הבקשה" : "המשך";
  if (index === 1) {
    $("ks").hidden = !fd.isF;
    if (fd.isF) buildKidAges();
  }
  $("privacy-note").hidden = index !== TOTAL_STEPS - 1;
  cur = index;
  clearError();
  if (window.SasonRecaptcha) {
    SasonRecaptcha.clearError("full");
    if (index === TOTAL_STEPS - 1) {
      if (SasonRecaptcha.ensure) SasonRecaptcha.ensure("full");
      else SasonRecaptcha.render("full");
      SasonRecaptcha.fit("full");
    }
  }
}

function markPressed(el) {
  el.setAttribute("aria-pressed", el.classList.contains("on") ? "true" : "false");
}

function clearGroup(group) {
  group.querySelectorAll(".op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
}

function onOption(el) {
  var group = el.closest(".options");
  var field = group.getAttribute("data-field");
  var value = el.getAttribute("data-value");
  var multi = group.hasAttribute("data-multi");
  if (multi) {
    el.classList.toggle("on");
    markPressed(el);
    if (el.classList.contains("on")) {
      if (fd[field].indexOf(value) === -1) fd[field].push(value);
    } else {
      fd[field] = fd[field].filter(function (item) { return item !== value; });
    }
    return;
  }
  var wasOn = el.classList.contains("on");
  clearGroup(group);
  if (!wasOn) {
    el.classList.add("on");
    markPressed(el);
  }
  fd[field] = wasOn ? "" : value;
  if (field === "dest" && !wasOn) $("dest-free").value = "";
  if (field === "trip") {
    fd.isF = !wasOn && value === "משפחה עם ילדים";
    if (!fd.isF) {
      fd.numKids = 0;
      fd.kidsAges = [];
    }
  }
}

function buildKidAges() {
  var count = fd.numKids || parseInt($("kids").value, 10) || 1;
  fd.numKids = count;
  if (!fd.kidsAges || fd.kidsAges.length !== count) fd.kidsAges = new Array(count).fill("");
  var html = "";
  for (var i = 0; i < count; i++) {
    html += '<div class="num-row"><label for="kid-age-' + i + '">ילד ' + (i + 1) + "</label>" +
      '<select class="input" id="kid-age-' + i + '" data-kid="' + i + '"><option value="">בחרו גיל</option>';
    for (var age = 0; age <= 17; age++) {
      html += "<option" + (String(fd.kidsAges[i]) === String(age) ? " selected" : "") + ">" + age + "</option>";
    }
    html += "</select></div>";
  }
  $("ka").innerHTML = html;
}

function nextStep() {
  clearError();
  if (cur === TOTAL_STEPS - 1) {
    submitLead();
    return;
  }
  if (cur === 0 && !fd.trip) {
    showError("נא לבחור עם מי אתם טסים");
    return;
  }
  if (cur === 1) {
    var adults = $("adults");
    if (!parseInt(adults.value, 10)) {
      showError("נא למלא כמות מבוגרים", adults);
      return;
    }
    fd.people = parseInt(adults.value, 10);
    if (fd.isF) {
      var kids = $("kids");
      if (!parseInt(kids.value, 10)) {
        showError("נא למלא כמות ילדים", kids);
        return;
      }
      fd.numKids = parseInt(kids.value, 10);
      for (var i = 0; i < fd.numKids; i++) {
        if (!fd.kidsAges[i] && fd.kidsAges[i] !== 0) {
          showError("נא לבחור גיל לילד " + (i + 1), $("kid-age-" + i));
          return;
        }
      }
    }
  }
  if (cur === 2) {
    var destInput = $("dest-free");
    if (destInput.value.trim()) fd.dest = destInput.value.trim();
    if (!fd.dest) {
      showError("נא לבחור או לכתוב יעד", destInput);
      return;
    }
  }
  if (cur === 3) {
    var from = $("df");
    var to = $("dt");
    if (!from.value && !fd.when) {
      showError("נא לבחור מתי, או לבחור תאריכים בלוח", $("f-dates"));
      return;
    }
    if (!to.value && !fd.nights) {
      showError(from.value ? "נא לבחור תאריך חזרה בלוח, או כמה לילות" : "נא לבחור כמה לילות");
      return;
    }
    fd.dateFrom = from.value;
    fd.dateTo = to.value;
  }
  showStep(cur + 1);
  var card = $("panel-full");
  if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function prevStep() {
  if (cur > 0) showStep(cur - 1);
}

function leadMessage(name, phone, note, email) {
  var kids = fd.isF ? fd.numKids + " (גילאים: " + (fd.kidsAges || []).join(", ") + ")" : "ללא";
  var lines = [
    "היי SASON TRAVEL! מילאתי את הטופס באתר ואשמח לקבל הצעה.",
    "",
    "שם: " + name,
    "טלפון: " + phone,
    "אימייל: " + (email || "לא צוין")
  ];
  if (kindLabel()) lines.push("סוג בקשה: " + kindLabel());
  return lines.concat([
    "סוג נסיעה: " + blank(fd.trip),
    "מבוגרים: " + blank(fd.people),
    "ילדים: " + kids,
    "יעד: " + blank(fd.dest),
    "מתי: " + blank(fd.when),
    "תאריך יציאה: " + formatDmyOrBlank(fd.dateFrom),
    "תאריך חזרה: " + formatDmyOrBlank(fd.dateTo),
    nightsLine(fd.dateFrom, fd.dateTo)[0] || "לילות: " + blank(fd.nights),
    "תקציב לאדם: " + blank(fd.budget),
    "כבודה: " + (fd.lug.length ? fd.lug.join(", ") : "לא צוין"),
    "העדפות: " + (fd.vibes.length ? fd.vibes.join(", ") : "לא צוין"),
    "כוכבי מלון: " + (fd.hotelStars.length ? fd.hotelStars.join(", ") : "לא צוין"),
    "הערות: " + blank(note)
  ]).join("\n");
}

function showLeadResult(state, url) {
  $("suc-title").textContent = state === "blocked" ? "עוד צעד אחד" : "ההודעה מוכנה בוואטסאפ";
  $("suc-text").textContent = quoteText(state);
  armWhatsAppLink($("cwa"), url);
  $("wizard").hidden = true;
  $("suc").classList.add("show");
}

function submitLead() {
  if (quoteBusy) return;
  var nameField = $("fn");
  var phoneField = $("fp");
  var emailField = $("fe");
  var name = nameField.value.trim();
  var phone = phoneField.value.trim();
  var email = emailField.value.trim();
  if (!name) return showError("נא למלא שם", nameField);
  if (!phone) return showError("נא למלא טלפון", phoneField);
  if (!isIsraeliPhone(phone)) return showError("נא להזין מספר טלפון ישראלי תקין (נייד או קווי, לדוגמה 05X-XXXXXXX)", phoneField);
  if (email && !isEmail(email)) return showError("נא להזין אימייל תקין, או להשאיר את השדה ריק", emailField);
  var token = window.SasonRecaptcha ? SasonRecaptcha.require("full") : "";
  if (!token) {
    if (!window.SasonRecaptcha) showError("יש לסמן \"אני לא רובוט\" לפני השליחה");
    return;
  }
  fd.dateFrom = $("df").value;
  fd.dateTo = $("dt").value;
  var text = leadMessage(name, phone, $("fno").value.trim(), email);
  var url = waLink(text);
  clearError();
  quoteBusy = true;
  $("bn").disabled = true;
  track("generate_lead", { form_type: "full", trip_type: fd.trip || "", destination: fd.dest || "" });
  deliverQuote({ name: name, phone: phone, email: email, message: text, recaptcha: token }, url, function (state) {
    showLeadResult(state, url);
  }).then(function () {
    quoteBusy = false;
    $("bn").disabled = false;
  });
  if (window.SasonRecaptcha) SasonRecaptcha.reset("full");
}

function resetForm() {
  if (!$("wizard")) return;
  fd = emptyLead();
  document.querySelectorAll("#wizard .op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
  ["df", "dt", "fn", "fp", "fe", "fno", "dest-free"].forEach(function (id) { if ($(id)) $(id).value = ""; });
  if (fullDates) fullDates.clear();
  if ($("adults")) $("adults").value = "2";
  if ($("kids")) $("kids").value = "1";
  $("wizard").hidden = false;
  if ($("suc")) $("suc").classList.remove("show");
  if ($("bn")) $("bn").disabled = false;
  quoteBusy = false;
  if (window.SasonRecaptcha) {
    SasonRecaptcha.reset("full");
    SasonRecaptcha.clearError("full");
  }
  applyPrefill();
  showStep(0);
}

/* טאבים */
function setTab(name) {
  document.querySelectorAll("[data-tab]").forEach(function (tab) {
    var on = tab.getAttribute("data-tab") === name;
    tab.setAttribute("aria-selected", on ? "true" : "false");
    tab.tabIndex = on ? 0 : -1;
    $("panel-" + tab.getAttribute("data-tab")).hidden = !on;
  });
  if (name === "full") copyQuickToFull();
  if (window.SasonRecaptcha) {
    if (name === "full" && SasonRecaptcha.ensure) SasonRecaptcha.ensure("full");
    SasonRecaptcha.fitAll();
  }
}

function copyQuickToFull() {
  var dest = $("q-dest").value.trim();
  if (dest && !fd.dest) {
    fd.dest = dest;
    $("dest-free").value = dest;
  }
  var from = $("q-from").value;
  if (from && !fd.dateFrom && fullDates) {
    fd.dateFrom = from;
    fd.dateTo = $("q-to").value;
    fullDates.set(from, fd.dateTo);
  }
  var people = parseInt($("q-people").value, 10);
  if (people) {
    fd.people = people;
    $("adults").value = String(people);
  }
  if ($("q-name").value.trim() && !$("fn").value.trim()) $("fn").value = $("q-name").value.trim();
  if ($("q-phone").value.trim() && !$("fp").value.trim()) $("fp").value = $("q-phone").value.trim();
}

/* מילוי מראש מקישור: ?deal=, ?dest=, ?kind= */
var prefill = { deal: null, dest: null };

function readPrefill() {
  var params = new URLSearchParams(location.search);
  var dealId = params.get("deal");
  if (dealId && typeof DEALS !== "undefined") {
    var today = todayInIsrael();
    DEALS.forEach(function (deal) {
      if (deal.id === dealId && isDealActive(deal, today)) prefill.deal = deal;
    });
  }
  var destId = params.get("dest");
  if (destId) prefill.dest = findDestination(destId);
  var kind = params.get("kind");
  if (kind === "flights" || kind === "ski") requestKind = kind;
}

function applyPrefill() {
  if (!$("dest-free")) return;
  var deal = prefill.deal;
  var dest = prefill.dest;
  if (deal) {
    fd.dest = deal.title;
    fd.dateFrom = deal.start || "";
    fd.dateTo = deal.end || "";
    $("dest-free").value = deal.title;
    if (fullDates) fullDates.set(deal.start || "", deal.end || "");
    if ($("fno") && !$("fno").value.trim()) $("fno").value = "מעוניין בדיל: " + deal.title + (deal.when ? " (" + deal.when + ")" : "");
  } else if (dest && dest.region !== "other") {
    fd.dest = dest.name;
    $("dest-free").value = dest.name;
  }
}

function showPrefillBanner() {
  var box = $("prefill");
  if (!box) return;
  var deal = prefill.deal;
  if (deal) {
    box.innerHTML = "<strong>הדיל שבחרתם:</strong> " + esc(deal.title) + " · " + esc(shortRange(deal.start, deal.end)) + " · החל מ־₪" + esc(String(deal.price).replace("₪", "").trim()) + " " + esc(deal.priceNote);
    box.hidden = false;
  } else if (requestKind) {
    box.innerHTML = "<strong>סוג הבקשה:</strong> " + esc(kindLabel()) + ". כתבו לאן ומתי, ונרכיב הצעה לפי התאריכים שלכם.";
    box.hidden = false;
  }
}

function watchFormStart(form, type) {
  if (!form) return;
  var sent = false;
  form.addEventListener("focusin", function () {
    if (sent) return;
    sent = true;
    track("form_start", { form_type: type });
  });
}

function initQuote() {
  if (!$("quick-form")) return;
  readPrefill();

  if (prefill.deal) {
    $("q-dest").value = prefill.deal.title;
  } else if (prefill.dest && prefill.dest.region !== "other") {
    $("q-dest").value = prefill.dest.name;
  }
  if (requestKind) $("q-dest").placeholder = requestKind === "ski" ? "לאן לסקי? למשל באנסקו, אנדורה" : "לאן טסים? למשל אתונה, ברלין";

  if (typeof DatePicker !== "undefined") {
    quickDates = DatePicker.attach({ trigger: $("q-dates"), fromInput: $("q-from"), toInput: $("q-to"), noteEl: $("q-dates-note"), placeholder: "בחרו יציאה וחזרה", name: "תאריכי נסיעה" });
    if ($("f-dates")) {
      fullDates = DatePicker.attach({ trigger: $("f-dates"), fromInput: $("df"), toInput: $("dt"), noteEl: $("f-dates-note"), placeholder: "בחרו יציאה וחזרה", name: "תאריכי נסיעה" });
    }
    if (prefill.deal) quickDates.set(prefill.deal.start || "", prefill.deal.end || "");
  }
  showPrefillBanner();

  $("quick-form").addEventListener("submit", sendQuick);
  watchFormStart($("quick-form"), "quick");
  if ($("wizard")) {
    watchFormStart($("wizard"), "full");
    $("wizard").addEventListener("click", function (event) {
      var option = event.target.closest(".op");
      if (option) onOption(option);
    });
    $("wizard").addEventListener("change", function (event) {
      var kid = event.target.getAttribute("data-kid");
      if (kid != null) fd.kidsAges[Number(kid)] = event.target.value;
    });
    $("kids").addEventListener("input", function () {
      fd.numKids = parseInt(this.value, 10) || 1;
      buildKidAges();
    });
    $("dest-free").addEventListener("input", function () {
      fd.dest = this.value;
      clearGroup($("s2").querySelector(".options"));
    });
    $("df").addEventListener("input", function () { fd.dateFrom = this.value; });
    $("dt").addEventListener("input", function () { fd.dateTo = this.value; });
    $("bn").addEventListener("click", nextStep);
    $("bb").addEventListener("click", prevStep);
    $("again").addEventListener("click", resetForm);

    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { setTab(tab.getAttribute("data-tab")); });
      tab.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        var next = tabs[(i + 1) % tabs.length];
        next.focus();
        setTab(next.getAttribute("data-tab"));
      });
    });

    resetForm();
    setTab(new URLSearchParams(location.search).get("form") === "full" ? "full" : "quick");
  }
}

initQuote();
