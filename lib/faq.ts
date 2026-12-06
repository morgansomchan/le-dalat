import { HOUSE } from "@/lib/house";

/**
 * The questions guests ask, in both languages (/faq, /th/faq).
 *
 * Every answer is a fact already held in lib/house.ts or lib/menu.ts. A
 * question the house has not yet answered keeps `answer: null` and is left off
 * the page AND out of the FAQPage schema, so nothing is guessed. Fill one in
 * (both languages) and it appears on the next deploy.
 *
 * Parking, children and dress code: Morgan, 5 Dec 2026 (car count and high
 * chairs unknown, so not stated). None is waiting now; a new unanswered
 * question can still be added with `a: null`.
 * Thai: first translation, awaiting a native read.
 */
export interface Faq {
  q: { en: string; th: string };
  a: { en: string; th: string } | null;
}

const { hours, address } = HOUSE;

export const FAQS: Faq[] = [
  {
    q: { en: "Where is Le Dalat?", th: "Le Dalat ตั้งอยู่ที่ไหน" },
    a: {
      en: `${address.street}, ${address.locality}, Bangkok ${address.postalCode}. A wooden villa behind green gates, with a garden.`,
      th: `${address.street} ${address.locality} กรุงเทพฯ ${address.postalCode} เรือนไม้หลังประตูรั้วสีเขียว มีสวน`,
    },
  },
  {
    q: { en: "Is there more than one Le Dalat?", th: "Le Dalat มีหลายสาขาหรือไม่" },
    a: {
      en: "No. Le Dalat has one location, on Sukhumvit Soi 23. The EmQuartier branch has closed.",
      th: "ไม่มี Le Dalat มีเพียงแห่งเดียวที่ซอยสุขุมวิท 23 สาขาเอ็มควอเทียร์ปิดให้บริการแล้ว",
    },
  },
  {
    q: { en: "What are the opening hours?", th: "ร้านเปิดกี่โมง" },
    a: {
      en: `Every day. Lunch ${hours.lunch.opens}–${hours.lunch.closes}, dinner ${hours.dinner.opens}–${hours.dinner.closes}. The last booking is 13:30 at lunch and 21:30 at dinner.`,
      th: `เปิดทุกวัน มื้อกลางวัน ${hours.lunch.opens}–${hours.lunch.closes} น. มื้อค่ำ ${hours.dinner.opens}–${hours.dinner.closes} น. รับจองรอบสุดท้าย 13:30 น. และ 21:30 น.`,
    },
  },
  {
    q: { en: "How do I book a table?", th: "จองโต๊ะได้อย่างไร" },
    a: {
      en: `Online at ledalat.com/reservation, or by telephone on ${HOUSE.phone} (${HOUSE.phoneLocal} within Thailand).`,
      th: `จองออนไลน์ที่ ledalat.com/reservation หรือโทร ${HOUSE.phone} (${HOUSE.phoneLocal} ภายในประเทศไทย)`,
    },
  },
  {
    q: { en: "How much does dinner cost?", th: "ราคาประมาณเท่าไร" },
    a: {
      en: `Around ${HOUSE.priceRangeText} a person. Every price is on the menu page.`,
      th: "ประมาณ 600–1,600 บาทต่อท่าน ดูราคาทุกเมนูได้ที่หน้าเมนู",
    },
  },
  {
    q: { en: "What is Le Dalat known for?", th: "อาหารขึ้นชื่อของ Le Dalat คืออะไร" },
    a: {
      en: "The standing fish, Wagyu pho, bò nướng grilled beef and Vietnamese crêpes (bánh xèo).",
      th: "ปลาทอดยืน (Standing Fish) เฝอเนื้อวากิว เนื้อย่างบ๋อเนือง และขนมเบื้องญวน (Bánh Xèo)",
    },
  },
  {
    q: { en: "Can I see the menu before I come?", th: "ดูเมนูก่อนมาได้ไหม" },
    a: {
      en: "Yes. The full menu, with prices in Thai baht, is at ledalat.com/menu.",
      th: "ได้ เมนูทั้งหมดพร้อมราคาเป็นเงินบาทอยู่ที่ ledalat.com/th/menu",
    },
  },
  {
    q: { en: "Can the kitchen cater for allergies?", th: "แจ้งเรื่องอาหารที่แพ้ได้ไหม" },
    a: {
      en: "Please tell us about any allergies when you book.",
      th: "กรุณาแจ้งเรื่องอาหารที่แพ้เมื่อทำการจอง",
    },
  },
  {
    q: { en: "How long has Le Dalat been open?", th: "Le Dalat เปิดมานานเท่าไร" },
    a: {
      en: "More than 40 years. The house is still run by the same family.",
      th: "กว่า 40 ปี และยังคงดำเนินกิจการโดยครอบครัวเดิม",
    },
  },
  {
    q: { en: "Is there parking?", th: "มีที่จอดรถไหม" },
    a: { en: "Yes. Parking is free.", th: "มี จอดรถฟรี" },
  },
  {
    q: { en: "Are children welcome?", th: "พาเด็กมาได้ไหม" },
    a: { en: "Yes. Children are welcome.", th: "ได้ ยินดีต้อนรับเด็ก ๆ" },
  },
  {
    // Walking times: OSM foot routing from each station to the house's
    // coordinates (Dec 2026): MRT Sukhumvit ~730 m, BTS Asok ~1 km.
    q: { en: "What is the nearest BTS or MRT station?", th: "สถานี BTS หรือ MRT ที่ใกล้ที่สุดคือที่ไหน" },
    a: {
      en: "MRT Sukhumvit and BTS Asok, at the Sukhumvit Road end of Soi 23. From either, it is a walk of about 10 to 15 minutes up the soi.",
      th: "MRT สุขุมวิท และ BTS อโศก ที่ปากซอยสุขุมวิท 23 เดินเข้าซอยจากทั้งสองสถานีประมาณ 10–15 นาที",
    },
  },
  {
    q: { en: "Is there a dress code?", th: "มีการแต่งกายที่กำหนดไหม" },
    a: { en: "No. There is no dress code.", th: "ไม่มี ไม่มีการกำหนดการแต่งกาย" },
  },
];

export const ANSWERED = FAQS.filter(
  (f): f is Faq & { a: NonNullable<Faq["a"]> } => f.a !== null,
);
