var WA_NUMBER = "972545412040";
var SITE_ORIGIN = "https://nenene13022-hue.github.io/SASON-TRAVEL/";
var WEBP_READY = {
  "images/destinations/amsterdam.jpg": true,
  "images/destinations/athens.jpg": true,
  "images/destinations/barcelona.jpg": true,
  "images/destinations/bucharest.jpg": true,
  "images/destinations/budapest.jpg": true,
  "images/destinations/dubai.jpg": true,
  "images/destinations/larnaca.jpg": true,
  "images/destinations/prague-charles.jpg": true,
  "images/destinations/rhodes.jpg": true,
  "images/destinations/rome.jpg": true,
  "images/destinations/sofia.jpg": true,
  "images/destinations/tbilisi.jpg": true,
  "images/destinations/thailand.jpg": true,
  "images/destinations/usa.jpg": true,
  "images/destinations/vienna.jpg": true,
  "images/destinations/batumi.jpg": true,
  "images/destinations/surprise.jpg": true,
  "images/destinations/hero-rome.jpg": true,
  "images/destinations/hero-prague.jpg": true
};
var cur = 0;
var TOT = 7;
var fd = emptyLead();
var revealObserver = null;
function getRevealObserver() {
  if (!revealObserver && typeof IntersectionObserver !== "undefined") {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add("vis");
      });
    }, { threshold: 0.08 });
  }
  return revealObserver;
}

function emptyLead() {
  return {
    trip: "",
    people: 2,
    isF: false,
    numKids: 0,
    kidsAges: [],
    dest: "",
    when: "",
    dateFrom: "",
    dateTo: "",
    nights: "",
    budget: "",
    lug: [],
    vibes: [],
    hotelStars: []
  };
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function waIcon() {
  return '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.555 4.116 1.528 5.845L0 24l6.335-1.51A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.002-1.368l-.36-.213-3.76.896.952-3.653-.234-.374A9.818 9.818 0 1112 21.818z"/></svg>';
}

function waLink(text) {
  return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
}

var EMAILJS_SERVICE = "service_fz9q48h";
var EMAILJS_TEMPLATE = "template_cz6mcqi";
var EMAILJS_KEY = "dX1N7qdSYPAGsmx9i";
var EMAIL_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
var EMAIL_TIMEOUT_MS = 6000;
var quoteBusy = false;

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

function quoteTime() {
  try {
    return new Intl.DateTimeFormat("he-IL", {
      timeZone: "Asia/Jerusalem",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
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
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      var err = new Error("timeout");
      err.code = "timeout";
      reject(err);
    }, ms);
    promise.then(function (value) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    }, function (err) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
  });
}

function sendViaRest(params) {
  var body = JSON.stringify({
    service_id: EMAILJS_SERVICE,
    template_id: EMAILJS_TEMPLATE,
    user_id: EMAILJS_KEY,
    template_params: params
  });
  function post(useKeepalive) {
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body,
      mode: "cors",
      credentials: "omit",
      cache: "no-store"
    };
    if (useKeepalive) opts.keepalive = true;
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
  try {
    popup = window.open(url, "_blank");
  } catch (err) {
    popup = null;
  }
  if (popup) {
    try { popup.opener = null; } catch (err2) {}
  }
  return !!popup;
}

/* WhatsApp is the channel that always delivers, so it opens first, inside the
   click itself: browsers (Safari above all) block window.open once the click
   has waited on a network request. The email copy goes out in the background
   with keepalive, so it finishes even if the visitor leaves for WhatsApp.
   In-app browsers (Instagram, TikTok, Facebook) leave the page when they open
   WhatsApp, so there the email gets a short head start first, and WhatsApp
   opens whether or not the email went through. */
/* Google Analytics events. Never send names, phones or emails here. */
function track(name, params) {
  try {
    if (typeof gtag === "function") gtag("event", name, params || {});
  } catch (err) {}
}

function clickPlace(el) {
  if (el.closest(".wfab")) return "floating_button";
  if (el.closest(".site-header")) return "header";
  if (el.closest(".deal-card")) return "deal_card";
  if (el.closest(".dov")) return "destination";
  if (el.closest(".search-bar, .form-panel")) return "form";
  if (el.closest(".site-footer")) return "footer";
  return "page";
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

function fillQuoteStatus(box, state, url) {
  if (!box) return;
  while (box.firstChild) box.removeChild(box.firstChild);
  var text = document.createElement("p");
  text.className = "q-ok";
  text.textContent = quoteText(state);
  var link = document.createElement("a");
  link.className = "btn btn-hot q-wa";
  link.textContent = "שליחה בוואטסאפ";
  armWhatsAppLink(link, url);
  box.appendChild(text);
  box.appendChild(link);
  box.hidden = false;
}

function todayInIsrael(now) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now || new Date());
}

function formatDmy(iso) {
  var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!match) return "";
  return match[3] + "/" + match[2] + "/" + match[1];
}

function formatDmyOrBlank(iso) {
  var dmy = formatDmy(iso);
  if (!dmy) return "לא צוין";
  var p = iso.split("-").map(Number);
  var day = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"][new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
  return "יום " + day + ", " + dmy;
}

function nightsLine(from, to) {
  if (!formatDmy(from) || !formatDmy(to)) return [];
  var n = daysUntil(to, from);
  return n > 0 ? ["לילות: " + n] : [];
}

var quickDates = null;
var fullDates = null;

function isIsraeliPhone(value) {
  var digits = String(value || "").trim().replace(/[\s\-()]/g, "");
  if (digits.charAt(0) === "+") digits = digits.slice(1);
  if (digits.indexOf("00972") === 0) digits = "0" + digits.slice(5);
  else if (digits.indexOf("972") === 0) digits = "0" + digits.slice(3);
  if (!/^\d+$/.test(digits)) return false;
  if (/^05\d{8}$/.test(digits)) return true;
  if (/^0[23489]\d{7}$/.test(digits)) return true;
  if (/^07[2-9]\d{7}$/.test(digits)) return true;
  return false;
}

function photoHtml(src, alt, width, height, loading) {
  var loadAttr = loading ? ' loading="' + loading + '"' : "";
  var priority = loading === "eager" ? ' fetchpriority="high"' : "";
  var img = '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + width + '" height="' + height + '"' + loadAttr + priority + ' decoding="async">';
  if (!WEBP_READY[src]) return img;
  var webp = src.replace(/\.jpe?g$/i, ".webp");
  return '<picture><source srcset="' + esc(webp) + '" type="image/webp">' + img + "</picture>";
}

function dealAmount(price) {
  var digits = String(price || "").replace(/[^\d]/g, "");
  return digits ? String(Number(digits)) : "";
}

function syncDealJsonLd(active) {
  var existing = document.getElementById("deals-jsonld");
  if (!active.length) {
    if (existing) existing.remove();
    return;
  }
  var graph = [];
  active.forEach(function (deal) {
    var price = dealAmount(deal.price);
    if (!price || !deal.start) return;
    graph.push({
      "@type": "TouristTrip",
      "name": deal.title,
      "description": (deal.lines || []).concat([deal.when || ""]).filter(Boolean).join(" · "),
      "image": SITE_ORIGIN + deal.image,
      "provider": {
        "@type": "TravelAgency",
        "name": "SASON TRAVEL",
        "url": SITE_ORIGIN,
        "telephone": "+972-54-541-2040"
      },
      "offers": {
        "@type": "Offer",
        "price": price,
        "priceCurrency": "ILS",
        "validThrough": deal.start,
        "url": SITE_ORIGIN + "#deals"
      }
    });
  });
  if (!existing) {
    existing = document.createElement("script");
    existing.id = "deals-jsonld";
    existing.type = "application/ld+json";
    document.head.appendChild(existing);
  }
  existing.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function stars(count) {
  var text = "";
  var n = Number(count) || 0;
  for (var i = 0; i < n; i++) text += "★";
  return text;
}

function watchReveal(root) {
  var nodes = (root || document).querySelectorAll(".rv, .rise");
  var observer = getRevealObserver();
  if (!observer || typeof document === "undefined") {
    nodes.forEach(function (el) { el.classList.add("vis"); });
    return;
  }
  nodes.forEach(function (el) { observer.observe(el); });
}

function daysUntil(start, today) {
  var a = start.split("-").map(Number);
  var b = today.split("-").map(Number);
  var from = Date.UTC(b[0], b[1] - 1, b[2]);
  var to = Date.UTC(a[0], a[1] - 1, a[2]);
  return Math.round((to - from) / 86400000);
}

function departureLabel(start, today) {
  var days = daysUntil(start, today);
  if (days < 0 || days > 45) return "";
  if (days === 0) return "יוצאים היום";
  if (days === 1) return "יוצאים מחר";
  return "בעוד " + days + " ימים";
}

function priceAmount(price) {
  return String(price == null ? "" : price).replace("₪", "").trim();
}

function renderDeals() {
  var today = todayInIsrael();
  var active = DEALS.filter(function (deal) { return isDealActive(deal, today); });
  active.sort(function (a, b) {
    if (a.start < b.start) return -1;
    if (a.start > b.start) return 1;
    return 0;
  });
  var grid = document.getElementById("deals-grid");
  var empty = document.getElementById("deals-empty");
  var note = document.getElementById("deals-note");
  if (!active.length) {
    grid.innerHTML = "";
    grid.hidden = true;
    empty.hidden = false;
    if (note) note.hidden = true;
    syncDealJsonLd(active);
    return;
  }
  empty.hidden = true;
  grid.hidden = false;
  if (note) note.hidden = false;
  syncDealJsonLd(active);
  grid.innerHTML = active.map(function (deal, n) {
    var lines = (deal.lines || []).map(function (line) {
      return "<li>" + esc(line) + "</li>";
    }).join("");
    var soon = departureLabel(deal.start, today);
    var soonHtml = soon ? '<p class="dcountdown">' + esc(soon) + "</p>" : "";
    var starRow = deal.stars
      ? '<p class="dstars">' + esc(deal.stars) + " כוכבים</p>"
      : "";
    return '<article class="deal-card rv" style="--i:' + (n % 3) + '" id="deal-' + esc(deal.id) + '">' +
      '<div class="deal-photo">' + photoHtml(deal.image, deal.imageAlt, 800, 500, "lazy") +
      '<span class="deal-badge">' + esc(deal.tag) + "</span></div>" +
      '<div class="deal-body">' +
      '<h3>' + esc(deal.title) + "</h3>" +
      starRow +
      '<p class="deal-dates">' + esc(deal.when) + (soon ? " · " + esc(soon) : "") + "</p>" +
      '<ul class="chips">' + lines.replace(/<li>/g, '<li class="chip">') + "</ul>" +
      '<p class="deal-price"><span class="deal-from">החל מ־</span><bdi class="deal-amount" dir="ltr">₪' + esc(priceAmount(deal.price)) + "</bdi></p>" +
      '<p class="deal-per">' + esc(deal.priceNote) + "</p>" +
      (deal.credit ? '<a class="deal-credit" href="' + esc(deal.credit.href) + '" target="_blank" rel="noopener noreferrer">צילום: ' + esc(deal.credit.name) + " · ויקימדיה קומונס · " + esc(deal.credit.license) + "</a>" : "") +
      '<div class="deal-actions">' +
      '<a class="btn btn-hot" href="#contact" data-quote="' + esc(deal.id) + '">לבקשת הצעה</a>' +
      '<a class="btn btn-wa deal-wa" href="' + esc(waLink(deal.waText)) + '" target="_blank" rel="noopener noreferrer" aria-label="וואטסאפ על ' + esc(deal.title) + '">' + waIcon() + "</a>" +
      "</div></div></article>";
  }).join("");
  watchReveal(grid);
}

function renderDestinations() {
  var grid = document.getElementById("dest-grid");
  var toggle = document.getElementById("toggle-dest-btn");
  var hasMore = DESTINATIONS.some(function (item) { return item.more; });
  toggle.hidden = !hasMore;
  var lastMain = -1;
  DESTINATIONS.forEach(function (item, i) { if (!item.more) lastMain = i; });
  grid.innerHTML = DESTINATIONS.map(function (item, i) {
    return '<button type="button" class="dest-card rv' + (item.more ? " is-more" : "") + (i === lastMain ? " is-last-main" : "") + '" style="--i:' + (i % 4) + '" data-id="' + esc(item.id) + '">' +
      photoHtml(item.image, item.imageAlt, 800, 1000, "lazy") +
      '<span class="gib"><span class="glbl">' + esc(item.countryEn) + '</span><span class="gnm">' + esc(item.name) + "</span></span></button>";
  }).join("");
  watchReveal(grid);
  renderDestCredits();
}

function renderDestCredits() {
  var box = document.getElementById("dest-credits");
  if (!box || typeof DESTINATIONS === "undefined") return;
  box.innerHTML = DESTINATIONS.map(function (item) {
    if (!item.credit) return "";
    return "<li><span class=\"dest-credit-name\">" + esc(item.name) + "</span> " + creditLine(item.credit) + "</li>";
  }).join("");
}

function creditLine(credit) {
  if (!credit) return "";
  return '<a class="photo-credit" href="' + esc(credit.href) + '" target="_blank" rel="noopener noreferrer">צילום: ' +
    esc(credit.name) + " · ויקימדיה קומונס · " + esc(credit.license) + "</a>";
}

function openDest(id) {
  var item = null;
  for (var i = 0; i < DESTINATIONS.length; i++) {
    if (DESTINATIONS[i].id === id) item = DESTINATIONS[i];
  }
  if (!item) return;
  var highlights = item.highlights.map(function (line) {
    return "<li>" + esc(line) + "</li>";
  }).join("");
  document.getElementById("dpc").innerHTML =
    '<button class="back-btn" type="button" onclick="closeDest()">חזרה ליעדים</button>' +
    '<figure class="dhero">' + photoHtml(item.image, item.imageAlt, 800, 500) + "</figure>" +
    creditLine(item.credit) +
    '<p class="kicker">' + esc(item.countryEn) + "</p>" +
    '<h2 class="dest-title">' + esc(item.name) + "</h2>" +
    '<div class="dg2"><div class="dcd"><h3>על היעד</h3><p>' + esc(item.desc) + "</p></div>" +
    '<div class="dstack"><div class="dcd"><h3>מתי כדאי</h3><p>' + esc(item.bestTime) + "</p></div>" +
    '<div class="dcd"><h3>טיסה</h3><p>' + esc(item.flight) + "</p></div></div></div>" +
    '<div class="dhl"><h3>מה לעשות שם</h3><ul class="hlg">' + highlights + "</ul></div>" +
    '<div class="ddl"><div><h3>' + esc(item.packageName) + "</h3><p>" + esc(item.packageInfo) + "</p></div>" +
    '<p class="dpr2">' + esc(item.price) + "<span>" + esc(item.priceNote) + "</span></p></div>" +
    '<div class="dct"><h3>לבקשת הצעה</h3><p>שלחו הודעה ונחזור עם טיסה ומלון.</p>' +
    '<a class="btn btn-primary dwb2" href="' + esc(waLink(item.wa)) + '" target="_blank" rel="noopener noreferrer">' + waIcon() + " וואטסאפ</a></div>";
  var dov = document.getElementById("dov");
  dov.classList.add("open");
  document.body.style.overflow = "hidden";
  if (!destState) {
    history.pushState({ sasonDest: id }, "");
    destState = true;
  }
  document.querySelector("#dov .back-btn").focus();
}

var destState = false;

function closeDest(fromPop) {
  var dov = document.getElementById("dov");
  dov.classList.remove("open");
  document.body.style.overflow = "";
  if (fromPop === true) {
    destState = false;
    return;
  }
  if (destState) {
    destState = false;
    history.back();
  }
}

function toggleDestinations() {
  var grid = document.getElementById("dest-grid");
  var open = grid.classList.toggle("show-more");
  var label = document.querySelector("#toggle-dest-btn .toggle-label");
  var arrow = document.getElementById("dest-arrow");
  var button = document.getElementById("toggle-dest-btn");
  label.textContent = open ? "הצג פחות" : "יעדים נוספים";
  arrow.style.transform = open ? "rotate(180deg)" : "";
  button.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    grid.querySelectorAll(".is-more").forEach(function (el) { el.classList.add("vis"); });
  }
}

function toggleFaq(button) {
  var item = button.closest(".fi");
  var open = item.classList.contains("open");
  document.querySelectorAll(".fi").forEach(function (row) {
    row.classList.remove("open");
    var control = row.querySelector(".fq2");
    if (control) control.setAttribute("aria-expanded", "false");
  });
  if (!open) {
    item.classList.add("open");
    button.setAttribute("aria-expanded", "true");
  }
}

function setMenu(open) {
  var nav = document.getElementById("topnav");
  var button = document.getElementById("nav-toggle");
  nav.classList.toggle("menu-open", open);
  button.setAttribute("aria-expanded", open ? "true" : "false");
  button.setAttribute("aria-label", open ? "סגירת תפריט" : "פתיחת תפריט");
}

function toggleMenu() {
  setMenu(!document.getElementById("topnav").classList.contains("menu-open"));
}

function showError(message, field) {
  document.getElementById("ferr").innerHTML = '<div class="eb">' + esc(message) + "</div>";
  if (field) {
    field.style.borderColor = "rgba(255,0,0,0.4)";
    field.focus();
    setTimeout(function () { field.style.borderColor = ""; }, 3000);
  }
  document.getElementById("ferr").scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearError() {
  var box = document.getElementById("ferr");
  if (box) box.innerHTML = "";
}

function showStep(index) {
  for (var i = 0; i < TOT; i++) {
    var step = document.getElementById("s" + i);
    if (step) step.style.display = i === index ? "block" : "none";
  }
  document.getElementById("pf").style.width = ((index + 1) / TOT * 100) + "%";
  document.getElementById("bb").style.display = index > 0 ? "inline-flex" : "none";
  var next = document.getElementById("bn");
  if (index === TOT - 1) {
    next.textContent = "שליחת הבקשה";
    next.className = "btn btn-primary bs2";
  } else {
    next.textContent = "המשך";
    next.className = "btn btn-primary bn2";
  }
  if (index === 1) {
    var kids = document.getElementById("ks");
    kids.style.display = fd.isF ? "block" : "none";
    if (fd.isF) buildKidAges();
  }
  document.querySelector("#modal .mb").scrollTop = 0;
  var privacy = document.getElementById("privacy-note");
  if (privacy) privacy.hidden = index !== TOT - 1;
  var fullCaptcha = document.getElementById("full-captcha");
  if (fullCaptcha) fullCaptcha.hidden = index !== TOT - 1;
  cur = index;
  clearError();
  if (window.SasonRecaptcha) {
    SasonRecaptcha.clearError("full");
    if (index === TOT - 1) {
      SasonRecaptcha.render("full");
      SasonRecaptcha.fit("full");
    }
  }
}

function markPressed(el) {
  el.setAttribute("aria-pressed", el.classList.contains("on") ? "true" : "false");
}

function pickOne(el, field, value) {
  var wasOn = el.classList.contains("on");
  el.closest(".og").querySelectorAll(".op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
  if (!wasOn) {
    el.classList.add("on");
    fd[field] = value;
    if (field === "dest") {
      var destInput = document.querySelector("#s2 input[type=text]");
      if (destInput) destInput.value = "";
    }
  } else {
    fd[field] = "";
  }
  markPressed(el);
}

function setCustomDest(value) {
  fd.dest = value;
  document.querySelectorAll("#s2 .op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
}

function pickTrip(el, value) {
  var wasOn = el.classList.contains("on");
  el.closest(".og").querySelectorAll(".op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
  if (!wasOn) {
    el.classList.add("on");
    fd.trip = value;
    fd.isF = value === "משפחה עם ילדים";
    if (!fd.isF) {
      fd.numKids = 0;
      fd.kidsAges = [];
    }
  } else {
    fd.trip = "";
    fd.isF = false;
    fd.numKids = 0;
    fd.kidsAges = [];
  }
  markPressed(el);
}

function toggleList(el, field, value) {
  el.classList.toggle("on");
  markPressed(el);
  if (el.classList.contains("on")) {
    if (fd[field].indexOf(value) === -1) fd[field].push(value);
  } else {
    fd[field] = fd[field].filter(function (item) { return item !== value; });
  }
}

function buildKidAges() {
  var count = fd.numKids || 1;
  if (!fd.kidsAges || fd.kidsAges.length !== count) fd.kidsAges = new Array(count).fill("");
  var html = "גיל כל ילד:";
  for (var i = 0; i < count; i++) {
    html += '<div class="kid-row"><label class="fl3" for="kid-age-' + i + '">ילד ' + (i + 1) + ':</label>' +
      '<select class="fin" id="kid-age-' + i + '" onchange="setKidAge(' + i + ', this.value)"><option value="">בחר גיל</option>';
    for (var age = 0; age <= 17; age++) {
      var selected = String(fd.kidsAges[i] || "") === String(age) ? " selected" : "";
      html += "<option" + selected + ">" + age + "</option>";
    }
    html += "</select></div>";
  }
  document.getElementById("ka").innerHTML = html;
}

function setKidAge(index, value) {
  if (!fd.kidsAges) fd.kidsAges = [];
  fd.kidsAges[index] = value;
}

function resetForm() {
  cur = 0;
  fd = emptyLead();
  document.querySelectorAll(".op").forEach(function (option) {
    option.classList.remove("on");
    markPressed(option);
  });
  var today = todayInIsrael();
  var from = document.getElementById("df");
  var to = document.getElementById("dt");
  from.min = today;
  to.min = today;
  from.value = "";
  to.value = "";
  if (fullDates) fullDates.clear();
  document.getElementById("fn").value = "";
  document.getElementById("fp").value = "";
  var emailField = document.getElementById("fe");
  if (emailField) emailField.value = "";
  document.getElementById("fno").value = "";
  var destFree = document.getElementById("dest-free");
  if (destFree) destFree.value = "";
  var adults = document.querySelector("#s1 input[type=number]");
  if (adults) adults.value = "2";
  var kids = document.querySelector("#ks input[type=number]");
  if (kids) kids.value = "1";
  document.getElementById("mbo").style.display = "";
  document.getElementById("mft").style.display = "";
  document.querySelector("#modal .mh").style.display = "";
  document.getElementById("suc").classList.remove("show");
  var nextBtn = document.getElementById("bn");
  if (nextBtn) nextBtn.disabled = false;
  quoteBusy = false;
  if (window.SasonRecaptcha) {
    SasonRecaptcha.reset("full");
    SasonRecaptcha.clearError("full");
  }
  showStep(0);
}

function openModal() {
  if (document.getElementById("suc").classList.contains("show")) resetForm();
  var contact = document.getElementById("contact");
  if (contact) contact.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeModal() {
  document.body.style.overflow = "";
}

function nextStep() {
  clearError();
  if (cur === TOT - 1) {
    submitLead();
    return;
  }
  if (cur === 0 && !fd.trip) {
    showError("נא לבחור עם מי אתם טסים");
    return;
  }
  if (cur === 1) {
    var adults = document.querySelector("#s1 input[type=number]");
    if (!parseInt(adults && adults.value, 10)) {
      showError("נא למלא כמות מבוגרים", adults);
      return;
    }
    fd.people = parseInt(adults.value, 10);
    if (fd.isF) {
      var kids = document.querySelector("#ks input[type=number]");
      if (!parseInt(kids && kids.value, 10)) {
        showError("נא למלא כמות ילדים", kids);
        return;
      }
      fd.numKids = parseInt(kids.value, 10);
      for (var i = 0; i < fd.numKids; i++) {
        if (!fd.kidsAges[i] && fd.kidsAges[i] !== 0) {
          showError("נא לבחור גיל לילד " + (i + 1));
          return;
        }
      }
    }
  }
  if (cur === 2) {
    var destInput = document.querySelector("#s2 input[type=text]");
    if (!fd.dest && !(destInput && destInput.value.trim())) {
      showError("נא לבחור או לכתוב יעד", destInput);
      return;
    }
    if (destInput && destInput.value.trim()) fd.dest = destInput.value.trim();
  }
  if (cur === 3) {
    var from = document.getElementById("df");
    var to = document.getElementById("dt");
    var trigger = document.getElementById("f-dates");
    if (!from.value && !fd.when) {
      showError("נא לבחור מתי, או לבחור תאריכים בלוח", trigger);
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
}

function prevStep() {
  if (cur > 0) showStep(cur - 1);
}

function blank(value) {
  return value && String(value).trim() ? String(value).trim() : "לא צוין";
}

function leadMessage(name, phone, note, email) {
  var kids = fd.isF
    ? fd.numKids + " (גילאים: " + (fd.kidsAges || []).join(", ") + ")"
    : "ללא";
  return [
    "היי SASON TRAVEL! מילאתי את הטופס באתר ואשמח לקבל הצעה.",
    "",
    "שם: " + name,
    "טלפון: " + phone,
    "אימייל: " + (email || "לא צוין"),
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
  ].join("\n");
}

function showLeadResult(state, url) {
  var title = document.getElementById("suc-title");
  var body = document.getElementById("suc-text");
  if (title) title.textContent = state === "blocked" ? "עוד צעד אחד" : "ההודעה מוכנה בוואטסאפ";
  if (body) body.textContent = quoteText(state);
  armWhatsAppLink(document.getElementById("cwa"), url);
  document.getElementById("mbo").style.display = "none";
  document.getElementById("mft").style.display = "none";
  document.querySelector("#modal .mh").style.display = "none";
  document.getElementById("suc").classList.add("show");
}

function submitLead() {
  if (quoteBusy) return;
  var nameField = document.getElementById("fn");
  var phoneField = document.getElementById("fp");
  var emailField = document.getElementById("fe");
  var name = nameField.value.trim();
  var phone = phoneField.value.trim();
  var email = emailField ? emailField.value.trim() : "";
  if (!name) {
    showError("נא למלא שם", nameField);
    return;
  }
  if (!phone) {
    showError("נא למלא טלפון", phoneField);
    return;
  }
  if (!isIsraeliPhone(phone)) {
    showError("נא להזין מספר טלפון ישראלי תקין (נייד או קווי, לדוגמה 05X-XXXXXXX)", phoneField);
    return;
  }
  if (email && !isEmail(email)) {
    showError("נא להזין אימייל תקין, או להשאיר את השדה ריק", emailField);
    return;
  }
  var recaptchaToken = window.SasonRecaptcha ? SasonRecaptcha.require("full") : "";
  if (!recaptchaToken) {
    if (!window.SasonRecaptcha) showError("יש לסמן \"אני לא רובוט\" לפני השליחה");
    return;
  }
  fd.dateFrom = document.getElementById("df").value;
  fd.dateTo = document.getElementById("dt").value;
  var note = document.getElementById("fno").value.trim();
  var text = leadMessage(name, phone, note, email);
  var url = waLink(text);
  clearError();
  quoteBusy = true;
  track("generate_lead", { form_type: "full", trip_type: fd.trip || "", destination: fd.dest || "" });
  deliverQuote({ name: name, phone: phone, email: email, message: text, recaptcha: recaptchaToken }, url, function (state) {
    showLeadResult(state, url);
  }).then(function () {
    quoteBusy = false;
  });
  if (window.SasonRecaptcha) SasonRecaptcha.reset("full");
}

if (typeof document !== "undefined") {
document.getElementById("dov").addEventListener("keydown", function (event) {
  if (event.key !== "Tab" || !this.classList.contains("open")) return;
  var focusable = this.querySelectorAll("a[href], button, input, select, textarea");
  if (!focusable.length) return;
  var first = focusable[0];
  var last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

document.getElementById("dov").addEventListener("click", function (event) {
  if (event.target === this) closeDest();
});

document.querySelectorAll("[data-dest]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    var id = link.getAttribute("data-dest");
    var exists = false;
    for (var i = 0; i < DESTINATIONS.length; i++) {
      if (DESTINATIONS[i].id === id) exists = true;
    }
    if (!exists) return;
    event.preventDefault();
    setMenu(false);
    openDest(id);
  });
});

window.addEventListener("popstate", function () {
  if (!destState) return;
  closeDest(true);
});

document.getElementById("dest-grid").addEventListener("click", function (event) {
  var card = event.target.closest("[data-id]");
  if (card) openDest(card.getAttribute("data-id"));
});

document.getElementById("deals-grid").addEventListener("click", function (event) {
  var link = event.target.closest("[data-quote]");
  if (!link) return;
  prefillFromDeal(link.getAttribute("data-quote"));
  track("deal_quote_click", { deal_id: link.getAttribute("data-quote") });
});

document.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest("a[href]");
  if (!link) return;
  var href = link.getAttribute("href") || "";
  var card = link.closest(".deal-card");
  var params = { link_location: clickPlace(link) };
  if (card) params.deal_id = card.id.replace(/^deal-/, "");
  if (href.indexOf("https://wa.me/") === 0) track("whatsapp_click", params);
  else if (href.indexOf("tel:") === 0) track("phone_click", params);
  else if (href === "#quick-request") track("quote_button_click", params);
}, true);

var fullQuoteLink = document.getElementById("q-full");
if (fullQuoteLink) fullQuoteLink.addEventListener("click", copyQuickToFull);

document.getElementById("site-menu").addEventListener("click", function (event) {
  if (event.target.closest("a")) setMenu(false);
});

document.getElementById("df").addEventListener("input", function () {
  fd.dateFrom = this.value;
  var back = document.getElementById("dt");
  back.min = this.value || todayInIsrael();
  if (back.value && this.value && back.value < this.value) {
    back.value = "";
    fd.dateTo = "";
  }
});

document.getElementById("dt").addEventListener("input", function () {
  fd.dateTo = this.value;
});

document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape") return;
  if (document.getElementById("dov").classList.contains("open")) closeDest();
  else if (document.getElementById("topnav").classList.contains("menu-open")) setMenu(false);
});

window.addEventListener("resize", function () {
  if (window.innerWidth > 959) setMenu(false);
});

function quickMessage(fields) {
  return [
    "היי SASON TRAVEL, אשמח להצעה מהירה.",
    "",
    "שם: " + fields.name,
    "טלפון: " + fields.phone,
    "יעד: " + fields.dest,
    "תאריך יציאה: " + formatDmyOrBlank(fields.from),
    "תאריך חזרה: " + formatDmyOrBlank(fields.to)
  ].concat(nightsLine(fields.from, fields.to), [
    "נוסעים: " + (fields.people || "לא צוין")
  ]).join("\n");
}

function sendQuick(event) {
  if (event) event.preventDefault();
  if (quoteBusy) return false;
  var destEl = document.getElementById("q-dest");
  var fromEl = document.getElementById("q-from");
  var toEl = document.getElementById("q-to");
  var nameEl = document.getElementById("q-name");
  var phoneEl = document.getElementById("q-phone");
  var dest = destEl.value.trim();
  var from = fromEl.value || "";
  var to = toEl.value || "";
  var name = nameEl ? nameEl.value.trim() : "";
  var phone = phoneEl ? phoneEl.value.trim() : "";
  var people = document.getElementById("q-people").value;
  var err = document.getElementById("q-err");
  var status = document.getElementById("q-status");
  var button = document.getElementById("q-submit");
  function fail(message, field) {
    if (err) err.textContent = message;
    if (field) field.focus();
    return false;
  }
  if (!dest) return fail("כתבו יעד", destEl);
  if (!name) return fail("כתבו שם", nameEl);
  if (!phone) return fail("כתבו טלפון", phoneEl);
  if (!isIsraeliPhone(phone)) return fail("נא להזין מספר טלפון ישראלי תקין (לדוגמה 05X-XXXXXXX)", phoneEl);
  var recaptchaToken = window.SasonRecaptcha ? SasonRecaptcha.require("quick") : "";
  if (!recaptchaToken) {
    if (err) err.textContent = "";
    if (!window.SasonRecaptcha) {
      var captchaErr = document.getElementById("q-captcha-err");
      if (captchaErr) {
        captchaErr.textContent = "יש לסמן \"אני לא רובוט\" לפני השליחה";
        captchaErr.hidden = false;
      }
    }
    return false;
  }
  if (err) err.textContent = "";
  var fields = { name: name, phone: phone, dest: dest, from: from, to: to, people: people };
  var text = quickMessage(fields);
  var url = waLink(text);
  quoteBusy = true;
  if (button) button.disabled = true;
  track("generate_lead", { form_type: "quick", destination: dest });
  deliverQuote({ name: name, phone: phone, email: "", message: text, recaptcha: recaptchaToken }, url, function (state) {
    fillQuoteStatus(status, state, url);
  }).then(function () {
    quoteBusy = false;
    if (button) button.disabled = false;
  });
  if (window.SasonRecaptcha) SasonRecaptcha.reset("quick");
  return false;
}

function copyQuickToFull() {
  var destEl = document.getElementById("q-dest");
  var fromEl = document.getElementById("q-from");
  var toEl = document.getElementById("q-to");
  var nameEl = document.getElementById("q-name");
  var phoneEl = document.getElementById("q-phone");
  var peopleEl = document.getElementById("q-people");
  var dest = destEl && destEl.value.trim();
  var from = (fromEl && fromEl.value) || "";
  var to = (toEl && toEl.value) || "";
  if (dest) {
    fd.dest = dest;
    var destFree = document.getElementById("dest-free");
    if (destFree) destFree.value = dest;
  }
  if (from) {
    fd.dateFrom = from;
    fd.dateTo = to;
    if (fullDates) fullDates.set(from, to);
  }
  if (peopleEl && peopleEl.value) {
    fd.people = parseInt(peopleEl.value, 10) || fd.people;
    var adults = document.querySelector("#s1 input[type=number]");
    if (adults) adults.value = String(fd.people);
  }
  if (nameEl && nameEl.value.trim()) {
    var fn = document.getElementById("fn");
    if (fn) fn.value = nameEl.value.trim();
  }
  if (phoneEl && phoneEl.value.trim()) {
    var fp = document.getElementById("fp");
    if (fp) fp.value = phoneEl.value.trim();
  }
}

function prefillFromDeal(id) {
  var deal = null;
  var i;
  for (i = 0; i < DEALS.length; i++) {
    if (DEALS[i].id === id) deal = DEALS[i];
  }
  if (!deal) return;
  fd.dest = deal.title;
  fd.dateFrom = deal.start || "";
  fd.dateTo = deal.end || "";
  var destFree = document.getElementById("dest-free");
  if (destFree) destFree.value = deal.title;
  var qdest = document.getElementById("q-dest");
  if (qdest) qdest.value = deal.title;
  if (fullDates) fullDates.set(deal.start || "", deal.end || "");
  if (quickDates) quickDates.set(deal.start || "", deal.end || "");
  var note = document.getElementById("fno");
  var line = "מעוניין בדיל: " + deal.title + (deal.when ? " (" + deal.when + ")" : "");
  if (note && !note.value.trim()) note.value = line;
}

function setCategory(button, name) {
  document.querySelectorAll(".cat-tab").forEach(function (tab) {
    var on = tab === button;
    tab.classList.toggle("on", on);
    tab.setAttribute("aria-selected", on ? "true" : "false");
  });
  var packages = name === "packages";
  var grid = document.getElementById("deals-grid");
  var foot = document.getElementById("deals-foot");
  var ask = document.getElementById("cat-ask");
  var empty = document.getElementById("deals-empty");
  var hasDeals = !!(grid && grid.children.length);
  if (grid) grid.hidden = !packages || !hasDeals;
  if (foot) foot.hidden = !packages || !hasDeals;
  if (empty) empty.hidden = !packages || hasDeals;
  if (ask) {
    ask.hidden = packages;
    var label = ask.querySelector("[data-kind]");
    if (label) label.textContent = name === "ski" ? "סקי" : "טיסות";
  }
}

function sendCategory() {
  var kind = document.querySelector("#cat-ask [data-kind]");
  var name = kind ? kind.textContent : "הצעה";
  fd.dest = name;
  var destFree = document.getElementById("dest-free");
  if (destFree) destFree.value = name;
  var qdest = document.getElementById("q-dest");
  if (qdest && !qdest.value.trim()) qdest.value = name;
  var contact = document.getElementById("contact");
  if (contact && contact.scrollIntoView) contact.scrollIntoView({ behavior: "smooth", block: "start" });
}

renderDeals();
renderDestinations();
watchReveal(document);
resetForm();
if (typeof DatePicker !== "undefined") {
  var qTrigger = document.getElementById("q-dates");
  if (qTrigger) {
    quickDates = DatePicker.attach({
      trigger: qTrigger,
      fromInput: document.getElementById("q-from"),
      toInput: document.getElementById("q-to"),
      noteEl: document.getElementById("q-dates-note"),
      placeholder: "בחרו יציאה וחזרה",
      name: "תאריכי נסיעה"
    });
  }
  var fTrigger = document.getElementById("f-dates");
  if (fTrigger) {
    fullDates = DatePicker.attach({
      trigger: fTrigger,
      fromInput: document.getElementById("df"),
      toInput: document.getElementById("dt"),
      noteEl: document.getElementById("f-dates-note"),
      placeholder: "בחרו יציאה וחזרה",
      name: "תאריכי נסיעה"
    });
  }
}
var topnav = document.getElementById("topnav");
function stickHeader() {
  if (!topnav) return;
  var hero = document.querySelector(".hero");
  var over = false;
  if (hero) over = hero.getBoundingClientRect().bottom > topnav.offsetHeight + 8;
  topnav.classList.toggle("over-hero", over);
}
window.addEventListener("scroll", stickHeader, { passive: true });
window.addEventListener("resize", stickHeader);
stickHeader();

function loadHeroSlides() {
  document.querySelectorAll(".hero-slides [data-srcset], .hero-slides [data-src]").forEach(function (el) {
    if (el.hasAttribute("data-srcset")) {
      el.setAttribute("srcset", el.getAttribute("data-srcset"));
      el.removeAttribute("data-srcset");
    }
    if (el.hasAttribute("data-src")) {
      el.src = el.getAttribute("data-src");
      el.removeAttribute("data-src");
    }
  });
}

function clearFab() {
  var fab = document.querySelector(".wfab");
  var dov = document.getElementById("dov");
  if (!fab) return;
  var hide = !!(dov && dov.classList.contains("open"));
  var targets = [document.getElementById("bn"), document.getElementById("q-submit")];
  var quotes = document.querySelectorAll("[data-quote]");
  var i;
  for (i = 0; i < quotes.length; i++) targets.push(quotes[i]);
  if (!hide) {
    var a = fab.getBoundingClientRect();
    for (i = 0; i < targets.length; i++) {
      var submit = targets[i];
      if (!submit || !submit.getClientRects().length) continue;
      var b = submit.getBoundingClientRect();
      if (!(b.right < a.left || b.left > a.right || b.bottom < a.top || b.top > a.bottom)) {
        hide = true;
        break;
      }
    }
  }
  fab.classList.toggle("is-clear", hide);
}

window.addEventListener("load", loadHeroSlides);
window.addEventListener("scroll", clearFab, { passive: true });
window.addEventListener("resize", clearFab);
clearFab();
}
