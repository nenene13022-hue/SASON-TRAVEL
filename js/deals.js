/* דילים חמים
   זה הקובץ היחיד שצריך לערוך כדי לעדכן דילים.
   דיל מוצג כל עוד תאריך היציאה (start) הוא היום או בעתיד, לפי שעון ישראל.
   מהיום שאחרי תאריך היציאה הדיל מוסתר מהרשימות, מה-JSON-LD ומעמוד הדיל (הפניה לעמוד הדילים).
   תאריכים בפורמט YYYY-MM-DD.
   הרשימה ממוינת לפי תאריך יציאה בעת ההצגה.

   שדות:
   id         מזהה קצר באנגלית, בלי רווחים
   dest       המזהה של היעד בקובץ destinations.js (למשל prague). כך הדיל מופיע גם בעמוד היעד ובסינון לפי יעד
   title      שם הדיל כפי שמופיע בכרטיס. בלי שם מלון אם לא נמסר.
   tag        שם המדינה באנגלית (לא מוצג באתר החדש, נשאר לתאימות)
   stars      1 עד 5, או 0 אם אין להציג שורת כוכבים
   start      תאריך יציאה
   end        תאריך חזרה (לתצוגה בלבד)
   when       שורת התאריכים כפי שצריך להציג
   lines      שורות הפרטים, רק מה שנמסר
   price      מחיר להצגה
   priceNote  הבהרה מתחת למחיר: לאיזה הרכב חדר המחיר, ושהוא כולל מסים והיטלים
   image      נתיב לתמונה
   imageAlt   תיאור התמונה
   waText     הטקסט שייפתח בוואטסאפ
*/
var DEALS = [
  {
    id: "athens-2027-01",
    dest: "athens",
    title: "אתונה, יוון",
    tag: "Greece",
    stars: 4,
    start: "2027-01-12",
    end: "2027-01-15",
    when: "יום שלישי 12/1/2027 – יום שישי 15/1/2027",
    lines: [
      "3 לילות",
      "טיסות ישירות הלוך ושוב",
      "מלון 4 כוכבים",
      "ארוחת בוקר לא כלולה",
      "אופציה לארוחת בוקר מ־1,122 ₪ לאדם"
    ],
    price: "985 ₪",
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/athens.jpg",
    imageAlt: "גבעת ליקביטוס באתונה, עם הכנסייה הלבנה בראש הגבעה",
    credit: {
      name: "Mustang Joe",
      license: "CC0",
      href: "https://commons.wikimedia.org/wiki/File:Lycabettus_Hill,_Athens,_2024.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל אתונה 12/1/2027–15/1/2027, מלון 4 כוכבים"
  },
  {
    id: "budapest-2027-01",
    dest: "budapest",
    title: "בודפשט, הונגריה",
    tag: "Hungary",
    stars: 4,
    start: "2027-01-12",
    end: "2027-01-15",
    when: "יום שלישי 12/1/2027 – יום שישי 15/1/2027",
    lines: [
      "3 לילות",
      "טיסות ישירות הלוך ושוב",
      "מלון 4 כוכבים",
      "ארוחת בוקר"
    ],
    price: "1,225 ₪",
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/budapest.jpg",
    imageAlt: "גשר השלשלאות מואר מעל הדנובה בבודפשט",
    credit: {
      name: "Wilfredo Rodríguez (Wilfredor)",
      license: "CC0",
      href: "https://commons.wikimedia.org/wiki/File:Sz%C3%A9chenyi_Chain_Bridge_in_Budapest_at_night.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל בודפשט 12/1/2027–15/1/2027, מלון 4 כוכבים"
  },
  {
    id: "prague-2027-01-13",
    dest: "prague",
    title: "פראג, צ'כיה",
    tag: "Czechia",
    stars: 3,
    start: "2027-01-13",
    end: "2027-01-16",
    when: "יום רביעי 13/1/2027 – מוצ״ש 16/1/2027",
    lines: [
      "3 לילות",
      "טיסות ישירות הלוך ושוב",
      "מלון 3 כוכבים",
      "ארוחת בוקר",
      "חזרה במוצ״ש ב־21:30"
    ],
    price: "1,344 ₪",
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/prague-charles.jpg",
    imageAlt: "גשר קארל ומגדל הגשר הישן בפראג",
    credit: {
      name: "DXR",
      license: "CC BY-SA 4.0",
      href: "https://commons.wikimedia.org/wiki/File:North_view_of_Charles_Bridge_from_M%C3%A1nes%C5%AFv_most,_Prague_20160808_1.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל פראג 13/1/2027–16/1/2027, מלון 3 כוכבים"
  },
  {
    id: "sofia-2027-01",
    dest: "sofia",
    title: "סופיה, בולגריה",
    tag: "Bulgaria",
    stars: 5,
    start: "2027-01-17",
    end: "2027-01-20",
    when: "יום ראשון 17/1/2027 – יום רביעי 20/1/2027",
    lines: [
      "3 לילות",
      "טיסות ישירות הלוך ושוב",
      "מלון 5 כוכבים",
      "ארוחת בוקר כלולה"
    ],
    price: "1,316 ₪",
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים (2,632 ₪ לזוג)",
    image: "images/destinations/sofia.jpg",
    imageAlt: "כיפות קתדרלת אלכסנדר נבסקי בסופיה",
    credit: {
      name: "Julian Lupyan",
      license: "Public domain",
      href: "https://commons.wikimedia.org/wiki/File:Dome_of_Saint_Alexander_Nevsky_Cathedral.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל סופיה 17/1/2027–20/1/2027, מלון 5 כוכבים"
  },
  {
    id: "larnaca-2027-01",
    dest: "larnaca",
    title: "לרנקה, קפריסין",
    tag: "Cyprus",
    stars: 4,
    start: "2027-01-18",
    end: "2027-01-21",
    when: "יום שני 18/1/2027 – יום חמישי 21/1/2027",
    lines: [
      "3 לילות",
      "טיסות הלוך ושוב",
      "מלון 4 כוכבים",
      "ארוחת בוקר"
    ],
    price: "969 ₪",
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/larnaca.jpg",
    imageAlt: "הטיילת והמבנים ההיסטוריים בלרנקה",
    credit: {
      name: "Héctor Ochoa \"Robot8A\"",
      license: "CC BY-SA 4.0",
      href: "https://commons.wikimedia.org/wiki/File:Larnaca_Promenade_4.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל לרנקה 18/1/2027–21/1/2027, מלון 4 כוכבים"
  },
  {
    id: "prague-2027-01",
    dest: "prague",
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
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/prague-charles.jpg",
    imageAlt: "גשר קארל ומגדל הגשר הישן בפראג",
    credit: {
      name: "DXR",
      license: "CC BY-SA 4.0",
      href: "https://commons.wikimedia.org/wiki/File:North_view_of_Charles_Bridge_from_M%C3%A1nes%C5%AFv_most,_Prague_20160808_1.jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל פראג 24/1/2027–27/1/2027, מלון 5 כוכבים"
  },
  {
    id: "prague-grandium-2027-02",
    dest: "prague",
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
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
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
    dest: "bucharest",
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
    priceNote: "לאדם בחדר זוגי, כולל מסים והיטלים",
    image: "images/destinations/bucharest.jpg",
    imageAlt: "מזרקה מול ארמון הפרלמנט בבוקרשט",
    credit: {
      name: "dronepicr",
      license: "CC BY 2.0",
      href: "https://commons.wikimedia.org/wiki/File:Fountains_in_front_of_the_Romanian_Palace_of_Parliament_in_Bucharest_(47981521036).jpg"
    },
    waText: "היי SASON TRAVEL, אני מעוניין בדיל בוקרשט — Leonardo Bucharest City Center, 8/2/2027–11/2/2027"
  }
];

function isDealActive(deal, today) {
  return !!(deal && deal.start && today && deal.start >= today);
}
