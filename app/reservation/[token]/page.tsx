import type { Metadata } from "next";
import ManageReservation from "@/components/reserve/ManageReservation";
import { reserveSerif } from "@/components/reserve/serif-font";

/**
 * A guest's private booking, reached by the token in the path. It must never
 * be indexed, cached by a search engine, or shown as a snippet — robots.txt
 * disallows /reservation/ as well, but a page this sensitive states it itself
 * rather than relying on a file anyone can edit.
 */
export const metadata: Metadata = {
  title: "Your Reservation — Le Dalat, Bangkok",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * /reservation/[token] — the guest's booking, live (Amendment 2). The
 * token IS their access: no accounts, ever. Gate 6 emails these links;
 * the ceremony screen carries one immediately after booking.
 */
export default async function ManagePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <main className={`reserve-light min-h-svh ${reserveSerif.variable}`}>
      <ManageReservation token={token} />
    </main>
  );
}
