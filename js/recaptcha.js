var RECAPTCHA_SITE_KEY = "6Ldq41EuAAAAAInSC1GBSdsVc1lONBdWIGAfKvgF";
var RECAPTCHA_MESSAGE = "יש לסמן \"אני לא רובוט\" לפני השליחה";
var RECAPTCHA_WIDGET_WIDTH = 304;
var RECAPTCHA_SRC = "https://www.google.com/recaptcha/api.js?onload=sasonRecaptchaOnload&render=explicit&hl=iw";
var recaptchaWidgets = { quick: null, full: null };
var recaptchaReady = false;
var recaptchaLoading = false;
var recaptchaWanted = { quick: false, full: false };

function recaptchaErrorEl(formKey) {
  return document.getElementById(formKey === "full" ? "full-captcha-err" : "q-captcha-err");
}

function recaptchaFitEl(formKey) {
  return document.getElementById(formKey === "full" ? "full-captcha-fit" : "q-captcha-fit");
}

function recaptchaHostId(formKey) {
  return formKey === "full" ? "recaptcha-full" : "recaptcha-quick";
}

function recaptchaFormEl(formKey) {
  if (formKey === "full") return document.getElementById("wizard") || document.getElementById("s6");
  return document.getElementById("quick-form");
}

function showRecaptchaError(formKey) {
  var err = recaptchaErrorEl(formKey);
  if (!err) return;
  err.textContent = RECAPTCHA_MESSAGE;
  err.hidden = false;
  var fit = recaptchaFitEl(formKey);
  if (fit && fit.scrollIntoView) fit.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearRecaptchaError(formKey) {
  var err = recaptchaErrorEl(formKey);
  if (!err) return;
  err.textContent = "";
  err.hidden = true;
}

function recaptchaToken(formKey) {
  var widgetId = recaptchaWidgets[formKey];
  if (widgetId == null || typeof grecaptcha === "undefined" || typeof grecaptcha.getResponse !== "function") {
    return "";
  }
  try {
    return String(grecaptcha.getResponse(widgetId) || "").trim();
  } catch (err) {
    return "";
  }
}

function requireRecaptcha(formKey) {
  ensureRecaptcha(formKey);
  var token = recaptchaToken(formKey);
  if (token) {
    clearRecaptchaError(formKey);
    return token;
  }
  showRecaptchaError(formKey);
  return "";
}

function resetRecaptcha(formKey) {
  var widgetId = recaptchaWidgets[formKey];
  if (widgetId == null || typeof grecaptcha === "undefined" || typeof grecaptcha.reset !== "function") return;
  try {
    grecaptcha.reset(widgetId);
  } catch (err) {}
}

function captchaAvailableWidth(fit) {
  var box = fit.closest(".captcha-box") || fit.parentElement;
  var available = box ? box.clientWidth : 0;
  var node = box;
  while (node && node !== document.body) {
    if (node.clientWidth > 0) available = available ? Math.min(available, node.clientWidth) : node.clientWidth;
    node = node.parentElement;
  }
  var viewport = document.documentElement.clientWidth || window.innerWidth || 0;
  if (viewport) available = available ? Math.min(available, viewport) : viewport;
  return available;
}

function fitRecaptcha(formKey) {
  var fit = recaptchaFitEl(formKey);
  if (!fit) return;
  var inner = fit.firstElementChild;
  if (!inner) return;
  inner.style.transform = "";
  inner.style.transformOrigin = "top right";
  fit.style.height = "";
  var available = captchaAvailableWidth(fit);
  if (!available) return;
  var needed = Math.max(RECAPTCHA_WIDGET_WIDTH, inner.scrollWidth || 0, inner.offsetWidth || 0);
  var height = inner.offsetHeight || 78;
  if (needed > available + 0.5) {
    var scale = available / needed;
    inner.style.transform = "scale(" + scale + ")";
    fit.style.height = Math.ceil(height * scale) + "px";
  }
}

function fitAllRecaptcha() {
  fitRecaptcha("quick");
  fitRecaptcha("full");
}

function renderRecaptcha(formKey) {
  if (!recaptchaReady || typeof grecaptcha === "undefined" || typeof grecaptcha.render !== "function") return;
  if (recaptchaWidgets[formKey] != null) {
    fitRecaptcha(formKey);
    return;
  }
  var host = document.getElementById(recaptchaHostId(formKey));
  if (!host) return;
  if (formKey === "full") {
    var step = document.getElementById("s6");
    if (step && (step.hidden || step.style.display === "none")) return;
  }
  try {
    recaptchaWidgets[formKey] = grecaptcha.render(host, {
      sitekey: RECAPTCHA_SITE_KEY,
      callback: function () {
        clearRecaptchaError(formKey);
        fitRecaptcha(formKey);
      },
      "expired-callback": function () {
        resetRecaptcha(formKey);
        fitRecaptcha(formKey);
      },
      "error-callback": function () {
        fitRecaptcha(formKey);
      }
    });
  } catch (err) {}
  fitRecaptcha(formKey);
  setTimeout(function () { fitRecaptcha(formKey); }, 300);
}

function renderWantedRecaptcha() {
  if (recaptchaWanted.quick) renderRecaptcha("quick");
  if (recaptchaWanted.full) renderRecaptcha("full");
}

function renderAllRecaptcha() {
  recaptchaWanted.quick = true;
  recaptchaWanted.full = true;
  renderWantedRecaptcha();
}

function loadRecaptchaScript() {
  if (recaptchaReady || recaptchaLoading) return;
  if (typeof document === "undefined") return;
  recaptchaLoading = true;
  var script = document.createElement("script");
  script.src = RECAPTCHA_SRC;
  script.async = true;
  script.defer = true;
  script.onerror = function () {
    recaptchaLoading = false;
  };
  document.head.appendChild(script);
}

function ensureRecaptcha(formKey) {
  if (formKey === "full" || formKey === "quick") recaptchaWanted[formKey] = true;
  else {
    if (document.getElementById("recaptcha-quick")) recaptchaWanted.quick = true;
    if (document.getElementById("recaptcha-full")) recaptchaWanted.full = true;
  }
  if (recaptchaReady) {
    renderWantedRecaptcha();
    return;
  }
  loadRecaptchaScript();
}

function sasonRecaptchaOnload() {
  recaptchaReady = true;
  recaptchaLoading = false;
  renderWantedRecaptcha();
}

function bindLazyRecaptcha() {
  ["quick", "full"].forEach(function (formKey) {
    var form = recaptchaFormEl(formKey);
    if (!form) return;
    var start = function () { ensureRecaptcha(formKey); };
    form.addEventListener("focusin", start);
    form.addEventListener("pointerdown", start);
    form.addEventListener("input", start);
    form.addEventListener("keydown", start);
    form.addEventListener("submit", start);
  });
  var submit = document.getElementById("q-submit");
  if (submit) submit.addEventListener("click", function () { ensureRecaptcha("quick"); });
  var next = document.getElementById("bn");
  if (next) next.addEventListener("click", function () { ensureRecaptcha("full"); });
  document.querySelectorAll(".captcha-box").forEach(function (box) {
    box.addEventListener("pointerdown", function () {
      ensureRecaptcha(box.id === "full-captcha" ? "full" : "quick");
    });
  });
}

window.SasonRecaptcha = {
  token: recaptchaToken,
  require: requireRecaptcha,
  reset: resetRecaptcha,
  clearError: clearRecaptchaError,
  render: renderRecaptcha,
  renderAll: renderAllRecaptcha,
  ensure: ensureRecaptcha,
  fit: fitRecaptcha,
  fitAll: fitAllRecaptcha,
  message: RECAPTCHA_MESSAGE
};

window.sasonRecaptchaOnload = sasonRecaptchaOnload;

if (typeof window !== "undefined") {
  window.addEventListener("resize", fitAllRecaptcha);
  window.addEventListener("orientationchange", fitAllRecaptcha);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindLazyRecaptcha);
  else bindLazyRecaptcha();
}
