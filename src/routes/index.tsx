import { createFileRoute, Link } from "@tanstack/react-router";
import heroBall from "@/assets/hero-ball.jpg";
import { SiteNav } from "@/components/site-nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RePlay Ball — A Second Life for Every Football" },
      {
        name: "description",
        content:
          "A circular economy platform that gives every football a second life — reducing waste, creating opportunity, and funding grassroots sport without donations.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-7xl mx-auto px-6 md:px-8 pt-12 pb-24 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
            A Circular Economy Platform
          </span>
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold leading-[0.95] mb-8">
            RePlay
            <br />
            <span className="text-primary">Ball.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed mb-10">
            Our mission: to give every football a second life — reducing waste, creating
            opportunity, and proving that even a worn-out ball can keep changing lives.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/classification"
              className="rounded-full bg-primary text-primary-foreground px-7 py-3.5 font-semibold hover:opacity-90 transition"
              style={{ boxShadow: "var(--shadow-glow)" }}
            >
              Explore classification
            </Link>
            <Link
              to="/platform"
              className="rounded-full border border-border px-7 py-3.5 font-semibold hover:bg-secondary transition"
            >
              The platform
            </Link>
          </div>
        </div>

        <div className="relative">
          <div
            className="absolute inset-0 rounded-3xl blur-3xl opacity-40"
            style={{ background: "var(--color-primary)" }}
          />
          <img
            src={heroBall}
            alt="A worn football resting on green grass"
            width={1600}
            height={1024}
            className="relative rounded-3xl w-full object-cover aspect-[4/3]"
          />
        </div>
      </main>

      {/* Problem / Solution */}
      <section className="max-w-6xl mx-auto px-6 md:px-8 pb-24 grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-card border border-border p-8">
          <div className="text-xs text-primary font-mono mb-3 uppercase tracking-widest">
            The Problem
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Millions of balls discarded. Millions of kids without one.
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Every year, millions of footballs are thrown away while grassroots schools, academies,
            and NGOs struggle to afford even basic equipment. Existing programs depend on sporadic
            donations that dry up without warning.
          </p>
        </div>
        <div className="rounded-3xl bg-card border border-border p-8">
          <div className="text-xs text-primary font-mono mb-3 uppercase tracking-widest">
            The Solution
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            A self-sustaining loop, not another donation drive.
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            RePlay Ball collects discarded footballs, assesses them across three parameters, and
            puts each one back to work — refurbished for play, upcycled into product, or reprocessed
            into training equipment.
          </p>
        </div>
      </section>

      {/* Mission pillars */}
      <section id="mission" className="max-w-5xl mx-auto px-6 md:px-8 pb-32">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              n: "01",
              t: "Reduce waste",
              d: "Every salvaged ball is one less in landfill — roughly 3.5–4 kg of CO₂ avoided per ball.",
            },
            {
              n: "02",
              t: "Create opportunity",
              d: "Refurbished balls and recycled kits reach schools and NGOs at subsidised prices.",
            },
            {
              n: "03",
              t: "Keep changing lives",
              d: "Built on unit economics, not goodwill. The more balls collected, the more self-sufficient it gets.",
            },
          ].map((c) => (
            <div key={c.n} className="rounded-2xl bg-card p-6 border border-border">
              <div className="text-xs text-primary font-mono mb-3">{c.n}</div>
              <h3 className="text-xl font-bold mb-2">{c.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
