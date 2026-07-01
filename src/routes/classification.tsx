import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteNav } from "@/components/site-nav";

export const Route = createFileRoute("/classification")({
  head: () => ({
    meta: [
      { title: "Classification — RePlay Ball" },
      {
        name: "description",
        content:
          "Every football is graded across three parameters and routed into Grade 1, 2, or 3 — refurbished, upcycled, or reprocessed.",
      },
    ],
  }),
  component: Classification,
});

const grades = [
  {
    grade: "1",
    range: "Score 8–9",
    title: "Refurbished & Resold",
    desc: "Functional balls — holds air, keeps shape, only minor repairs needed. Resold at subsidised prices to schools and NGOs when repair cost is under 35% of resale value.",
    color: "var(--color-grade-a)",
  },
  {
    grade: "2",
    range: "Score 5–7",
    title: "Upcycled into Product",
    desc: "Can't reliably function as a football anymore, but materials are still valuable. Disassembled into bags, pouches, furniture panels, wall décor, and merchandise.",
    color: "var(--color-grade-b)",
  },
  {
    grade: "3",
    range: "Score 3–4",
    title: "Reprocessed into Equipment",
    desc: "End-of-life balls — too degraded to repair or upcycle directly. Fully deconstructed into cones, shin guard padding, weighted training balls, turf infill, and starter kits.",
    color: "var(--color-grade-c)",
  },
];

const parameters = [
  { n: "01", t: "Air Retention", d: "Holds air for 24–48 hours" },
  { n: "02", t: "Surface Integrity", d: "Outer panels and stitching condition" },
  { n: "03", t: "Structural Shape", d: "Maintains round shape under pressure" },
];

function Classification() {
  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-7xl mx-auto px-6 md:px-8 pt-12 pb-24">
        <div className="max-w-3xl mb-16">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
            Classification
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-[1] mb-6">
            Every ball gets a <span className="text-primary">grade.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Each football is scored 1–3 on three parameters. The total score places it into one of
            three grades — determining where it goes next on its second-life journey.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-24">
          {grades.map((g) => (
            <button
              key={g.grade}
              type="button"
              className="group relative overflow-hidden rounded-3xl border border-border bg-card p-10 text-left transition hover:-translate-y-2 hover:border-transparent min-h-[440px] flex flex-col justify-between"
              style={{ boxShadow: "0 10px 40px -20px rgba(0,0,0,0.5)" }}
            >
              <div
                className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-20 blur-3xl group-hover:opacity-50 transition"
                style={{ background: g.color }}
              />
              <div className="relative">
                <div className="flex items-baseline justify-between mb-8">
                  <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
                    Grade
                  </span>
                  <span className="text-xs font-mono px-3 py-1 rounded-full border border-border">
                    {g.range}
                  </span>
                </div>
                <div
                  className="font-display font-extrabold leading-none mb-6"
                  style={{ fontSize: "clamp(8rem, 14vw, 12rem)", color: g.color }}
                >
                  {g.grade}
                </div>
              </div>
              <div className="relative">
                <h3 className="text-2xl font-bold mb-3">{g.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{g.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Assessment parameters */}
        <div className="max-w-3xl mb-10">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-4 font-semibold">
            The 3-Parameter Assessment
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
            How a ball is scored.
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Each parameter is scored from 1 (poor) to 3 (excellent). The sum determines the grade.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {parameters.map((p) => (
            <div key={p.n} className="rounded-2xl bg-card border border-border p-6">
              <div className="text-xs text-primary font-mono mb-2">{p.n}</div>
              <h3 className="text-lg font-bold mb-1">{p.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
