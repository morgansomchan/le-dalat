import FaqView from "@/components/pages/FaqView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  lang: "th",
  title: "คำถามที่พบบ่อย",
  description: `เวลาเปิด ที่อยู่ การจอง และราคาของ ${HOUSE.name} ซอยสุขุมวิท 23 กรุงเทพฯ คำถามที่แขกมักถามก่อนมาที่ร้าน`,
  path: "/faq",
});

export default function ThaiFaqPage() {
  return <FaqView lang="th" />;
}
