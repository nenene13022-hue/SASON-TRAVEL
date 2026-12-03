/* דילים חמים
   זה הקובץ היחיד שצריך לערוך כדי לעדכן דילים.
   דיל שהתאריך ב-end כבר עבר (לפי שעון ישראל) לא מוצג באתר.
   תאריכים בפורמט YYYY-MM-DD. יום הסיום עצמו עדיין נחשב פעיל.

   שדות:
   id         מזהה קצר באנגלית, בלי רווחים
   title      שם המלון או החבילה
   tag        תווית על התמונה
   stars      1 עד 5
   start      תאריך יציאה
   end        תאריך חזרה
   details    טקסט אחרי התאריכים, למשל "3 לילות · הכל כלול"
   price      מחיר להצגה, למשל "₪2,058" או "לפי בקשה"
   priceNote  למשל "/אדם"
   image      נתיב לתמונה
   imageAlt   תיאור התמונה
   waText     הטקסט שייפתח בוואטסאפ
*/
var DEALS = [
  {
    id: "evia-2026-09",
    title: "Brown Beach Evia Island",
    tag: "Greece",
    stars: 4,
    start: "2026-09-06",
    end: "2026-09-09",
    details: "3 לילות · הכל כלול",
    price: "₪2,058",
    priceNote: "/אדם",
    image: "images/deals/evia.jpg",
    imageAlt: "בתים לבנים מוארים מול הים ביוון",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל יוון — Brown Beach Evia Island (6–9 בספטמבר)"
  },
  {
    id: "bucharest-2026-09",
    title: "Mercure Bucharest Unirii",
    tag: "Romania",
    stars: 4,
    start: "2026-09-10",
    end: "2026-09-13",
    details: "ביטול חינם עד 6/9",
    price: "₪2,242",
    priceNote: "/אדם",
    image: "images/deals/bucharest.jpg",
    imageAlt: "מלון מרקור בבוקרשט בערב",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל בוקרשט — Mercure Bucharest Unirii (10–13 בספטמבר)"
  },
  {
    id: "tbilisi-2026-10",
    title: "Wyndham Grand Tbilisi",
    tag: "Georgia",
    stars: 5,
    start: "2026-10-25",
    end: "2026-10-28",
    details: "ביטול חינם עד 18/10",
    price: "₪1,751",
    priceNote: "/אדם",
    image: "images/deals/tbilisi.jpg",
    imageAlt: "חזית מלון עם כיפת זכוכית בטביליסי",
    waText: "היי SASON TRAVEL, אני מעוניין בדיל טביליסי — Wyndham Grand Tbilisi (25–28 באוקטובר)"
  }
];

function isDealActive(deal, today) {
  return !!(deal && deal.end && today && deal.end >= today);
}
