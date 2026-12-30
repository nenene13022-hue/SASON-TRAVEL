/* עמודי היעדים (רשימת אזורים, עמוד אזור ועמוד יעד) נבנים מראש מהקובץ js/destinations.js.
   הסקריפט הזה רק מוסיף לכל כרטיס יעד כמה דילים פתוחים יש בו,
   ומפנה קישורים ישנים מהצורה destinations.html#prague לעמוד היעד החדש. */
(function () {
  if (document.getElementById("dest-hub") && location.hash.length > 1) {
    var old = findDestination(decodeURIComponent(location.hash.slice(1)));
    if (old && old.region !== "other") {
      location.replace(siteUrl("destinations/" + old.id + ".html"));
      return;
    }
  }
  var open = activeDeals();
  document.querySelectorAll("[data-dest-count]").forEach(function (el) {
    var id = el.getAttribute("data-dest-count");
    var n = open.filter(function (deal) { return deal.dest === id; }).length;
    if (!n) return;
    el.textContent = n === 1 ? "דיל פתוח" : n + " דילים פתוחים";
    el.hidden = false;
  });
})();
