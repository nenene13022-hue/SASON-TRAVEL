/* Google Analytics clicks on the guide pages and the 404 page.
   Same event names as the home page. Never sends names or phone numbers. */
document.addEventListener("click", function (event) {
  var link = event.target.closest && event.target.closest("a[href]");
  if (!link || typeof gtag !== "function") return;
  var href = link.getAttribute("href") || "";
  var page = location.pathname.split("/").pop() || "index.html";
  var params = { link_location: page.replace(".html", "") };
  if (href.indexOf("https://wa.me/") === 0) gtag("event", "whatsapp_click", params);
  else if (href.indexOf("tel:") === 0) gtag("event", "phone_click", params);
  else if (href.indexOf("#quick-request") !== -1) gtag("event", "quote_button_click", params);
}, true);
