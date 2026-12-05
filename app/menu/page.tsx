import MenuView from "@/components/pages/MenuView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/**
 * /menu — the menu as readable text, with schema.org Menu markup.
 * The page itself is components/pages/MenuView.tsx, shared with /th/menu.
 */
export const metadata = pageMetadata({
  title: "Menu",
  description: `The menu at ${HOUSE.name}: Vietnamese fine dining on Sukhumvit Soi 23, Bangkok. Lunch and dinner daily, ${HOUSE.priceRangeText} per person.`,
  path: "/menu",
});

export default function MenuPage() {
  return <MenuView lang="en" />;
}
