import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { RequireAuth } from "@/components/require-auth";
import { SiteNav } from "@/components/site-nav";
import { useAuth } from "@/lib/auth-context";
import { addBall } from "@/lib/balls";

export const Route = createFileRoute("/intake")({
  head: () => ({
    meta: [
      { title: "Intake — RePlay Ball" },
      {
        name: "description",
        content:
          "Submit a football's details and get an automatic grade based on the 3-parameter assessment model.",
      },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Intake />
    </RequireAuth>
  ),
});

const score = z.number().int().min(1).max(3);
const intakeSchema = z.object({
  source: z.string().trim().max(80, "Max 80 characters").optional(),
  airRetention: score,
  surfaceIntegrity: score,
  structuralShape: score,
  notes: z.string().trim().max(500, "Max 500 characters").optional(),
});

type IntakeData = z.infer<typeof intakeSchema>;

type ParamKey = "airRetention" | "surfaceIntegrity" | "structuralShape";

const parameters: {
  key: ParamKey;
  n: string;
  title: string;
  desc: string;
  labels: [string, string, string]; // index 0 → score 1, 1 → 2, 2 → 3
}[] = [
  {
    key: "airRetention",
    n: "01",
    title: "Air Retention",
    desc: "Holds air for 24–48 hours",
    labels: ["None", "Partial", "Full retention"],
  },
  {
    key: "surfaceIntegrity",
    n: "02",
    title: "Surface Integrity",
    desc: "Outer panels and stitching condition",
    labels: ["Severe damage", "Moderate damage", "Minor wear"],
  },
  {
    key: "structuralShape",
    n: "03",
    title: "Structural Shape",
    desc: "Maintains round shape under pressure",
    labels: ["Fully deformed", "Slightly deformed", "Stable"],
  },
];

function gradeFor(total: number): {
  grade: "1" | "2" | "3";
  title: string;
  route: string;
  color: string;
  desc: string;
} {
  if (total >= 8)
    return {
      grade: "1",
      title: "Refurbished & Resold",
      route: "Minor repairs, then resold at subsidised prices to schools and NGOs.",
      color: "var(--color-grade-a)",
      desc: "Functional — holds air, keeps shape.",
    };
  if (total >= 5)
    return {
      grade: "2",
      title: "Upcycled into Product",
      route: "Disassembled into bags, pouches, panels, and merchandise.",
      color: "var(--color-grade-b)",
      desc: "Materials still valuable, no longer fully playable.",
    };
  return {
    grade: "3",
    title: "Reprocessed into Equipment",
    route: "Fully deconstructed into cones, padding, turf infill, and kits.",
    color: "var(--color-grade-c)",
    desc: "End-of-life — too degraded to repair or upcycle.",
  };
}

const initialScores: Record<ParamKey, number | null> = {
  airRetention: null,
  surfaceIntegrity: null,
  structuralShape: null,
};

function Intake() {
  const { user } = useAuth();
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [scores, setScores] = useState<Record<ParamKey, number | null>>(initialScores);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ data: IntakeData; total: number } | null>(null);

  const allScored = useMemo(() => parameters.every((p) => scores[p.key] !== null), [scores]);
  const liveTotal = useMemo(
    () => parameters.reduce((sum, p) => sum + (scores[p.key] ?? 0), 0),
    [scores],
  );

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = {
      source: source || undefined,
      notes: notes || undefined,
      airRetention: scores.airRetention ?? undefined,
      surfaceIntegrity: scores.surfaceIntegrity ?? undefined,
      structuralShape: scores.structuralShape ?? undefined,
    };
    const parsed = intakeSchema.safeParse(candidate);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path.join(".")] = issue.message;
      }
      setErrors(fieldErrors);
      setResult(null);
      return;
    }
    setErrors({});
    const total =
      parsed.data.airRetention + parsed.data.surfaceIntegrity + parsed.data.structuralShape;
    const grade = gradeFor(total).grade;

    if (user) {
      setSubmitting(true);
      try {
        await addBall({
          source: parsed.data.source,
          notes: parsed.data.notes,
          airRetention: parsed.data.airRetention,
          surfaceIntegrity: parsed.data.surfaceIntegrity,
          structuralShape: parsed.data.structuralShape,
          total,
          grade,
          createdBy: user.uid,
          createdByEmail: user.email ?? "",
        });
      } catch {
        toast.error("Could not save this ball. Try again.");
      } finally {
        setSubmitting(false);
      }
    }

    setResult({ data: parsed.data, total });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setSource("");
    setNotes("");
    setScores(initialScores);
    setErrors({});
    setResult(null);
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-5xl mx-auto px-6 md:px-8 pt-8 pb-24">
        <div className="max-w-3xl mb-10">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
            Ball Intake
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] mb-4">
            Score a ball. Get its <span className="text-primary">grade.</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Rate the ball from 1–3 on each of the three parameters. We&apos;ll total the score and
            route it to Grade 1, 2, or 3.
          </p>
        </div>

        {result && <ResultCard result={result} onReset={handleReset} />}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Identity */}
          <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
            <h2 className="text-xl font-bold mb-6">Ball details</h2>
            <Field label="Source (optional)" error={errors.source}>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                maxLength={80}
                placeholder="e.g. Local academy donation"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </Field>
          </section>

          {/* Parameters */}
          <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-baseline justify-between mb-6 flex-wrap gap-3">
              <h2 className="text-xl font-bold">3-parameter assessment</h2>
              <div className="text-sm text-muted-foreground">
                Running total:{" "}
                <span className="font-mono font-bold text-foreground">{liveTotal}</span>
                <span className="text-muted-foreground"> / 9</span>
              </div>
            </div>

            <div className="space-y-6">
              {parameters.map((p) => (
                <div
                  key={p.key}
                  className="border-t border-border first:border-t-0 pt-6 first:pt-0"
                >
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-xs text-primary font-mono">{p.n}</span>
                    <h3 className="text-base font-bold">{p.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{p.desc}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((value) => {
                      const selected = scores[p.key] === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setScores((s) => ({ ...s, [p.key]: value }))}
                          className={`rounded-xl border px-3 py-3 text-left transition ${
                            selected
                              ? "border-primary bg-primary/10"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs uppercase tracking-wider text-muted-foreground">
                              Score
                            </span>
                            <span
                              className={`font-mono text-sm font-bold ${selected ? "text-primary" : ""}`}
                            >
                              {value}
                            </span>
                          </div>
                          <div className="text-sm font-medium leading-snug">
                            {p.labels[value - 1]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {errors[p.key] && (
                    <p className="text-xs text-destructive mt-2">{errors[p.key]}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
            <Field label="Notes (optional)" error={errors.notes}>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Anything else worth recording — visible damage, repair notes, donor info…"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition resize-none"
              />
              <div className="text-xs text-muted-foreground mt-1 text-right">
                {notes.length}/500
              </div>
            </Field>
          </section>

          <div className="flex flex-wrap gap-3 items-center">
            <button
              type="submit"
              className="rounded-full bg-primary text-primary-foreground px-7 py-3.5 font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ boxShadow: "var(--shadow-glow)" }}
              disabled={!allScored || submitting}
            >
              {submitting ? "Saving…" : "Calculate grade →"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full border border-border px-7 py-3.5 font-semibold hover:bg-secondary transition"
            >
              Reset
            </button>
            {!allScored && (
              <span className="text-xs text-muted-foreground">
                Score all three parameters to continue.
              </span>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-2">
        {label}
        {required && <span className="text-primary ml-1">*</span>}
      </span>
      {children}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </label>
  );
}

function ResultCard({
  result,
  onReset,
}: {
  result: { data: IntakeData; total: number };
  onReset: () => void;
}) {
  const g = gradeFor(result.total);
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-10 mb-10"
      style={{ boxShadow: "0 20px 60px -30px rgba(0,0,0,0.6)" }}
    >
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25 blur-3xl"
        style={{ background: g.color }}
      />
      <div className="relative grid md:grid-cols-[auto_1fr] gap-8 items-center">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">Grade</div>
          <div
            className="font-display font-extrabold leading-none"
            style={{ fontSize: "clamp(6rem, 12vw, 9rem)", color: g.color }}
          >
            {g.grade}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            Score <span className="font-mono font-bold text-foreground">{result.total}</span> / 9
          </div>
        </div>
        <div>
          {result.data.source && (
            <div className="text-xs uppercase tracking-[0.2em] text-primary mb-2 font-semibold">
              {result.data.source}
            </div>
          )}
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{g.title}</h2>
          <p className="text-muted-foreground mb-2">{g.desc}</p>
          <p className="text-sm text-muted-foreground mb-6">{g.route}</p>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-secondary transition"
          >
            Submit another ball
          </button>
        </div>
      </div>
    </div>
  );
}
