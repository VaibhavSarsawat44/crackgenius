import type { Category } from "@crackgenius/shared";

const AGE_RELAXATION: Record<Category, number> = {
  GENERAL: 0,
  OBC: 3,
  SC: 5,
  ST: 5,
  EWS: 0,
};

export function getAgeOnDate(dateOfBirth: Date, referenceDate: Date): number {
  let age = referenceDate.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = referenceDate.getMonth() - dateOfBirth.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && referenceDate.getDate() < dateOfBirth.getDate())
  ) {
    age--;
  }
  return age;
}

export function checkAge(
  dateOfBirth: Date,
  referenceDate: Date,
  minAge: number,
  maxAge: number,
  category: Category,
  pwdStatus: boolean
): { passed: boolean; age: number; effectiveMax: number; reason?: string } {
  const age = getAgeOnDate(dateOfBirth, referenceDate);
  let relaxation = AGE_RELAXATION[category] ?? 0;
  if (pwdStatus) relaxation += 10;
  const effectiveMax = maxAge + relaxation;

  if (age < minAge) {
    return {
      passed: false,
      age,
      effectiveMax,
      reason: `Age ${age} is below minimum ${minAge}`,
    };
  }
  if (age > effectiveMax) {
    return {
      passed: false,
      age,
      effectiveMax,
      reason: `Age ${age} exceeds maximum ${effectiveMax} (base ${maxAge} + relaxation ${relaxation})`,
    };
  }
  return { passed: true, age, effectiveMax };
}
