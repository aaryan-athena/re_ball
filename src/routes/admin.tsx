import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { RequireAdmin } from "@/components/require-auth";
import { SiteNav } from "@/components/site-nav";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import {
  bulkAddBalls,
  deleteBall,
  getBalls,
  updateBall,
  type Ball,
  type BallInput,
} from "@/lib/balls";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — RePlay Ball" }],
  }),
  component: () => (
    <RequireAdmin>
      <Admin />
    </RequireAdmin>
  ),
});

const GRADE_COLORS: Record<string, string> = {
  "1": "var(--color-grade-a)",
  "2": "var(--color-grade-b)",
  "3": "var(--color-grade-c)",
};

function gradeFor(total: number): "1" | "2" | "3" {
  if (total >= 8) return "1";
  if (total >= 5) return "2";
  return "3";
}

type BulkRow = {
  key: number;
  source: string;
  notes: string;
  airRetention: number | null;
  surfaceIntegrity: number | null;
  structuralShape: number | null;
};

function emptyRow(key: number): BulkRow {
  return {
    key,
    source: "",
    notes: "",
    airRetention: null,
    surfaceIntegrity: null,
    structuralShape: null,
  };
}

function Admin() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: balls, isLoading } = useQuery({ queryKey: ["balls"], queryFn: getBalls });
  const [editing, setEditing] = useState<Ball | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkRows, setBulkRows] = useState<BulkRow[]>([emptyRow(0)]);
  const nextRowKey = useRef(1);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["balls"] });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBall(id),
    onSuccess: () => {
      toast.success("Ball deleted");
      invalidate();
    },
    onError: () => toast.error("Could not delete ball"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<BallInput> }) => updateBall(id, input),
    onSuccess: () => {
      toast.success("Ball updated");
      setEditing(null);
      invalidate();
    },
    onError: () => toast.error("Could not update ball"),
  });

  const addBulkRow = () => {
    setBulkRows((rows) => [...rows, emptyRow(nextRowKey.current++)]);
  };

  const removeBulkRow = (key: number) => {
    setBulkRows((rows) => (rows.length === 1 ? rows : rows.filter((r) => r.key !== key)));
  };

  const updateBulkRow = (key: number, patch: Partial<BulkRow>) => {
    setBulkRows((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const bulkRowsScored = bulkRows.every(
    (r) => r.airRetention !== null && r.surfaceIntegrity !== null && r.structuralShape !== null,
  );

  const handleBulkSubmit = async () => {
    if (!bulkRowsScored) {
      toast.error("Score all three parameters on every row.");
      return;
    }
    setBulkSubmitting(true);
    try {
      const inputs: BallInput[] = bulkRows.map((row) => {
        const air = row.airRetention as number;
        const surface = row.surfaceIntegrity as number;
        const shape = row.structuralShape as number;
        const total = air + surface + shape;
        return {
          source: row.source.trim() || undefined,
          notes: row.notes.trim() || undefined,
          airRetention: air,
          surfaceIntegrity: surface,
          structuralShape: shape,
          total,
          grade: gradeFor(total),
          createdBy: user?.uid ?? "admin-bulk-import",
          createdByEmail: user?.email ?? "bulk-import",
        };
      });
      await bulkAddBalls(inputs);
      toast.success(`Imported ${inputs.length} ball(s).`);
      setBulkRows([emptyRow(nextRowKey.current++)]);
      setBulkOpen(false);
      invalidate();
    } catch {
      toast.error("Bulk import failed.");
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <SiteNav />

      <main className="max-w-6xl mx-auto px-6 md:px-8 pt-8 pb-24">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary mb-6 font-semibold">
              Admin
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] mb-4">
              Manage <span className="text-primary">balls.</span>
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              View, edit, remove, or bulk-import ball records across the platform.
            </p>
          </div>
          <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
            <DialogTrigger asChild>
              <Button size="lg">Bulk add</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Bulk add balls</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Score each row 1–3 on all three parameters, then import them all at once.
              </p>
              <div className="space-y-4">
                {bulkRows.map((row, i) => (
                  <div key={row.key} className="rounded-2xl border border-border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-muted-foreground">Row {i + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeBulkRow(row.key)}
                        disabled={bulkRows.length === 1}
                      >
                        Remove
                      </Button>
                    </div>
                    <label className="block">
                      <span className="block text-xs font-medium mb-1.5">Source (optional)</span>
                      <input
                        value={row.source}
                        onChange={(e) => updateBulkRow(row.key, { source: e.target.value })}
                        maxLength={80}
                        placeholder="e.g. Local academy donation"
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary transition"
                      />
                    </label>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {(
                        [
                          {
                            label: "Air Retention",
                            key: "airRetention" as const,
                            value: row.airRetention,
                          },
                          {
                            label: "Surface Integrity",
                            key: "surfaceIntegrity" as const,
                            value: row.surfaceIntegrity,
                          },
                          {
                            label: "Structural Shape",
                            key: "structuralShape" as const,
                            value: row.structuralShape,
                          },
                        ] as const
                      ).map((p) => (
                        <div key={p.key}>
                          <span className="block text-xs font-medium mb-1.5">{p.label}</span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[1, 2, 3].map((v) => (
                              <button
                                key={v}
                                type="button"
                                onClick={() => updateBulkRow(row.key, { [p.key]: v })}
                                className={`rounded-lg border px-2 py-1.5 text-sm font-mono transition ${
                                  p.value === v
                                    ? "border-primary bg-primary/10 text-primary"
                                    : "border-border bg-background"
                                }`}
                              >
                                {v}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="block">
                      <span className="block text-xs font-medium mb-1.5">Notes (optional)</span>
                      <input
                        value={row.notes}
                        onChange={(e) => updateBulkRow(row.key, { notes: e.target.value })}
                        maxLength={500}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-primary transition"
                      />
                    </label>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={addBulkRow} className="w-fit">
                + Add row
              </Button>
              <DialogFooter>
                <Button onClick={handleBulkSubmit} disabled={bulkSubmitting || !bulkRowsScored}>
                  {bulkSubmitting
                    ? "Importing…"
                    : `Import ${bulkRows.length} ball${bulkRows.length === 1 ? "" : "s"}`}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading && <p className="text-muted-foreground">Loading…</p>}

        {!isLoading && (
          <div className="rounded-3xl border border-border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>Air</TableHead>
                  <TableHead>Surface</TableHead>
                  <TableHead>Shape</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Submitted by</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(balls ?? []).map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.source || "—"}</TableCell>
                    <TableCell>{b.airRetention}</TableCell>
                    <TableCell>{b.surfaceIntegrity}</TableCell>
                    <TableCell>{b.structuralShape}</TableCell>
                    <TableCell className="font-mono">{b.total}/9</TableCell>
                    <TableCell>
                      <Badge style={{ background: GRADE_COLORS[b.grade], color: "white" }}>
                        Grade {b.grade}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {b.createdByEmail}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setEditing(b)}>
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this ball?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This can&apos;t be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteMutation.mutate(b.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
                {(balls ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-10">
                      No balls yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </main>

      {editing && (
        <EditBallDialog
          ball={editing}
          onClose={() => setEditing(null)}
          onSave={(input) => updateMutation.mutate({ id: editing.id, input })}
          saving={updateMutation.isPending}
        />
      )}
    </div>
  );
}

function EditBallDialog({
  ball,
  onClose,
  onSave,
  saving,
}: {
  ball: Ball;
  onClose: () => void;
  onSave: (input: Partial<BallInput>) => void;
  saving: boolean;
}) {
  const [source, setSource] = useState(ball.source ?? "");
  const [notes, setNotes] = useState(ball.notes ?? "");
  const [air, setAir] = useState(ball.airRetention);
  const [surface, setSurface] = useState(ball.surfaceIntegrity);
  const [shape, setShape] = useState(ball.structuralShape);

  const handleSave = () => {
    const total = air + surface + shape;
    onSave({
      source: source || undefined,
      notes: notes || undefined,
      airRetention: air,
      surfaceIntegrity: surface,
      structuralShape: shape,
      total,
      grade: gradeFor(total),
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit ball</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <label className="block">
            <span className="block text-sm font-medium mb-2">Source</span>
            <input
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
            />
          </label>
          {[
            { label: "Air Retention", value: air, set: setAir },
            { label: "Surface Integrity", value: surface, set: setSurface },
            { label: "Structural Shape", value: shape, set: setShape },
          ].map((p) => (
            <div key={p.label}>
              <span className="block text-sm font-medium mb-2">{p.label}</span>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => p.set(v)}
                    className={`rounded-xl border px-3 py-2 text-sm font-mono transition ${
                      p.value === v
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <label className="block">
            <span className="block text-sm font-medium mb-2">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition resize-none"
            />
          </label>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
