import ContactView from "@/components/pages/ContactView";
import { HOUSE } from "@/lib/house";
import { pageMetadata } from "@/lib/seo";

/**
 * /contact — address, hours and the house line. Page: components/pages/ContactView.tsx
 */
export const metadata = pageMetadata({
  title: "Visit Us",
  description: `${HOUSE.name} is at ${HOUSE.address.street}, ${HOUSE.address.locality}, Bangkok. Lunch ${HOUSE.hours.lunch.opens}–${HOUSE.hours.lunch.closes}, dinner ${HOUSE.hours.dinner.opens}–${HOUSE.hours.dinner.closes}, daily. Telephone ${HOUSE.phone}.`,
  path: "/contact",
});

export default function ContactPage() {
  return <ContactView lang="en" />;
}
