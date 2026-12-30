# SASON TRAVEL

אתר סוכנות הנסיעות SASON TRAVEL, באוויר ב-GitHub Pages:
https://nenene13022-hue.github.io/SASON-TRAVEL/

## עמודים

| עמוד | מה יש בו |
| --- | --- |
| `index.html` | עמוד הבית: פתיחה, קטגוריות, שלושת הדילים הקרובים, איך זה עובד |
| `deals.html` | כל הדילים הפתוחים, לפי חודש, עם סינון לפי יעד ודירוג מלון |
| `destinations.html` | היעדים לפי אזור, וחלון פרטים לכל יעד |
| `contact.html` | בקשת הצעה: טופס מהיר וטופס מפורט (7 שלבים) |
| `faq.html` | שאלות ותשובות לפי נושא, ואיך זה עובד |
| `honeymoon.html`, `family-vacation.html`, `europe-weekend.html` | מדריכים לפי סוג חופשה |
| `cancellation.html`, `privacy.html`, `accessibility.html`, `credits.html` | מדיניות ביטול, פרטיות, נגישות וקרדיט לתמונות |

## עדכון דילים

עורכים רק את `js/deals.js`. הוראות לכל שדה כתובות בראש הקובץ.
דיל נעלם מהאתר לבד מהיום שאחרי תאריך היציאה.
השדה `dest` מחבר את הדיל ליעד ב-`js/destinations.js`, וכך הוא מופיע גם בסינון וגם בחלון היעד.

## עדכון יעדים

עורכים את `js/destinations.js`. כל יעד שייך לאזור מתוך הרשימה `REGIONS` שבראש הקובץ.
כל תמונה חדשה צריכה רישיון חופשי, עם שם הצלם והרישיון בשדה `credit`.

## קוד

- `css/styles.css`: כל העיצוב, מחולק לפי אזורים.
- `js/site.js`: קוד משותף (תפריט, מדידת קליקים, עזרים).
- `js/deals-ui.js`: כרטיסי דילים, סינון ועמוד הבית.
- `js/destinations-ui.js`: עמוד היעדים.
- `js/quote.js`: טופסי בקשת ההצעה (וואטסאפ ועותק במייל דרך EmailJS).
- `js/datepicker.js`, `js/recaptcha.js`: לוח תאריכים ו"אני לא רובוט".
