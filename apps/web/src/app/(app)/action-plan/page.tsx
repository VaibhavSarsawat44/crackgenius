"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Action = {
  type: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
};

export default function ActionPlanPage() {
  const [actions, setActions] = useState<Action[]>([]);

  useEffect(() => {
    fetch("/api/recommendations")
      .then((r) => r.json())
      .then((d) => setActions(d.actionPlan ?? []));
  }, []);

  const variant = (p: string) =>
    p === "high" ? "danger" : p === "medium" ? "warning" : ("default" as const);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Action Plan</h1>
        <p className="text-muted">Personalized next steps based on profile, eligibility & resume</p>
      </div>
      <div className="space-y-3">
        {actions.map((a, i) => (
          <Card key={i} className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs uppercase text-muted">{a.type}</p>
              <h3 className="font-semibold">{a.title}</h3>
              <p className="mt-1 text-sm text-muted">{a.description}</p>
            </div>
            <Badge variant={variant(a.priority)}>{a.priority}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
