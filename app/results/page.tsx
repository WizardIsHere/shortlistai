"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, Check, ChevronDown, Cog, Gauge, Plus, Sparkles, Star, Users, X } from "lucide-react";
import { cars } from "@/lib/cars";
import { loadSession, clearSession, type ShortlistSession } from "@/lib/session";
import { CarIcon } from "@/components/CarIcon";
import { AppHeader } from "@/components/AppHeader";

function fitTier(score: number): { color: string; label: string } {
  if (score > 80) return { color: "var(--color-go)", label: "Great fit" };
  if (score >= 60) return { color: "var(--color-caution)", label: "Good fit" };
  return { color: "var(--color-stop)", label: "Worth a look" };
}

// Fit score as a ring gauge, like a dial on the dashboard.
function FitGauge({ score }: { score: number }) {
  const { color, label } = fitTier(score);
  const r = 26;
  const c = 2 * Math.PI * r;
  const filled = (Math.max(0, Math.min(100, score)) / 100) * c;
  return (
    <div className="flex items-center gap-3">
      <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={`Fit score ${score} out of 100`}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-line)" strokeWidth="7" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="37" textAnchor="middle" className="fill-ink text-[17px] font-extrabold">
          {score}
        </text>
      </svg>
      <span className="text-sm font-bold" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

const USE_LABEL: Record<string, string> = {
  city: "City commute",
  highway: "Highway trips",
  family: "Family & road trips",
  first_car: "First car",
};

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function ResultsPage() {
  const router = useRouter();
  const [session, setSession] = useState<ShortlistSession | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showUpsell, setShowUpsell] = useState(true);

  useEffect(() => {
    // localStorage is only available client-side, so the session must be read post-mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession(loadSession());
    setLoaded(true);
  }, []);

  if (loaded && !session) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-paper px-6 text-center">
        <p className="display text-4xl text-ink">No shortlist yet</p>
        <p className="max-w-sm text-lg text-muted">Your results last 24 hours on this device. Take the quiz to get a fresh one.</p>
        <button
          type="button"
          onClick={() => router.push("/quiz")}
          className="min-h-12 rounded-full bg-signal px-7 font-bold text-ink shadow-[0_4px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5"
        >
          Take the quiz
        </button>
      </main>
    );
  }

  if (!session) return null;

  const { shortlist, tco, relaxation_applied, ai_unavailable } = session;
  const upsell = shortlist.upsell_nudge;

  function toggleCompare(carId: string) {
    setSelectedIds((prev) => {
      if (prev.includes(carId)) return prev.filter((id) => id !== carId);
      if (prev.length >= 3) return prev;
      return [...prev, carId];
    });
  }

  function handleStartOver() {
    clearSession();
    router.push("/");
  }

  function handleCompare() {
    router.push(`/compare?ids=${selectedIds.join(",")}`);
  }

  const answers = session.quiz_answers;
  const summary = [
    `₹${answers.budget_min}L – ₹${answers.budget_max}L`,
    USE_LABEL[answers.primary_use] ?? answers.primary_use,
    answers.body_type_pref === "no_preference" ? "Any body type" : answers.body_type_pref,
    `${answers.seating_needed === 7 ? "7+" : answers.seating_needed} seats`,
    answers.fuel_pref === "no_preference" ? "Any fuel" : answers.fuel_pref,
  ];

  return (
    <>
      <AppHeader onStartOver={handleStartOver} />

      {/* Summary band */}
      <section className="bg-asphalt text-white">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <p className="text-sm font-semibold text-signal">Your shortlist is ready</p>
          <h1 className="display mt-3 text-[clamp(2.5rem,7vw,4.75rem)]">
            {shortlist.shortlist.length} cars picked for you
          </h1>
          <ul className="mt-6 flex flex-wrap gap-2">
            {summary.map((item) => (
              <li key={item} className="rounded-full border border-asphalt-3 bg-asphalt-2 px-4 py-1.5 text-sm font-semibold text-white">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="flex flex-1 flex-col bg-paper px-5 pb-36 pt-10">
        <div className="mx-auto w-full max-w-6xl space-y-5">
          {upsell.show && showUpsell && (
            <div className="flex items-start justify-between gap-4 rounded-2xl border-2 border-ink bg-signal-soft px-5 py-4 text-ink">
              <p className="flex items-start gap-3 text-base">
                <Sparkles size={20} className="mt-0.5 shrink-0" />
                <span>
                  <strong>Stretch by ₹{upsell.extra_lakhs}L</strong> and you unlock {upsell.to_car}: {upsell.reason}
                </span>
              </p>
              <button type="button" onClick={() => setShowUpsell(false)} className="shrink-0 rounded-full p-1 hover:bg-ink/10" aria-label="Dismiss">
                <X size={18} />
              </button>
            </div>
          )}

          {relaxation_applied && (
            <div className="rounded-2xl border border-line bg-card px-5 py-4 text-base text-ink">
              We widened the search a little to show more options: {relaxation_applied}
            </div>
          )}

          {ai_unavailable && (
            <div className="rounded-2xl border border-line bg-card px-5 py-4 text-base text-muted">
              AI explanations are temporarily unavailable, so these are ranked by score only.
            </div>
          )}

          <ol className="space-y-5">
            {shortlist.shortlist.map((entry, rank) => {
              const car = cars.find((c) => c.id === entry.car_id);
              const carTco = tco.find((t) => t.car_id === entry.car_id);
              if (!car) return null;

              const isSelected = selectedIds.includes(car.id);
              const isDisabled = !isSelected && selectedIds.length >= 3;
              const isExpanded = expandedId === car.id;

              return (
                <li
                  key={car.id}
                  className={`rise-in overflow-hidden rounded-3xl border-2 bg-card transition-colors ${isSelected ? "border-ink" : "border-line"}`}
                  style={{ animationDelay: `${rank * 70}ms` }}
                >
                  <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_20rem]">
                    <div className="min-w-0">
                      <div className="flex items-start gap-4">
                        <span className="display flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-asphalt text-xl text-signal" aria-label={`Rank ${rank + 1}`}>
                          {rank + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h2 className="display text-[clamp(1.3rem,3.5vw,2.25rem)] text-ink">
                            {car.make} {car.model}
                          </h2>
                          <p className="mt-1 text-muted">{car.variant}</p>
                        </div>
                        <CarIcon car={car} />
                      </div>

                      {entry.why_this_fits && (
                        <div className="mt-6">
                          <p className="text-sm font-bold text-ink">Why this fits you</p>
                          <p className="mt-1 leading-relaxed text-ink/85">{entry.why_this_fits}</p>
                        </div>
                      )}
                      {entry.who_should_pick && <p className="mt-3 italic leading-relaxed text-muted">{entry.who_should_pick}</p>}

                      <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold text-ink">
                        <li className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5"><Gauge size={15} /> {car.mileage_kmpl} kmpl</li>
                        <li className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5"><Users size={15} /> {car.seating_capacity} seats</li>
                        <li className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5"><Cog size={15} /> {car.transmission}</li>
                        <li className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5"><Star size={15} /> {car.safety_rating}/5 safety</li>
                      </ul>

                      {(entry.devil_advocate[0] || entry.devil_advocate[1]) && (
                        <div className="mt-5">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : car.id)}
                            aria-expanded={isExpanded}
                            className="flex min-h-10 items-center gap-2 rounded-full border-2 border-ink bg-signal-soft px-4 text-sm font-bold text-ink"
                          >
                            <AlertTriangle size={15} />
                            What owners wish they knew
                            <ChevronDown size={15} className={`transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                          </button>
                          {isExpanded && (
                            <ul className="rise-in mt-3 space-y-2 rounded-2xl border-l-4 border-signal bg-paper p-4 text-ink">
                              {entry.devil_advocate.filter(Boolean).map((point, i) => (
                                <li key={i} className="leading-relaxed">• {point}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Price, fit and real cost */}
                    <div className="flex flex-col gap-4 rounded-2xl bg-paper p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-muted">Ex-showroom</p>
                          <p className="display text-3xl text-ink">₹{car.price_lakh_inr}L</p>
                        </div>
                        <FitGauge score={entry.fit_score} />
                      </div>
                      {carTco && (
                        <dl className="grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
                          <div>
                            <dt className="text-xs font-semibold text-muted">EMI / mo</dt>
                            <dd className="mt-1 text-sm font-bold text-ink">{formatInr(carTco.monthly_emi)}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold text-muted">Fuel / mo</dt>
                            <dd className="mt-1 text-sm font-bold text-ink">{formatInr(carTco.monthly_fuel)}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold text-muted">3-yr total</dt>
                            <dd className="mt-1 text-sm font-bold text-ink">₹{(carTco.total_3yr_cost / 100000).toFixed(1)}L</dd>
                          </div>
                        </dl>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleCompare(car.id)}
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        className={`mt-auto flex min-h-12 items-center justify-center gap-2 rounded-full border-2 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          isSelected ? "border-ink bg-ink text-white" : "border-ink bg-card text-ink hover:bg-signal"
                        }`}
                      >
                        {isSelected ? <Check size={16} /> : <Plus size={16} />}
                        {isSelected ? "Added to compare" : isDisabled ? "Compare is full (3)" : "Add to compare"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={handleStartOver}
              className="min-h-12 rounded-full border-2 border-line bg-card px-6 text-sm font-bold text-ink transition-colors hover:border-ink"
            >
              Start over with new answers
            </button>
          </div>
        </div>

        {selectedIds.length >= 1 && (
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-asphalt-3 bg-asphalt px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <p className="text-sm font-semibold text-fog">
                {selectedIds.length === 1 ? "Pick one more car to compare" : `${selectedIds.length} of 3 cars selected`}
              </p>
              <button
                type="button"
                onClick={handleCompare}
                disabled={selectedIds.length < 2}
                className="flex min-h-12 items-center gap-2 rounded-full bg-signal px-6 font-bold text-ink transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                Compare {selectedIds.length >= 2 ? selectedIds.length : ""} cars <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
