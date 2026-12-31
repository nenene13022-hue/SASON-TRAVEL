/* הצגת דילים: כרטיס דיל, עמוד הדילים עם סינון, ותצוגה מקדימה בעמוד הבית.
   את הדילים עצמם עורכים רק בקובץ js/deals.js. */

function activeDeals() {
  if (typeof DEALS === "undefined") return [];
  var today = todayInIsrael();
  return DEALS.filter(function (deal) { return isDealActive(deal, today); }).sort(function (a, b) {
    if (a.start !== b.start) return a.start < b.start ? -1 : 1;
    return priceNumber(a.price) - priceNumber(b.price);
  });
}

function priceNumber(price) {
  var digits = String(price || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : Infinity;
}

function priceText(price) {
  return String(price == null ? "" : price).replace("₪", "").trim();
}

function dealCity(deal) {
  return String(deal.title || "").split(",")[0].trim();
}

function dealCountry(deal) {
  var parts = String(deal.title || "").split(",");
  if (parts.length > 1) return parts.slice(1).join(",").trim();
  var dest = findDestination(deal.dest);
  return dest ? dest.countryHe : "";
}

function monthKey(iso) {
  return String(iso || "").slice(0, 7);
}

function monthLabel(key) {
  var p = /^(\d{4})-(\d{2})$/.exec(key || "");
  return p ? HE_MONTHS[Number(p[2]) - 1] + " " + p[1] : "";
}

function shortRange(start, end) {
  var a = isoParts(start);
  var b = isoParts(end);
  if (!a) return "";
  if (!b) return a.d + " ב" + HE_MONTHS[a.m - 1] + " " + a.y;
  if (a.m === b.m && a.y === b.y) return a.d + "-" + b.d + " ב" + HE_MONTHS[a.m - 1] + " " + a.y;
  if (a.y === b.y) return a.d + " ב" + HE_MONTHS[a.m - 1] + " עד " + b.d + " ב" + HE_MONTHS[b.m - 1] + " " + b.y;
  return formatDmy(start) + " עד " + formatDmy(end);
}

function weekdayOf(iso) {
  var p = isoParts(iso);
  return p ? HE_DAYS[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()] : "";
}

function nightsOf(deal) {
  var n = daysBetween(deal.start, deal.end);
  return n > 0 ? n : 0;
}

function nightsText(n) {
  return n === 1 ? "לילה אחד" : n + " לילות";
}

function soonLabel(deal, today) {
  var days = daysBetween(today, deal.start);
  if (isNaN(days) || days < 0 || days > 21) return "";
  if (days === 0) return "יוצאים היום";
  if (days === 1) return "יוצאים מחר";
  return "יוצאים בעוד " + days + " ימים";
}

function starsHtml(count) {
  var n = Number(count) || 0;
  if (!n) return "";
  return '<span class="stars" title="מלון ' + n + ' כוכבים"><span aria-hidden="true">' + new Array(n + 1).join("★") + '</span><span class="sr-only">מלון ' + n + " כוכבים</span></span>";
}

/* לדיל שנוסף בלי להריץ את tools/build.py אין עדיין עמוד משלו, אז הקישור מוביל אליו בעמוד הדילים */
function dealPageUrl(deal) {
  var hasPage = typeof DEAL_PAGES !== "undefined" && DEAL_PAGES[deal.id];
  return siteUrl(hasPage ? "deals/" + deal.id + ".html" : "deals.html#deal-" + deal.id);
}

function dealCard(deal, today, opts) {
  var options = opts || {};
  var nights = nightsOf(deal);
  var lines = (deal.lines || []).filter(function (line) {
    return !(nights && line.trim() === nightsText(nights));
  });
  var visible = lines.slice(0, 3);
  var extra = lines.slice(3);
  var li = function (line) { return "<li>" + esc(line) + "</li>"; };
  var soon = soonLabel(deal, today);
  var heading = options.headingLevel || 3;
  var dayLine = deal.end ? weekdayOf(deal.start) + " עד " + weekdayOf(deal.end) : weekdayOf(deal.start);
  return '<article class="deal rv" id="deal-' + esc(deal.id) + '" data-id="' + esc(deal.id) + '">' +
    '<div class="deal-photo">' + photoHtml(deal.image, deal.imageAlt, 800, 500, options.eager ? "eager" : "lazy") +
      creditHtml(deal.credit) +
    "</div>" +
    '<div class="deal-body">' +
      (soon ? '<div class="deal-tags"><span class="tag tag-coral">' + esc(soon) + "</span></div>" : "") +
      '<div class="deal-top"><div><h' + heading + '><a class="deal-link" href="' + esc(dealPageUrl(deal)) + '">' + esc(dealCity(deal)) + "</a></h" + heading + '><p class="deal-country">' + esc(dealCountry(deal)) + "</p></div>" + starsHtml(deal.stars) + "</div>" +
      '<p class="deal-when">' + icon("cal") + "<span>" + esc(shortRange(deal.start, deal.end)) + (nights ? " · " + esc(nightsText(nights)) : "") + "<br><small>" + esc(dayLine) + "</small></span></p>" +
      (visible.length ? '<ul class="incl">' + visible.map(li).join("") + "</ul>" : "") +
      (extra.length ? '<details class="deal-more"><summary>' + (extra.length === 1 ? "פרט נוסף" : "עוד " + extra.length + " פרטים") + "</summary><ul class=\"incl\">" + extra.map(li).join("") + "</ul></details>" : "") +
      '<div class="deal-foot">' +
        '<div class="price"><span class="price-from">החל מ־</span><bdi class="price-amount" dir="ltr">₪' + esc(priceText(deal.price)) + '</bdi><span class="price-note">' + esc(deal.priceNote) + "</span></div>" +
        '<div class="deal-actions">' +
          '<a class="btn btn-wa" href="' + esc(waLink(deal.waText)) + '" target="_blank" rel="noopener noreferrer" aria-label="וואטסאפ על הדיל ל' + esc(dealCity(deal)) + '">' + icon("wa") + "וואטסאפ</a>" +
          '<a class="btn btn-ink" href="' + esc(siteUrl("contact.html?deal=" + encodeURIComponent(deal.id))) + '" data-quote="' + esc(deal.id) + '">בקשת הצעה</a>' +
        "</div>" +
      "</div>" +
    "</div>" +
  "</article>";
}

function dealIsExpired(start, today) {
  return !!(start && today && start < today);
}

function markExpiredDealPage() {
  var page = document.querySelector("[data-deal-page]");
  if (!page) return false;
  var start = page.getAttribute("data-start");
  var today = todayInIsrael();
  if (!dealIsExpired(start, today)) return false;
  var robots = document.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement("meta");
    robots.setAttribute("name", "robots");
    document.head.appendChild(robots);
  }
  robots.setAttribute("content", "noindex, follow");
  var canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.parentNode.removeChild(canonical);
  var dest = (typeof siteUrl === "function" ? siteUrl("deals.html") : "deals.html");
  location.replace(dest);
  return true;
}

function syncDealJsonLd(active) {
  var existing = document.getElementById("deals-jsonld");
  var graph = [];
  var today = todayInIsrael();
  active.forEach(function (deal) {
    var price = priceNumber(deal.price);
    if (!isFinite(price) || !deal.start || !isDealActive(deal, today)) return;
    graph.push({
      "@type": "TouristTrip",
      "name": deal.title,
      "description": (deal.lines || []).concat([deal.when || ""]).filter(Boolean).join(" · "),
      "image": SITE_ORIGIN + deal.image,
      "provider": { "@type": "TravelAgency", "name": "SASON TRAVEL", "url": SITE_ORIGIN, "telephone": "+972-54-541-2040" },
      "offers": { "@type": "Offer", "price": String(price), "priceCurrency": "ILS", "validThrough": deal.start, "url": SITE_ORIGIN + "deals/" + deal.id + ".html" }
    });
  });
  if (!graph.length) {
    if (existing) existing.remove();
    return;
  }
  if (!existing) {
    existing = document.createElement("script");
    existing.id = "deals-jsonld";
    existing.type = "application/ld+json";
    document.head.appendChild(existing);
  }
  existing.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

document.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest("[data-quote]");
  if (link) track("deal_quote_click", { deal_id: link.getAttribute("data-quote") });
});

/* עמוד הבית: שלושת הדילים הקרובים ומספרים אמיתיים מהנתונים */
function renderHome() {
  var grid = document.getElementById("home-deals");
  var active = activeDeals();
  var allLink = document.getElementById("home-deals-all");
  if (allLink) allLink.textContent = active.length ? "לכל " + active.length + " הדילים" : "לעמוד הדילים";
  if (!grid) return;
  var empty = document.getElementById("home-deals-empty");
  if (!active.length) {
    grid.hidden = true;
    if (empty) empty.hidden = false;
    syncDealJsonLd(active);
    return;
  }
  var today = todayInIsrael();
  grid.innerHTML = active.slice(0, 3).map(function (deal) { return dealCard(deal, today); }).join("");
  syncDealJsonLd(active);
  watchReveal(grid);
}

/* עמוד הדילים */
var dealState = { kind: "packages", month: "", dest: "", stars: "", sort: "date" };

function readDealParams() {
  var params = new URLSearchParams(location.search);
  ["month", "dest", "stars", "sort", "kind"].forEach(function (key) {
    var value = params.get(key);
    if (value) dealState[key] = value;
  });
  if (["packages", "flights", "ski"].indexOf(dealState.kind) === -1) dealState.kind = "packages";
  if (dealState.sort !== "price") dealState.sort = "date";
}

function writeDealParams() {
  var params = new URLSearchParams();
  if (dealState.kind !== "packages") params.set("kind", dealState.kind);
  if (dealState.month) params.set("month", dealState.month);
  if (dealState.dest) params.set("dest", dealState.dest);
  if (dealState.stars) params.set("stars", dealState.stars);
  if (dealState.sort !== "date") params.set("sort", dealState.sort);
  var query = params.toString();
  try {
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  } catch (err) {}
}

function countBy(list, keyFn) {
  var out = {};
  list.forEach(function (item) {
    var key = keyFn(item);
    if (!key) return;
    out[key] = (out[key] || 0) + 1;
  });
  return out;
}

function chipHtml(group, value, label, count, on) {
  return '<button type="button" class="chip" data-group="' + group + '" data-value="' + esc(value) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
    esc(label) + (count != null ? ' <span class="count">' + count + "</span>" : "") + "</button>";
}

function matches(deal, skip) {
  if (skip !== "month" && dealState.month && monthKey(deal.start) !== dealState.month) return false;
  if (skip !== "dest" && dealState.dest && deal.dest !== dealState.dest) return false;
  if (skip !== "stars" && dealState.stars && String(deal.stars) !== dealState.stars) return false;
  return true;
}

function renderFilters(active) {
  var monthBox = document.getElementById("f-month");
  var destBox = document.getElementById("f-dest");
  var starBox = document.getElementById("f-stars");
  if (!monthBox) return;

  var months = countBy(active.filter(function (d) { return matches(d, "month"); }), function (d) { return monthKey(d.start); });
  var monthKeys = Object.keys(countBy(active, function (d) { return monthKey(d.start); })).sort();
  monthBox.innerHTML = chipHtml("month", "", "כל החודשים", null, !dealState.month) +
    monthKeys.map(function (key) { return chipHtml("month", key, monthLabel(key), months[key] || 0, dealState.month === key); }).join("");

  var dests = countBy(active.filter(function (d) { return matches(d, "dest"); }), function (d) { return d.dest; });
  var destIds = [];
  active.forEach(function (d) { if (d.dest && destIds.indexOf(d.dest) === -1) destIds.push(d.dest); });
  destIds.sort(function (a, b) {
    var na = (findDestination(a) || {}).name || a;
    var nb = (findDestination(b) || {}).name || b;
    return na.localeCompare(nb, "he");
  });
  destBox.innerHTML = chipHtml("dest", "", "כל היעדים", null, !dealState.dest) +
    destIds.map(function (id) {
      var dest = findDestination(id);
      return chipHtml("dest", id, dest ? dest.name : id, dests[id] || 0, dealState.dest === id);
    }).join("");

  var stars = countBy(active.filter(function (d) { return matches(d, "stars"); }), function (d) { return d.stars ? String(d.stars) : ""; });
  var starKeys = Object.keys(countBy(active, function (d) { return d.stars ? String(d.stars) : ""; })).sort().reverse();
  starBox.innerHTML = chipHtml("stars", "", "כל המלונות", null, !dealState.stars) +
    starKeys.map(function (key) { return chipHtml("stars", key, key + " כוכבים", stars[key] || 0, dealState.stars === key); }).join("");
}

function renderDealsPage() {
  var list = document.getElementById("deal-list");
  if (!list) return;
  var active = activeDeals();
  var today = todayInIsrael();
  var packages = dealState.kind === "packages";

  document.querySelectorAll("[data-kind]").forEach(function (tab) {
    tab.setAttribute("aria-pressed", tab.getAttribute("data-kind") === dealState.kind ? "true" : "false");
  });

  var filtersBox = document.getElementById("deal-filters");
  var meta = document.getElementById("deal-meta");
  var none = document.getElementById("deals-none");
  var noMatch = document.getElementById("deals-nomatch");
  var ask = document.getElementById("kind-ask");
  var fine = document.getElementById("deals-fine");

  ask.hidden = packages;
  if (!packages) {
    var label = dealState.kind === "ski" ? "סקי" : "טיסות";
    ask.querySelector("[data-kind-label]").textContent = label;
    ask.querySelector("a").href = "contact.html?kind=" + dealState.kind;
    filtersBox.hidden = true;
    meta.hidden = true;
    list.innerHTML = "";
    none.hidden = true;
    noMatch.hidden = true;
    fine.hidden = true;
    writeDealParams();
    return;
  }

  if (!active.length) {
    filtersBox.hidden = true;
    meta.hidden = true;
    list.innerHTML = "";
    none.hidden = false;
    noMatch.hidden = true;
    fine.hidden = true;
    syncDealJsonLd(active);
    writeDealParams();
    return;
  }

  none.hidden = true;
  filtersBox.hidden = false;
  fine.hidden = false;
  renderFilters(active);
  document.getElementById("f-sort").value = dealState.sort;

  var shown = active.filter(function (d) { return matches(d); });
  if (dealState.sort === "price") {
    shown.sort(function (a, b) { return priceNumber(a.price) - priceNumber(b.price); });
  }
  var filtered = !!(dealState.month || dealState.dest || dealState.stars);
  meta.hidden = false;
  meta.querySelector("[data-count]").textContent = shown.length === 1 ? "דיל אחד" : shown.length + " דילים";
  meta.querySelector(".clear-filters").hidden = !filtered;

  if (!shown.length) {
    list.innerHTML = "";
    noMatch.hidden = false;
  } else {
    noMatch.hidden = true;
    if (dealState.sort === "price") {
      list.innerHTML = '<div class="deal-grid">' + shown.map(function (d) { return dealCard(d, today); }).join("") + "</div>";
    } else {
      var groups = [];
      shown.forEach(function (deal) {
        var key = monthKey(deal.start);
        var last = groups[groups.length - 1];
        if (!last || last.key !== key) groups.push({ key: key, deals: [deal] });
        else last.deals.push(deal);
      });
      list.innerHTML = groups.map(function (group) {
        return '<section class="month-group" aria-labelledby="m-' + group.key + '">' +
          '<h2 class="month-title" id="m-' + group.key + '">' + esc(monthLabel(group.key)) + " <span>" + (group.deals.length === 1 ? "דיל אחד" : group.deals.length + " דילים") + "</span></h2>" +
          '<div class="deal-grid">' + group.deals.map(function (d) { return dealCard(d, today); }).join("") + "</div></section>";
      }).join("");
    }
  }
  syncDealJsonLd(active);
  writeDealParams();
  watchReveal(list);
}

function initDealsPage() {
  if (!document.getElementById("deal-list")) return;
  readDealParams();
  document.getElementById("deal-filters").addEventListener("click", function (event) {
    var chip = event.target.closest(".chip");
    if (!chip) return;
    var group = chip.getAttribute("data-group");
    var value = chip.getAttribute("data-value");
    dealState[group] = dealState[group] === value ? "" : value;
    renderDealsPage();
  });
  document.getElementById("f-sort").addEventListener("change", function () {
    dealState.sort = this.value === "price" ? "price" : "date";
    renderDealsPage();
  });
  document.querySelectorAll("[data-kind]").forEach(function (tab) {
    tab.addEventListener("click", function () {
      dealState.kind = tab.getAttribute("data-kind");
      renderDealsPage();
    });
  });
  document.querySelectorAll(".clear-filters").forEach(function (btn) {
    btn.addEventListener("click", function () {
      dealState.month = "";
      dealState.dest = "";
      dealState.stars = "";
      renderDealsPage();
    });
  });
  renderDealsPage();
  if (location.hash && location.hash.indexOf("#deal-") === 0) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) {
      target.classList.add("vis");
      target.scrollIntoView();
    }
  }
}

/* רשימות דילים בעמודי אזור, יעד ודיל: <div data-deal-list data-dest="prague"> */
function renderDealLists() {
  var today = todayInIsrael();
  document.querySelectorAll("[data-deal-list]").forEach(function (box) {
    var dest = box.getAttribute("data-dest");
    var region = box.getAttribute("data-region");
    var exclude = box.getAttribute("data-exclude");
    var limit = Number(box.getAttribute("data-limit")) || 0;
    var list = activeDeals().filter(function (deal) {
      if (dest && deal.dest !== dest) return false;
      if (exclude && deal.id === exclude) return false;
      if (region) {
        var d = findDestination(deal.dest);
        if (!d || d.region !== region) return false;
      }
      return true;
    });
    if (limit) list = list.slice(0, limit);
    box.innerHTML = list.map(function (deal) { return dealCard(deal, today); }).join("");
    box.hidden = !list.length;
    var empty = box.nextElementSibling;
    if (empty && empty.hasAttribute("data-deal-empty")) empty.hidden = !!list.length;
    watchReveal(box);
  });
  if (markExpiredDealPage()) return;
}

if (!markExpiredDealPage()) {
  renderHome();
  initDealsPage();
  renderDealLists();
}
