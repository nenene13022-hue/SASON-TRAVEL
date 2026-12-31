/* קוד משותף לכל העמודים: עזרים, תפריט, מדידת קליקים והופעה בגלילה.
   מדידה ב-Google Analytics: לעולם לא שולחים שמות, טלפונים או אימיילים. */
var WA_NUMBER = "972545412040";
var PHONE_DISPLAY = "054-541-2040";
var SITE_ORIGIN = "https://nenene13022-hue.github.io/SASON-TRAVEL/";
var HE_MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
var HE_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

document.documentElement.classList.add("js");

/* BASE: הקידומת לקבצים מעמודים בתתי תיקיות (למשל "../" בעמוד יעד) */
var BASE = document.documentElement.getAttribute("data-base") || "";

function siteUrl(path) {
  return /^(https?:|mailto:|tel:|#|\/)/.test(path) ? path : BASE + path;
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function waLink(text) {
  return "https://wa.me/" + WA_NUMBER + (text ? "?text=" + encodeURIComponent(text) : "");
}

function icon(name, size) {
  var s = size || 18;
  return '<svg width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
}

function todayInIsrael(now) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jerusalem",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(now || new Date());
  } catch (err) {
    var d = now || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
}

function isoParts(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) } : null;
}

function daysBetween(fromIso, toIso) {
  var a = isoParts(fromIso);
  var b = isoParts(toIso);
  if (!a || !b) return NaN;
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}

function formatDmy(iso) {
  var p = isoParts(iso);
  return p ? p.d + "/" + p.m + "/" + p.y : "";
}

/* WEBP_READY: תמונות שיש להן גם גרסת webp באותה תיקייה */
var WEBP_READY = {
  "images/destinations/amsterdam.jpg": true,
  "images/destinations/athens.jpg": true,
  "images/destinations/barcelona.jpg": true,
  "images/destinations/batumi.jpg": true,
  "images/destinations/bucharest.jpg": true,
  "images/destinations/budapest.jpg": true,
  "images/destinations/dubai.jpg": true,
  "images/destinations/larnaca.jpg": true,
  "images/destinations/prague-charles.jpg": true,
  "images/destinations/rhodes.jpg": true,
  "images/destinations/rome.jpg": true,
  "images/destinations/sofia.jpg": true,
  "images/destinations/surprise.jpg": true,
  "images/destinations/tbilisi.jpg": true,
  "images/destinations/thailand.jpg": true,
  "images/destinations/usa.jpg": true,
  "images/destinations/vienna.jpg": true
};

function photoHtml(src, alt, width, height, loading) {
  var load = loading ? ' loading="' + loading + '"' : "";
  var eager = loading === "eager";
  var sizes = eager ? "(max-width: 720px) 100vw, 800px" : "(max-width: 720px) 100vw, 400px";
  var stem = String(src || "").replace(/\.jpe?g$/i, "");
  var full = siteUrl(src);
  var imgSrc = siteUrl(stem + "-800.jpg");
  var img = '<img src="' + esc(imgSrc) + '" srcset="' + esc(imgSrc) + ' 800w, ' + esc(full) + ' 1600w" sizes="' + sizes + '" alt="' + esc(alt) + '" width="' + width + '" height="' + height + '"' + load + ' decoding="async">';
  if (!WEBP_READY[src]) return img;
  var webp800 = siteUrl(stem + "-800.webp");
  var webp = siteUrl(stem + ".webp");
  return '<picture><source type="image/webp" srcset="' + esc(webp800) + ' 800w, ' + esc(webp) + ' 1600w" sizes="' + sizes + '">' + img + "</picture>";
}

function creditHtml(credit) {
  if (!credit) return "";
  return '<span class="photo-cap"><a href="' + esc(credit.href) + '" target="_blank" rel="noopener noreferrer">צילום: ' +
    esc(credit.name) + " · " + esc(credit.license) + "</a></span>";
}

function findDestination(id) {
  if (typeof DESTINATIONS === "undefined") return null;
  for (var i = 0; i < DESTINATIONS.length; i++) {
    if (DESTINATIONS[i].id === id) return DESTINATIONS[i];
  }
  return null;
}

function track(name, params) {
  try {
    if (typeof gtag === "function") gtag("event", name, params || {});
  } catch (err) {}
}

function pageName() {
  var parts = location.pathname.split("/");
  var page = (parts.pop() || "index.html").replace(".html", "") || "index";
  var folder = parts.pop();
  return folder === "deals" || folder === "destinations" ? folder + "/" + page : page;
}

function clickPlace(el) {
  if (el.closest(".action-bar")) return "action_bar";
  if (el.closest(".site-header")) return "header";
  if (el.closest(".deal")) return "deal_card";
  if (el.closest(".dest-hero")) return "destination";
  if (el.closest(".form-card")) return "form";
  if (el.closest(".site-footer")) return "footer";
  return pageName();
}

/* קליקים על וואטסאפ, טלפון ובקשת הצעה. אותם שמות אירועים כמו באתר הקודם. */
document.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest("a[href]");
  if (!link) return;
  var href = link.getAttribute("href") || "";
  var params = { link_location: clickPlace(link), page: pageName() };
  var card = link.closest(".deal");
  if (card && card.getAttribute("data-id")) params.deal_id = card.getAttribute("data-id");
  if (href.indexOf("https://wa.me/") === 0) track("whatsapp_click", params);
  else if (href.indexOf("tel:") === 0) track("phone_click", params);
  else if (/(^|\/)contact\.html/.test(href) || href.indexOf("#quick-request") !== -1) track("quote_button_click", params);
}, true);

/* תפריט */
(function () {
  var header = document.querySelector(".site-header");
  var button = document.getElementById("menu-btn");
  if (!header || !button) return;

  var nav = document.getElementById("main-nav");

  /* כשהתפריט פתוח, מה שמאחוריו לא נגיש למקלדת ולקורא מסך, והמיקוד עובר לקישור הראשון */
  function setMenu(open) {
    var wasOpen = document.documentElement.classList.contains("menu-open");
    if (open === wasOpen) return;
    document.documentElement.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("menu-lock", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-label", open ? "סגירת התפריט" : "פתיחת התפריט");
    document.querySelectorAll("main, .site-footer, .action-bar").forEach(function (el) {
      if (open) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
    if (open) {
      var first = nav.querySelector("a, button");
      if (first) first.focus();
    }
  }

  button.addEventListener("click", function () {
    setMenu(!document.documentElement.classList.contains("menu-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  var toggles = document.querySelectorAll(".nav-sub-toggle");
  function closeSubs(except) {
    toggles.forEach(function (t) {
      if (t === except) return;
      t.setAttribute("aria-expanded", "false");
      var sub = document.getElementById(t.getAttribute("aria-controls"));
      if (sub) sub.classList.remove("open");
    });
  }
  toggles.forEach(function (toggle) {
    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var sub = document.getElementById(toggle.getAttribute("aria-controls"));
      var open = toggle.getAttribute("aria-expanded") !== "true";
      closeSubs(toggle);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (sub) sub.classList.toggle("open", open);
    });
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-sub")) closeSubs();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeSubs();
    if (document.documentElement.classList.contains("menu-open")) {
      setMenu(false);
      button.focus();
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 960) setMenu(false);
  });
})();

/* הופעה עדינה בגלילה */
var revealObserver = null;
function watchReveal(root) {
  var nodes = (root || document).querySelectorAll(".rv:not(.vis)");
  if (typeof IntersectionObserver === "undefined") {
    nodes.forEach(function (el) { el.classList.add("vis"); });
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("vis");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -40px 0px" });
  }
  nodes.forEach(function (el) { revealObserver.observe(el); });
}
watchReveal(document);

/* בעמוד הבית הכותרת שקופה מעל תמונת הפתיחה, ונעשית מלאה אחרי גלילה */
(function () {
  if (!document.body.classList.contains("home")) return;
  var header = document.querySelector(".site-header");
  if (!header) return;
  function syncHeader() {
    var solid = window.scrollY > 18 || document.documentElement.classList.contains("menu-open");
    header.classList.toggle("is-solid", solid);
  }
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
  document.getElementById("menu-btn") && document.getElementById("menu-btn").addEventListener("click", function () {
    setTimeout(syncHeader, 0);
  });
})();
