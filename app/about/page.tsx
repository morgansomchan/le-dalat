import AboutView from "@/components/pages/AboutView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/** /about — the house's story in plain text. Page: components/pages/AboutView.tsx */
export const metadata = pageMetadata({
  title: "Our Story",
  description: `${HOUSE.name} has served Vietnamese cooking in a wooden villa on Sukhumvit Soi 23 since ${HOUSE.founded}. Family run, three generations, one address in Bangkok.`,
  path: "/about",
});

export default function AboutPage() {
  return <AboutView lang="en" />;
}
