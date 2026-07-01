import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export type ParamKey = "airRetention" | "surfaceIntegrity" | "structuralShape";

export type BallInput = {
  source?: string;
  notes?: string;
  airRetention: number;
  surfaceIntegrity: number;
  structuralShape: number;
  total: number;
  grade: "1" | "2" | "3";
  createdBy: string;
  createdByEmail: string;
};

export type Ball = BallInput & {
  id: string;
  createdAt: Date | null;
};

function ballsCollection() {
  return collection(db, "balls");
}

export async function addBall(input: BallInput) {
  await addDoc(ballsCollection(), { ...input, createdAt: serverTimestamp() });
}

export async function getBalls(): Promise<Ball[]> {
  const snap = await getDocs(query(ballsCollection(), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      source: data.source,
      notes: data.notes,
      airRetention: data.airRetention,
      surfaceIntegrity: data.surfaceIntegrity,
      structuralShape: data.structuralShape,
      total: data.total,
      grade: data.grade,
      createdBy: data.createdBy,
      createdByEmail: data.createdByEmail,
      createdAt: data.createdAt?.toDate?.() ?? null,
    } satisfies Ball;
  });
}

export async function updateBall(id: string, input: Partial<BallInput>) {
  await updateDoc(doc(db, "balls", id), input);
}

export async function deleteBall(id: string) {
  await deleteDoc(doc(db, "balls", id));
}

export async function bulkAddBalls(inputs: BallInput[]) {
  const batch = writeBatch(db);
  for (const input of inputs) {
    const ref = doc(ballsCollection());
    batch.set(ref, { ...input, createdAt: serverTimestamp() });
  }
  await batch.commit();
}
