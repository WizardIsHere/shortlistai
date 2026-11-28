import Link from "next/link";
import { ArrowRight, Calculator, Car as CarGlyph, IndianRupee, MessageSquareWarning, ShieldCheck, Timer } from "lucide-react";
import { VERSION } from "@/lib/version";
import { cars } from "@/lib/cars";
import { Logo } from "@/components/AppHeader";
import { FitGauge } from "@/components/FitGauge";
import { scoreCars, type QuizAnswers } from "@/lib/scoring";
import { calcTCO } from "@/lib/tco";

// The hero shows a real example shortlist: the app's own scoring and cost code,
// run at build time for one sample buyer. Scores use the same rounding as the
// results page when AI explanations are off.
const EXAMPLE: QuizAnswers = {
  budget_min: 5,
  budget_max: 15,
  primary_use: "city",
  body_type_pref: "SUV",
  seating_needed: 5,
  fuel_pref: "Petrol",
  extra_notes: "",
};
const example = scoreCars(cars, EXAMPLE)
  .candidates.slice(0, 3)
  .map(({ car, score }) => ({ car, score: Math.min(100, Math.round(score)), tco: calcTCO(car) }));
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const TRUST = [
  { icon: CarGlyph, text: `${cars.length} cars on Indian roads` },
  { icon: IndianRupee, text: "Real EMI and fuel costs" },
  { icon: ShieldCheck, text: "Honest drawbacks, too" },
];

const STEPS = [
  { icon: Timer, title: "6 quick questions", body: "Budget, how you drive, body type, seats and fuel. About 3 minutes." },
  {
    icon: MessageSquareWarning,
    title: "A shortlist of 5, with honesty",
    body: "Why each car fits you, plus what owners wish they'd known before buying.",
  },
  { icon: Calculator, title: "The real cost", body: "EMI, monthly fuel and a 3-year cost of ownership, not just the sticker price." },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero: night-time asphalt, the promise on the left, a real example shortlist on the right */}
      <section className="relative overflow-hidden bg-asphalt text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <Logo light />
          <Link href="/quiz" className="hidden min-h-10 items-center rounded-full border border-asphalt-3 px-4 text-sm font-semibold text-white transition-colors hover:border-signal sm:flex">
            Take the quiz
          </Link>
        </div>

        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-36 pt-8 lg:min-h-[78dvh] lg:grid-cols-[1.05fr_0.95fr] lg:pb-40">
          <div>
            <p className="rise-in inline-flex items-center gap-2 rounded-full bg-asphalt-2 px-3 py-1.5 text-sm font-semibold text-signal">
              <span className="h-2 w-2 rounded-full bg-signal" aria-hidden="true" />
              Car shopping without the spec-sheet headache
            </p>
            <h1 className="rise-in display mt-6 text-[clamp(2.6rem,5.1vw,4.25rem)]" style={{ animationDelay: "80ms" }}>
              Find your car
              <br />
              in <span className="text-signal">3 minutes.</span>
            </h1>
            <p className="rise-in mt-6 max-w-lg text-lg leading-relaxed text-fog sm:text-xl" style={{ animationDelay: "160ms" }}>
              Answer six quick questions. Get five cars that fit how you drive, why they fit, and what they&apos;ll really cost you each month.
            </p>
            <div className="rise-in mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
              <Link
                href="/quiz"
                className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-signal px-8 text-lg font-bold text-ink shadow-[0_5px_0_0_#8a6a00] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Find my car
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="text-sm text-fog">Free · no sign-up · about 3 minutes</span>
            </div>
            <ul className="rise-in mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white" style={{ animationDelay: "320ms" }}>
              {TRUST.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon size={16} className="text-signal" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* A real example shortlist, so visitors see the product before they start */}
          <div className="relative">
            <div className="rounded-[2rem] border border-asphalt-3 bg-asphalt-2 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-4">
                <p className="text-sm font-bold text-white">Example shortlist</p>
                <p className="text-xs font-semibold text-fog">₹5–15L · City · SUV · Petrol</p>
              </div>
              <ol className="space-y-3">
                {example.map(({ car, score, tco }, i) => (
                  <li
                    key={car.id}
                    className={`rise-in rounded-2xl bg-card p-4 text-ink ${i === 0 ? "ring-4 ring-signal" : ""} ${i === 2 ? "hidden sm:block" : ""}`}
                    style={{ animationDelay: `${380 + i * 140}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="display flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-asphalt text-base text-signal">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-lg font-extrabold leading-tight">
                          {car.make} {car.model}
                        </p>
                        <p className="truncate text-sm text-muted">
                          {car.variant} · ₹{car.price_lakh_inr}L
                        </p>
                      </div>
                      <FitGauge score={score} size={52} showLabel={false} />
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-paper px-3 py-2 text-center">
                      <div>
                        <dt className="text-[11px] font-semibold text-muted">EMI / mo</dt>
                        <dd className="text-sm font-bold">{inr(tco.monthly_emi)}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold text-muted">Fuel / mo</dt>
                        <dd className="text-sm font-bold">{inr(tco.monthly_fuel)}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold text-muted">Mileage</dt>
                        <dd className="text-sm font-bold">{car.mileage_kmpl} kmpl</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* the road */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-asphalt-2" aria-hidden="true">
          <div className="absolute inset-x-0 top-0 h-1 bg-white/80" />
          <div className="lane-dashes absolute inset-x-0 top-1/2 h-2 -translate-y-1/2" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/80" />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="display text-[clamp(2rem,4.5vw,3.25rem)] text-ink">How it works</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="rounded-3xl border border-line bg-card p-7">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-signal text-ink">
                      <Icon size={22} />
                    </span>
                    <span className="display text-4xl text-line">{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
                </li>
              );
            })}
          </ol>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-asphalt p-7 text-white sm:p-9">
            <p className="display text-[clamp(1.5rem,3vw,2.25rem)]">Ready to drive off with the right one?</p>
            <Link
              href="/quiz"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-signal px-6 font-bold text-ink transition-transform hover:-translate-y-0.5"
            >
              Start the quiz <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-paper pb-6 text-center text-xs text-muted">v{VERSION}</footer>
    </main>
  );
}
