#!/usr/bin/env python3
"""בונה את עמודי האתר של SASON TRAVEL.

הרצה מתיקיית האתר:  python3 tools/build.py .
צריך Python 3 ו-Node.js (כדי לקרוא את js/deals.js ו-js/destinations.js).

נוצרים: עמוד הבית, דילים, יעדים, עמוד לכל אזור ויעד (destinations/), עמוד לכל דיל (deals/),
סוגי חופשה, אודות, בקשת הצעה, שאלות ותשובות, קרדיטים, sitemap.xml ו-js/pages.js.
המדריכים ועמודי המידע מקבלים את הכותרת והתחתית המשותפות."""
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(sys.argv[1])
ORIGIN = "https://nenene13022-hue.github.io/SASON-TRAVEL/"
WA = "https://wa.me/972545412040"
TEL = "tel:+972545412040"
PHONE = "054-541-2040"
FONT_HREF = "https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&amp;display=swap"
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    f'<link rel="preload" as="style" href="{FONT_HREF}">\n'
    f'<link href="{FONT_HREF}" rel="stylesheet" media="print" onload="this.media=\'all\'">\n'
    f'<noscript><link href="{FONT_HREF}" rel="stylesheet"></noscript>'
)
HERO_PRELOAD = (
    '\n<link rel="preload" as="image" type="image/webp" href="images/destinations/budapest-800.webp" media="(max-width: 960px)" fetchpriority="high">'
    '\n<link rel="preload" as="image" type="image/webp" href="images/destinations/budapest.webp" media="(min-width: 961px)" fetchpriority="high">'
)
GA = '''<script async src="https://www.googletagmanager.com/gtag/js?id=G-QJFV046MH1"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", "G-QJFV046MH1", { allow_google_signals: false, allow_ad_personalization_signals: false });
</script>'''

TABLER = Path("/home/claude/icons/node_modules/@tabler/icons/icons/outline")
# סמלים מספריית Tabler Icons (רישיון MIT), בעובי קו אחיד
ICONS = {"wa": "brand-whatsapp", "phone": "phone", "cal": "calendar", "arrow": "arrow-left", "chev": "chevron-down",
         "menu": "menu-2", "close": "x", "pin": "map-pin", "tag": "tag", "heart": "heart", "family": "users-group",
         "city": "building-community", "spark": "sparkles", "fb": "brand-facebook", "ig": "brand-instagram", "tt": "brand-tiktok"}


def tabler_symbol(key, name):
    svg = (TABLER / f"{name}.svg").read_text(encoding="utf-8")
    inner = svg[svg.index(">", svg.index("<svg")) + 1:svg.rindex("</svg>")]
    inner = re.sub(r'<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*/>', "", inner)
    inner = re.sub(r"\s+", " ", inner).replace(" />", "/>").strip()
    return f'  <symbol id="i-{key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{inner}</symbol>'


SPRITE_FILE = Path(__file__).with_name("sprite.svg")
if TABLER.exists():
    SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false">\n' + "\n".join(tabler_symbol(k, v) for k, v in ICONS.items()) + "\n</svg>"
    SPRITE_FILE.write_text(SPRITE, encoding="utf-8")
else:
    SPRITE = SPRITE_FILE.read_text(encoding="utf-8").strip()


def ic(name, size=18):
    return f'<svg width="{size}" height="{size}" aria-hidden="true"><use href="#i-{name}"></use></svg>'


def header(p, current):
    """כותרת עם תפריט נפתח לכל מדור. במחשב: לוחות נפתחים. בטלפון: אקורדיון."""
    def cur(keys):
        return ' aria-current="page"' if current in keys else ""

    def toggle(key, label, keys):
        return (f'<button class="nav-link nav-sub-toggle" type="button" aria-expanded="false" aria-controls="nav-{key}"{cur(keys)}>'
                f'{label} {ic("chev", 14).replace("<svg ", "<svg class=\"chev\" ")}</button>')

    def item(href, label, small=""):
        sm = f"<small>{small}</small>" if small else ""
        return f'<li><a href="{p}{href}">{label}{sm}</a></li>'

    cols = ""
    for r in REGIONS_USED:
        links = "".join(f'<li><a href="{p}destinations/{d["id"]}.html">{d["name"]}</a></li>' for d in dests_in(r["id"]))
        cols += f'<div class="mega-col"><a class="mega-title" href="{p}destinations/{r["id"]}.html">{r["name"]}</a><ul>{links}</ul></div>'
    return f'''<header class="site-header">
  <div class="wrap header-in">
    <a class="brand" href="{p}index.html"><img src="{p}images/logo-mark.png" alt="SASON TRAVEL, לעמוד הבית" width="133" height="40"></a>
    <nav class="main-nav" id="main-nav" aria-label="ראשי">
      <ul class="nav-list">
        <li>
          {toggle("deals", "דילים", ("deals",))}
          <ul class="nav-sub" id="nav-deals">
            {item("deals.html", "כל הדילים", "חבילות עם תאריך ומחיר")}
            {item("deals.html?kind=packages", "חבילות נופש", "טיסה ומלון יחד")}
            {item("deals.html?kind=flights", "טיסות", "טיסה בלבד, לפי תאריכים")}
            {item("deals.html?kind=ski", "סקי", "חבילות סקי לפי בקשה")}
          </ul>
        </li>
        <li class="has-mega">
          {toggle("dest", "יעדים", ("destinations",))}
          <div class="nav-sub nav-mega" id="nav-dest">
            <div class="mega-grid">{cols}</div>
            <a class="mega-all" href="{p}destinations.html">כל היעדים {ic("arrow", 16)}</a>
          </div>
        </li>
        <li>
          {toggle("trips", "סוגי חופשה", ("trips",))}
          <ul class="nav-sub" id="nav-trips">
            {item("honeymoon.html", "ירח דבש", "יעדים ועונות לזוגות")}
            {item("family-vacation.html", "חופשה משפחתית", "יעדים נוחים עם ילדים")}
            {item("europe-weekend.html", "סופ״ש באירופה", "ערים לשלושה-ארבעה לילות")}
            {item("contact.html?form=full", "חופשה בהתאמה אישית", "ספרו לנו מה בא לכם")}
            {item("trips.html", "כל סוגי החופשה")}
          </ul>
        </li>
        <li>
          {toggle("info", "מידע", ("about", "faq", "info"))}
          <ul class="nav-sub" id="nav-info">
            {item("about.html", "אודות", "מי אנחנו ואיך עובדים")}
            {item("about.html#how", "איך זה עובד", "מההודעה ועד הטיסה")}
            {item("faq.html", "שאלות ותשובות")}
            {item("cancellation.html", "מדיניות ביטול")}
          </ul>
        </li>
        <li class="nav-mobile"><a class="nav-link" href="{p}contact.html"{cur(("contact",))}>בקשת הצעה</a></li>
        <li class="nav-mobile nav-contact"><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a><a class="btn btn-soft" href="{TEL}">{ic("phone")}{PHONE}</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="{TEL}"><bdi dir="ltr">{PHONE}</bdi></a>
      <a class="btn btn-wa btn-sm btn-head" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
      <a class="btn btn-ink btn-sm btn-head" href="{p}contact.html">בקשת הצעה</a>
      <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="פתיחת התפריט">{ic("menu", 20).replace('<svg ', '<svg class="i-open" ')}{ic("close", 20).replace('<svg ', '<svg class="i-close" ')}</button>
    </div>
  </div>
</header>'''


def footer(p, current=""):
    return f'''<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="{p}images/logo-mark.png" alt="SASON TRAVEL" width="152" height="46" loading="lazy">
      <p>סוכנות נסיעות לכל הארץ. נהוראי ששון. טיסה, מלון ומענה אישי בוואטסאפ.</p>
      <div class="footer-social">
        <a href="https://www.instagram.com/sason_travel" target="_blank" rel="noopener noreferrer" aria-label="אינסטגרם">{ic("ig")}</a>
        <a href="https://www.tiktok.com/@sason_travel" target="_blank" rel="noopener noreferrer" aria-label="טיקטוק">{ic("tt")}</a>
        <a href="https://www.facebook.com/share/193bhmrexq/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="פייסבוק">{ic("fb")}</a>
      </div>
    </div>
    <nav class="footer-col" aria-label="דילים ויעדים">
      <p class="footer-title">דילים ויעדים</p>
      <ul>
        <li><a href="{p}deals.html">כל הדילים</a></li>
        <li><a href="{p}destinations.html">כל היעדים</a></li>
        <li><a href="{p}trips.html">סוגי חופשה</a></li>
        <li><a href="{p}honeymoon.html">ירח דבש</a></li>
        <li><a href="{p}family-vacation.html">חופשה משפחתית</a></li>
        <li><a href="{p}europe-weekend.html">סופ״ש באירופה</a></li>
      </ul>
    </nav>
    <nav class="footer-col" aria-label="מידע">
      <p class="footer-title">מידע</p>
      <ul>
        <li><a href="{p}faq.html">שאלות ותשובות</a></li>
        <li><a href="{p}about.html">אודות</a></li>
        <li><a href="{p}about.html#how">איך זה עובד</a></li>
        <li><a href="{p}cancellation.html">מדיניות ביטול</a></li>
        <li><a href="{p}privacy.html">מדיניות פרטיות</a></li>
        <li><a href="{p}accessibility.html">הצהרת נגישות</a></li>
        <li><a href="{p}credits.html">קרדיט לתמונות</a></li>
      </ul>
    </nav>
    <div class="footer-col">
      <p class="footer-title">צור קשר</p>
      <ul>
        <li><a href="{TEL}">{PHONE}</a></li>
        <li><a href="{WA}" target="_blank" rel="noopener noreferrer">וואטסאפ</a></li>
        <li><a href="{p}contact.html">בקשת הצעה</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-base">
    <p>© 2026 SASON TRAVEL · כל הזכויות שמורות</p>
    <p>תשלום בהעברה בנקאית, בכרטיס אשראי, או במזומן בהתאם לחוק צמצום השימוש במזומן.</p>
  </div>
</footer>
<nav class="action-bar" aria-label="יצירת קשר מהירה">
  <a class="ab-call" href="{TEL}">{ic("phone")}חיוג</a>
  <a class="ab-wa" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
  <a class="ab-quote" href="{"#quick-request" if current == "home" else p + "contact.html"}">בקשת הצעה</a>
</nav>'''


def head(title, desc, path, og_image="images/og.jpg", og_type="website", jsonld=(), p="", extra="", robots=""):
    url = ORIGIN + path
    img = ORIGIN + og_image
    blocks = "".join(f'\n<script type="application/ld+json">\n{json.dumps(j, ensure_ascii=False, indent=2)}\n</script>' for j in jsonld)
    rob = f'\n<meta name="robots" content="{robots}">' if robots else ""
    canon = "" if robots else f'\n<link rel="canonical" href="{url}">'
    return f'''<!DOCTYPE html>
<html lang="he" dir="rtl" data-base="{p}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#ffffff">{rob}{canon}
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="he_IL">
<meta property="og:site_name" content="SASON TRAVEL">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{p}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="{p}images/favicon-32.png">
<link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="{p}css/styles.css">{extra}
<script>document.documentElement.classList.add("js");</script>
{GA}{blocks}
</head>'''


def page(headhtml, current, main, scripts, p="", body_class=""):
    tags = "\n".join(f'<script src="{s if s.startswith("http") else p + s}"{" async defer" if s.startswith("http") else ""}></script>' for s in scripts)
    body = f'<body class="{body_class}">' if body_class else "<body>"
    return f'''{headhtml}
{body}
<a class="skip" href="#main">לתוכן</a>
{SPRITE}
{header(p, current)}
{main}
{footer(p, current)}
{tags}
</body>
</html>
'''


def write(name, html):
    (ROOT / name).parent.mkdir(parents=True, exist_ok=True)
    (ROOT / name).write_text(html, encoding="utf-8")
    print("wrote", name, len(html))


# ---------- data for static parts ----------
def load_js_data():
    import subprocess
    code = (ROOT / "js/deals.js").read_text(encoding="utf-8") + (ROOT / "js/destinations.js").read_text(encoding="utf-8")
    code += "\nprocess.stdout.write(JSON.stringify({DEALS:DEALS,DESTINATIONS:DESTINATIONS,REGIONS:REGIONS}));"
    out = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


DATA = load_js_data()
DEST = {d["id"]: d for d in DATA["DESTINATIONS"]}
REGION = {r["id"]: r for r in DATA["REGIONS"]}


def dests_in(region_id):
    return [d for d in DATA["DESTINATIONS"] if d["region"] == region_id]


REGIONS_USED = [r for r in DATA["REGIONS"] if r["id"] != "other" and dests_in(r["id"])]

FAQ = [
    ("booking", "הזמנה והצעת מחיר", [
        ("איך שולחים בקשה להצעה?", "ממלאים יעד, תאריכים ומספר נוסעים בטופס המהיר בעמוד בקשת הצעה, ונפתחת הודעת וואטסאפ מוכנה עם כל הפרטים. אפשר גם להתקשר ל־054-541-2040 או לכתוב ישר בוואטסאפ.", None),
        ("כמה זמן לוקח לקבל הצעת מחיר?", "בדרך כלל תוך שעות ספורות. כתבו בוואטסאפ ונחזור אליכם.", None),
        ("לאילו יעדים אפשר להזמין?", "מרכיבים טיסה ומלון לפי בקשה, גם ליעדים שלא מופיעים באתר. באתר יש מידע על יעדים כמו אתונה, בודפשט, פראג, רומא, ברצלונה, דובאי ותאילנד.", None),
        ("האם אתם מתאימים לטיולים עם ילדים?", "כן. מרכיבים חבילות משפחה עם ילדים, כולל גילאים ומלון שמתאים.", None),
    ]),
    ("price", "מחיר ותשלום", [
        ("האם המחיר כולל טיסה ומלון?", "החבילות כוללות טיסה ומלון, אלא אם נכתב אחרת בהצעה. לפני שסוגרים תקבלו פירוט של מה כלול.", None),
        ("איך מתבצע התשלום?", "אפשר לשלם בהעברה בנקאית, בכרטיס אשראי, או במזומן בהתאם לחוק צמצום השימוש במזומן. התשלום מתבצע אחרי אישור הפרטים.", None),
    ]),
    ("cancel", "ביטולים", [
        ("האם ניתן לבטל?", "אפשר לבטל הזמנה שנעשתה מרחוק (בוואטסאפ, בטלפון או דרך האתר) תוך 14 יום מיום ההזמנה, אם נשארו לפחות 7 ימים שאינם ימי מנוחה עד הטיסה. דמי הביטול הם 5% מהמחיר או 100 ₪, הנמוך מביניהם. בני 65 ומעלה, אנשים עם מוגבלות ועולים חדשים יכולים לבטל עד 4 חודשים מההזמנה, באותו תנאי. מחוץ לתנאים האלה חלים תנאי הביטול של חברת התעופה והמלון, שנשלחים לפני שסוגרים. כל הפרטים בעמוד מדיניות הביטול.",
         'אפשר לבטל הזמנה שנעשתה מרחוק (בוואטסאפ, בטלפון או דרך האתר) תוך 14 יום מיום ההזמנה, אם נשארו לפחות 7 ימים שאינם ימי מנוחה עד הטיסה. דמי הביטול הם 5% מהמחיר או 100 ₪, הנמוך מביניהם. בני 65 ומעלה, אנשים עם מוגבלות ועולים חדשים יכולים לבטל עד 4 חודשים מההזמנה, באותו תנאי. מחוץ לתנאים האלה חלים תנאי הביטול של חברת התעופה והמלון, שנשלחים לפני שסוגרים. כל הפרטים ב<a href="cancellation.html">עמוד מדיניות הביטול</a>.'),
    ]),
]

STEPS = '''<ol class="steps">
        <li class="step"><h3>כותבים יעד ותאריכים</h3><p>בטופס המהיר, בטופס המפורט, או ישר בוואטסאפ.</p></li>
        <li class="step"><h3>מקבלים טיסה ומלון</h3><p>הצעה עם מחיר ופירוט של מה שכלול, בדרך כלל תוך שעות ספורות.</p></li>
        <li class="step"><h3>משלמים וטסים</h3><p>התשלום רק אחרי שאישרתם את הפרטים. יש מענה לפני הטיול ובמהלכו.</p>
          <ul class="pay-list" aria-label="דרכי תשלום"><li class="tag">העברה בנקאית</li><li class="tag">כרטיס אשראי</li><li class="tag">מזומן, לפי חוק צמצום השימוש במזומן</li></ul></li>
      </ol>'''

ORG = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "SASON TRAVEL",
    "alternateName": "Sason Travel",
    "description": "סוכנות נסיעות לכל הארץ. דילים וחבילות חופשה בהתאמה אישית, עם שירות בכל ישראל.",
    "url": ORIGIN,
    "logo": ORIGIN + "images/logo.png",
    "image": ORIGIN + "images/og.jpg",
    "telephone": "+972-54-541-2040",
    "areaServed": {"@type": "Country", "name": "Israel"},
    "currenciesAccepted": "ILS",
    "sameAs": ["https://www.instagram.com/sason_travel", "https://www.tiktok.com/@sason_travel", "https://www.facebook.com/share/193bhmrexq/"],
    "contactPoint": {"@type": "ContactPoint", "telephone": "+972-54-541-2040", "contactType": "customer service", "availableLanguage": ["Hebrew", "he"], "areaServed": "IL"},
}


def crumbs(trail, p=""):
    """trail: label, or a list of (label, href). The last item is the current page."""
    if isinstance(trail, str):
        trail = [(trail, None)]
    sep = '<span aria-hidden="true">‹</span>'
    parts = [f'<a href="{p}index.html">ראשי</a>']
    for i, (label, href) in enumerate(trail):
        if i == len(trail) - 1:
            parts.append(f'<span aria-current="page">{label}</span>')
        else:
            parts.append(f'<a href="{p}{href}">{label}</a>')
    return f'<nav class="crumbs" aria-label="פירורי לחם">{sep.join(parts)}</nav>'


def breadcrumb_ld(name, path, middle=()):
    items = [{"@type": "ListItem", "position": 1, "name": "SASON TRAVEL", "item": ORIGIN}]
    for label, href in middle:
        items.append({"@type": "ListItem", "position": len(items) + 1, "name": label, "item": ORIGIN + href})
    items.append({"@type": "ListItem", "position": len(items) + 1, "name": name, "item": ORIGIN + path})
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}


def pic(src, alt, w, h, loading="lazy", prio=False, sizes=None):
    webp = src.rsplit(".", 1)[0] + ".webp"
    pr = ' fetchpriority="high"' if prio else ""
    local = src[3:] if src.startswith("../") else src
    stem = local.rsplit(".", 1)[0]
    prefix = "../" if src.startswith("../") else ""
    jpg800 = ROOT / f"{stem}-800.jpg"
    webp800 = ROOT / f"{stem}-800.webp"
    if jpg800.exists() and webp800.exists():
        size_attr = sizes or ("(max-width: 720px) 100vw, 800px" if loading == "eager" else "(max-width: 720px) 50vw, 400px")
        full_w = 1600
        return (
            f'<picture><source type="image/webp" srcset="{prefix}{stem}-800.webp 800w, {webp} {full_w}w" sizes="{size_attr}">'
            f'<img src="{prefix}{stem}-800.jpg" srcset="{prefix}{stem}-800.jpg 800w, {src} {full_w}w" sizes="{size_attr}" '
            f'alt="{alt}" width="{w}" height="{h}" loading="{loading}"{pr} decoding="async"></picture>'
        )
    return f'<picture><source srcset="{webp}" type="image/webp"><img src="{src}" alt="{alt}" width="{w}" height="{h}" loading="{loading}"{pr} decoding="async"></picture>'


def hero_pic(alt):
    sizes = "(max-width: 960px) 100vw, 58vw"
    webp = (
        "images/destinations/budapest-800.webp 800w, "
        "images/destinations/budapest-1200.webp 1200w, "
        "images/destinations/budapest.webp 1600w"
    )
    jpg = (
        "images/destinations/budapest-800.jpg 800w, "
        "images/destinations/budapest-1200.jpg 1200w, "
        "images/destinations/budapest.jpg 1600w"
    )
    return (
        f'<picture><source type="image/webp" srcset="{webp}" sizes="{sizes}">'
        f'<img src="images/destinations/budapest-800.jpg" srcset="{jpg}" sizes="{sizes}" alt="{alt}" '
        f'width="1600" height="894" loading="eager" fetchpriority="high" decoding="async"></picture>'
    )


def israel_today():
    try:
        from zoneinfo import ZoneInfo
        return datetime.now(ZoneInfo("Asia/Jerusalem")).date().isoformat()
    except Exception:
        return datetime.utcnow().date().isoformat()


def deal_expiry_script(start):
    return f'''
<script>
(function () {{
  var start = "{start}";
  var today;
  try {{
    today = new Intl.DateTimeFormat("en-CA", {{ timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }}).format(new Date());
  }} catch (err) {{
    var d = new Date();
    today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }}
  if (start && today && start < today) {{
    var robots = document.querySelector('meta[name="robots"]');
    if (!robots) {{
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }}
    robots.setAttribute("content", "noindex, follow");
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.parentNode.removeChild(canonical);
    location.replace("../deals.html");
  }}
}})();
</script>'''


# ---------- index ----------
def dest_tile(dest_id, featured=False):
    d = DEST[dest_id]
    sizes = "(max-width: 720px) 100vw, 50vw" if featured else "(max-width: 720px) 50vw, 25vw"
    return (f'<a href="destinations/{d["id"]}.html">{pic(d["image"], d["imageAlt"], 800, 600, sizes=sizes)}'
            f'<span>{H(d["name"])}<small>{H(d["countryHe"])}</small></span></a>')


def credit_bits(dest_ids):
    bits = []
    for dest_id in dest_ids:
        d = DEST[dest_id]
        c = d["credit"]
        bits.append(f'<a href="{c["href"]}" target="_blank" rel="noopener noreferrer">{H(d["name"])}, צילום {H(c["name"])}, {H(c["license"])}</a>')
    return " · ".join(bits)


def build_index():
    budapest = DEST["budapest"]
    dest_ids = ["budapest", "prague", "athens", "rhodes", "rome", "dubai", "tbilisi", "larnaca"]
    dest_html = "".join(dest_tile(i, featured=(n == 0)) for n, i in enumerate(dest_ids))
    main = f'''<main id="main">
  <section class="hero">
    <div class="hero-banner">
      <div class="hero-photo">{hero_pic(budapest["imageAlt"])}</div>
      <div class="hero-panel">
        <div class="hero-copy">
          <span class="eyebrow">SASON TRAVEL · סוכנות נסיעות לכל הארץ</span>
          <h1>חופשה בחו״ל, <em>מסודרת</em> מההודעה הראשונה</h1>
          <p class="lede">דילים פתוחים עם תאריך ומחיר, וחבילות טיסה ומלון בהתאמה אישית. כותבים לנו בוואטסאפ ומקבלים הצעה, בדרך כלל תוך שעות ספורות.</p>
          <div class="hero-actions">
            <a class="btn btn-line btn-lg" href="deals.html">לדילים הפתוחים</a>
            <a class="btn btn-wa btn-lg" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
          </div>
          <a class="hero-credit" href="{budapest["credit"]["href"]}" target="_blank" rel="noopener noreferrer">צילום: {H(budapest["credit"]["name"])} · {H(budapest["credit"]["license"])}</a>
        </div>
      </div>
    </div>
    <div class="wrap hero-form-wrap">
      <form class="hero-form" id="quick-form" novalidate>
        <h2 id="quick-request">בקשת הצעה מהירה</h2>
        <p class="form-intro">חמישה שדות, ואתם בוואטסאפ. בשליחה אתם מאשרים את <a href="privacy.html" target="_blank" rel="noopener noreferrer">מדיניות הפרטיות</a>.</p>
        <p class="note-box mb-m" id="prefill" hidden></p>
        <div class="fields">
          <label class="field field-wide"><span>לאן?</span><input class="input" id="q-dest" type="text" dir="auto" name="dest" placeholder="אתונה, פראג, בודפשט" autocomplete="off"></label>
          <div class="field dp-field field-wide">
            <span class="field-label" id="q-dates-label">תאריכים <small>(לא חובה)</small></span>
            <button class="dp-trigger" id="q-dates" type="button" aria-describedby="q-dates-label">{ic("cal")}<span class="dp-value">בחרו יציאה וחזרה</span></button>
            <input id="q-from" type="hidden" name="from"><input id="q-to" type="hidden" name="to">
            <p class="dp-note" id="q-dates-note" role="status" hidden></p>
          </div>
          <label class="field"><span>שם</span><input class="input" id="q-name" type="text" dir="auto" name="name" placeholder="ישראל ישראלי" autocomplete="name"></label>
          <label class="field"><span>טלפון</span><input class="input" id="q-phone" type="tel" name="tel" placeholder="05X-XXXXXXX" autocomplete="tel" inputmode="tel"></label>
          <label class="field field-wide"><span>נוסעים</span><input class="input" id="q-people" type="number" name="people" min="1" max="30" value="2" inputmode="numeric"></label>
        </div>
        <div class="form-foot">
          <div class="captcha-box"><div class="captcha-fit" id="q-captcha-fit"><div id="recaptcha-quick" class="captcha-widget"></div></div><p class="captcha-err" id="q-captcha-err" role="alert" hidden></p></div>
          <p class="form-err" id="q-err" role="alert"></p>
          <button class="btn btn-wa btn-lg btn-block" id="q-submit" type="submit">{ic("wa")}קבלו הצעה בוואטסאפ</button>
          <div class="form-status" id="q-status" role="status" hidden></div>
          <p class="form-small"><a href="contact.html?form=full">לטופס המפורט</a></p>
        </div>
      </form>
    </div>
  </section>

  <p class="tagline-strip">דילים פתוחים, חבילות בהתאמה אישית, ושירות בכל ישראל</p>

  <section class="section" aria-labelledby="h-topics">
    <div class="wrap">
      <div class="sec-head"><div><h2 id="h-topics">מה אפשר לסדר איתנו</h2></div></div>
      <div class="topics">
        <article class="topic"><a href="deals.html"><span class="topic-icon">{ic("tag", 32)}</span><h3>דילים פתוחים</h3><p>חבילות עם תאריך ומחיר, לפי חודש ויעד.</p></a></article>
        <article class="topic"><a href="destinations.html"><span class="topic-icon">{ic("pin", 32)}</span><h3>יעדים</h3><p>מידע על כל יעד, לפי אזור, ומתי כדאי לטוס.</p></a></article>
        <article class="topic"><a href="contact.html"><span class="topic-icon">{ic("cal", 32)}</span><h3>חופשה בהתאמה אישית</h3><p>ספרו לנו מה בא לכם, ונרכיב טיסה ומלון.</p></a></article>
        <article class="topic"><a href="about.html"><span class="topic-icon">{ic("phone", 32)}</span><h3>שירות בכל ישראל</h3><p>נהוראי ששון. כותבים בוואטסאפ או מתקשרים.</p></a></article>
      </div>
    </div>
  </section>

  <section class="section section-sand" aria-labelledby="h-how">
    <div class="wrap">
      <div class="sec-head"><div><h2 id="h-how">איך זה עובד</h2></div></div>
      <ol class="steps">
        <li class="step"><h3>כותבים יעד ותאריכים</h3><p>בטופס המהיר למעלה, בטופס המפורט, או ישר בוואטסאפ.</p></li>
        <li class="step"><h3>מקבלים טיסה ומלון</h3><p>הצעה עם מחיר ופירוט של מה שכלול, בדרך כלל תוך שעות ספורות.</p></li>
        <li class="step"><h3>משלמים וטסים</h3><p>התשלום רק אחרי שאישרתם את הפרטים: העברה בנקאית, כרטיס אשראי, או מזומן בהתאם לחוק צמצום השימוש במזומן.</p></li>
      </ol>
    </div>
  </section>

  <section class="section" aria-labelledby="h-soon">
    <div class="wrap">
      <div class="sec-head">
        <div><h2 id="h-soon">הדילים הקרובים</h2><p>המחיר לאדם בחדר זוגי, כולל מסים והיטלים.</p></div>
        <a class="text-link" id="home-deals-all" href="deals.html">לכל הדילים</a>
      </div>
      <div class="deal-grid preview" id="home-deals"></div>
      <div class="empty-box" id="home-deals-empty" hidden><p>אין כרגע דיל עם תאריך פתוח. כתבו לנו לאן ומתי, ונרכיב הצעה.</p><a class="btn btn-ink" href="contact.html">בקשת הצעה</a></div>
      <noscript><p class="empty-box">כדי לראות את הדילים צריך לאפשר JavaScript, או לכתוב לנו בוואטסאפ: <a href="{WA}">{PHONE}</a></p></noscript>
    </div>
  </section>

  <section class="section" aria-labelledby="h-dest">
    <div class="wrap">
      <div class="sec-head">
        <div><h2 id="h-dest">יעדים</h2><p>טיסה ומלון לפי בקשה. בחרו יעד לפרטים.</p></div>
        <a class="text-link" href="destinations.html">לכל היעדים</a>
      </div>
      <div class="home-dest">{dest_html}</div>
      <p class="home-credits">{credit_bits(dest_ids)}</p>
    </div>
  </section>

  <section class="section" aria-labelledby="h-browse">
    <div class="wrap">
      <div class="sec-head"><div><h2 id="h-browse">לפי סוג חופשה</h2></div></div>
      <div class="trip-row">
        <a class="trip-link" href="honeymoon.html">{pic(DEST["rhodes"]["image"], DEST["rhodes"]["imageAlt"], 800, 500, sizes="(max-width: 960px) 100vw, 33vw")}<div><h3>ירח דבש</h3><p>יעדים ועונות לזוגות</p></div></a>
        <a class="trip-link" href="family-vacation.html">{pic(DEST["larnaca"]["image"], DEST["larnaca"]["imageAlt"], 800, 500, sizes="(max-width: 960px) 100vw, 33vw")}<div><h3>חופשה משפחתית</h3><p>יעדים נוחים עם ילדים</p></div></a>
        <a class="trip-link" href="europe-weekend.html">{pic(DEST["prague"]["image"], DEST["prague"]["imageAlt"], 800, 500, sizes="(max-width: 960px) 100vw, 33vw")}<div><h3>סופ״ש באירופה</h3><p>ערים לשלושה-ארבעה לילות</p></div></a>
      </div>
      <p class="home-credits">{credit_bits(["rhodes", "larnaca", "prague"])}</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="cta-band">
        <div><h2>לא מצאתם בדיוק מה שחיפשתם?</h2><p>כתבו לנו יעד, תאריכים ומספר נוסעים, גם ליעד שלא מופיע באתר.</p></div>
        <div class="cta-actions">
          <a class="btn btn-wa btn-lg" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
          <a class="btn btn-line btn-lg" href="contact.html">בקשת הצעה</a>
        </div>
      </div>
    </div>
  </section>
</main>
<script>
/* קישורים ישנים לעמוד הראשי (למשל index.html#deals) מובילים לעמודים החדשים */
(function () {{
  var map = {{ "#deals": "deals.html", "#contact": "contact.html", "#gallery": "destinations.html", "#faq": "faq.html", "#how": "about.html#how", "#payment": "about.html#how" }};
  if (map[location.hash]) location.replace(map[location.hash]);
}})();
</script>'''
    h = head("SASON TRAVEL | סוכנות נסיעות לכל הארץ, דילים וחבילות חופשה",
             "SASON TRAVEL, סוכנות נסיעות לכל הארץ. דילים וחבילות חופשה בהתאמה אישית, טיסה ומלון, ושירות בכל ישראל בוואטסאפ 054-541-2040.",
             "", jsonld=[ORG], extra=HERO_PRELOAD)
    write("index.html", page(h, "home", main, SCRIPTS_DEALS + ["js/datepicker.js", "js/quote.js", "js/recaptcha.js"], body_class="home"))


# ---------- deals ----------
def build_deals():
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("דילים")}
      <h1>דילים פתוחים</h1>
      <p class="lede">חבילות עם טיסה ומלון, מסודרות לפי חודש היציאה. אפשר לסנן לפי יעד ודירוג מלון. המחיר לאדם בחדר זוגי, כולל מסים והיטלים.</p>
    </div>
  </div>
  <div class="toolbar">
    <div class="wrap toolbar-in">
      <div class="toolbar-row">
        <div class="tabs" role="group" aria-label="סוג הצעה">
          <button class="tab" type="button" data-kind="packages" aria-pressed="true">חבילות נופש</button>
          <button class="tab" type="button" data-kind="flights" aria-pressed="false">טיסות</button>
          <button class="tab" type="button" data-kind="ski" aria-pressed="false">סקי</button>
        </div>
      </div>
      <div id="deal-filters" class="toolbar-in" hidden>
        <div class="toolbar-row"><span class="toolbar-label" id="l-month">חודש</span><div class="chips" id="f-month" role="group" aria-labelledby="l-month"></div></div>
        <div class="toolbar-row"><span class="toolbar-label" id="l-dest">יעד</span><div class="chips" id="f-dest" role="group" aria-labelledby="l-dest"></div></div>
        <div class="toolbar-row"><span class="toolbar-label" id="l-stars">מלון</span><div class="chips" id="f-stars" role="group" aria-labelledby="l-stars"></div>
          <label class="sort">מיון<select id="f-sort"><option value="date">לפי תאריך יציאה</option><option value="price">לפי מחיר, מהזול</option></select></label></div>
      </div>
    </div>
  </div>
  <div class="wrap">
    <div class="results-meta" id="deal-meta" hidden aria-live="polite"><span>מוצגים <strong data-count></strong></span><button type="button" class="clear-filters" hidden>ניקוי סינון</button></div>
    <div id="deal-list"></div>
    <div class="empty-box" id="deals-nomatch" hidden><p>אין דיל שמתאים לכל הסינונים שבחרתם.</p><button type="button" class="btn btn-ink clear-filters">ניקוי סינון</button></div>
    <div class="empty-box mt-l" id="deals-none" hidden><p>אין כרגע דיל עם תאריך פתוח. כתבו לנו לאן ומתי, ונרכיב הצעה.</p><a class="btn btn-ink" href="contact.html">בקשת הצעה</a></div>
    <div class="empty-box mt-l" id="kind-ask" hidden><p>אין כרגע דיל מוכן ל<span data-kind-label>טיסות</span>. נרכיב הצעה לפי התאריכים שלכם.</p><a class="btn btn-ink" href="contact.html">בקשת הצעה</a></div>
    <noscript><p class="empty-box mt-l">כדי לראות את הדילים צריך לאפשר JavaScript, או לכתוב לנו בוואטסאפ: <a href="{WA}">{PHONE}</a></p></noscript>
    <div class="fine-print" id="deals-fine" hidden>
      <p>*המחיר לאדם בחדר זוגי, כולל מסים והיטלים, בכפוף לזמינות במועד ההזמנה. <a href="cancellation.html">מדיניות ביטול</a></p>
      <p>תשלום בהעברה בנקאית, בכרטיס אשראי, או במזומן בהתאם לחוק צמצום השימוש במזומן.</p>
    </div>
  </div>
</main>'''
    h = head("דילים פתוחים לחו״ל: טיסה ומלון | SASON TRAVEL",
             "דילים פתוחים לחו״ל עם טיסה ומלון, לפי חודש ויעד: אתונה, בודפשט, פראג, סופיה, לרנקה ובוקרשט. המחיר לאדם בחדר זוגי, כולל מסים והיטלים.",
             "deals.html", jsonld=[breadcrumb_ld("דילים", "deals.html")])
    write("deals.html", page(h, "deals", main, SCRIPTS_DEALS))


# ---------- contact ----------
def ops(field, items, multi=False):
    m = " data-multi" if multi else ""
    btns = "".join(f'<button class="op" type="button" data-value="{v}" aria-pressed="false">{label}</button>' for v, label in items)
    return f'<div class="options" data-field="{field}"{m}>{btns}</div>'


def build_contact():
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("בקשת הצעה")}
      <h1>בקשת הצעה</h1>
      <p class="lede">ממלאים כמה פרטים, ונפתחת הודעת וואטסאפ מוכנה עם הכול. עותק מגיע אלינו גם במייל. בדרך כלל עונים תוך שעות ספורות.</p>
    </div>
  </div>
  <section class="section-tight">
    <div class="wrap contact-grid">
      <aside class="contact-side" aria-label="דרכים נוספות ליצירת קשר">
        <a class="contact-card wa" href="{WA}" target="_blank" rel="noopener noreferrer"><span class="ci">{ic("wa", 22)}וואטסאפ</span><span>כתבו לנו ישר, בלי טופס</span></a>
        <a class="contact-card" href="{TEL}"><span class="ci">{ic("phone", 22)}<bdi dir="ltr">{PHONE}</bdi></span><span>נהוראי ששון. שירות בכל ישראל</span></a>
        <a class="contact-card" href="https://www.instagram.com/sason_travel" target="_blank" rel="noopener noreferrer"><span class="ci">{ic("ig", 22)}אינסטגרם</span><span>עקבו אחרי הדילים והיעדים</span></a>
        <p class="note-box">התשלום רק אחרי שאישרתם את הפרטים: העברה בנקאית, כרטיס אשראי, או מזומן בהתאם לחוק צמצום השימוש במזומן.</p>
      </aside>

      <div class="form-card">
        <div class="tabs" role="tablist" aria-label="סוג הטופס">
          <button class="tab" type="button" role="tab" id="tab-quick" data-tab="quick" aria-controls="panel-quick" aria-selected="true">בקשה מהירה</button>
          <button class="tab" type="button" role="tab" id="tab-full" data-tab="full" aria-controls="panel-full" aria-selected="false" tabindex="-1">בקשה מפורטת</button>
        </div>
        <p class="note-box mb-m" id="prefill" hidden></p>

        <div id="panel-quick" role="tabpanel" aria-labelledby="tab-quick">
          <p class="form-intro">חמישה שדות, ואתם בוואטסאפ. בשליחה אתם מאשרים את <a href="privacy.html" target="_blank" rel="noopener noreferrer">מדיניות הפרטיות</a>.</p>
          <form id="quick-form" novalidate>
            <div class="fields">
              <label class="field field-wide"><span>לאן?</span><input class="input" id="q-dest" type="text" dir="auto" name="dest" placeholder="אתונה, פראג, בודפשט" autocomplete="off"></label>
              <div class="field dp-field field-wide">
                <span class="field-label" id="q-dates-label">תאריכים <small>(לא חובה)</small></span>
                <button class="dp-trigger" id="q-dates" type="button" aria-describedby="q-dates-label">{ic("cal")}<span class="dp-value">בחרו יציאה וחזרה</span></button>
                <input id="q-from" type="hidden" name="from"><input id="q-to" type="hidden" name="to">
                <p class="dp-note" id="q-dates-note" role="status" hidden></p>
              </div>
              <label class="field"><span>שם</span><input class="input" id="q-name" type="text" dir="auto" name="name" placeholder="ישראל ישראלי" autocomplete="name"></label>
              <label class="field"><span>טלפון</span><input class="input" id="q-phone" type="tel" name="tel" placeholder="05X-XXXXXXX" autocomplete="tel" inputmode="tel"></label>
              <label class="field"><span>נוסעים</span><input class="input" id="q-people" type="number" name="people" min="1" max="30" value="2" inputmode="numeric"></label>
            </div>
            <div class="form-foot">
              <div class="captcha-box"><div class="captcha-fit" id="q-captcha-fit"><div id="recaptcha-quick" class="captcha-widget"></div></div><p class="captcha-err" id="q-captcha-err" role="alert" hidden></p></div>
              <p class="form-err" id="q-err" role="alert"></p>
              <button class="btn btn-wa btn-lg btn-block" id="q-submit" type="submit">{ic("wa")}קבלו הצעה בוואטסאפ</button>
              <div class="form-status" id="q-status" role="status" hidden></div>
            </div>
          </form>
        </div>

        <div id="panel-full" role="tabpanel" aria-labelledby="tab-full" hidden>
          <div id="wizard">
            <div class="wizard-head"><span class="wizard-step-label" id="step-label">שלב 1 מתוך 7</span><span class="form-small">אפשר לחזור אחורה בכל שלב</span></div>
            <div class="progress" aria-hidden="true"><span id="pf"></span></div>

            <div id="s0" class="step-panel">
              <p class="q-title">עם מי אתם טסים?</p>
              {ops("trip", [("זוג", "זוג"), ("משפחה עם ילדים", "משפחה"), ("חברים", "חברים"), ("יחיד", "לבד"), ("קבוצה גדולה", "קבוצה")])}
            </div>
            <div id="s1" class="step-panel" hidden>
              <p class="q-title">כמה מבוגרים? <small>(מעל גיל 12)</small></p>
              <div class="num-row"><input class="input" id="adults" type="number" min="1" max="30" value="2" inputmode="numeric" aria-label="מספר מבוגרים"><span>מבוגרים</span></div>
              <div id="ks" hidden>
                <p class="q-sub">כמה ילדים? <small>(מתחת לגיל 12)</small></p>
                <div class="num-row"><input class="input" id="kids" type="number" min="1" max="10" value="1" inputmode="numeric" aria-label="מספר ילדים"><span>ילדים</span></div>
                <p class="q-sub">גיל כל ילד</p>
                <div class="kid-ages" id="ka"></div>
              </div>
            </div>
            <div id="s2" class="step-panel" hidden>
              <p class="q-title">לאן בא לכם לטוס?</p>
              {ops("dest", [("אירופה", "אירופה"), ("דובאי", "דובאי"), ("יוון", "יוון"), ("תאילנד", "תאילנד"), ("ארה״ב", "ארה״ב"), ("הפתיעו אותי", "הפתיעו")])}
              <label class="field"><span>או כתבו יעד אחר</span><input class="input" id="dest-free" type="text" dir="auto" placeholder="לדוגמה: טביליסי, בוקרשט"></label>
            </div>
            <div id="s3" class="step-panel" hidden>
              <p class="q-title">מתי?</p>
              {ops("when", [("חודש הקרוב", "חודש הקרוב"), ("2-3 חודשים", "2-3 חודשים"), ("חצי שנה", "חצי שנה"), ("גמיש", "גמיש")])}
              <div class="field dp-field">
                <span class="field-label" id="f-dates-label">או תאריכים מדויקים</span>
                <button class="dp-trigger" id="f-dates" type="button" aria-describedby="f-dates-label">{ic("cal")}<span class="dp-value">בחרו יציאה וחזרה</span></button>
                <input id="df" type="hidden"><input id="dt" type="hidden">
                <p class="dp-note" id="f-dates-note" role="status" hidden></p>
              </div>
              <p class="q-sub">כמה לילות? <small>(אם לא בחרתם תאריכים)</small></p>
              {ops("nights", [("סופ״ש", "סוף שבוע"), ("5 ימים", "5 ימים"), ("שבוע+", "שבוע ומעלה")])}
            </div>
            <div id="s4" class="step-panel" hidden>
              <p class="q-title">תקציב לאדם?</p>
              {ops("budget", [("עד ₪2,500", "עד ₪2,500"), ("₪2,500-₪3,500", "₪2,500-3,500"), ("₪3,500+", "₪3,500+"), ("ללא הגבלה", "ללא הגבלה")])}
              <p class="q-sub">כבודה? <small>(אפשר לבחור כמה)</small></p>
              {ops("lug", [("תיק גב", "תיק גב"), ("טרולי", "טרולי"), ("מזוודה גדולה", "מזוודה")], True)}
            </div>
            <div id="s5" class="step-panel" hidden>
              <p class="q-title">מה חשוב לכם? <small>(אפשר לבחור כמה)</small></p>
              {ops("vibes", [(v, v) for v in ["חוף וים", "מסעדות", "חיי לילה", "תרבות", "ספא", "הרפתקאות", "קניות", "פסטיבלים"]], True)}
              <p class="q-sub">דרגת מלון? <small>(אפשר לבחור כמה)</small></p>
              {ops("hotelStars", [("3 כוכבים", "3 כוכבים"), ("4 כוכבים", "4 כוכבים"), ("5 כוכבים", "5 כוכבים")], True)}
            </div>
            <div id="s6" class="step-panel" hidden>
              <p class="q-title">לאן לחזור עם ההצעה?</p>
              <div class="fields">
                <label class="field"><span>שם מלא *</span><input class="input" type="text" id="fn" dir="auto" name="name" autocomplete="name" placeholder="ישראל ישראלי"></label>
                <label class="field"><span>טלפון / וואטסאפ *</span><input class="input" type="tel" id="fp" name="tel" autocomplete="tel" inputmode="tel" placeholder="05X-XXXXXXX"></label>
                <label class="field"><span>אימייל <small>(לא חובה, לתשובה)</small></span><input class="input" type="email" id="fe" name="email" autocomplete="email" inputmode="email" placeholder="name@email.com" dir="ltr"></label>
                <label class="field"><span>הערות</span><input class="input" type="text" id="fno" dir="auto" name="note" placeholder="אלרגיות, דרישות מיוחדות"></label>
              </div>
              <div class="captcha-box mt-m" id="full-captcha"><div class="captcha-fit" id="full-captcha-fit"><div id="recaptcha-full" class="captcha-widget"></div></div><p class="captcha-err" id="full-captcha-err" role="alert" hidden></p></div>
            </div>

            <p class="form-err mt-m" id="ferr" role="alert"></p>
            <p class="form-small mt-m" id="privacy-note" hidden>בשליחת הטופס אני מאשר/ת את <a href="privacy.html" target="_blank" rel="noopener noreferrer">מדיניות הפרטיות</a></p>
            <div class="wizard-nav">
              <button class="btn btn-ink btn-lg" id="bn" type="button">המשך</button>
              <button class="back-btn" id="bb" type="button" hidden>חזרה</button>
            </div>
          </div>
          <div class="success" id="suc" role="status">
            <h3 id="suc-title">ההודעה מוכנה בוואטסאפ</h3>
            <p id="suc-text">נפתחה הודעת וואטסאפ עם הפרטים. לחצו שם על שליחה כדי שהבקשה תגיע אלינו. לא נפתח? לחצו על הכפתור.</p>
            <div class="success-actions">
              <a class="btn btn-wa" id="cwa" href="{WA}">{ic("wa")}שליחה בוואטסאפ</a>
              <a class="text-link" href="{TEL}">{PHONE}</a>
              <button class="back-btn" id="again" type="button">בקשה נוספת</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>'''
    h = head("בקשת הצעה לחופשה בחו״ל | SASON TRAVEL",
             "בקשת הצעה לטיסה ומלון: טופס מהיר או מפורט, ונפתחת הודעת וואטסאפ מוכנה עם הפרטים. אפשר גם להתקשר ל־054-541-2040.",
             "contact.html", jsonld=[breadcrumb_ld("בקשת הצעה", "contact.html")])
    write("contact.html", page(h, "contact", main, ["js/deals.js", "js/destinations.js", "js/pages.js", "js/site.js", "js/deals-ui.js", "js/datepicker.js", "js/quote.js", "js/recaptcha.js"]))


# ---------- faq ----------
def build_faq():
    nav = "".join(f'<a href="#{gid}">{title}</a>' for gid, title, _ in FAQ) + '<a href="about.html#how">איך זה עובד</a>'
    groups = ""
    for gid, title, items in FAQ:
        qas = "".join(f'<details class="qa"><summary>{q}</summary><div class="answer">{html or a}</div></details>' for q, a, html in items)
        groups += f'<section class="faq-group" id="{gid}" aria-labelledby="h-{gid}"><h2 id="h-{gid}">{title}</h2>{qas}</section>\n      '
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for _, _, items in FAQ for q, a, _ in items]}
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("שאלות ותשובות")}
      <h1>שאלות ותשובות</h1>
      <p class="lede">כל מה שכדאי לדעת לפני שמזמינים, לפי נושא. לא מצאתם תשובה? התקשרו או כתבו בוואטסאפ.</p>
    </div>
  </div>
  <section class="section-tight">
    <div class="wrap faq-layout">
      <nav class="faq-nav" aria-label="נושאים">{nav}</nav>
      <div>
      {groups}
      </div>
    </div>
  </section>
  <section class="section-tight">
    <div class="wrap">
      <div class="cta-band">
        <div><h2>יש שאלה שלא מצאתם?</h2><p>נהוראי ששון עונה בטלפון ובוואטסאפ.</p></div>
        <div class="cta-actions">
          <a class="btn btn-wa btn-lg" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
          <a class="btn btn-line btn-lg" href="{TEL}">{PHONE}</a>
        </div>
      </div>
    </div>
  </section>
</main>'''
    main += '''
<script>
/* "איך זה עובד" עבר לעמוד האודות */
if (location.hash === "#how") location.replace("about.html#how");
</script>'''
    h = head("שאלות ותשובות: הזמנה, תשלום וביטול | SASON TRAVEL",
             "שאלות ותשובות על הזמנת חופשה ב-SASON TRAVEL: איך מקבלים הצעה, מה כלול במחיר, איך משלמים ומתי אפשר לבטל.",
             "faq.html", jsonld=[breadcrumb_ld("שאלות ותשובות", "faq.html"), ld])
    write("faq.html", page(h, "faq", main, ["js/site.js"]))


# ---------- credits ----------
def build_credits():
    seen = set()
    items = ""
    for d in DATA["DESTINATIONS"]:
        c = d.get("credit")
        if not c or c["href"] in seen:
            continue
        seen.add(c["href"])
        items += f'<li><strong>{d["name"]}</strong><a href="{c["href"]}" target="_blank" rel="noopener noreferrer">צילום: {c["name"]}</a> · {c["license"]}</li>'
    for d in DATA["DEALS"]:
        c = d.get("credit")
        if not c or c["href"] in seen:
            continue
        seen.add(c["href"])
        items += f'<li><strong>{d["title"]}</strong><a href="{c["href"]}" target="_blank" rel="noopener noreferrer">צילום: {c["name"]}</a> · {c["license"]}</li>'
    main = f'''<main id="main" class="section"><div class="wrap legal legal-wide">
  <p class="lbl">תמונות</p>
  <h1>קרדיט לתמונות</h1>
  <p class="lead">התמונות באתר מוויקימדיה קומונס. תמונות ברישיון CC BY או CC BY-SA מוצגות עם שם הצלם והרישיון, גם על התמונה עצמה. חלק מהתמונות הוקטנו או נחתכו, והן נשארות ברישיון המקורי. הלוגו שייך ל-SASON TRAVEL.</p>
  <ul class="credits-list">{items}</ul>
</div></main>'''
    h = head("קרדיט לתמונות | SASON TRAVEL", "רשימת התמונות באתר SASON TRAVEL, שמות הצלמים והרישיונות.", "credits.html")
    write("credits.html", page(h, "", main, ["js/site.js"]))


# ---------- shared bits for nested pages ----------
from html import escape as H
HE_MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]
HE_DAYS = ["שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת", "ראשון"]  # datetime.weekday(): Monday = 0


def iso(d):
    import datetime
    y, m, dd = map(int, d.split("-"))
    return datetime.date(y, m, dd)


def short_range(start, end):
    a, b = iso(start), iso(end)
    if a.month == b.month and a.year == b.year:
        return f"{a.day}-{b.day} ב{HE_MONTHS[a.month - 1]} {a.year}"
    if a.year == b.year:
        return f"{a.day} ב{HE_MONTHS[a.month - 1]} עד {b.day} ב{HE_MONTHS[b.month - 1]} {b.year}"
    return f"{a.day}/{a.month}/{a.year} עד {b.day}/{b.month}/{b.year}"


def credit_html(c):
    if not c:
        return ""
    return f'<span class="photo-cap"><a href="{H(c["href"])}" target="_blank" rel="noopener noreferrer">צילום: {H(c["name"])} · {H(c["license"])}</a></span>'


def deal_city(d):
    return d["title"].split(",")[0].strip()


def deal_country(d):
    parts = d["title"].split(",")
    return ",".join(parts[1:]).strip() if len(parts) > 1 else DEST.get(d["dest"], {}).get("countryHe", "")


def deal_list(attrs, empty_html, p):
    """מקום לכרטיסי דילים שהסקריפט ממלא, רק דילים שעוד לא יצאו."""
    return (f'<div class="deal-grid" data-deal-list {attrs}></div>'
            f'<div class="empty-box" data-deal-empty hidden>{empty_html}</div>'
            f'<noscript><p class="empty-box">כדי לראות את הדילים צריך לאפשר JavaScript, או לכתוב לנו בוואטסאפ: <a href="{WA}">{PHONE}</a></p></noscript>')


def dest_card(d, p, heading="h3"):
    return (f'<a class="dest" href="{p}destinations/{d["id"]}.html">'
            f'<div class="dest-photo">{pic(p + d["image"], H(d["imageAlt"]), 800, 600)}</div>'
            f'<div class="dest-body"><{heading} class="dest-name">{H(d["name"])}</{heading}><span>{H(d["countryHe"])} · {H(d["flight"])}</span>'
            f'<span class="tag tag-coral" data-dest-count="{d["id"]}" hidden></span></div></a>')


def region_card(r, p):
    items = dests_in(r["id"])
    cover = items[0]
    names = ", ".join(d["name"] for d in items)
    return (f'<a class="region-card" href="{p}destinations/{r["id"]}.html">'
            f'<div class="region-photo">{pic(p + cover["image"], "", 800, 600)}</div>'
            f'<div class="region-body"><h2 class="region-name">{r["name"]}</h2><span class="region-note">{r["note"]}</span>'
            f'<span class="region-list">{names}</span></div></a>')


SCRIPTS_DEALS = ["js/deals.js", "js/destinations.js", "js/pages.js", "js/site.js", "js/deals-ui.js"]


# ---------- destinations hub ----------
def build_destinations():
    cards = "".join(region_card(r, "") for r in REGIONS_USED)
    az = sorted([d for d in DATA["DESTINATIONS"] if d["region"] != "other"], key=lambda d: d["name"])
    az_links = "".join(f'<li><a href="destinations/{d["id"]}.html">{H(d["name"])}</a></li>' for d in az)
    surprise = DEST.get("surprise")
    surprise_html = ""
    if surprise:
        surprise_html = f'''<div class="callout">
        <div><h2>עוד לא יודעים לאן?</h2><p>{H(surprise["desc"])}</p></div>
        <a class="btn btn-ink" href="contact.html?dest=surprise">בקשת הצעה</a>
      </div>'''
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("יעדים")}
      <h1>יעדים</h1>
      <p class="lede">בחרו אזור, ומשם יעד. בכל עמוד יעד יש מתי כדאי לטוס, כמה זמן הטיסה, מה עושים שם ואילו דילים פתוחים.</p>
    </div>
  </div>
  <section class="section-tight" id="dest-hub">
    <div class="wrap">
      <div class="region-grid">{cards}</div>
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-az">
    <div class="wrap">
      <h2 class="h-sec" id="h-az">כל היעדים מא׳ עד ת׳</h2>
      <ul class="az-list">{az_links}</ul>
      {surprise_html}
    </div>
  </section>
</main>'''
    h = head("יעדים לחופשה בחו״ל לפי אזור | SASON TRAVEL",
             "יעדים לחופשה בחו״ל לפי אזור: מרכז אירופה, הבלקן, יוון וקפריסין, מערב אירופה, גאורגיה ויעדים רחוקים. מתי כדאי לטוס, זמן טיסה ומה עושים שם.",
             "destinations.html", jsonld=[breadcrumb_ld("יעדים", "destinations.html")])
    write("destinations.html", page(h, "destinations", main, SCRIPTS_DEALS + ["js/destinations-ui.js"]))


# ---------- region pages ----------
def build_region(r):
    p = "../"
    items = dests_in(r["id"])
    cards = "".join(dest_card(d, p) for d in items)
    others = "".join(f'<li><a class="chip" href="{x["id"]}.html">{x["name"]}</a></li>' for x in REGIONS_USED if x["id"] != r["id"])
    path = f'destinations/{r["id"]}.html'
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs([("יעדים", "destinations.html"), (r["name"], None)], p)}
      <h1>{r["name"]}</h1>
      <p class="lede">{r["note"]}. {len(items)} יעדים, ולכל אחד עמוד עם מתי כדאי לטוס, זמן טיסה ודילים פתוחים.</p>
    </div>
  </div>
  <section class="section-tight" aria-label="יעדים ב{r["name"]}">
    <div class="wrap">
      <div class="dest-grid">{cards}</div>
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-rdeals">
    <div class="wrap">
      <h2 class="h-sec" id="h-rdeals">דילים פתוחים ב{r["name"]}</h2>
      {deal_list(f'data-region="{r["id"]}"', f'<p>אין כרגע דיל פתוח ב{r["name"]}. כתבו לנו לאן ומתי, ונרכיב הצעה.</p><a class="btn btn-ink" href="{p}contact.html">בקשת הצעה</a>', p)}
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-other">
    <div class="wrap">
      <h2 class="h-sec" id="h-other">אזורים נוספים</h2>
      <ul class="chips">{others}</ul>
    </div>
  </section>
</main>'''
    desc = f'יעדים ב{r["name"]}: ' + ", ".join(d["name"] for d in items) + ". מתי כדאי לטוס, זמן טיסה, מה עושים שם ודילים פתוחים עם טיסה ומלון."
    h = head(f'{r["name"]}: יעדים לחופשה | SASON TRAVEL', desc, path, p=p,
             jsonld=[breadcrumb_ld(r["name"], path, [("יעדים", "destinations.html")])])
    write(path, page(h, "destinations", main, SCRIPTS_DEALS + ["js/destinations-ui.js"], p=p))


# ---------- destination pages ----------
def build_destination(d):
    p = "../"
    r = REGION[d["region"]]
    path = f'destinations/{d["id"]}.html'
    tags = "".join(f'<li class="tag">{H(x)}</li>' for x in d["highlights"])
    near = [x for x in dests_in(d["region"]) if x["id"] != d["id"]][:4]
    near_html = ""
    if near:
        near_html = f'''<section class="section-tight" aria-labelledby="h-near">
    <div class="wrap">
      <h2 class="h-sec" id="h-near">עוד יעדים ב{r["name"]}</h2>
      <div class="dest-grid">{"".join(dest_card(x, p) for x in near)}</div>
    </div>
  </section>'''
    main = f'''<main id="main">
  <div class="page-head page-head-dest">
    <div class="wrap dest-hero">
      <div class="dest-hero-copy">
        {crumbs([("יעדים", "destinations.html"), (r["name"], f'destinations/{r["id"]}.html'), (d["name"], None)], p)}
        <h1>{H(d["name"])}</h1>
        <p class="kicker">{H(d["countryHe"])}</p>
        <p class="lede">{H(d["desc"])}</p>
        <div class="hero-actions">
          <a class="btn btn-wa" href="{H(wa_link(d["wa"]))}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
          <a class="btn btn-ink" href="{p}contact.html?dest={d["id"]}">בקשת הצעה</a>
        </div>
      </div>
      <figure class="dest-hero-photo">{pic(p + d["image"], H(d["imageAlt"]), 1200, 800, "eager", True, sizes="(max-width: 960px) 100vw, 50vw")}{credit_html(d.get("credit"))}</figure>
    </div>
  </div>
  <section class="section-tight" aria-labelledby="h-facts">
    <div class="wrap dest-info">
      <div>
        <h2 class="h-sec" id="h-facts">כדאי לדעת</h2>
        <dl class="facts">
          <div class="fact"><dt>זמן טיסה</dt><dd>{H(d["flight"])}</dd></div>
          <div class="fact"><dt>מתי כדאי לטוס</dt><dd>{H(d["bestTime"])}</dd></div>
        </dl>
      </div>
      <div>
        <h2 class="h-sec">מה עושים שם</h2>
        <ul class="chips">{tags}</ul>
        <p class="note-box mt-m"><strong>{H(d["packageName"])}:</strong> {H(d["packageInfo"])}. מחיר {H(d["price"])}.</p>
      </div>
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-ddeals">
    <div class="wrap">
      <h2 class="h-sec" id="h-ddeals">דילים פתוחים ל{H(d["name"])}</h2>
      {deal_list(f'data-dest="{d["id"]}"', f'<p>אין כרגע דיל פתוח ל{H(d["name"])}. כתבו לנו מתי, ונרכיב טיסה ומלון לפי התאריכים שלכם.</p><a class="btn btn-ink" href="{p}contact.html?dest={d["id"]}">בקשת הצעה</a>', p)}
    </div>
  </section>
  {near_html}
</main>'''
    desc = f'{d["name"]}, {d["countryHe"]}: {d["flight"]}. מתי כדאי לטוס, מה עושים שם, ודילים פתוחים עם טיסה ומלון.'
    ld = {"@context": "https://schema.org", "@type": "TouristDestination", "name": d["name"], "description": d["desc"],
          "image": ORIGIN + d["image"], "url": ORIGIN + path}
    h = head(f'{d["name"]}: חופשה עם טיסה ומלון | SASON TRAVEL', desc, path, og_image=d["image"], p=p,
             jsonld=[breadcrumb_ld(d["name"], path, [("יעדים", "destinations.html"), (r["name"], f'destinations/{r["id"]}.html')]), ld])
    write(path, page(h, "destinations", main, SCRIPTS_DEALS + ["js/destinations-ui.js"], p=p))


def wa_link(text):
    from urllib.parse import quote
    return WA + ("?text=" + quote(text) if text else "")


# ---------- deal pages ----------
def build_deal(deal):
    p = "../"
    path = f'deals/{deal["id"]}.html'
    city, country = deal_city(deal), deal_country(deal)
    a, b = iso(deal["start"]), iso(deal["end"])
    nights = (b - a).days
    lines = [x for x in deal["lines"] if not (nights and x.strip() == f"{nights} לילות")]
    incl = "".join(f"<li>{H(x)}</li>" for x in lines)
    stars = ""
    if deal.get("stars"):
        n = int(deal["stars"])
        stars = f'<span class="stars" title="מלון {n} כוכבים"><span aria-hidden="true">{"★" * n}</span><span class="sr-only">מלון {n} כוכבים</span></span>'
    dest = DEST.get(deal["dest"])
    dest_link = f'<a class="text-link" href="{p}destinations/{dest["id"]}.html">עוד על {H(dest["name"])}: מתי כדאי לטוס ומה עושים שם</a>' if dest else ""
    amount = deal["price"].replace("₪", "").strip()
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs([("דילים", "deals.html"), (f"{city}, {short_range(deal['start'], deal['end'])}", None)], p)}
    </div>
  </div>
  <section class="section-tight" data-deal-page data-start="{deal["start"]}">
    <div class="wrap deal-page">
      <figure class="deal-page-photo">{pic(p + deal["image"], H(deal["imageAlt"]), 1200, 800, "eager", True, sizes="(max-width: 960px) 100vw, 50vw")}{credit_html(deal.get("credit"))}</figure>
      <div class="deal-page-body">
        <p class="note-box deal-over" hidden>תאריך היציאה של הדיל הזה עבר. כתבו לנו, ונבדוק תאריכים דומים.</p>
        <div class="deal-top"><div><h1>{H(city)}</h1><p class="deal-country">{H(country)}</p></div>{stars}</div>
        <p class="deal-when">{ic("cal")}<span>{short_range(deal["start"], deal["end"])}{f" · {nights} לילות" if nights else ""}<br><small>{HE_DAYS[a.weekday()]} עד {HE_DAYS[b.weekday()]}</small></span></p>
        <h2 class="h-sub">מה כלול</h2>
        <ul class="incl">{incl}</ul>
        <div class="price-box">
          <div class="price"><span class="price-from">החל מ־</span><bdi class="price-amount" dir="ltr">₪{H(amount)}</bdi><span class="price-note">{H(deal["priceNote"])}</span></div>
          <div class="price-actions">
            <a class="btn btn-wa btn-lg" href="{H(wa_link(deal["waText"]))}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
            <a class="btn btn-ink btn-lg" href="{p}contact.html?deal={deal["id"]}">בקשת הצעה</a>
          </div>
        </div>
        <p class="form-small">*המחיר לאדם בחדר זוגי, כולל מסים והיטלים, בכפוף לזמינות במועד ההזמנה. <a href="{p}cancellation.html">מדיניות ביטול</a></p>
        {dest_link}
      </div>
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-more">
    <div class="wrap">
      <h2 class="h-sec" id="h-more">דילים נוספים</h2>
      {deal_list(f'data-exclude="{deal["id"]}" data-limit="3"', f'<p>אין כרגע דילים נוספים.</p><a class="btn btn-ink" href="{p}contact.html">בקשת הצעה</a>', p)}
    </div>
  </section>
</main>'''
    desc = f'דיל ל{city}, {country}: {short_range(deal["start"], deal["end"])}, החל מ־{deal["price"]} {deal["priceNote"]}. טיסה ומלון, ומענה בוואטסאפ.'
    expired = deal["start"] < israel_today()
    extra = deal_expiry_script(deal["start"])
    robots = ""
    if expired:
        robots = "noindex, follow"
        extra = '<meta http-equiv="refresh" content="0; url=../deals.html">' + extra
        desc = f'הדיל ל{city} כבר יצא. הדילים הפתוחים של SASON TRAVEL מופיעים בעמוד הדילים.'
    h = head(f'דיל ל{city}, {short_range(deal["start"], deal["end"])} | SASON TRAVEL', desc, path, og_image=deal["image"], p=p,
             jsonld=[] if expired else [breadcrumb_ld(f"{city}, {short_range(deal['start'], deal['end'])}", path, [("דילים", "deals.html")])],
             extra=extra, robots=robots)
    write(path, page(h, "deals", main, SCRIPTS_DEALS, p=p))


# ---------- trips hub ----------
def build_trips():
    def card(href, img, alt, title, text):
        return (f'<a class="g-card trip-card" href="{href}"><div class="g-photo">{pic(img, alt, 800, 500)}</div>'
                f'<div class="g-body"><h2 class="trip-name">{title}</h2><p class="g-why">{text}</p></div></a>')
    cards = "".join([
        card("honeymoon.html", "images/destinations/rhodes.jpg", "חוף צמביקה ומפרץ טורקיז ברודוס, במבט מלמעלה", "ירח דבש", "יעדים ועונות לזוגות: רודוס, תאילנד, דובאי, רומא ולרנקה."),
        card("family-vacation.html", "images/destinations/larnaca.jpg", "הטיילת והמבנים ההיסטוריים בלרנקה", "חופשה משפחתית", "טיסות קצרות ויעדים נוחים עם ילדים: לרנקה, רודוס, אתונה, בטומי ובודפשט."),
        card("europe-weekend.html", "images/destinations/budapest.jpg", "גשר השלשלאות מואר מעל הדנובה בבודפשט", "סופ״ש באירופה", "ערים לשלושה-ארבעה לילות, עם טיסות של שעתיים עד ארבע שעות."),
    ])
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("סוגי חופשה")}
      <h1>סוגי חופשה</h1>
      <p class="lede">מדריכים לפי סוג החופשה, עם יעדים מתאימים, עונות וזמני טיסה. לכל סוג אפשר לבקש הצעה עם טיסה ומלון.</p>
    </div>
  </div>
  <section class="section-tight">
    <div class="wrap">
      <div class="g-list trip-list">{cards}</div>
      <div class="callout mt-l">
        <div><h2>חופשה בהתאמה אישית</h2><p>ספרו לנו עם מי אתם טסים, מתי ומה חשוב לכם, ונרכיב הצעה.</p></div>
        <a class="btn btn-ink" href="contact.html?form=full">בקשת הצעה</a>
      </div>
    </div>
  </section>
</main>'''
    h = head("סוגי חופשה: ירח דבש, משפחה וסופ״ש | SASON TRAVEL",
             "מדריכים לפי סוג חופשה: ירח דבש, חופשה משפחתית וסוף שבוע באירופה. יעדים מתאימים, עונות וזמני טיסה, והצעה עם טיסה ומלון.",
             "trips.html", jsonld=[breadcrumb_ld("סוגי חופשה", "trips.html")])
    write("trips.html", page(h, "trips", main, ["js/site.js"]))


# ---------- about ----------
def build_about():
    main = f'''<main id="main">
  <div class="page-head">
    <div class="wrap">
      {crumbs("אודות")}
      <h1>אודות SASON TRAVEL</h1>
      <p class="lede">SASON TRAVEL היא סוכנות נסיעות של נהוראי ששון, עם שירות בכל הארץ. מרכיבים חבילות של טיסה ומלון, ומפרסמים דילים פתוחים עם תאריך ומחיר.</p>
    </div>
  </div>
  <section class="section-tight" aria-labelledby="h-how">
    <div class="wrap" id="how">
      <h2 class="h-sec" id="h-how">איך זה עובד</h2>
      {STEPS}
    </div>
  </section>
  <section class="section-tight" aria-labelledby="h-contact">
    <div class="wrap about-grid">
      <div>
        <h2 class="h-sec" id="h-contact">איך יוצרים קשר</h2>
        <p class="about-text">הכי מהיר בוואטסאפ. אפשר גם להתקשר, או למלא בקשת הצעה באתר ולקבל הודעה מוכנה עם כל הפרטים.</p>
        <div class="hero-actions">
          <a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener noreferrer">{ic("wa")}וואטסאפ</a>
          <a class="btn btn-soft" href="{TEL}">{ic("phone")}<bdi dir="ltr">{PHONE}</bdi></a>
          <a class="btn btn-ink" href="contact.html">בקשת הצעה</a>
        </div>
      </div>
      <div>
        <h2 class="h-sec">מידע חשוב</h2>
        <ul class="link-list">
          <li><a href="cancellation.html">מדיניות ביטול</a></li>
          <li><a href="faq.html">שאלות ותשובות</a></li>
          <li><a href="privacy.html">מדיניות פרטיות</a></li>
          <li><a href="accessibility.html">הצהרת נגישות</a></li>
        </ul>
      </div>
    </div>
  </section>
</main>'''
    h = head("אודות SASON TRAVEL ואיך זה עובד | SASON TRAVEL",
             "SASON TRAVEL, סוכנות נסיעות של נהוראי ששון עם שירות בכל הארץ. איך מקבלים הצעה, איך משלמים ואיך יוצרים קשר.",
             "about.html", jsonld=[breadcrumb_ld("אודות", "about.html")])
    write("about.html", page(h, "about", main, ["js/site.js"]))


# ---------- re-skin existing pages ----------
def reskin(name, current="", p=""):
    path = ROOT / name
    s = path.read_text(encoding="utf-8")
    keep_email = "js/contact-email.js" in s
    # head: fonts, theme
    s = re.sub(
        r'<link rel="preconnect" href="https://fonts.googleapis.com">\s*'
        r'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\s*'
        r'(?:<link rel="preload" as="style" href="https://fonts.googleapis.com/css2[^"]*">\s*)?'
        r'<link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet"(?: media="print" onload="this.media=\'all\'")?>'
        r'(?:\s*<noscript><link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet"></noscript>)?',
        FONTS,
        s,
    )
    s = s.replace('<meta name="theme-color" content="#1f6484">', '<meta name="theme-color" content="#ffffff">')
    s = s.replace('<meta name="theme-color" content="#faf7f2">', '<meta name="theme-color" content="#ffffff">')
    s = s.replace('<meta name="theme-color" content="#102433">', '<meta name="theme-color" content="#ffffff">')
    if 'classList.add("js")' not in s[:s.index("</head>")]:
        s = s.replace("</head>", '<script>document.documentElement.classList.add("js");</script>\n</head>', 1)
    # body start to <main
    body_start = s.index("<body>")
    main_start = s.index("<main")
    s = s[:body_start] + f'<body>\n<a class="skip" href="#main">לתוכן</a>\n{SPRITE}\n{header(p, current)}\n' + s[main_start:]
    # </main> to </body>
    end_main = s.index("</main>") + len("</main>")
    end_body = s.index("</body>")
    scripts = f'<script src="{p}js/site.js"></script>'
    if keep_email:
        scripts += f'\n<script src="{p}js/contact-email.js" defer></script>'
    s = s[:end_main] + "\n" + footer(p) + "\n" + scripts + "\n" + s[end_body:]
    # old links and button classes
    s = s.replace("index.html#quick-request", "index.html#quick-request").replace("index.html#deals", "deals.html")
    s = re.sub(r'class="btn btn-hot"(\s+href="https://wa\.me)', r'class="btn btn-wa"\1', s)
    s = s.replace('class="btn btn-hot"', 'class="btn btn-ink"').replace('class="btn nwa"', 'class="btn btn-wa"')
    path.write_text(s, encoding="utf-8")
    print("reskinned", name)


build_index()
build_deals()
build_destinations()
for _r in REGIONS_USED:
    build_region(_r)
for _d in DATA["DESTINATIONS"]:
    if _d["region"] != "other":
        build_destination(_d)
for _deal in DATA["DEALS"]:
    build_deal(_deal)
build_trips()
build_about()
build_contact()
build_faq()
build_credits()
for n in ["honeymoon.html", "family-vacation.html", "europe-weekend.html"]:
    reskin(n, "trips")
for n in ["cancellation.html", "privacy.html", "accessibility.html"]:
    reskin(n)
reskin("404.html", "", "/SASON-TRAVEL/")


# ---------- sitemap ----------
def build_sitemap():
    today = israel_today()
    pages = [("", "weekly", "1.0"), ("deals.html", "weekly", "0.9"), ("destinations.html", "monthly", "0.9"), ("contact.html", "monthly", "0.8")]
    pages += [(f'destinations/{r["id"]}.html', "monthly", "0.7") for r in REGIONS_USED]
    pages += [(f'destinations/{d["id"]}.html', "monthly", "0.7") for d in DATA["DESTINATIONS"] if d["region"] != "other"]
    pages += [(f'deals/{d["id"]}.html', "weekly", "0.6") for d in DATA["DEALS"] if d.get("start") and d["start"] >= today]
    pages += [(n, "monthly", "0.6") for n in ["trips.html", "honeymoon.html", "family-vacation.html", "europe-weekend.html", "about.html", "faq.html"]]
    pages += [(n, "yearly", "0.3") for n in ["cancellation.html", "privacy.html", "accessibility.html", "credits.html"]]
    body = "".join(
        f"  <url>\n    <loc>{ORIGIN}{u}</loc>\n    <lastmod>{today}</lastmod>\n    <changefreq>{c}</changefreq>\n    <priority>{pr}</priority>\n  </url>\n"
        for u, c, pr in pages
    )
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding="utf-8")
    print("wrote sitemap.xml", len(pages))


build_sitemap()
(ROOT / "js/pages.js").write_text(
    "/* נוצר אוטומטית על ידי tools/build.py. דילים שיש להם עמוד משלהם בתיקייה deals/ */\n"
    "var DEAL_PAGES = " + json.dumps({d["id"]: 1 for d in DATA["DEALS"]}) + ";\n", encoding="utf-8")
print("wrote js/pages.js")
