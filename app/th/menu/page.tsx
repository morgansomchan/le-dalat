import MenuView from "@/components/pages/MenuView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  lang: "th",
  title: "เมนู",
  description: `เมนูของ ${HOUSE.name} ร้านอาหารเวียดนามระดับไฮเอนด์ ซอยสุขุมวิท 23 กรุงเทพฯ เปิดทุกวันทั้งมื้อกลางวันและมื้อค่ำ ประมาณ 600–1,600 บาทต่อท่าน`,
  path: "/menu",
});

export default function ThaiMenuPage() {
  return <MenuView lang="th" />;
}
