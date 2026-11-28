"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  Users,
  Star,
  Car,
  CarFront,
  Truck,
  Bus,
  Sparkles,
  Fuel,
  Zap,
  Leaf,
  Loader2,
  Flag,
  CarFront as CarFrontIcon,
} from "lucide-react";
import type { QuizAnswers } from "@/lib/scoring";
import type { Car as CarType } from "@/lib/cars";
import { saveSession, clearSession } from "@/lib/session";
import { AppHeader } from "@/components/AppHeader";

type PrimaryUse = QuizAnswers["primary_use"];
type BodyTypePref = QuizAnswers["body_type_pref"];
type FuelPref = QuizAnswers["fuel_pref"];
type SeatingNeeded = QuizAnswers["seating_needed"];

const PRIMARY_USE_OPTIONS: { value: PrimaryUse; label: string; icon: typeof MapPin }[] = [
  { value: "city", label: "City Commute", icon: MapPin },
  { value: "highway", label: "Highway Trips", icon: Navigation },
  { value: "family", label: "Family & Road Trips", icon: Users },
  { value: "first_car", label: "First Car", icon: Star },
];

const BODY_TYPE_OPTIONS: { value: BodyTypePref; label: string; icon: typeof Car }[] = [
  { value: "Hatchback", label: "Hatchback", icon: Car },
  { value: "Sedan", label: "Sedan", icon: CarFront },
  { value: "SUV", label: "SUV", icon: Truck },
  { value: "MUV", label: "MUV", icon: Bus },
  { value: "no_preference", label: "No Preference", icon: Sparkles },
];

const SEATING_OPTIONS: { value: SeatingNeeded; label: string }[] = [
  { value: 4, label: "4 seats" },
  { value: 5, label: "5 seats" },
  { value: 7, label: "7+ seats" },
];

const FUEL_OPTIONS: {
  value: FuelPref;
  label: string;
  icon: typeof Fuel;
  accent?: string;
}[] = [
  { value: "Petrol", label: "Petrol", icon: Fuel },
  { value: "Diesel", label: "Diesel", icon: Fuel },
  { value: "EV", label: "EV", icon: Zap, accent: "emerald" },
  { value: "Hybrid", label: "Hybrid", icon: Leaf, accent: "teal" },
  { value: "no_preference", label: "No Preference", icon: Sparkles },
];

const MIN_BUDGET = 3;
const MAX_BUDGET = 70;

const LOADING_MESSAGES = [
  "Finding your best matches...",
  "Politely asking dealers to stop upselling sunroofs...",
  "Cross-checking legroom with your patience...",
  "Ruling out cars your neighbor would judge...",
  "Negotiating fuel economy with reality...",
  "Making sure the AC actually works...",
  "Asking the AI to be brutally honest...",
  "Double-checking boot space for future IKEA runs...",
  "Almost there — polishing your shortlist...",
];

function OptionCard({
  selected,
  label,
  icon: Icon,
  onClick,
}: {
  selected: boolean;
  label: string;
  icon: typeof Car;
  accent?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 text-center transition-all duration-150 ${
        selected
          ? "border-ink bg-signal text-ink shadow-[0_4px_0_0_var(--color-ink)]"
          : "border-line bg-card text-ink hover:-translate-y-0.5 hover:border-ink"
      }`}
    >
      <Icon size={26} strokeWidth={selected ? 2.4 : 1.8} />
      <span className="text-sm font-semibold leading-tight">{label}</span>
    </button>
  );
}

function QuestionLabel({ step, children }: { step?: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-baseline gap-3 text-xl font-bold text-ink">
      {step && <span className="display text-base text-muted">{String(step).padStart(2, "0")}</span>}
      {children}
    </h2>
  );
}

// Progress as a road: the little car drives toward the finish flag as you answer.
const MILESTONES = ["Use", "Body", "Seats", "Fuel"];
function ProgressRoad({ answered }: { answered: number }) {
  const pct = (answered / MILESTONES.length) * 100;
  return (
    <div className="rounded-3xl bg-asphalt px-5 pb-4 pt-5 text-white" aria-label={`${answered} of 4 questions answered`}>
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-asphalt-3" />
        <div
          className="absolute left-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-signal transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500 ease-out"
          style={{ left: `clamp(16px, ${pct}%, calc(100% - 16px))` }}
        >
          <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-asphalt bg-white text-ink ${answered < 4 ? "car-hop" : ""}`}>
            <CarFrontIcon size={18} />
          </span>
        </div>
        <Flag size={18} className="absolute right-0 top-1/2 -translate-y-[130%] text-signal" aria-hidden="true" />
      </div>
      <ol className="mt-2 grid grid-cols-4 text-center text-xs font-semibold">
        {MILESTONES.map((m, i) => (
          <li key={m} className={i < answered ? "text-signal" : "text-fog"}>
            {m}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function QuizPage() {
  const router = useRouter();
  const [budgetMin, setBudgetMin] = useState(5);
  const [budgetMax, setBudgetMax] = useState(15);
  const [primaryUse, setPrimaryUse] = useState<PrimaryUse | null>(null);
  const [bodyTypePref, setBodyTypePref] = useState<BodyTypePref | null>(null);
  const [seatingNeeded, setSeatingNeeded] = useState<SeatingNeeded | null>(null);
  const [fuelPref, setFuelPref] = useState<FuelPref | null>(null);
  const [extraNotes, setExtraNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  useEffect(() => {
    if (!isSubmitting) return;
    const interval = setInterval(() => {
      setLoadingMessageIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [isSubmitting]);

  const answeredCount = [primaryUse, bodyTypePref, seatingNeeded, fuelPref].filter(
    (v) => v !== null
  ).length;
  const isComplete = answeredCount === 4;

  async function handleSubmit() {
    if (!isComplete || primaryUse === null || bodyTypePref === null || seatingNeeded === null || fuelPref === null) return;
    setIsSubmitting(true);
    setError(null);
    setLoadingMessageIndex(0);

    const answers: QuizAnswers = {
      budget_min: budgetMin,
      budget_max: budgetMax,
      primary_use: primaryUse,
      body_type_pref: bodyTypePref as CarType["body_type"] | "no_preference",
      seating_needed: seatingNeeded,
      fuel_pref: fuelPref,
      extra_notes: extraNotes,
    };

    try {
      const res = await fetch("/api/shortlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();

      saveSession({
        quiz_answers: answers,
        shortlist: data.shortlist,
        tco: data.tco,
        relaxation_applied: data.relaxation_applied,
        ai_unavailable: data.ai_unavailable,
        timestamp: Date.now(),
      });

      router.push("/results");
    } catch {
      setError("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  }

  function handleStartOver() {
    clearSession();
    router.push("/");
  }

  return (
    <>
      <AppHeader onStartOver={handleStartOver} />
      <main className="flex flex-1 flex-col bg-paper px-5 pb-36 pt-10">
        <div className="mx-auto w-full max-w-2xl space-y-12">
          <div>
            <h1 className="display text-[clamp(2.25rem,6vw,3.5rem)] text-ink">Tell us about your ideal car</h1>
            <p className="mt-3 text-lg text-muted">Four quick picks and a budget. Notes are optional.</p>
          </div>

          <ProgressRoad answered={answeredCount} />

          <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
            <QuestionLabel>Your budget</QuestionLabel>
            <p className="display text-[clamp(2.25rem,7vw,3.5rem)] text-ink">
              ₹{budgetMin}L <span className="text-muted">–</span> ₹{budgetMax}L
            </p>
            <p className="mt-1 text-sm text-muted">Ex-showroom, in lakhs. Drag either end.</p>
            <div className="relative mt-8 h-2 rounded-full bg-line">
              <div
                className="absolute h-2 rounded-full bg-ink"
                style={{
                  left: `${((budgetMin - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100}%`,
                  right: `${100 - ((budgetMax - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100}%`,
                }}
              />
              <input
                type="range"
                min={MIN_BUDGET}
                max={MAX_BUDGET}
                value={budgetMin}
                aria-label="Minimum budget in lakhs"
                onChange={(e) => setBudgetMin(Math.min(Number(e.target.value), budgetMax))}
                className="absolute top-0 h-2 w-full"
              />
              <input
                type="range"
                min={MIN_BUDGET}
                max={MAX_BUDGET}
                value={budgetMax}
                aria-label="Maximum budget in lakhs"
                onChange={(e) => setBudgetMax(Math.max(Number(e.target.value), budgetMin))}
                className="absolute top-0 h-2 w-full"
              />
            </div>
            <div className="mt-4 flex justify-between text-xs font-semibold text-muted">
              <span>₹{MIN_BUDGET}L</span>
              <span>₹{MAX_BUDGET}L</span>
            </div>
          </section>

          <section>
            <QuestionLabel step={1}>How will you mainly use the car?</QuestionLabel>
            <div className="grid grid-cols-2 gap-3">
              {PRIMARY_USE_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={primaryUse === opt.value}
                  label={opt.label}
                  icon={opt.icon}
                  onClick={() => setPrimaryUse(opt.value)}
                />
              ))}
            </div>
          </section>

          <section>
            <QuestionLabel step={2}>Which body type appeals to you?</QuestionLabel>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {BODY_TYPE_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={bodyTypePref === opt.value}
                  label={opt.label}
                  icon={opt.icon}
                  onClick={() => setBodyTypePref(opt.value)}
                />
              ))}
            </div>
          </section>

          <section>
            <QuestionLabel step={3}>How many seats do you need?</QuestionLabel>
            <div className="grid grid-cols-3 gap-3">
              {SEATING_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={seatingNeeded === opt.value}
                  onClick={() => setSeatingNeeded(opt.value)}
                  className={`min-h-16 rounded-2xl border-2 p-4 text-base font-bold transition-all duration-150 ${
                    seatingNeeded === opt.value
                      ? "border-ink bg-signal text-ink shadow-[0_4px_0_0_var(--color-ink)]"
                      : "border-line bg-card text-ink hover:-translate-y-0.5 hover:border-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <QuestionLabel step={4}>Fuel preference?</QuestionLabel>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {FUEL_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={fuelPref === opt.value}
                  label={opt.label}
                  icon={opt.icon}
                  onClick={() => setFuelPref(opt.value)}
                />
              ))}
            </div>
          </section>

          <section>
            <QuestionLabel>
              Anything else we should know? <span className="text-base font-normal text-muted">(optional)</span>
            </QuestionLabel>
            <label htmlFor="extra-notes" className="sr-only">
              Anything else we should know
            </label>
            <textarea
              id="extra-notes"
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="e.g. I need good ground clearance, or I drive on bad roads"
              rows={3}
              className="w-full rounded-2xl border-2 border-line bg-card p-4 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
          </section>
        </div>
      </main>

      {/* Sticky submit bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/90 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <div className="hidden min-w-0 flex-1 sm:block">
            {error ? (
              <p role="alert" className="text-sm font-semibold text-stop">
                {error}
              </p>
            ) : (
              <p className="text-sm font-semibold text-muted">
                {isComplete ? "All set. Let's find your cars." : `${answeredCount} of 4 answered`}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={!isComplete || isSubmitting}
            onClick={handleSubmit}
            className="min-h-14 w-full rounded-full bg-signal px-8 text-lg font-bold text-ink shadow-[0_4px_0_0_var(--color-ink)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:shadow-none disabled:hover:translate-y-0 sm:w-auto"
          >
            {isComplete ? "Find my cars →" : `Answer ${4 - answeredCount} more`}
          </button>
        </div>
        {error && (
          <p role="alert" className="mx-auto mt-2 max-w-2xl text-center text-sm font-semibold text-stop sm:hidden">
            {error}
          </p>
        )}
      </div>

      {/* Loading: a night road while the shortlist is built */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-asphalt px-6 text-center text-white" role="status" aria-live="polite">
          <span className="car-hop flex h-20 w-20 items-center justify-center rounded-full bg-signal text-ink">
            <CarFrontIcon size={38} />
          </span>
          <p className="display mt-8 text-[clamp(1.75rem,5vw,2.75rem)]">Building your shortlist</p>
          <p key={loadingMessageIndex} className="rise-in mt-4 flex max-w-md items-center gap-2 text-lg text-fog">
            <Loader2 size={18} className="shrink-0 animate-spin text-signal" />
            {LOADING_MESSAGES[loadingMessageIndex]}
          </p>
          <div className="absolute inset-x-0 bottom-0 h-20 bg-asphalt-2" aria-hidden="true">
            <div className="lane-dashes-white absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2" />
          </div>
        </div>
      )}
    </>
  );
}
