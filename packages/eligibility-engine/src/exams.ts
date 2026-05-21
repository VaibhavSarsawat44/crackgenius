import type { UserProfileInput, EligibilityEvaluation } from "@crackgenius/shared";
import { qualMeetsMinimum } from "@crackgenius/shared";
import { checkAge } from "./age";

export interface ExamDefinition {
  slug: string;
  name: string;
  category: string;
  referenceDate: Date;
  minAge: number;
  maxAge: number;
  minQual: UserProfileInput["highestQual"];
  requiredSkills?: string[];
  nationalityIndia?: boolean;
}

export const EXAM_DEFINITIONS: ExamDefinition[] = [
  {
    slug: "ssc-cgl",
    name: "SSC CGL",
    category: "SSC",
    referenceDate: new Date("2026-08-01"),
    minAge: 18,
    maxAge: 32,
    minQual: "GRADUATE",
  },
  {
    slug: "ibps-po",
    name: "IBPS PO",
    category: "BANKING",
    referenceDate: new Date("2026-08-01"),
    minAge: 20,
    maxAge: 30,
    minQual: "GRADUATE",
    requiredSkills: ["reasoning", "english", "quantitative aptitude"],
  },
  {
    slug: "rrb-ntpc",
    name: "RRB NTPC",
    category: "RAILWAY",
    referenceDate: new Date("2026-07-01"),
    minAge: 18,
    maxAge: 33,
    minQual: "TWELFTH",
  },
  {
    slug: "upsc-cds",
    name: "UPSC CDS",
    category: "UPSC",
    referenceDate: new Date("2026-07-01"),
    minAge: 20,
    maxAge: 24,
    minQual: "GRADUATE",
  },
  {
    slug: "gate",
    name: "GATE",
    category: "PSU",
    referenceDate: new Date("2026-02-01"),
    minAge: 18,
    maxAge: 35,
    minQual: "GRADUATE",
    requiredSkills: ["engineering"],
  },
  {
    slug: "ssc-chsl",
    name: "SSC CHSL",
    category: "SSC",
    referenceDate: new Date("2026-08-01"),
    minAge: 18,
    maxAge: 27,
    minQual: "TWELFTH",
  },
  {
    slug: "ibps-clerk",
    name: "IBPS Clerk",
    category: "BANKING",
    referenceDate: new Date("2026-08-01"),
    minAge: 20,
    maxAge: 28,
    minQual: "GRADUATE",
  },
  {
    slug: "ssc-mts",
    name: "SSC MTS",
    category: "SSC",
    referenceDate: new Date("2026-08-01"),
    minAge: 18,
    maxAge: 25,
    minQual: "TENTH",
  },
];

export function evaluateExam(
  exam: ExamDefinition,
  profile: UserProfileInput
): EligibilityEvaluation {
  const passedRules: EligibilityEvaluation["passedRules"] = [];
  const failedRules: EligibilityEvaluation["failedRules"] = [];

  const ageCheck = checkAge(
    profile.dateOfBirth,
    exam.referenceDate,
    exam.minAge,
    exam.maxAge,
    profile.category,
    profile.pwdStatus
  );

  const ageRule = {
    ruleId: `${exam.slug}-age`,
    ruleType: "AGE",
    passed: ageCheck.passed,
    humanText: `Age ${exam.minAge}–${ageCheck.effectiveMax} years as on ${exam.referenceDate.toLocaleDateString("en-IN")}`,
    reason: ageCheck.reason,
  };

  if (ageCheck.passed) passedRules.push(ageRule);
  else failedRules.push(ageRule);

  const qualPassed = qualMeetsMinimum(profile.highestQual, exam.minQual);
  const qualRule = {
    ruleId: `${exam.slug}-education`,
    ruleType: "EDUCATION",
    passed: qualPassed,
    humanText: `Minimum qualification: ${exam.minQual}`,
    reason: qualPassed
      ? undefined
      : `Your qualification ${profile.highestQual} does not meet ${exam.minQual}`,
  };

  if (qualPassed) passedRules.push(qualRule);
  else failedRules.push(qualRule);

  if (exam.requiredSkills?.length) {
    const userSkillsLower = profile.skills.map((s) => s.toLowerCase());
    const missing = exam.requiredSkills.filter(
      (s) => !userSkillsLower.some((us) => us.includes(s.toLowerCase()))
    );
    const skillsPassed = missing.length === 0;
    const skillsRule = {
      ruleId: `${exam.slug}-skills`,
      ruleType: "SKILLS",
      passed: skillsPassed,
      humanText: `Recommended skills: ${exam.requiredSkills.join(", ")}`,
      reason: skillsPassed
        ? undefined
        : `Missing skills: ${missing.join(", ")}`,
    };
    if (skillsPassed) passedRules.push(skillsRule);
    else failedRules.push(skillsRule);
  }

  const isEligible = failedRules.length === 0;
  const completeness =
    (profile.percentage ? 1 : 0) +
    (profile.graduationYear ? 1 : 0) +
    (profile.skills.length > 0 ? 1 : 0);
  const confidence = Math.min(
    0.95,
    isEligible ? 0.75 + completeness * 0.05 : 0.85
  );

  return {
    examSlug: exam.slug,
    examName: exam.name,
    isEligible,
    confidence,
    passedRules,
    failedRules,
  };
}

export function evaluateAllExams(
  profile: UserProfileInput
): EligibilityEvaluation[] {
  return EXAM_DEFINITIONS.map((exam) => evaluateExam(exam, profile)).sort(
    (a, b) => {
      if (a.isEligible !== b.isEligible) return a.isEligible ? -1 : 1;
      return b.confidence - a.confidence;
    }
  );
}
