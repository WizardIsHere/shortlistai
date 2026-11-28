import Link from "next/link";
import { ArrowRight, Calculator, MessageSquareWarning, Timer } from "lucide-react";
import { VERSION } from "@/lib/version";
import { cars } from "@/lib/cars";
import { Logo } from "@/components/AppHeader";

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
      {/* Hero: night-time asphalt with lane markings rushing past */}
      <section className="relative flex min-h-[88dvh] flex-col overflow-hidden bg-asphalt text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <Logo light />
          <span className="text-sm text-fog">{cars.length} cars · Indian market</span>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-28 pt-10">
          <p className="rise-in text-sm font-semibold text-signal">Car shopping without the spec-sheet headache</p>
          <h1 className="rise-in display mt-4 max-w-4xl text-[clamp(2.75rem,8vw,6.5rem)]" style={{ animationDelay: "80ms" }}>
            Find your car in 3 minutes.
          </h1>
          <p className="rise-in mt-6 max-w-xl text-lg leading-relaxed text-fog sm:text-xl" style={{ animationDelay: "160ms" }}>
            Tell us how you&apos;ll drive it. We shortlist the right cars, explain why, and show what they&apos;ll really cost you.
          </p>
          <div className="rise-in mt-10 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
            <Link
              href="/quiz"
              className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-signal px-8 text-lg font-bold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Find my car
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <span className="text-sm text-fog">Free · no sign-up</span>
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
