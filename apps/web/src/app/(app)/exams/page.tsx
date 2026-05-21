"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { EligibilityEvaluation } from "@crackgenius/shared";

export default function ExamsPage() {
  const [results, setResults] = useState<EligibilityEvaluation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/eligibility")
      .then((r) => r.json())
      .then((d) => {
        setResults(d.results ?? []);
        setLoading(false);
      });
  }, []);

  async function recompute() {
    setLoading(true);
    const res = await fetch("/api/eligibility", { method: "POST" });
    const data = await res.json();
    if (res.ok) setResults(data.results ?? []);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Exam Eligibility Matcher</h1>
          <p className="text-muted">AI rule engine with category-wise age relaxation</p>
        </div>
        <Button onClick={recompute} disabled={loading}>Recompute & Save</Button>
      </div>

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <div className="grid gap-4">
          {results.map((r) => (
            <Card key={r.examSlug}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{r.examName}</h3>
                  <p className="text-xs text-muted">Confidence: {(r.confidence * 100).toFixed(0)}%</p>
                </div>
                <Badge variant={r.isEligible ? "success" : "danger"}>
                  {r.isEligible ? "Eligible" : "Not Eligible"}
                </Badge>
              </div>
              {r.failedRules.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-red-700">
                  {r.failedRules.map((rule) => (
                    <li key={rule.ruleId}>✗ {rule.reason ?? rule.humanText}</li>
                  ))}
                </ul>
              )}
              {r.passedRules.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-emerald-700">
                  {r.passedRules.map((rule) => (
                    <li key={rule.ruleId}>✓ {rule.humanText}</li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
