import ReserveFlow from "@/components/reserve/ReserveFlow";
import { reserveSerif } from "@/components/reserve/serif-font";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Reserve a Table",
  description:
    "Reserve an evening at Le Dalat: Vietnamese fine dining in a wooden villa on Sukhumvit Soi 23, family run for more than 40 years.",
  path: "/reservation",
  // English only for now: no /th/reservation to point hreflang at.
  bilingual: false,
});

/**
 * /reserve — the booking flow, wired to the engine (Gate 5B). Accepts the homepage
 * widget's handoff (?date=YYYY-MM-DD&party=N; legacy ?guests= honoured)
 * and works equally when opened bare.
 */
export default async function ReservePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const date = one(params.date)?.match(/^\d{4}-\d{2}-\d{2}$/) ? one(params.date)! : null;
  const partyRaw = Number(one(params.party) ?? one(params.guests));
  const party = Number.isInteger(partyRaw) && partyRaw > 0 ? partyRaw : null;

  return (
    <main className={`reserve-light min-h-svh ${reserveSerif.variable}`}>
      <ReserveFlow initialDate={date} initialParty={party} />
    </main>
  );
}
