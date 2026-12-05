import AboutView from "@/components/pages/AboutView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  lang: "th",
  title: "เรื่องราวของเรา",
  description: `${HOUSE.name} เสิร์ฟอาหารเวียดนามในเรือนไม้ ซอยสุขุมวิท 23 มากว่า 40 ปี ดำเนินกิจการโดยครอบครัวสามรุ่น หนึ่งเดียวในกรุงเทพฯ`,
  path: "/about",
});

export default function ThaiAboutPage() {
  return <AboutView lang="th" />;
}
