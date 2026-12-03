(function () {
  var local = ["nene", "ne13", "022"].join("");
  var host = ["gm", "ail", ".", "com"].join("");
  var address = local + String.fromCharCode(64) + host;
  var slots = document.querySelectorAll(".contact-email");
  for (var i = 0; i < slots.length; i++) {
    var link = document.createElement("a");
    link.href = "mailto:" + address;
    link.textContent = address;
    link.dir = "ltr";
    slots[i].replaceChildren(link);
  }
})();
