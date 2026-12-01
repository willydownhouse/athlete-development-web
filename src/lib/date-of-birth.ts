/** Age when an athlete may own a profile without a required parent (self-create and last-parent leave). */
export const SELF_ATHLETE_MIN_AGE_YEARS = 18;

const dateOnlyPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseNumber(value: string): number {
  return Number.parseInt(value, 10);
}

function parseDateOnly(value: string): Date | null {
  const match = dateOnlyPattern.exec(value);

  if (!match) {
    return null;
  }

  const [, yearText, monthText, dayText] = match;

  if (!yearText || !monthText || !dayText) {
    return null;
  }

  const year = parseNumber(yearText);
  const month = parseNumber(monthText);
  const day = parseNumber(dayText);
  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function dateOnlyInputValue(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const dateOnly = value.slice(0, 10);

  return isValidDateOnly(dateOnly) ? dateOnly : "";
}

export function isValidDateOnly(value: string): boolean {
  return parseDateOnly(value) !== null;
}

export function isAtLeastAgeYears(
  dateOfBirth: string,
  minAgeYears: number,
  now = new Date(),
): boolean {
  const birthDate = parseDateOnly(dateOfBirth);

  if (!birthDate) {
    return false;
  }

  const age =
    now.getUTCFullYear() -
    birthDate.getUTCFullYear() -
    (now.getUTCMonth() < birthDate.getUTCMonth() ||
    (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() < birthDate.getUTCDate())
      ? 1
      : 0);

  return age >= minAgeYears;
}

function utcDateOnlyAsLocalDate(year: number, monthIndex: number, day: number): Date {
  const date = new Date(year, monthIndex, day);

  if (date.getFullYear() !== year || date.getMonth() !== monthIndex || date.getDate() !== day) {
    return new Date(year, monthIndex + 1, 0);
  }

  return date;
}

export function latestSelfAthleteBirthDate(now = new Date()): Date {
  return utcDateOnlyAsLocalDate(
    now.getUTCFullYear() - SELF_ATHLETE_MIN_AGE_YEARS,
    now.getUTCMonth(),
    now.getUTCDate(),
  );
}

/** A parent can act at any athlete age. An athlete caller must already be at least 18. */
function isParentOrAdultAthlete(
  relationshipToAthlete: string,
  dateOfBirth: string | null,
  now = new Date(),
): boolean {
  if (relationshipToAthlete === "parent") {
    return true;
  }

  const dateOnly = dateOnlyInputValue(dateOfBirth);
  return dateOnly.length > 0 && isAtLeastAgeYears(dateOnly, SELF_ATHLETE_MIN_AGE_YEARS, now);
}

/** A parent can start the interview at any age. An athlete caller must already be at least 18. */
export function canStartOnboardingInterview(
  relationshipToAthlete: string,
  dateOfBirth: string | null,
  now = new Date(),
): boolean {
  return isParentOrAdultAthlete(relationshipToAthlete, dateOfBirth, now);
}

export function canGenerateWeeklyReport(
  relationshipToAthlete: string,
  dateOfBirth: string | null,
  now = new Date(),
): boolean {
  return isParentOrAdultAthlete(relationshipToAthlete, dateOfBirth, now);
}

/** A parent can set any date. An athlete login can change the date only while the saved age is already at least 18. */
export function canChangeProfileDateOfBirth(
  relationshipToAthlete: string,
  savedDateOfBirth: string,
  now = new Date(),
): boolean {
  if (relationshipToAthlete === "parent") {
    return true;
  }

  return isAtLeastAgeYears(savedDateOfBirth, SELF_ATHLETE_MIN_AGE_YEARS, now);
}

export type ProfileDateOfBirthUpdate =
  | { status: "omit" }
  | { status: "include"; dateOfBirth: string }
  | { status: "error"; error: "required" | "invalid" | "underAge" };

/**
 * Omit an unchanged date so a name-only save does not resubmit it.
 * A non-parent change is allowed only when the saved date is already at least 18 and the new date stays there.
 */
export function resolveProfileDateOfBirthUpdate(input: {
  dateOfBirth: string | null;
  savedDateOfBirth: string;
  relationshipToAthlete: string;
  now?: Date;
}): ProfileDateOfBirthUpdate {
  if (input.dateOfBirth === null || input.dateOfBirth === input.savedDateOfBirth) {
    return { status: "omit" };
  }

  if (!input.dateOfBirth) {
    return { status: "error", error: "required" };
  }

  if (!isValidDateOnly(input.dateOfBirth)) {
    return { status: "error", error: "invalid" };
  }

  if (
    input.relationshipToAthlete !== "parent" &&
    (!canChangeProfileDateOfBirth(input.relationshipToAthlete, input.savedDateOfBirth, input.now) ||
      !isAtLeastAgeYears(input.dateOfBirth, SELF_ATHLETE_MIN_AGE_YEARS, input.now))
  ) {
    return { status: "error", error: "underAge" };
  }

  return { status: "include", dateOfBirth: input.dateOfBirth };
}
