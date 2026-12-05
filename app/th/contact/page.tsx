import ContactView from "@/components/pages/ContactView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  lang: "th",
  title: "การเดินทาง",
  description: `${HOUSE.name} ตั้งอยู่ที่ ${HOUSE.address.street} กรุงเทพฯ มื้อกลางวัน ${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes} น. มื้อค่ำ ${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes} น. ทุกวัน โทร ${HOUSE.phone}`,
  path: "/contact",
});

export default function ThaiContactPage() {
  return <ContactView lang="th" />;
}
