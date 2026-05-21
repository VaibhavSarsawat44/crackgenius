"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Entry = { id: string; examName?: string; stage?: string; reasonText?: string; createdAt: string };

export default function RejectionsPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [examName, setExamName] = useState("");
  const [stage, setStage] = useState("");
  const [reasonText, setReasonText] = useState("");

  function load() {
    fetch("/api/rejections").then((r) => r.json()).then((d) => setEntries(d.entries ?? []));
  }

  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/rejections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examName, stage, reasonText }),
    });
    setExamName("");
    setStage("");
    setReasonText("");
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rejection Diary</h1>
        <p className="text-muted">Track rejections and build your recovery pattern</p>
      </div>
      <Card>
        <form onSubmit={add} className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Exam</Label>
            <Input value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="SSC CGL" className="mt-1" />
          </div>
          <div>
            <Label>Stage</Label>
            <Input value={stage} onChange={(e) => setStage(e.target.value)} placeholder="Tier 1 / Interview" className="mt-1" />
          </div>
          <div className="md:col-span-2">
            <Label>What happened?</Label>
            <textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-border p-3 text-sm"
            />
          </div>
          <Button type="submit">Log Rejection</Button>
        </form>
      </Card>
      <div className="space-y-2">
        {entries.map((e) => (
          <Card key={e.id}>
            <p className="font-medium">{e.examName ?? "Unknown exam"} — {e.stage ?? "N/A"}</p>
            <p className="mt-1 text-sm text-muted">{e.reasonText}</p>
            <p className="mt-2 text-xs text-muted">{new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
