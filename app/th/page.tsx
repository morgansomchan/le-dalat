import Home from "@/app/page";
import { pageMetadata } from "@/lib/seo";

/**
 * /th — the homepage in Thai. The same six scenes; app/th/layout.tsx sets the
 * language they speak.
 */
export const metadata = pageMetadata({
  lang: "th",
  path: "/",
  description:
    "สวนที่ซ่อนอยู่ในซอยสุขุมวิท 23 ร้านอาหารเวียดนามระดับไฮเอนด์ในเรือนไม้ ดำเนินกิจการโดยครอบครัวตั้งแต่ปี 1983",
});

export default Home;
