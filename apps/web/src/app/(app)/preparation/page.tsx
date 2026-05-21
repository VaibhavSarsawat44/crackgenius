"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Topic = { id: string; title: string; completed: boolean };

export default function PreparationPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [percent, setPercent] = useState(0);

  function load() {
    fetch("/api/preparation?exam=ssc-cgl")
      .then((r) => r.json())
      .then((d) => {
        setTopics(d.topics ?? []);
        setPercent(d.percent ?? 0);
      });
  }

  useEffect(() => { load(); }, []);

  async function toggle(topicId: string, completed: boolean) {
    await fetch("/api/preparation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId, completed }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Preparation Hub</h1>
        <p className="text-muted">SSC CGL syllabus tracker — {percent}% complete</p>
      </div>
      <Card>
        <div className="h-2 w-full rounded-full bg-slate-200">
          <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${percent}%` }} />
        </div>
      </Card>
      <div className="space-y-2">
        {topics.map((t) => (
          <Card key={t.id} className="flex items-center justify-between py-4">
            <span className={t.completed ? "line-through text-muted" : ""}>{t.title}</span>
            <Button
              size="sm"
              variant={t.completed ? "outline" : "default"}
              onClick={() => toggle(t.id, !t.completed)}
            >
              {t.completed ? "Undo" : "Done"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
