import AboutView from "@/components/pages/AboutView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/** /about — the house's story in plain text. Page: components/pages/AboutView.tsx */
export const metadata = pageMetadata({
  title: "Our Story",
  description: `${HOUSE.name} has served Vietnamese cooking in a wooden villa on Sukhumvit Soi 23 for more than 40 years. Family run, three generations, one address in Bangkok.`,
  path: "/about",
});

export default function AboutPage() {
  return <AboutView lang="en" />;
}
