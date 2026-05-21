export type Category = "GENERAL" | "OBC" | "SC" | "ST" | "EWS";

export type QualificationLevel =
  | "TENTH"
  | "TWELFTH"
  | "DIPLOMA"
  | "GRADUATE"
  | "POSTGRADUATE"
  | "PHD";

export type ExamCategory =
  | "SSC"
  | "UPSC"
  | "BANKING"
  | "RAILWAY"
  | "DEFENCE"
  | "TEACHING"
  | "PSU"
  | "STATE";

export interface UserProfileInput {
  dateOfBirth: Date;
  category: Category;
  pwdStatus: boolean;
  exServiceman: boolean;
  domicileStateCode: string;
  highestQual: QualificationLevel;
  stream?: string;
  graduationYear?: number;
  percentage?: number;
  experienceYears: number;
  skills: string[];
}

export interface EligibilityRuleResult {
  ruleId: string;
  ruleType: string;
  passed: boolean;
  humanText: string;
  reason?: string;
}

export interface EligibilityEvaluation {
  examSlug: string;
  examName: string;
  isEligible: boolean;
  confidence: number;
  passedRules: EligibilityRuleResult[];
  failedRules: EligibilityRuleResult[];
}

export interface ResumeAnalysisResult {
  atsScore: number;
  rejectionRisk: number;
  formattingIssues: string[];
  grammarIssues: string[];
  missingSkills: string[];
  suggestions: string[];
  hrPerception: string;
}

export interface PredictionResult {
  overallChance: number;
  stageRisks: { prelims: number; mains: number; interview: number };
  cutoffProbability: number;
  competitionIndex: number;
  factors: string[];
}

export const QUAL_ORDER: QualificationLevel[] = [
  "TENTH",
  "TWELFTH",
  "DIPLOMA",
  "GRADUATE",
  "POSTGRADUATE",
  "PHD",
];

export function qualMeetsMinimum(
  user: QualificationLevel,
  required: QualificationLevel
): boolean {
  return QUAL_ORDER.indexOf(user) >= QUAL_ORDER.indexOf(required);
}
