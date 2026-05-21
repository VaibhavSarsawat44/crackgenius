"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Analysis = {
  atsScore: number;
  rejectionRisk: number | string;
  formattingIssues: string[];
  grammarIssues: string[];
  missingSkills: string[];
  suggestions: string[];
  hrPerception?: string;
};

export default function ResumePage() {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/resumes")
      .then((r) => r.json())
      .then((d) => {
        const latest = d.resumes?.[0];
        if (latest?.analyses?.[0]) {
          const a = latest.analyses[0];
          setAnalysis({
            atsScore: a.atsScore,
            rejectionRisk: Number(a.rejectionRisk),
            formattingIssues: a.formattingIssues,
            grammarIssues: a.grammarIssues,
            missingSkills: a.missingSkills,
            suggestions: a.suggestions,
            hrPerception: a.hrPerception,
          });
        }
      });
  }, []);

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData();
    fd.append("text", text);
    const res = await fetch("/api/resumes", { method: "POST", body: fd });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setAnalysis(data.analysis);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Resume Lab</h1>
        <p className="text-muted">ATS score, rejection risk, missing skills & HR perception</p>
      </div>

      <Card>
        <form onSubmit={analyze} className="space-y-4">
          <div>
            <Label htmlFor="resume">Paste resume text (.txt recommended for PDF)</Label>
            <textarea
              id="resume"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              className="mt-1 w-full rounded-lg border border-border p-3 text-sm"
              placeholder="Education, Experience, Skills..."
            />
          </div>
          <Button type="submit" disabled={loading || text.length < 50}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </Button>
        </form>
      </Card>

      {analysis && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-sm text-muted">ATS Score</p>
            <p className="text-4xl font-bold text-primary">{analysis.atsScore}/100</p>
          </Card>
          <Card>
            <p className="text-sm text-muted">Rejection Risk</p>
            <p className="text-4xl font-bold text-amber-600">
              {(Number(analysis.rejectionRisk) * 100).toFixed(0)}%
            </p>
          </Card>
          <Card className="md:col-span-2">
            <p className="font-medium">HR Perception</p>
            <p className="mt-2 text-sm">{analysis.hrPerception}</p>
          </Card>
          {[
            ["Formatting", analysis.formattingIssues],
            ["Grammar", analysis.grammarIssues],
            ["Missing Skills", analysis.missingSkills],
            ["Suggestions", analysis.suggestions],
          ].map(([title, items]) => (
            <Card key={title as string}>
              <p className="font-medium">{title}</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-muted">
                {(items as string[]).length ? (items as string[]).map((i) => <li key={i}>{i}</li>) : <li>None</li>}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
