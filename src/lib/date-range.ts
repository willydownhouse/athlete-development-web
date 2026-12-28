export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLocalDateString(value: string): boolean {
  if (!LOCAL_DATE_PATTERN.test(value)) {
    return false;
  }

  try {
    parseLocalDateString(value);
    return true;
  } catch {
    return false;
  }
}

export function parseLocalDateString(value: string): Date {
  const match = LOCAL_DATE_PATTERN.exec(value);

  if (!match) {
    throw new Error(`Invalid local date string: ${value}`);
  }

  const year = Number.parseInt(match[1] ?? "", 10);
  const month = Number.parseInt(match[2] ?? "", 10);
  const day = Number.parseInt(match[3] ?? "", 10);

  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function addLocalMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1, 0, 0, 0, 0);
}

/** How many years ahead event form start/end date pickers allow selecting. */
export const EVENT_DATE_PICKER_FUTURE_YEARS = 5;

/** How many years ahead copy and event-list filter date pickers allow selecting. */
export const NEXT_YEAR_DATE_PICKER_FUTURE_YEARS = 1;

export function eventDatePickerToYear(referenceDate = new Date()): number {
  return referenceDate.getFullYear() + EVENT_DATE_PICKER_FUTURE_YEARS;
}

export function nextYearDatePickerToYear(referenceDate = new Date()): number {
  return referenceDate.getFullYear() + NEXT_YEAR_DATE_PICKER_FUTURE_YEARS;
}
