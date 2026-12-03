var WA_NUMBER = "972545412040";
var SITE_ORIGIN = "https://nenene13022-hue.github.io/SASON-TRAVEL/";
var WEBP_READY = {
  "images/destinations/amsterdam.jpg": true,
  "images/destinations/barcelona.jpg": true,
  "images/destinations/bucharest.jpg": true,
  "images/destinations/budapest.jpg": true,
  "images/destinations/dubai.jpg": true,
  "images/destinations/larnaca.jpg": true,
  "images/destinations/rhodes.jpg": true,
  "images/destinations/rome.jpg": true,
  "images/destinations/sofia.jpg": true,
  "images/destinations/tbilisi.jpg": true,
  "images/destinations/thailand.jpg": true,
  "images/destinations/usa.jpg": true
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
  return formatDmy(iso) || "לא צוין";
}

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
  var img = '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + width + '" height="' + height + '"' + loadAttr + ' decoding="async">';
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
        "availability": "https://schema.org/InStock",
        "validThrough": deal.start,
        "url": SITE_ORIGIN + "#deals"
      }
    });
  });
  var payload = { "@context": "https://schema.org", "@graph": graph };
  if (!existing) {
    existing = document.createElement("script");
    existing.id = "deals-jsonld";
    existing.type = "application/ld+json";
    document.head.appendChild(existing);
  }
  existing.textContent = JSON.stringify(payload);
}

function stars(count) {
  var text = "";
  var n = Number(count) || 0;
  for (var i = 0; i < n; i++) text += "★";
  return text;
}

function watchReveal(root) {
  var observer = getRevealObserver();
  if (!observer || typeof document === "undefined") return;
  (root || document).querySelectorAll(".rv").forEach(function (el) {
    observer.observe(el);
  });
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
  grid.innerHTML = active.map(function (deal) {
    var lines = (deal.lines || []).map(function (line) {
      return "<li>" + esc(line) + "</li>";
    }).join("");
    var starRow = deal.stars
      ? '<div class="dstar" aria-label="' + esc(deal.stars) + ' כוכבים">' + stars(deal.stars) + "</div>"
      : "";
    return '<article class="dc rv">' +
      '<div class="di">' + photoHtml(deal.image, deal.imageAlt, 800, 500, "lazy") +
      '<div class="dtg">' + esc(deal.tag) + "</div></div>" +
      '<div class="db">' + starRow +
      '<h3 class="dn">' + esc(deal.title) + "</h3>" +
      '<p class="dwhen">' + esc(deal.when) + "</p>" +
      '<ul class="dlines">' + lines + "</ul>" +
      '<div class="dpr"><div class="dp2">' + esc(deal.price) + " <small>" + esc(deal.priceNote) + "</small></div>" +
      '<a class="dwb" href="' + esc(waLink(deal.waText)) + '" target="_blank" rel="noopener noreferrer">' + waIcon() + " WhatsApp</a></div></div></article>";
  }).join("");
  watchReveal(grid);
}

function renderDestinations() {
  var grid = document.getElementById("dest-grid");
  var toggle = document.getElementById("toggle-dest-btn");
  var hasMore = DESTINATIONS.some(function (item) { return item.more; });
  toggle.hidden = !hasMore;
  grid.innerHTML = DESTINATIONS.map(function (item) {
    return '<button type="button" class="dest-card gi rv' + (item.more ? " is-more" : "") + '" data-id="' + esc(item.id) + '">' +
      photoHtml(item.image, item.imageAlt, 800, 500, "lazy") +
      '<span class="gib"><span><span class="glbl">' + esc(item.countryEn) + '</span><span class="gnm">' + esc(item.name) + "</span></span></span>" +
      '<span class="gov"><span>צפו בפרטים ←</span></span></button>';
  }).join("");
  watchReveal(grid);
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
    return '<div class="hli">' + esc(line) + "</div>";
  }).join("");
  document.getElementById("dpc").innerHTML =
    '<button class="dbk" type="button" onclick="closeDest()">← חזרה לאתר</button>' +
    '<div class="dhero">' + photoHtml(item.image, item.imageAlt, 800, 500) +
    '<div class="dhero-shade"></div>' +
    '<div class="dhero-title"><div class="dem">' + item.emoji + "</div><div><h2>" + esc(item.name) + "</h2><p>" + esc(item.countryEn) + "</p></div></div></div>" +
    creditLine(item.credit) +
    '<div class="dg2"><div class="dcd"><h3>על היעד</h3><p>' + esc(item.desc) + "</p></div>" +
    '<div class="dstack"><div class="dcd"><h3>מתי כדאי</h3><p>' + esc(item.bestTime) + "</p></div>" +
    '<div class="dcd"><h3>טיסה</h3><p>' + esc(item.flight) + "</p></div></div></div>" +
    '<div class="dhl"><h3>מה לעשות שם?</h3><div class="hlg">' + highlights + "</div></div>" +
    '<div class="ddl"><div><h3>' + esc(item.packageName) + "</h3><p>" + esc(item.packageInfo) + "</p></div>" +
    '<div class="dpr2">' + esc(item.price) + "<small>" + esc(item.priceNote) + "</small></div></div>" +
    '<div class="dct"><h3>מעוניינים?</h3><p>שלחו ונחזור אליכם עם הצעה אישית</p>' +
    '<a class="dwb2" href="' + esc(waLink(item.wa)) + '" target="_blank" rel="noopener noreferrer">' + waIcon() + " WhatsApp עכשיו</a></div>";
  var dov = document.getElementById("dov");
  dov.classList.add("open");
  document.body.style.overflow = "hidden";
  if (!destState) {
    history.pushState({ sasonDest: id }, "");
    destState = true;
  }
  document.querySelector("#dov .dbk").focus();
}

var destState = false;

function closeDest(fromPop) {
  var dov = document.getElementById("dov");
  dov.classList.remove("open");
  if (!document.getElementById("modal").classList.contains("open")) document.body.style.overflow = "";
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
  document.getElementById("ferr").innerHTML = '<div class="eb">⚠️ ' + esc(message) + "</div>";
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
  document.getElementById("bb").style.display = index > 0 ? "flex" : "none";
  var next = document.getElementById("bn");
  if (index === TOT - 1) {
    next.textContent = "🚀 שלחו לי הצעה!";
    next.className = "bs2";
  } else {
    next.textContent = "המשך ←";
    next.className = "bn2";
  }
  if (index === 1) {
    var kids = document.getElementById("ks");
    kids.style.display = fd.isF ? "block" : "none";
    if (fd.isF) buildKidAges();
  }
  document.querySelector("#modal .mb").scrollTop = 0;
  var privacy = document.getElementById("privacy-note");
  if (privacy) privacy.hidden = index !== TOT - 1;
  cur = index;
  clearError();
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

function openModal() {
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
  document.getElementById("fn").value = "";
  document.getElementById("fp").value = "";
  document.getElementById("fno").value = "";
  var adults = document.querySelector("#s1 input[type=number]");
  if (adults) adults.value = "2";
  var kids = document.querySelector("#ks input[type=number]");
  if (kids) kids.value = "1";
  document.getElementById("modal").classList.add("open");
  document.getElementById("mbo").style.display = "";
  document.getElementById("mft").style.display = "";
  document.querySelector("#modal .mh").style.display = "";
  document.getElementById("suc").classList.remove("show");
  document.body.style.overflow = "hidden";
  showStep(0);
  document.querySelector("#modal .mc").focus();
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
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
    var hasDates = from.value && to.value;
    if (hasDates && to.value < from.value) {
      showError("תאריך החזרה צריך להיות אחרי תאריך היציאה", to);
      return;
    }
    if (!hasDates && !fd.when) {
      showError("נא לבחור מתי או למלא תאריכים");
      return;
    }
    if (!hasDates && !fd.nights) {
      showError("נא לבחור כמה לילות");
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

function leadMessage(name, phone, note) {
  var kids = fd.isF
    ? fd.numKids + " (גילאים: " + (fd.kidsAges || []).join(", ") + ")"
    : "ללא";
  return [
    "היי SASON TRAVEL! מילאתי את הטופס באתר ואשמח לקבל הצעה.",
    "",
    "שם: " + name,
    "טלפון: " + phone,
    "סוג נסיעה: " + blank(fd.trip),
    "מבוגרים: " + blank(fd.people),
    "ילדים: " + kids,
    "יעד: " + blank(fd.dest),
    "מתי: " + blank(fd.when),
    "תאריך יציאה: " + formatDmyOrBlank(fd.dateFrom),
    "תאריך חזרה: " + formatDmyOrBlank(fd.dateTo),
    "לילות: " + blank(fd.nights),
    "תקציב לאדם: " + blank(fd.budget),
    "כבודה: " + (fd.lug.length ? fd.lug.join(", ") : "לא צוין"),
    "העדפות: " + (fd.vibes.length ? fd.vibes.join(", ") : "לא צוין"),
    "כוכבי מלון: " + (fd.hotelStars.length ? fd.hotelStars.join(", ") : "לא צוין"),
    "הערות: " + blank(note)
  ].join("\n");
}

function submitLead() {
  var nameField = document.getElementById("fn");
  var phoneField = document.getElementById("fp");
  var name = nameField.value.trim();
  var phone = phoneField.value.trim();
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
  fd.dateFrom = document.getElementById("df").value;
  fd.dateTo = document.getElementById("dt").value;
  var note = document.getElementById("fno").value.trim();
  var text = leadMessage(name, phone, note);
  var url = waLink(text);
  document.getElementById("cwa").href = url;
  document.getElementById("mbo").style.display = "none";
  document.getElementById("mft").style.display = "none";
  document.querySelector("#modal .mh").style.display = "none";
  document.getElementById("suc").classList.add("show");
  window.open(url, "_blank", "noopener");
  if (typeof emailjs !== "undefined" && emailjs.send) {
    // The recipient is the template's To Email field in the EmailJS dashboard.
    emailjs.send("service_fz9q48h", "template_cz6mcqi", {
      from_name: name,
      phone: phone,
      message: text
    }).catch(function () {});
  }
}

if (typeof document !== "undefined") {
document.getElementById("dest-grid").addEventListener("click", function (event) {
  var card = event.target.closest("[data-id]");
  if (card) openDest(card.getAttribute("data-id"));
});

document.getElementById("site-menu").addEventListener("click", function (event) {
  if (event.target.closest("a")) setMenu(false);
});

document.getElementById("modal").addEventListener("click", function (event) {
  if (event.target === this) closeModal();
});

document.getElementById("dov").addEventListener("click", function (event) {
  if (event.target === this) closeDest();
});

var footerCities = document.querySelector(".fc-cities");
if (footerCities) {
  footerCities.addEventListener("click", function (event) {
    var link = event.target.closest("[data-dest]");
    if (!link) return;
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
}

window.addEventListener("popstate", function () {
  if (!destState) return;
  closeDest(true);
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
  if (document.getElementById("modal").classList.contains("open")) closeModal();
  else if (document.getElementById("dov").classList.contains("open")) closeDest();
  else if (document.getElementById("topnav").classList.contains("menu-open")) setMenu(false);
});

window.addEventListener("resize", function () {
  if (window.innerWidth > 700) setMenu(false);
});

renderDeals();
renderDestinations();
watchReveal(document);

function initEmailJs() {
  if (typeof emailjs !== "undefined" && emailjs.init) emailjs.init("dX1N7qdSYPAGsmx9i");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initEmailJs);
else initEmailJs();
}
