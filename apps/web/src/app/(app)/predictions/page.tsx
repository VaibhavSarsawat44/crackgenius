"use client";

import { useEffect, useState } from "react";
import { EXAM_DEFINITIONS } from "@crackgenius/eligibility-engine";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PredictionsPage() {
  const [examSlug, setExamSlug] = useState("ssc-cgl");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/predictions")
      .then((r) => r.json())
      .then((d) => {
        if (d.predictions?.[0]) {
          setResult({ prediction: d.predictions[0], fromHistory: true });
        }
      });
  }, []);

  async function run() {
    setLoading(true);
    const res = await fetch("/api/predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examSlug }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setResult(data);
  }

  const prediction = result?.prediction as {
    overallChance?: number;
    stageRisks?: { prelims: number; mains: number; interview: number };
    cutoffProbability?: number;
    competitionIndex?: number;
    factors?: string[];
  } | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rejection & Selection Predictor</h1>
        <p className="text-muted">Heuristic model based on eligibility, resume & syllabus progress</p>
      </div>

      <Card className="flex flex-wrap items-end gap-4">
        <div>
          <label className="text-sm font-medium">Select Exam</label>
          <select
            value={examSlug}
            onChange={(e) => setExamSlug(e.target.value)}
            className="mt-1 flex h-10 rounded-lg border border-border px-3 text-sm"
          >
            {EXAM_DEFINITIONS.map((e) => (
              <option key={e.slug} value={e.slug}>{e.name}</option>
            ))}
          </select>
        </div>
        <Button onClick={run} disabled={loading}>{loading ? "Computing..." : "Run Prediction"}</Button>
      </Card>

      {prediction && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-sm text-muted">Overall Selection Chance</p>
            <p className="text-4xl font-bold text-accent">
              {((prediction.overallChance ?? 0) * 100).toFixed(0)}%
            </p>
          </Card>
          <Card>
            <p className="text-sm text-muted">Cut-off Probability</p>
            <p className="text-4xl font-bold">
              {((prediction.cutoffProbability ?? 0) * 100).toFixed(0)}%
            </p>
          </Card>
          <Card className="md:col-span-2">
            <p className="font-medium mb-2">Stage-wise Risk</p>
            <div className="grid grid-cols-3 gap-4 text-center text-sm">
              {(["prelims", "mains", "interview"] as const).map((s) => (
                <div key={s} className="rounded-lg bg-slate-50 p-3">
                  <p className="capitalize text-muted">{s}</p>
                  <p className="text-lg font-bold">
                    {(((prediction.stageRisks?.[s] ?? 0) * 100).toFixed(0))}%
                  </p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="md:col-span-2">
            <p className="font-medium">Factors</p>
            <ul className="mt-2 list-disc pl-5 text-sm text-muted">
              {(prediction.factors ?? []).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
