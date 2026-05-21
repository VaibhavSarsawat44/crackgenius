"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

type State = { code: string; name: string };
type Profile = {
  dateOfBirth?: string | null;
  category: string;
  pwdStatus: boolean;
  exServiceman: boolean;
  domicileState?: { code: string } | null;
  highestQual: string;
  stream?: string | null;
  graduationYear?: number | null;
  percentage?: number | null;
  experienceYears?: number | string | null;
  skills: { name: string }[];
  completeness: number;
};

export function ProfileForm() {
  const [states, setStates] = useState<State[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skillsText, setSkillsText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        setStates(data.states ?? []);
        if (data.profile) {
          setProfile({
            ...data.profile,
            dateOfBirth: data.profile.dateOfBirth
              ? new Date(data.profile.dateOfBirth).toISOString().split("T")[0]
              : "",
          });
          setSkillsText((data.profile.skills ?? []).map((s: { name: string }) => s.name).join(", "));
        }
      });
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    setMessage("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dateOfBirth: form.get("dateOfBirth"),
        category: form.get("category"),
        pwdStatus: form.get("pwdStatus") === "on",
        exServiceman: form.get("exServiceman") === "on",
        domicileStateCode: form.get("domicileStateCode"),
        highestQual: form.get("highestQual"),
        stream: form.get("stream"),
        graduationYear: form.get("graduationYear"),
        percentage: form.get("percentage"),
        experienceYears: form.get("experienceYears"),
        skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setProfile(data.profile);
      setMessage(`Profile saved! Completeness: ${data.profile.completeness}%`);
    } else {
      setMessage(data.error ?? "Save failed");
    }
  }

  if (!profile) {
    return <p className="text-muted">Loading profile...</p>;
  }

  return (
    <Card>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={profile.dateOfBirth ?? ""} required className="mt-1" />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <select id="category" name="category" defaultValue={profile.category} className="mt-1 flex h-10 w-full rounded-lg border border-border px-3 text-sm">
            {["GENERAL", "OBC", "SC", "ST", "EWS"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="domicileStateCode">Domicile State</Label>
          <select id="domicileStateCode" name="domicileStateCode" defaultValue={profile.domicileState?.code ?? "MH"} className="mt-1 flex h-10 w-full rounded-lg border border-border px-3 text-sm">
            {states.map((s) => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="highestQual">Highest Qualification</Label>
          <select id="highestQual" name="highestQual" defaultValue={profile.highestQual} className="mt-1 flex h-10 w-full rounded-lg border border-border px-3 text-sm">
            {["TENTH", "TWELFTH", "DIPLOMA", "GRADUATE", "POSTGRADUATE", "PHD"].map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="stream">Stream</Label>
          <Input id="stream" name="stream" defaultValue={profile.stream ?? ""} placeholder="e.g. CSE, Arts" className="mt-1" />
        </div>
        <div>
          <Label htmlFor="graduationYear">Graduation Year</Label>
          <Input id="graduationYear" name="graduationYear" type="number" defaultValue={profile.graduationYear ?? ""} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="percentage">Percentage / CGPA</Label>
          <Input id="percentage" name="percentage" type="number" step="0.01" defaultValue={profile.percentage ? Number(profile.percentage) : ""} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="experienceYears">Experience (years)</Label>
          <Input id="experienceYears" name="experienceYears" type="number" step="0.1" defaultValue={Number(profile.experienceYears ?? 0)} className="mt-1" />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="skills">Skills (comma separated)</Label>
          <Input id="skills" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="reasoning, english, engineering" className="mt-1" />
        </div>
        <div className="flex items-center gap-4 md:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="pwdStatus" defaultChecked={profile.pwdStatus} /> PwD
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="exServiceman" defaultChecked={profile.exServiceman} /> Ex-Serviceman
          </label>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Profile"}</Button>
          {message && <p className="mt-2 text-sm text-accent">{message}</p>}
        </div>
      </form>
    </Card>
  );
}
