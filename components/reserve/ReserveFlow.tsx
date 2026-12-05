"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LUNCH_SLOTS,
  DINNER_SLOTS,
  ONLINE_PARTY_MAX,
  PHONE_DISPLAY,
  toDateKey,
  upcomingDays,
  speakDate,
  speakNumber,
  speakParty,
} from "@/lib/reserve-mock";
import {
  checkAvailability,
  createReservation,
  listAvailability,
  listServiceSlots,
  onlineRules,
  normalizePhone,
} from "@/lib/reserve-engine";
import { readAttribution } from "@/lib/attribution";
import { track, trackConversion } from "@/lib/track";

/**
 * GATE 5B — the blessed daylight flow, wired to the real engine. The
 * design is frozen; only the data underneath changed. The contract has
 * no list-the-open-hours call, so the time step probes each hour of the
 * chosen service through check_availability and offers ONLY the open
 * ones as medallions — never counts, never occupancy. Taps re-verify;
 * create_reservation is atomic and its refusal (the race) returns the
 * guest to freshly checked hours.
 */

type Step = "date" | "party" | "time" | "seating" | "details" | "done";
const STEPS: Step[] = ["date", "party", "time", "seating", "details", "done"];

type Consult = "idle" | "asking" | "soldout";

type Offers =
  | { status: "loading" }
  | { status: "ready"; open: string[]; alts: string[]; arrange: boolean }
  | { status: "error" };

const PHONE_CODES = ["+66", "+1", "+33", "+44", "+65", "+81", "+86"];

/** Round medallion time label: serif figures, quiet meridiem. */
function slotParts(slot: string): { face: string; meridiem: "am" | "pm" } {
  const [h, m] = slot.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { face: `${h12}:${String(m).padStart(2, "0")}`, meridiem: h < 12 ? "am" : "pm" };
}

export default function ReserveFlow({
  initialDate,
  initialParty,
}: {
  initialDate: string | null;
  initialParty: number | null;
}) {
  const [days] = useState(() => upcomingDays(new Date(), 14));

  // The bookable year: today through exactly twelve months ahead.
  const [{ todayKey, horizonKey, thisMonth }] = useState(() => {
    const now = new Date();
    return {
      todayKey: toDateKey(now),
      horizonKey: toDateKey(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())),
      thisMonth: now.getFullYear() * 12 + now.getMonth(),
    };
  });
  const inHorizon = (key: string) => key >= todayKey && key <= horizonKey;

  const [step, setStep] = useState<Step>("date");
  const [date, setDate] = useState<string | null>(() =>
    initialDate && inHorizon(initialDate) ? initialDate : null,
  );
  /** The two layers of the date question: the fortnight, or the full year. */
  const [dateLayer, setDateLayer] = useState<"fortnight" | "calendar">(() =>
    initialDate && inHorizon(initialDate) && !days.some((d) => d.key === initialDate)
      ? "calendar"
      : "fortnight",
  );
  const [viewMonth, setViewMonth] = useState(() => {
    const seed =
      initialDate && inHorizon(initialDate) ? new Date(`${initialDate}T12:00:00`) : new Date();
    return seed.getFullYear() * 12 + seed.getMonth();
  });
  const [party, setParty] = useState(initialParty && initialParty >= 1 ? initialParty : 2);
  const [service, setService] = useState<"lunch" | "dinner">("dinner");
  const [hour, setHour] = useState<string | null>(null);
  const [consult, setConsult] = useState<Consult>("idle");
  const [alternatives, setAlternatives] = useState<string[]>([]);
  /** The hour whose tap was refused — null when a whole service opened empty. */
  const [soldHour, setSoldHour] = useState<string | null>(null);
  /** The engine's refusal reason — 'past' earns honest, gentler copy. */
  const [soldReason, setSoldReason] = useState<string | null>(null);
  /** Engine's arrange hint: this size lives on R / arranged runs only. */
  const [soldArrange, setSoldArrange] = useState(false);
  const [seating, setSeating] = useState<"house" | "madams">("house");
  /** Madam's Room is for parties of this size or more — an owner setting,
      read from the house; six is the offline fallback. */
  const [madamsMinParty, setMadamsMinParty] = useState(6);
  const madamsOpen = party >= madamsMinParty;
  /** What the house is actually asked for: a small party never asks for the room. */
  const seatingPref = seating === "madams" && madamsOpen ? "madams_room" : null;

  const [name, setName] = useState("");
  const [phoneCode, setPhoneCode] = useState("+66");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [heardVia, setHeardVia] = useState("");
  const [touched, setTouched] = useState<{ [k: string]: boolean }>({});
  const [settingTable, setSettingTable] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [manageToken, setManageToken] = useState<string | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const later = (ms: number, fn: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  };

  const go = (next: Step) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const tooLarge = party > ONLINE_PARTY_MAX;

  /* ── the real offers: probe each hour of the active service ──────── */

  /* Amendment 5: the slot lists derive from service_windows in the
     database — the same source as the staff dashboard. The hardcoded
     constants remain only as an offline fallback. */
  const [slotLists, setSlotLists] = useState<{ lunch: string[]; dinner: string[] }>({
    lunch: LUNCH_SLOTS,
    dinner: DINNER_SLOTS,
  });
  useEffect(() => {
    let cancelled = false;
    void listServiceSlots()
      .then((lists) => {
        if (!cancelled && lists?.lunch?.length && lists?.dinner?.length) {
          setSlotLists(lists);
        }
      })
      .catch(() => {});
    void onlineRules()
      .then((rules) => {
        if (!cancelled && Number.isInteger(rules?.madams_min_party) && rules.madams_min_party >= 1) {
          setMadamsMinParty(rules.madams_min_party);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // The list is part of the key: when the engine's slot lists arrive
  // (or change), the open-hours probe reruns against them.
  const offersKey = `${date}|${party}|${service}|${slotLists[service].join(",")}`;
  const [offers, setOffers] = useState<{ key: string; state: Offers } | null>(null);
  const offersState: Offers =
    offers?.key === offersKey ? offers.state : { status: "loading" };

  useEffect(() => {
    if (step !== "time" || !date || tooLarge) return;
    if (offers?.key === offersKey && offers.state.status !== "error") return;
    const key = offersKey;
    let cancelled = false;
    (async () => {
      try {
        const slots = service === "lunch" ? slotLists.lunch : slotLists.dinner;
        // One call for the whole service, not one per hour (see
        // listAvailability). Verdicts come back in slot order, so every
        // reading below is unchanged.
        const results = await listAvailability(date, party, slots);
        if (cancelled) return;
        const open = slots.filter((_, i) => results[i].available);
        const alts =
          results.map((r) => r.alternatives ?? []).find((a) => a.length > 0) ?? [];
        const arrange = results.some((r) => r.reason === "party_needs_arrangement");
        setOffers({ key, state: { status: "ready", open, alts, arrange } });
        if (open.length === 0 && !arrange) {
          setAlternatives(alts);
          setSoldHour(null);
          setSoldReason(null);
          setSoldArrange(results.some((r) => r.arrange === true));
          setConsult("soldout");
        }
      } catch {
        if (!cancelled) setOffers({ key, state: { status: "error" } });
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, offersKey, offers]);

  /* selections advance like turning a page — a beat to see the choice land */
  const chooseDate = (key: string) => {
    setDate(key);
    setHour(null);
    setConsult("idle");
    later(340, () => go("party"));
  };

  const bumpParty = (next: number) => {
    setParty(next);
    setHour(null);
    setConsult("idle");
  };

  /** A tap is a promise to check: the book is asked again, freshly. */
  const chooseHour = (slot: string) => {
    if (!date) return;
    setHour(slot);
    setConsult("asking");
    void (async () => {
      try {
        const verdict = await checkAvailability(date, slot, party);
        if (verdict.available) {
          setConsult("idle");
          go("seating");
        } else {
          // taken between the probe and the tap — or the clock walked
          // past the slot while the guest was choosing
          setAlternatives(verdict.alternatives ?? []);
          setSoldHour(slot);
          setSoldReason(verdict.reason ?? null);
          setSoldArrange(verdict.arrange === true);
          setHour(null);
          setConsult("soldout");
          setOffers(null);
        }
      } catch {
        setHour(null);
        setConsult("idle");
        setOffers({ key: offersKey, state: { status: "error" } });
      }
    })();
  };

  const leaveSoldout = () => {
    setConsult("idle");
    setHour(null);
    // if this service is spoken for, open the other one
    if (offersState.status === "ready" && offersState.open.length === 0) {
      setService((s) => (s === "lunch" ? "dinner" : "lunch"));
    }
  };

  const chooseSeating = (value: "house" | "madams") => {
    setSeating(value);
    later(340, () => go("details"));
  };

  /* ── the atomic write; its refusal is the race, handled warmly ───── */

  const reserve = () => {
    if (!date || !hour || settingTable) return;
    setSettingTable(true);
    setSubmitError(false);
    void (async () => {
      try {
        const result = await createReservation({
          date,
          time: hour,
          party,
          name: name.trim(),
          phone: normalizePhone(phoneCode, phone),
          email: email.trim() || null,
          note: note.trim() || null,
          seatingPref,
          source: readAttribution()?.source ?? null,
          utm: readAttribution()?.utm ?? null,
          heardVia: heardVia || null,
        });
        if (result.success) {
          // A lead is a table the engine has actually held — not a form that
          // was submitted. Party size, date and source only: never a name,
          // telephone number or email address, which GA must never receive.
          track("generate_lead", {
            currency: "THB",
            party_size: party,
            reservation_date: date,
            seating_preference: seatingPref ?? "none",
            source: readAttribution()?.source ?? "direct",
          });
          // The booking event Google Ads optimises on ("Booking", primary).
          // Same rule: party size and date only, never who is coming.
          track("reservation_submit", { party_size: party, date });
          trackConversion("booking", { party_size: party, date });
          setReference(`LD-${result.reservation_id.slice(-4).toUpperCase()}`);
          setManageToken(result.manage_token);
          // The letter carries the only durable copy of the manage link — but
          // it is a courtesy, never a gate. A refused send must not disturb a
          // table that is already held, so this is fired and forgotten.
          const guestEmail = email.trim();
          if (guestEmail) {
            void fetch("/api/reservation/confirm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: result.manage_token, email: guestEmail }),
            }).catch(() => {});
          }
          go("done");
          return;
        }
        // someone reached the same table first — engine refused atomically
        setAlternatives(result.alternatives ?? []);
        setSoldHour(hour);
        setSoldArrange(result.arrange === true);
        setHour(null);
        setConsult("soldout");
        setOffers(null);
        go("time");
      } catch {
        setSubmitError(true);
      } finally {
        setSettingTable(false);
      }
    })();
  };

  const phoneDigits = phone.replace(/\D/g, "");
  const nameOk = name.trim().length > 0;
  const phoneOk = phoneDigits.length >= 8 && phoneDigits.length <= 12;
  const emailOk = email.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const detailsOk = nameOk && phoneOk && emailOk;

  /* ── shared dressing ─────────────────────────────────────────────── */

  const eyebrow = "font-sans text-[0.625rem] tracking-[0.3em] uppercase text-gold";
  const question =
    "mt-4 font-serif text-[clamp(2.375rem,10vw,3rem)] font-medium leading-[1.1] text-navy";
  const hint = "font-sans text-[0.8125rem] leading-relaxed text-navy/55";
  const quietAction =
    "font-sans text-[0.6875rem] tracking-[0.22em] uppercase text-navy/70 underline decoration-navy/25 underline-offset-4 transition-colors duration-300 hover:text-navy";
  const chosen = date ? speakDate(date) : null;

  const backTo = (target: Step | "home", label = "Back") =>
    target === "home" ? (
      <Link href="/" className={quietAction}>
        ← The garden
      </Link>
    ) : (
      <button type="button" onClick={() => go(target)} className={quietAction}>
        ← {label}
      </button>
    );

  const stepIndex = STEPS.indexOf(step);

  const medallion = (slot: string, ring: "offer" | "alt") => {
    const parts = slotParts(slot);
    const active = hour === slot;
    return (
      <button
        key={slot}
        type="button"
        disabled={consult === "asking"}
        onClick={() => chooseHour(slot)}
        className={`flex h-[4.5rem] w-[4.5rem] flex-col items-center justify-center rounded-full border transition-colors duration-300 disabled:opacity-40 ${
          active
            ? "border-navy bg-navy text-parchment"
            : ring === "alt"
              ? "border-navy/60 text-navy hover:bg-navy hover:text-parchment"
              : "border-navy/30 text-navy hover:border-navy/70"
        }`}
      >
        <span className="font-serif text-[1.25rem] leading-none">{parts.face}</span>
        <span
          className={`mt-0.5 font-sans text-[0.5625rem] tracking-[0.18em] uppercase ${
            active ? "text-parchment/70" : ring === "alt" ? "opacity-60" : "text-navy/50"
          }`}
        >
          {parts.meridiem}
        </span>
      </button>
    );
  };

  return (
    <div className="flex min-h-svh flex-col">
      {/* threshold: back affordance and the medallion */}
      <header className="mx-auto w-full max-w-md px-6 pt-6">
        <div className="flex items-center justify-between">
          {step === "done" ? (
            <span />
          ) : step === "date" ? (
            backTo("home")
          ) : (
            backTo(STEPS[stepIndex - 1])
          )}
          <Link href="/" aria-label="Return to the homepage">
            <Image
              src="/web_assets/LD-logo-crop.svg"
              alt="Le Dalat"
              width={200}
              height={200}
              className="h-auto w-11"
            />
          </Link>
        </div>
      </header>

      <main
        key={step}
        className="page-turn mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-12 text-center"
      >
        {/* ── I. the evening — the fortnight, or the full year ── */}
        {step === "date" && (
          <>
            <p className={eyebrow}>Reservations</p>
            <h1 className={question}>
              When shall we <em>expect you?</em>
            </h1>

            {dateLayer === "fortnight" ? (
              <div key="fortnight" className="page-turn">
                <div className="-mx-4 mt-10 grid grid-cols-7 gap-x-0.5 gap-y-4">
                  {days.map((d) => {
                    const active = date === d.key;
                    return (
                      <div key={d.key} className="flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => chooseDate(d.key)}
                          aria-label={speakDate(d.key)}
                          className={`flex h-12 w-12 items-center justify-center rounded-full font-serif text-[1.25rem] transition-colors duration-300 ${
                            active ? "bg-navy text-parchment" : "text-navy hover:bg-navy/10"
                          }`}
                        >
                          {d.day}
                        </button>
                        <span className="font-sans text-[0.5625rem] tracking-[0.14em] uppercase text-navy/45">
                          {d.weekday}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-10">
                  <button
                    type="button"
                    onClick={() => setDateLayer("calendar")}
                    className={quietAction}
                  >
                    Planning further ahead?
                  </button>
                </p>
              </div>
            ) : (
              <div key="calendar" className="page-turn mt-9 w-full max-w-xs">
                {/* one month at a time — the year is twelve pages */}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Earlier month"
                    disabled={viewMonth <= thisMonth}
                    onClick={() => setViewMonth((m) => Math.max(thisMonth, m - 1))}
                    className="flex h-11 w-11 items-center justify-center text-lg text-navy/60 transition-colors hover:text-navy disabled:opacity-25"
                  >
                    ‹
                  </button>
                  <span className="font-serif text-2xl text-navy">
                    {new Date(Math.floor(viewMonth / 12), viewMonth % 12, 1).toLocaleString(
                      "en-GB",
                      { month: "long" },
                    )}{" "}
                    {Math.floor(viewMonth / 12)}
                  </span>
                  <button
                    type="button"
                    aria-label="Later month"
                    disabled={viewMonth >= thisMonth + 12}
                    onClick={() => setViewMonth((m) => Math.min(thisMonth + 12, m + 1))}
                    className="flex h-11 w-11 items-center justify-center text-lg text-navy/60 transition-colors hover:text-navy disabled:opacity-25"
                  >
                    ›
                  </button>
                </div>

                <div className="-mx-3 mt-4 grid grid-cols-7 gap-x-0.5 gap-y-1.5">
                  {["M", "T", "W", "T", "F", "S", "S"].map((wd, i) => (
                    <span
                      key={`${wd}${i}`}
                      className="font-sans text-[0.5625rem] tracking-[0.14em] uppercase text-navy/40"
                    >
                      {wd}
                    </span>
                  ))}
                  {(() => {
                    const year = Math.floor(viewMonth / 12);
                    const month = viewMonth % 12;
                    const lead = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
                    const count = new Date(year, month + 1, 0).getDate();
                    return [
                      ...Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />),
                      ...Array.from({ length: count }, (_, i) => {
                        const key = toDateKey(new Date(year, month, i + 1));
                        const open = inHorizon(key);
                        const active = date === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={!open}
                            onClick={() => chooseDate(key)}
                            aria-label={speakDate(key)}
                            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full font-serif text-[1.25rem] transition-colors duration-300 ${
                              active
                                ? "bg-navy text-parchment"
                                : open
                                  ? "text-navy hover:bg-navy/10"
                                  : "text-navy/25"
                            }`}
                          >
                            {i + 1}
                          </button>
                        );
                      }),
                    ];
                  })()}
                </div>

                <p className="mt-8">
                  <button
                    type="button"
                    onClick={() => {
                      setDateLayer("fortnight");
                      setViewMonth(thisMonth);
                    }}
                    className={quietAction}
                  >
                    Nearer dates
                  </button>
                </p>
              </div>
            )}
          </>
        )}

        {/* ── II. the party ── */}
        {step === "party" && (
          <>
            <p className={eyebrow}>{chosen}</p>
            <h1 className={question}>
              How many at <em>the table?</em>
            </h1>

            <div className="mt-12 flex items-center gap-8">
              <button
                type="button"
                aria-label="Fewer guests"
                onClick={() => bumpParty(Math.max(1, party - 1))}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-navy/25 text-lg text-navy transition-colors duration-300 hover:border-navy/60"
              >
                −
              </button>
              <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-navy/35">
                <span className="font-serif text-[3.5rem] leading-none text-navy">
                  {tooLarge ? `${ONLINE_PARTY_MAX}+` : party}
                </span>
                <span className="mt-1 font-sans text-[0.5625rem] tracking-[0.22em] uppercase text-navy/50">
                  {tooLarge || party > 1 ? "guests" : "guest"}
                </span>
              </div>
              <button
                type="button"
                aria-label="More guests"
                onClick={() => bumpParty(Math.min(ONLINE_PARTY_MAX + 1, party + 1))}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-navy/25 text-lg text-navy transition-colors duration-300 hover:border-navy/60"
              >
                +
              </button>
            </div>

            {tooLarge ? (
              <div className="mt-10 max-w-sm">
                <p className="font-serif text-xl italic leading-relaxed text-navy">
                  Eleven or more is a celebration.
                </p>
                <p className={`mt-3 ${hint}`}>
                  For a party this size the family arranges the room
                  themselves — tables joined under the lamps, the private
                  room, sometimes the whole garden. Telephone the house and it
                  will be a pleasure to plan it with you.
                </p>
                <p className="mt-4 font-serif text-lg text-navy">{PHONE_DISPLAY}</p>
              </div>
            ) : (
              <button type="button" onClick={() => go("time")} className={`mt-12 ${quietAction}`}>
                Continue
              </button>
            )}
          </>
        )}

        {/* ── III. the hour — real offerings from the book ── */}
        {step === "time" && (
          <>
            <p className={eyebrow}>
              {chosen} · {speakParty(party)}
            </p>
            <h1 className={question}>
              What hour <em>suits?</em>
            </h1>

            {offersState.status === "ready" && offersState.arrange ? (
              /* Amendment 1 copy rule: a size no layout covers is never
                 "fully seated" — the room can often be arranged */
              <div className="mt-9 max-w-sm">
                <p className="font-serif text-xl italic leading-relaxed text-navy">
                  A table of {speakParty(party).replace(/ guests?/, "")} needs arranging.
                </p>
                <p className={`mt-3 ${hint}`}>
                  The room can often be arranged for larger groups — tables
                  drawn together, the private room, the family deciding the
                  evening. Telephone the house and it will be a pleasure:
                </p>
                <p className="mt-4 font-serif text-lg text-navy">{PHONE_DISPLAY}</p>
              </div>
            ) : (
              <>
            {consult !== "soldout" && (
              <>
                {/* the two services — a quiet pair of words */}
                <div className="mt-9 flex items-center gap-7">
                  {(["lunch", "dinner"] as const).map((svc) => (
                    <button
                      key={svc}
                      type="button"
                      onClick={() => {
                        setService(svc);
                        setHour(null);
                      }}
                      className={`border-b pb-1 font-sans text-[0.6875rem] tracking-[0.25em] uppercase transition-colors duration-300 ${
                        service === svc
                          ? "border-navy text-navy"
                          : "border-transparent text-navy/45 hover:text-navy/70"
                      }`}
                    >
                      {svc}
                    </button>
                  ))}
                </div>

                {/* every open hour at once — a guest must never have to
                    discover a page arrow to learn the evening's last seating */}
                {offersState.status === "ready" && offersState.open.length > 0 && (
                  <div className="mt-8 flex max-w-md flex-wrap items-center justify-center gap-2.5">
                    {offersState.open.map((s) => medallion(s, "offer"))}
                  </div>
                )}

                {/* the book cannot be reached — quiet, with a way back in */}
                {offersState.status === "error" && (
                  <div className="mt-8">
                    <p className="font-serif text-xl italic leading-relaxed text-clay">
                      The book cannot be reached just now.
                    </p>
                    <p className={`mx-auto mt-2 max-w-xs ${hint}`}>
                      Nothing was reserved. Please try again in a moment, or
                      telephone the house: {PHONE_DISPLAY}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setOffers(null)}
                      className={`mt-6 ${quietAction}`}
                    >
                      Ask again
                    </button>
                  </div>
                )}

                {/* the designed wait — three quiet dots, no spinners */}
                <div className="mt-8 h-6" aria-live="polite">
                  {(offersState.status === "loading" || consult === "asking") && (
                    <span className="inline-flex items-center gap-2.5">
                      <span className={hint}>Asking the book</span>
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-1 w-1 animate-pulse rounded-full bg-navy/70"
                          style={{ animationDelay: `${i * 240}ms` }}
                        />
                      ))}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* fully seated — warm, with the engine's own offerings close by */}
            {consult === "soldout" && (
              <div className="mt-9" aria-live="polite">
                <p
                  className={`font-serif text-xl italic leading-relaxed ${
                    soldArrange ? "text-navy" : "text-clay"
                  }`}
                >
                  {soldArrange
                    ? `${soldHour ? "That hour" : "That evening"} cannot seat a party of ${speakParty(party).split(" ")[0]}.`
                    : soldReason === "past"
                      ? "That hour has just slipped past."
                      : soldHour
                        ? "That hour is fully seated."
                        : "That evening is nearly full."}
                </p>
                <p className={`mx-auto mt-2 max-w-xs ${hint}`}>
                  {soldReason === "past"
                    ? "The clock moved on while you were choosing — the later hours still stand."
                    : "The book fills quickly some evenings."}
                  {alternatives.length > 0 && " Close by, the house can still offer:"}
                </p>
                {alternatives.length > 0 && (
                  <div className="mt-6 flex items-center justify-center gap-2.5">
                    {alternatives.map((s) => medallion(s, "alt"))}
                  </div>
                )}
                <p className={`mx-auto mt-7 max-w-xs ${hint}`}>
                  {soldArrange
                    ? `Or the room can often be arranged for larger groups — the family does it gladly. Telephone the house: ${PHONE_DISPLAY}.`
                    : `Or step back and choose another evening. For anything the book cannot hold: ${PHONE_DISPLAY}.`}
                </p>
                <button type="button" onClick={leaveSoldout} className={`mt-6 ${quietAction}`}>
                  Choose a different hour
                </button>
              </div>
            )}
              </>
            )}
          </>
        )}

        {/* ── IV. the seating ── */}
        {step === "seating" && (
          <>
            <p className={eyebrow}>
              {chosen} ·{" "}
              {hour && `${slotParts(hour).face} ${slotParts(hour).meridiem}`}
            </p>
            <h1 className={question}>
              Where shall we <em>seat you?</em>
            </h1>

            <div className="mt-11 flex flex-col items-center gap-7">
              {[
                {
                  value: "house" as const,
                  title: "Wherever suits the evening",
                  line: "The house seats you where the night is best.",
                },
                {
                  value: "madams" as const,
                  title: "Madam's Room",
                  line: madamsOpen
                    ? "The private room, for quieter occasions."
                    : `The private room, for parties of ${speakNumber(madamsMinParty)} or more.`,
                  closed: !madamsOpen,
                },
              ].map((opt) => {
                const active = seating === opt.value && !opt.closed;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={opt.closed}
                    onClick={() => chooseSeating(opt.value)}
                    className="group flex max-w-sm flex-col items-center disabled:opacity-40"
                  >
                    <span
                      aria-hidden
                      className={`mb-3 h-3.5 w-3.5 rounded-full border transition-colors duration-300 ${
                        active
                          ? "border-navy bg-navy"
                          : "border-navy/40 group-hover:border-navy"
                      }`}
                    />
                    <span className="font-serif text-2xl leading-snug text-navy">
                      {opt.title}
                    </span>
                    <span className={`mt-1 ${hint}`}>{opt.line}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* ── V. your details ── */}
        {step === "details" && (
          <>
            <p className={eyebrow}>
              {chosen} ·{" "}
              {hour && `${slotParts(hour).face} ${slotParts(hour).meridiem}`} ·{" "}
              {speakParty(party)}
            </p>
            <h1 className={question}>
              Who shall we <em>expect?</em>
            </h1>

            <div className="mt-10 w-full max-w-xs text-left">
              <label className="block">
                <span className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-navy/60">
                  Name
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  autoComplete="name"
                  placeholder="The name the table is held under"
                  className={`mt-1.5 w-full border-b bg-transparent pb-2 font-serif text-lg text-navy placeholder:font-sans placeholder:text-[0.8125rem] placeholder:text-navy/35 focus:outline-none ${
                    touched.name && !nameOk
                      ? "border-clay/70"
                      : "border-navy/25 focus:border-navy/70"
                  }`}
                />
                {touched.name && !nameOk && (
                  <p className="mt-1.5 font-sans text-xs text-clay">
                    A name, so the table knows its guest.
                  </p>
                )}
              </label>

              <div className="mt-7">
                <span className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-navy/60">
                  Telephone
                </span>
                {/* items-end + matched heights: a select's baseline never
                    agrees with an input's, so the underlines drifted */}
                <div className="mt-1.5 flex items-end gap-2">
                  <select
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    aria-label="Country code"
                    className="h-10 border-b border-navy/25 bg-transparent pb-2 font-serif text-lg text-navy focus:border-navy/70 focus:outline-none"
                  >
                    {PHONE_CODES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                    autoComplete="tel-national"
                    placeholder="81 234 5678"
                    className={`h-10 w-full border-b bg-transparent pb-2 font-serif text-lg text-navy placeholder:font-sans placeholder:text-[0.8125rem] placeholder:text-navy/35 focus:outline-none ${
                      touched.phone && !phoneOk
                        ? "border-clay/70"
                        : "border-navy/25 focus:border-navy/70"
                    }`}
                  />
                </div>
                {touched.phone && !phoneOk ? (
                  <p className="mt-1.5 font-sans text-xs text-clay">
                    That number does not look complete.
                  </p>
                ) : (
                  <p className="mt-1.5 font-sans text-xs text-navy/45">
                    The house knows its guests by telephone number.
                  </p>
                )}
              </div>

              <label className="mt-7 block">
                <span className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-navy/60">
                  Email{" "}
                  <span className="tracking-normal normal-case text-navy/40">· optional</span>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  autoComplete="email"
                  placeholder="For your confirmation"
                  className={`mt-1.5 w-full border-b bg-transparent pb-2 font-serif text-lg text-navy placeholder:font-sans placeholder:text-[0.8125rem] placeholder:text-navy/35 focus:outline-none ${
                    touched.email && !emailOk
                      ? "border-clay/70"
                      : "border-navy/25 focus:border-navy/70"
                  }`}
                />
                {touched.email && !emailOk && (
                  <p className="mt-1.5 font-sans text-xs text-clay">
                    That email does not look complete.
                  </p>
                )}
              </label>

              <label className="mt-7 block">
                <span className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-navy/60">
                  A note for the kitchen{" "}
                  <span className="tracking-normal normal-case text-navy/40">· optional</span>
                </span>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Allergies, occasions, a favourite corner…"
                  className="mt-1.5 w-full border-b border-navy/25 bg-transparent pb-2 font-serif text-lg text-navy placeholder:font-sans placeholder:text-[0.8125rem] placeholder:text-navy/35 focus:border-navy/70 focus:outline-none"
                />
              </label>

              <label className="mt-7 block">
                <span className="font-sans text-[0.625rem] tracking-[0.25em] uppercase text-navy/60">
                  How you found the house{" "}
                  <span className="tracking-normal normal-case text-navy/40">· optional</span>
                </span>
                <select
                  value={heardVia}
                  onChange={(e) => setHeardVia(e.target.value)}
                  className={`mt-1.5 w-full appearance-none border-b border-navy/25 bg-transparent pb-2 font-serif text-lg focus:border-navy/70 focus:outline-none ${
                    heardVia ? "text-navy" : "text-navy/35"
                  }`}
                >
                  <option value="">Choose one</option>
                  <option value="google">Google</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="line">LINE</option>
                  <option value="friend">A friend or family</option>
                  <option value="returning">I have dined here before</option>
                  <option value="other">Somewhere else</option>
                </select>
              </label>

              {submitError && (
                <p className="mt-6 text-center font-sans text-xs leading-relaxed text-clay">
                  The book cannot be reached just now — nothing was reserved.
                  Please try once more.
                </p>
              )}

              {/* the single jade action */}
              <button
                type="button"
                disabled={!detailsOk || settingTable}
                onClick={reserve}
                className="mt-10 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-jade font-sans text-[0.6875rem] tracking-[0.25em] uppercase text-parchment transition-opacity duration-300 enabled:hover:opacity-90 disabled:opacity-35"
              >
                {settingTable ? "Setting the table…" : "Reserve the table"}
              </button>
              <p className="mt-3.5 text-center font-sans text-xs leading-relaxed text-navy/45">
                No deposit, no account. The table is held for two hours.
              </p>
            </div>
          </>
        )}

        {/* ── VI. the ceremony ── */}
        {step === "done" && (
          <>
            <p className={eyebrow}>Reservation received</p>
            <h1 className={question}>
              The table <em>is set.</em>
            </h1>
            <p className="mt-3 font-serif text-lg italic leading-relaxed text-jade">
              {name.trim() ? `${name.trim().split(" ")[0]}, the` : "The"} house is
              expecting you.
            </p>

            {/* the seal: the real reference inside a drawn circle */}
            <div className="mt-10 flex h-36 w-36 items-center justify-center rounded-full border border-gold/70 p-2">
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-navy/15">
                <span className="font-serif text-2xl tracking-wide text-navy">
                  {reference ?? "—"}
                </span>
                <span className="mt-1 font-sans text-[0.5625rem] tracking-[0.25em] uppercase text-navy/50">
                  Reference
                </span>
              </div>
            </div>

            <dl className="mt-9 space-y-2.5">
              {[
                ["Evening", chosen ?? "—"],
                ["Hour", hour ? `${slotParts(hour).face} ${slotParts(hour).meridiem}` : "—"],
                ["Party", speakParty(party)],
                ["Seating", seatingPref ? "Madam's Room" : "Chosen by the house"],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col items-center">
                  <dt className="font-sans text-[0.5625rem] tracking-[0.25em] uppercase text-navy/45">
                    {k}
                  </dt>
                  <dd className="font-serif text-xl text-navy">{v}</dd>
                </div>
              ))}
            </dl>

            <p className={`mt-9 max-w-sm ${hint}`}>
              What happens next: nothing is asked of you. The family holds
              this table for two hours from your chosen hour. If your evening
              changes, the link below lets you release it — or telephone the
              house: {PHONE_DISPLAY}.
            </p>

            {/* The link is the guest's only way back. Say plainly whether a
                copy is following them out the door, or whether this screen
                is the last they will see of it. */}
            <p className={`mt-4 max-w-sm ${hint}`}>
              {email.trim() ? (
                <>A copy is on its way to <span className="text-navy/70">{email.trim()}</span>.</>
              ) : (
                <em className="text-clay">
                  No address was given, so this screen is the only place this
                  link appears — keep it, or telephone the house to change
                  anything.
                </em>
              )}
            </p>

            <div className="mt-10 flex flex-col items-center gap-5">
              {manageToken && (
                <Link href={`/reservation/${manageToken}`} className={quietAction}>
                  Manage this reservation
                </Link>
              )}
              <Link href="/" className={quietAction}>
                Return to the garden
              </Link>
            </div>
          </>
        )}
      </main>

      {/* a row of small dots — nothing louder */}
      <footer aria-hidden className="flex justify-center gap-2 pb-8">
        {STEPS.map((s, i) => (
          <span
            key={s}
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
              i <= stepIndex ? "bg-navy" : "bg-navy/20"
            }`}
          />
        ))}
      </footer>
    </div>
  );
}
