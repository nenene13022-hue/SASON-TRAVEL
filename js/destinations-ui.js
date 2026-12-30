/* עמוד היעדים: יעדים לפי אזור, סינון לפי אזור, וחלון פרטים לכל יעד.
   את היעדים עצמם עורכים בקובץ js/destinations.js. */

var destRegion = "";
var sheetOpenFor = "";
var sheetReturnFocus = null;

function dealsFor(destId) {
  return activeDeals().filter(function (deal) { return deal.dest === destId; });
}

function destCard(item) {
  var count = dealsFor(item.id).length;
  var tag = count ? '<span class="tag tag-coral">' + (count === 1 ? "דיל פתוח" : count + " דילים פתוחים") + "</span>" : "";
  var sub = item.region === "other" ? "נבחר יחד לפי התאריכים" : item.countryHe + " · " + item.flight;
  return '<button type="button" class="dest rv" data-id="' + esc(item.id) + '" aria-haspopup="dialog">' +
    '<span class="dest-photo">' + photoHtml(item.image, item.imageAlt, 800, 600, "lazy") + "</span>" +
    '<span class="dest-body"><strong>' + esc(item.name) + "</strong><span>" + esc(sub) + "</span>" + tag + "</span></button>";
}

function renderDestinations() {
  var box = document.getElementById("regions");
  if (!box) return;
  var chips = document.getElementById("region-chips");
  var used = REGIONS.filter(function (region) {
    return DESTINATIONS.some(function (d) { return d.region === region.id; });
  });
  chips.innerHTML = '<button type="button" class="chip" data-region="" aria-pressed="' + (!destRegion) + '">כל היעדים</button>' +
    used.filter(function (r) { return r.id !== "other"; }).map(function (region) {
      var n = DESTINATIONS.filter(function (d) { return d.region === region.id; }).length;
      return '<button type="button" class="chip" data-region="' + region.id + '" aria-pressed="' + (destRegion === region.id) + '">' + esc(region.name) + ' <span class="count">' + n + "</span></button>";
    }).join("");

  box.innerHTML = used.filter(function (region) {
    return !destRegion || region.id === destRegion;
  }).map(function (region) {
    var items = DESTINATIONS.filter(function (d) { return d.region === region.id; });
    return '<section class="region" aria-labelledby="r-' + region.id + '">' +
      '<div class="region-head"><h2 id="r-' + region.id + '">' + esc(region.name) + "</h2>" + (region.note ? "<p>" + esc(region.note) + "</p>" : "") + "</div>" +
      '<div class="dest-grid">' + items.map(destCard).join("") + "</div></section>";
  }).join("");
  watchReveal(box);
}

function openSheet(id, fromHash) {
  var item = findDestination(id);
  if (!item) return;
  var deals = dealsFor(id);
  var panel = document.getElementById("sheet-content");
  var dealList = deals.length
    ? '<div><h3>דילים פתוחים ל' + esc(item.name) + '</h3><ul class="sheet-deals">' + deals.map(function (deal) {
        return '<li><a href="deals.html?dest=' + encodeURIComponent(id) + "#deal-" + encodeURIComponent(deal.id) + '"><span>' + esc(shortRange(deal.start, deal.end)) + (deal.stars ? " · מלון " + deal.stars + " כוכבים" : "") + "</span><b dir=\"ltr\">₪" + esc(priceText(deal.price)) + "</b></a></li>";
      }).join("") + "</ul></div>"
    : "";
  var facts = item.region === "other" ? "" :
    '<dl class="facts"><div class="fact"><dt>טיסה</dt><dd>' + esc(item.flight) + '</dd></div><div class="fact"><dt>מתי כדאי</dt><dd>' + esc(item.bestTime) + "</dd></div></dl>";
  panel.innerHTML =
    '<div class="sheet-photo">' + photoHtml(item.image, item.imageAlt, 1200, 600) + creditHtml(item.credit) + "</div>" +
    '<div class="sheet-body">' +
      '<div><h2 id="sheet-title">' + esc(item.name) + '</h2><p class="kicker">' + esc(item.countryHe) + "</p></div>" +
      '<p class="lead">' + esc(item.desc) + "</p>" +
      facts +
      '<div><h3>מה עושים שם</h3><ul class="chips">' + item.highlights.map(function (h) { return '<li class="tag">' + esc(h) + "</li>"; }).join("") + "</ul></div>" +
      dealList +
      '<p class="note-box"><strong>' + esc(item.packageName) + ":</strong> " + esc(item.packageInfo) + ". מחיר " + esc(item.price) + ".</p>" +
      '<div class="sheet-actions">' +
        '<a class="btn btn-wa" href="' + esc(waLink(item.wa)) + '" target="_blank" rel="noopener noreferrer">' + icon("wa") + "וואטסאפ</a>" +
        '<a class="btn btn-line" href="contact.html?dest=' + encodeURIComponent(id) + '">בקשת הצעה</a>' +
      "</div>" +
    "</div>";
  var sheet = document.getElementById("sheet");
  sheetReturnFocus = document.activeElement;
  sheet.classList.add("open");
  document.documentElement.classList.add("sheet-open");
  panel.parentElement.scrollTop = 0;
  if (!fromHash && sheetOpenFor !== id) {
    try { history.pushState({ sasonDest: id }, "", "#" + id); } catch (err) {}
  }
  sheetOpenFor = id;
  document.getElementById("sheet-close").focus();
  track("destination_open", { destination: id });
}

function closeSheet(fromPop) {
  var sheet = document.getElementById("sheet");
  if (!sheet || !sheet.classList.contains("open")) return;
  sheet.classList.remove("open");
  document.documentElement.classList.remove("sheet-open");
  sheetOpenFor = "";
  if (!fromPop) {
    if (history.state && history.state.sasonDest) history.back();
    else {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {}
    }
  }
  if (sheetReturnFocus && sheetReturnFocus.focus) sheetReturnFocus.focus();
}

function initDestinations() {
  if (!document.getElementById("regions")) return;
  renderDestinations();
  document.getElementById("region-chips").addEventListener("click", function (event) {
    var chip = event.target.closest(".chip");
    if (!chip) return;
    destRegion = chip.getAttribute("data-region") || "";
    renderDestinations();
  });
  document.getElementById("regions").addEventListener("click", function (event) {
    var card = event.target.closest("[data-id]");
    if (card) openSheet(card.getAttribute("data-id"));
  });
  var sheet = document.getElementById("sheet");
  document.getElementById("sheet-close").addEventListener("click", function () { closeSheet(); });
  sheet.addEventListener("click", function (event) { if (event.target === sheet) closeSheet(); });
  sheet.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeSheet();
      return;
    }
    if (event.key !== "Tab") return;
    var focusable = sheet.querySelectorAll("a[href], button");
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
  window.addEventListener("popstate", function () {
    var id = location.hash.slice(1);
    if (id && findDestination(id)) openSheet(id, true);
    else closeSheet(true);
  });
  var start = location.hash.slice(1);
  if (start && findDestination(start)) openSheet(start, true);
}

initDestinations();
