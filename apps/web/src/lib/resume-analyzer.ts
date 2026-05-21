import type { ResumeAnalysisResult } from "@crackgenius/shared";

const GOV_KEYWORDS = [
  "education",
  "experience",
  "skills",
  "objective",
  "declaration",
  "percentage",
  "university",
  "graduation",
];

export function analyzeResumeText(
  text: string,
  targetSkills: string[] = []
): ResumeAnalysisResult {
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const lines = text.split("\n").filter((l) => l.trim());

  const formattingIssues: string[] = [];
  const grammarIssues: string[] = [];
  const suggestions: string[] = [];

  if (words.length < 150) {
    formattingIssues.push("Resume is too short (under 150 words)");
  }
  if (words.length > 900) {
    formattingIssues.push("Resume may be too long for government forms");
  }
  if (!/@/.test(text) && !/\b\d{10}\b/.test(text)) {
    formattingIssues.push("Missing clear contact email or phone");
  }

  const missingSections = GOV_KEYWORDS.filter(
    (k) => !lower.includes(k)
  );
  if (missingSections.length > 0) {
    formattingIssues.push(
      `Consider adding sections: ${missingSections.slice(0, 3).join(", ")}`
    );
  }

  const bulletLines = lines.filter((l) => /^[\-\•\*]/.test(l.trim()));
  if (bulletLines.length < 3) {
    suggestions.push("Use bullet points for experience and achievements");
  }

  if (!/\d+%|\d+\.\d+|\d{2,}/.test(text)) {
    suggestions.push("Add quantified results (marks %, ranks, years)");
  }

  const repeatedWords = findRepeatedWords(lower);
  if (repeatedWords.length > 0) {
    grammarIssues.push(`Overused words: ${repeatedWords.join(", ")}`);
  }

  const userSkillsLower = targetSkills.map((s) => s.toLowerCase());
  const missingSkills = userSkillsLower.filter(
    (s) => !lower.includes(s.split(" ")[0])
  );

  let atsScore = 50;
  atsScore += Math.min(20, Math.floor(words.length / 30));
  atsScore += missingSections.length === 0 ? 15 : 5;
  atsScore += bulletLines.length >= 3 ? 10 : 0;
  atsScore -= formattingIssues.length * 5;
  atsScore = Math.max(10, Math.min(98, atsScore));

  const rejectionRisk = Math.max(
    0.05,
    Math.min(
      0.92,
      (formattingIssues.length * 0.12 +
        missingSkills.length * 0.08 +
        (atsScore < 60 ? 0.25 : 0)) /
        1.2
    )
  );

  let hrPerception = "Average — meets basic structure.";
  if (atsScore >= 80) hrPerception = "Strong — clear, structured, government-friendly.";
  else if (atsScore < 55) hrPerception = "Weak — may be filtered in initial screening.";

  return {
    atsScore,
    rejectionRisk: Math.round(rejectionRisk * 100) / 100,
    formattingIssues,
    grammarIssues,
    missingSkills,
    suggestions,
    hrPerception,
  };
}

function findRepeatedWords(text: string): string[] {
  const stop = new Set(["the", "and", "for", "with", "from", "that", "this", "have"]);
  const counts = new Map<string, number>();
  for (const w of text.split(/\W+/)) {
    if (w.length < 5 || stop.has(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, c]) => c > 6)
    .map(([w]) => w)
    .slice(0, 3);
}
