import FaqView from "@/components/pages/FaqView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Questions",
  description: `Hours, address, booking and prices at ${HOUSE.name}, Sukhumvit Soi 23, Bangkok: the questions guests ask before they come.`,
  path: "/faq",
});

export default function FaqPage() {
  return <FaqView lang="en" />;
}
