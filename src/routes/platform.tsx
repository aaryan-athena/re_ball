import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site-nav";

export const Route = createFileRoute("/platform")({
  head: () => ({
    meta: [
      { title: "The Platform — RePlay Ball" },
      {
        name: "description",
        content:
          "Five modules that turn discarded footballs into a self-sustaining circular economy: intake, revenue, routing, impact, and marketplace.",
      },
    ],
  }),
  component: Platform,
});

const modules = [
  {
    n: "01",
    t: "Intelligent Intake Simulator",
    d: "Enter incoming balls and basic condition. Get a predicted grade split with confidence scores and a SHAP waterfall explaining each grade.",
  },
  {
    n: "02",
    t: "Stochastic Revenue Simulator",
    d: "Monte Carlo P&L with interactive sliders for price, volume, and repair cost. Confidence bands, not single-point projections.",
  },
  {
    n: "03",
    t: "Routing Optimizer",
    d: "Linear program that maximises revenue or impact across borderline grades. Outputs the optimal plan and shadow prices for every constraint.",
  },
  {
    n: "04",
    t: "Impact Dashboard",
    d: "CO₂ saved, children reached, program-months funded — all displayed as ranges with confidence intervals propagated from upstream modules.",
  },
  {
    n: "05",
    t: "Network Marketplace",
    d: "Geographic heatmap matching clubs with old balls to NGOs needing equipment. Minimum-cost flow optimisation balancing distance and social impact.",
  },
];

const stats = [
  { v: "3.5–4 kg", l: "CO₂ avoided per ball diverted" },
  { v: "300 balls", l: "≈ 1,000 kg of emissions avoided" },
  { v: "<35%", l: "Repair-to-resale threshold for refurbishment" },
  { v: "0", l: "Donations required to break even" },
];

function Platform() {
  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-7xl mx-auto px-6 md:px-8 pt-12 pb-24">
        <div className="max-w-3xl mb-16">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
            The Platform
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-[1] mb-6">
            Five modules. <span className="text-primary">One closed loop.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            RePlay Ball is built on unit economics, not goodwill. Each module turns a logistical
            problem into a quantifiable, optimisable one.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 mb-24">
          {modules.map((m) => (
            <div
              key={m.n}
              className="group rounded-3xl border border-border bg-card p-8 hover:border-primary/50 transition"
            >
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-xs text-primary font-mono">{m.n}</span>
                <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Module
                </span>
              </div>
              <h3 className="text-2xl font-bold mb-3">{m.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{m.d}</p>
            </div>
          ))}
        </div>

        {/* Stats strip */}
        <div className="rounded-3xl border border-border bg-card p-8 md:p-12 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-10 max-w-2xl">
            Numbers that make the loop close.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.l}>
                <div className="font-display text-4xl md:text-5xl font-extrabold text-primary mb-2">
                  {s.v}
                </div>
                <div className="text-sm text-muted-foreground leading-relaxed">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/classification"
            className="inline-block rounded-full bg-primary text-primary-foreground px-7 py-3.5 font-semibold hover:opacity-90 transition"
            style={{ boxShadow: "var(--shadow-glow)" }}
          >
            See how balls are graded →
          </Link>
        </div>
      </main>
    </div>
  );
}
