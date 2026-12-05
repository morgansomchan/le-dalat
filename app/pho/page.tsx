import PhoView from "@/components/pages/PhoView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pho in Bangkok",
  description: `Wagyu pho, chicken pho and more at ${HOUSE.name}, Sukhumvit Soi 23, Bangkok. Every bowl on the card, with prices. Lunch and dinner daily.`,
  path: "/pho",
});

export default function PhoPage() {
  return <PhoView lang="en" />;
}
