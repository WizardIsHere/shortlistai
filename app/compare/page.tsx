"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Loader2, Trophy } from "lucide-react";
import { cars, type Car } from "@/lib/cars";
import { loadSession, clearSession, type ShortlistSession } from "@/lib/session";
import type { CompareResult } from "@/lib/gemini";
import type { TCOResult } from "@/lib/tco";
import { AppHeader } from "@/components/AppHeader";

type SpecRow = {
  label: string;
  getValue: (car: Car, tco?: TCOResult) => string;
  getSortValue: (car: Car, tco?: TCOResult) => number;
  higherIsBetter: boolean;
  comparable: boolean;
};

const SPEC_ROWS: SpecRow[] = [
  {
    label: "Price",
    getValue: (car) => `₹${car.price_lakh_inr} L`,
    getSortValue: (car) => car.price_lakh_inr,
    higherIsBetter: false,
    comparable: true,
  },
  {
    label: "Body Type",
    getValue: (car) => car.body_type,
    getSortValue: () => 0,
    higherIsBetter: true,
    comparable: false,
  },
  {
    label: "Fuel",
    getValue: (car) => car.fuel_type,
    getSortValue: () => 0,
    higherIsBetter: true,
    comparable: false,
  },
  {
    label: "Transmission",
    getValue: (car) => car.transmission,
    getSortValue: () => 0,
    higherIsBetter: true,
    comparable: false,
  },
  {
    label: "Mileage",
    getValue: (car) => `${car.mileage_kmpl} kmpl`,
    getSortValue: (car) => car.mileage_kmpl,
    higherIsBetter: true,
    comparable: true,
  },
  {
    label: "Seating",
    getValue: (car) => `${car.seating_capacity} seats`,
    getSortValue: (car) => car.seating_capacity,
    higherIsBetter: true,
    comparable: true,
  },
  {
    label: "Safety Rating",
    getValue: (car) => `${car.safety_rating}/5`,
    getSortValue: (car) => car.safety_rating,
    higherIsBetter: true,
    comparable: true,
  },
  {
    label: "Monthly EMI",
    getValue: (_car, tco) => (tco ? `₹${tco.monthly_emi.toLocaleString("en-IN")}` : "—"),
    getSortValue: (_car, tco) => tco?.monthly_emi ?? Infinity,
    higherIsBetter: false,
    comparable: true,
  },
  {
    label: "Fuel/mo",
    getValue: (_car, tco) => (tco ? `₹${tco.monthly_fuel.toLocaleString("en-IN")}` : "—"),
    getSortValue: (_car, tco) => tco?.monthly_fuel ?? Infinity,
    higherIsBetter: false,
    comparable: true,
  },
  {
    label: "3-yr TCO",
    getValue: (_car, tco) => (tco ? `₹${(tco.total_3yr_cost / 100000).toFixed(1)} L` : "—"),
    getSortValue: (_car, tco) => tco?.total_3yr_cost ?? Infinity,
    higherIsBetter: false,
    comparable: true,
  },
];

const CATEGORY_LABELS: Record<keyof CompareResult["category_winners"], string> = {
  best_value: "Best Value",
  best_mileage: "Best Mileage",
  best_safety: "Best Safety",
  best_for_family: "Best for Family",
};

function carName(car: Car): string {
  return `${car.make} ${car.model}`;
}

export default function ComparePage() {
  return (
    <Suspense fallback={null}>
      <CompareContent />
    </Suspense>
  );
}

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [session, setSession] = useState<ShortlistSession | null>(null);
  const [selectedCars, setSelectedCars] = useState<Car[]>([]);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const ids = (searchParams.get("ids") ?? "").split(",").filter(Boolean);
    const matched = ids
      .map((id) => cars.find((c) => c.id === id))
      .filter((c): c is Car => c !== undefined);

    // searchParams/localStorage are only readable client-side, so this must run post-mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSelectedCars(matched);
    setSession(loadSession());
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [searchParams]);

  useEffect(() => {
    if (!loaded || !session || selectedCars.length < 2) {
      return;
    }

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);

    fetch("/api/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        car_ids: selectedCars.map((c) => c.id),
        quiz_answers: session.quiz_answers,
      }),
    })
      .then((res) => res.json())
      .then((data: CompareResult | null) => {
        if (!cancelled) setResult(data);
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loaded, session, selectedCars]);

  if (loaded && (!session || selectedCars.length < 2)) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-paper px-6 text-center">
        <p className="display text-4xl text-ink">Nothing to compare yet</p>
        <p className="max-w-sm text-lg text-muted">Pick two or three cars on your shortlist, then compare them side by side.</p>
        <button
          type="button"
          onClick={() => router.push("/results")}
          className="min-h-12 rounded-full bg-signal px-7 font-bold text-ink shadow-[0_4px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5"
        >
          Back to my shortlist
        </button>
      </main>
    );
  }

  if (!loaded) return null;

  const tcoByCarId = new Map((session?.tco ?? []).map((t) => [t.car_id, t]));

  function handleStartOver() {
    clearSession();
    router.push("/");
  }

  const topPick = result
    ? selectedCars.find((c) => c.id === result.verdict.top_pick_car_id) ?? selectedCars[0]
    : null;

  return (
    <>
      <AppHeader onStartOver={handleStartOver} />

      {/* Verdict band */}
      <section className="bg-asphalt text-white">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <button
            type="button"
            onClick={() => router.push("/results")}
            className="-ml-1 mb-6 flex min-h-10 items-center gap-2 rounded-full px-1 text-sm font-semibold text-fog transition-colors hover:text-white"
          >
            <ArrowLeft size={16} /> Back to my shortlist
          </button>
          <h1 className="display text-[clamp(1.6rem,4vw,2.75rem)]">
            {selectedCars.map(carName).join(" vs ")}
          </h1>

          {isLoading && (
            <p className="mt-8 flex items-center gap-3 text-lg text-fog" role="status">
              <Loader2 size={20} className="animate-spin text-signal" />
              Weighing them up for you...
            </p>
          )}

          {!isLoading && result && topPick && (
            <div className="rise-in mt-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-signal">
                  <Trophy size={18} /> Our pick for you
                </p>
                <p className="display mt-2 text-[clamp(2rem,5vw,3.25rem)] text-signal">{carName(topPick)}</p>
                <p className="mt-3 max-w-2xl text-lg leading-relaxed text-fog">{result.verdict.verdict_line}</p>
              </div>
              <ul className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
                {(Object.keys(CATEGORY_LABELS) as Array<keyof CompareResult["category_winners"]>).map((key) => {
                  const winner = selectedCars.find((c) => c.id === result.category_winners[key]);
                  return (
                    <li key={key} className="rounded-full border border-asphalt-3 bg-asphalt-2 px-4 py-2 text-sm">
                      <span className="font-bold text-white">{CATEGORY_LABELS[key]}:</span>{" "}
                      <span className="text-fog">{winner ? carName(winner) : "—"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {!isLoading && !result && (
            <p className="mt-8 rounded-2xl border border-asphalt-3 bg-asphalt-2 px-5 py-4 text-fog">
              The AI comparison is temporarily unavailable, so here&apos;s the spec table on its own.
            </p>
          )}
        </div>
      </section>

      <main className="flex flex-1 flex-col bg-paper px-5 pb-16 pt-10">
        <div className="mx-auto w-full max-w-6xl space-y-6">
          <div className="overflow-x-auto rounded-3xl border border-line bg-card">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="p-5 text-sm font-bold text-muted">
                    Spec
                  </th>
                  {selectedCars.map((car) => (
                    <th key={car.id} scope="col" className="p-5 align-bottom">
                      <span className="block text-lg font-extrabold leading-tight text-ink">{carName(car)}</span>
                      <span className="text-sm font-normal text-muted">{car.variant}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SPEC_ROWS.map((row) => {
                  const values = selectedCars.map((car) => row.getSortValue(car, tcoByCarId.get(car.id)));
                  const best = row.higherIsBetter ? Math.max(...values) : Math.min(...values);
                  const allTied = values.every((v) => v === values[0]);

                  return (
                    <tr key={row.label}>
                      <th scope="row" className="p-5 font-semibold text-muted">
                        {row.label}
                      </th>
                      {selectedCars.map((car, i) => {
                        const tco = tcoByCarId.get(car.id);
                        const isWinner = row.comparable && !allTied && values[i] === best && Number.isFinite(values[i]);
                        return (
                          <td key={car.id} className={`p-5 text-base ${isWinner ? "bg-signal-soft font-extrabold text-ink" : "text-ink"}`}>
                            <span className="flex items-center gap-1.5">
                              {isWinner && <Check size={16} className="text-go" aria-label="Best in this row" />}
                              {row.getValue(car, tco)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted">
            <Check size={14} className="mr-1 inline text-go" aria-hidden="true" />
            Highlighted cells are the best in their row.
          </p>

          {!isLoading && result && (
            <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
              <h2 className="display text-2xl text-ink">The tradeoffs, in plain words</h2>
              <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink/85">{result.tradeoff_summary}</p>
            </section>
          )}

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => router.push("/results")}
              className="min-h-12 rounded-full border-2 border-line bg-card px-6 text-sm font-bold text-ink transition-colors hover:border-ink"
            >
              Back to my shortlist
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
