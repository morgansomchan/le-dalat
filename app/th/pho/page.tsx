import PhoView from "@/components/pages/PhoView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  lang: "th",
  title: "เฝอ กรุงเทพฯ",
  description: `เฝอเนื้อวากิว เฝอไก่ และเฝออื่น ๆ ที่ ${HOUSE.name} ซอยสุขุมวิท 23 กรุงเทพฯ ทุกเมนูเฝอพร้อมราคา เปิดทั้งมื้อกลางวันและมื้อค่ำทุกวัน`,
  path: "/pho",
});

export default function ThaiPhoPage() {
  return <PhoView lang="th" />;
}
