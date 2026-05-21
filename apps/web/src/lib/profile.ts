import type { Profile, ProfileSkill, State } from "@crackgenius/database";
import type { UserProfileInput, Category, QualificationLevel } from "@crackgenius/shared";

type ProfileWithRelations = Profile & {
  skills: ProfileSkill[];
  domicileState: State | null;
};

export function profileToInput(profile: ProfileWithRelations): UserProfileInput | null {
  if (!profile.dateOfBirth) return null;

  return {
    dateOfBirth: profile.dateOfBirth,
    category: profile.category as Category,
    pwdStatus: profile.pwdStatus,
    exServiceman: profile.exServiceman,
    domicileStateCode: profile.domicileState?.code ?? "MH",
    highestQual: profile.highestQual as QualificationLevel,
    stream: profile.stream ?? undefined,
    graduationYear: profile.graduationYear ?? undefined,
    percentage: profile.percentage ? Number(profile.percentage) : undefined,
    experienceYears: Number(profile.experienceYears),
    skills: profile.skills.map((s) => s.name),
  };
}

export function calculateCompleteness(profile: Partial<ProfileWithRelations>): number {
  let score = 0;
  if (profile.dateOfBirth) score += 20;
  if (profile.category) score += 10;
  if (profile.domicileStateId) score += 10;
  if (profile.highestQual) score += 15;
  if (profile.graduationYear) score += 15;
  if (profile.percentage) score += 10;
  if (profile.skills && profile.skills.length > 0) score += 20;
  return Math.min(100, score);
}
