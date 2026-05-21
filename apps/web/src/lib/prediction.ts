import type { PredictionResult } from "@crackgenius/shared";
import type { EligibilityEvaluation } from "@crackgenius/shared";

export function computePrediction(
  eligibility: EligibilityEvaluation,
  atsScore: number,
  syllabusProgress: number,
  experienceYears: number
): PredictionResult {
  if (!eligibility.isEligible) {
    return {
      overallChance: 0.08,
      stageRisks: { prelims: 0.9, mains: 0.95, interview: 0.98 },
      cutoffProbability: 0.1,
      competitionIndex: 0.85,
      factors: [
        "Not currently eligible — fix failed rules first",
        ...eligibility.failedRules.map((r) => r.reason ?? r.humanText),
      ],
    };
  }

  const resumeFactor = atsScore / 100;
  const syllabusFactor = syllabusProgress / 100;
  const expBonus = Math.min(0.1, experienceYears * 0.02);

  const overallChance = Math.min(
    0.88,
    Math.max(
      0.15,
      0.25 +
        resumeFactor * 0.25 +
        syllabusFactor * 0.35 +
        eligibility.confidence * 0.15 +
        expBonus
    )
  );

  const competitionMap: Record<string, number> = {
    "ssc-cgl": 0.82,
    "ibps-po": 0.78,
    "rrb-ntpc": 0.7,
    "upsc-cds": 0.9,
    gate: 0.75,
    "ssc-chsl": 0.65,
    "ibps-clerk": 0.68,
    "ssc-mts": 0.55,
  };

  const competitionIndex =
    competitionMap[eligibility.examSlug] ?? 0.7;

  return {
    overallChance: Math.round(overallChance * 100) / 100,
    stageRisks: {
      prelims: Math.round((1 - overallChance * 0.6) * 100) / 100,
      mains: Math.round((1 - overallChance * 0.75) * 100) / 100,
      interview: Math.round((1 - overallChance * 0.85) * 100) / 100,
    },
    cutoffProbability: Math.round((overallChance * 0.7 + syllabusFactor * 0.2) * 100) / 100,
    competitionIndex,
    factors: [
      `Eligibility confidence: ${(eligibility.confidence * 100).toFixed(0)}%`,
      `Resume ATS score: ${atsScore}`,
      `Syllabus completion: ${syllabusProgress}%`,
      `Competition index: ${(competitionIndex * 100).toFixed(0)}% (high = tougher)`,
    ],
  };
}
