import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";

import { RequireAuth } from "@/components/require-auth";
import { SiteNav } from "@/components/site-nav";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { getBalls } from "@/lib/balls";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — RePlay Ball" },
      {
        name: "description",
        content:
          "Insights on every ball submitted to the RePlay Ball platform — grade distribution, average scores, and estimated impact.",
      },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  ),
});

const GRADE_COLORS: Record<string, string> = {
  "1": "var(--color-grade-a)",
  "2": "var(--color-grade-b)",
  "3": "var(--color-grade-c)",
};

const CO2_PER_BALL_KG = 3.5;

function Dashboard() {
  const { data: balls, isLoading } = useQuery({ queryKey: ["balls"], queryFn: getBalls });

  const stats = useMemo(() => {
    if (!balls || balls.length === 0) return null;
    const total = balls.length;
    const gradeCounts = { "1": 0, "2": 0, "3": 0 };
    let sumTotal = 0;
    let sumAir = 0;
    let sumSurface = 0;
    let sumShape = 0;
    for (const b of balls) {
      gradeCounts[b.grade] += 1;
      sumTotal += b.total;
      sumAir += b.airRetention;
      sumSurface += b.surfaceIntegrity;
      sumShape += b.structuralShape;
    }
    const divertedFromLandfill = gradeCounts["1"] + gradeCounts["2"];
    return {
      total,
      avgTotal: sumTotal / total,
      gradeData: [
        { grade: "Grade 1", count: gradeCounts["1"], fill: GRADE_COLORS["1"] },
        { grade: "Grade 2", count: gradeCounts["2"], fill: GRADE_COLORS["2"] },
        { grade: "Grade 3", count: gradeCounts["3"], fill: GRADE_COLORS["3"] },
      ],
      paramData: [
        { param: "Air Retention", avg: sumAir / total },
        { param: "Surface Integrity", avg: sumSurface / total },
        { param: "Structural Shape", avg: sumShape / total },
      ],
      co2Kg: divertedFromLandfill * CO2_PER_BALL_KG,
      recent: balls.slice(0, 8),
    };
  }, [balls]);

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-6xl mx-auto px-6 md:px-8 pt-8 pb-24">
        <div className="max-w-3xl mb-10">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
            Dashboard
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] mb-4">
            The platform, <span className="text-primary">in numbers.</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
            Live insights from every ball submitted through intake.
          </p>
        </div>

        {isLoading && <p className="text-muted-foreground">Loading…</p>}

        {!isLoading && !stats && (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <p className="text-muted-foreground">
              No balls submitted yet. Once balls come in through intake, insights will show up here.
            </p>
          </div>
        )}

        {stats && (
          <div className="space-y-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard label="Total balls" value={stats.total.toString()} />
              <StatCard label="Average score" value={`${stats.avgTotal.toFixed(1)} / 9`} />
              <StatCard label="Grade 1 refurbished" value={stats.gradeData[0].count.toString()} />
              <StatCard label="Est. CO₂ avoided" value={`${stats.co2Kg.toFixed(0)} kg`} />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
                <h2 className="text-lg font-bold mb-4">Grade distribution</h2>
                <ChartContainer config={{}} className="aspect-square max-h-64">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie data={stats.gradeData} dataKey="count" nameKey="grade" innerRadius={50}>
                      {stats.gradeData.map((entry) => (
                        <Cell key={entry.grade} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
                <h2 className="text-lg font-bold mb-4">Average parameter score</h2>
                <ChartContainer config={{}} className="max-h-64">
                  <BarChart data={stats.paramData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="param" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis domain={[0, 3]} tickLine={false} axisLine={false} fontSize={11} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="avg" fill="var(--color-primary)" radius={6} />
                  </BarChart>
                </ChartContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <h2 className="text-lg font-bold mb-4">Recent submissions</h2>
              <div className="space-y-3">
                {stats.recent.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between border-t border-border first:border-t-0 pt-3 first:pt-0"
                  >
                    <div>
                      <div className="font-medium">{b.source || "Unlabelled ball"}</div>
                      <div className="text-xs text-muted-foreground">{b.createdByEmail}</div>
                    </div>
                    <div className="text-sm font-mono" style={{ color: GRADE_COLORS[b.grade] }}>
                      Grade {b.grade} · {b.total}/9
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">{label}</div>
      <div className="font-display text-3xl font-extrabold text-primary">{value}</div>
    </div>
  );
}
