/* דילים חמים
   זה הקובץ היחיד שצריך לערוך כדי לעדכן דילים.
   דיל מוצג כל עוד תאריך היציאה (start) הוא היום או בעתיד, לפי שעון ישראל.
   מהיום שאחרי תאריך היציאה הדיל מוסתר.
   תאריכים בפורמט YYYY-MM-DD.
   הרשימה ממוינת לפי תאריך יציאה בעת ההצגה.

   שדות:
   id         מזהה קצר באנגלית, בלי רווחים
   title      שם הדיל כפי שמופיע בכרטיס. בלי שם מלון אם לא נמסר.
   tag        תווית על התמונה
   stars      1 עד 5, או 0 אם אין להציג שורת כוכבים
   start      תאריך יציאה
   end        תאריך חזרה (לתצוגה בלבד)
   when       שורת התאריכים כפי שצריך להציג
   lines      שורות הפרטים, רק מה שנמסר
   price      מחיר להצגה
   priceNote  הבהרה מתחת למחיר
   image      נתיב לתמונה
   imageAlt   תיאור התמונה
   waText     הטקסט שייפתח בוואטסאפ
*/
var DEALS = [
  {
    id: "athens-2026-12",
    title: "אתונה, יוון",
    tag: "Greece",
    stars: 4,
    start: "2026-12-28",
    end: "2026-12-31",
    when: "יום שני 28/12/2026 – יום חמישי 31/12/2026",
    lines: [
      "3 לילות",
      "טיסות הלוך וחזור",
      "מלון 4⭐ בלב העיר",
      "ארוחת בוקר"
    ],
    price: "1,407 ₪",
    priceNote: "לאדם בחדר זוגי",
    image: "images/destinations/athens.jpg",
    imageAlt: "הפרתנון על האקרופוליס באתונה",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל אתונה 28/12/2026–31/12/2026"
  },
  {
    id: "prague-2027-01",
    title: "פראג, צ'כיה",
    tag: "Czechia",
    stars: 5,
    start: "2027-01-24",
    end: "2027-01-27",
    when: "יום ראשון 24/1/2027 – יום רביעי 27/1/2027",
    lines: [
      "3 לילות",
      "טיסות הלוך וחזור",
      "מלון 5⭐",
      "ארוחת בוקר"
    ],
    price: "1,476 ₪",
    priceNote: "לאדם בחדר זוגי",
    image: "images/destinations/prague.jpg",
    imageAlt: "המוזיאון הלאומי בכיכר ואצלב בפראג",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל פראג 24/1/2027–27/1/2027, מלון 5 כוכבים"
  },
  {
    id: "prague-grandium-2027-02",
    title: "פראג, צ'כיה",
    tag: "Czechia",
    stars: 5,
    start: "2027-02-01",
    end: "2027-02-04",
    when: "1/2/2027 – 4/2/2027",
    lines: [
      "3 לילות",
      "טיסות ישירות מתל אביב",
      "Grandium Hotel Prague ★★★★★ במרכז פראג",
      "ארוחת בוקר כל יום",
      "טרולי + תיק גב לכל נוסע",
      "ביטול חינם על המלון"
    ],
    price: "1,498 ₪",
    priceNote: "לאדם בחדר זוגי",
    image: "images/destinations/prague-charles.jpg",
    imageAlt: "גשר קארל ומגדל הגשר הישן בפראג",
    credit: {
      name: "DXR",
      license: "CC BY-SA 4.0",
      href: "https://commons.wikimedia.org/wiki/File:North_view_of_Charles_Bridge_from_M%C3%A1nes%C5%AFv_most,_Prague_20160808_1.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל פראג — Grandium Hotel Prague, 1/2/2027–4/2/2027"
  },
  {
    id: "bucharest-2027-02",
    title: "בוקרשט, רומניה",
    tag: "Romania",
    stars: 4,
    start: "2027-02-08",
    end: "2027-02-11",
    when: "יום שני 8/2/2027 – יום חמישי 11/2/2027",
    lines: [
      "3 לילות",
      "טיסה ישירה הלוך ושוב + טרולי",
      "מלון Leonardo Bucharest City Center, 4 כוכבים, דירוג אורחים 9.7"
    ],
    price: "1,163 ₪",
    priceNote: "לאדם (מבוסס על זוג)",
    image: "images/destinations/bucharest.jpg",
    imageAlt: "ארמון הפרלמנט ומזרקות יונירי בבוקרשט",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל בוקרשט — Leonardo Bucharest City Center, 8/2/2027–11/2/2027"
  }
];

function isDealActive(deal, today) {
  return !!(deal && deal.start && today && deal.start >= today);
}
