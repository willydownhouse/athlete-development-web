import { getISOWeek } from "date-fns";

import { type AppLocale } from "@/lib/locale";
import { getZonedDateString, getZonedWeekRange } from "@/lib/time-zone";
import type { WeeklyReportJob } from "@/lib/types";

const dateOnlyPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

/** UI page size. The API allows a Monday window of at most 26 weeks. */
export const WEEKLY_JOB_LIST_MAX_WEEKS = 12;

export type WeeklyJobListRange = {
  from: string;
  to: string;
};

function parseDateOnlyUtc(value: string): Date | null {
  const match = dateOnlyPattern.exec(value);
  if (!match?.[1] || !match[2] || !match[3]) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatDateOnlyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isMondayDate(value: string): boolean {
  const date = parseDateOnlyUtc(value);
  return date !== null && date.getUTCDay() === 1;
}

export function addMondayWeeks(monday: string, weeks: number): string {
  const date = parseDateOnlyUtc(monday);
  if (!date) {
    return monday;
  }

  date.setUTCDate(date.getUTCDate() + weeks * 7);
  return formatDateOnlyUtc(date);
}

export function inclusivePeriodEnd(periodEnd: string): string {
  const date = parseDateOnlyUtc(periodEnd);
  if (!date) {
    return periodEnd;
  }

  date.setUTCDate(date.getUTCDate() - 1);
  return formatDateOnlyUtc(date);
}

export function isoWeekFromMonday(monday: string): number | null {
  const date = parseDateOnlyUtc(monday);
  if (!date) {
    return null;
  }

  return getISOWeek(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

const ENGLISH_SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
] as const;

const RANGE_SEPARATOR = "\u2009\u2013\u2009";

function utcDateParts(date: Date) {
  return {
    day: date.getUTCDate(),
    month: date.getUTCMonth(),
    year: date.getUTCFullYear(),
  };
}

function formatEnglishPeriodRange(start: Date, end: Date): string {
  const from = utcDateParts(start);
  const to = utcDateParts(end);
  const fromMonth = ENGLISH_SHORT_MONTHS[from.month];
  const toMonth = ENGLISH_SHORT_MONTHS[to.month];

  if (from.year === to.year && from.month === to.month) {
    return `${from.day}${RANGE_SEPARATOR}${to.day} ${toMonth} ${to.year}`;
  }

  if (from.year === to.year) {
    return `${from.day} ${fromMonth}${RANGE_SEPARATOR}${to.day} ${toMonth} ${to.year}`;
  }

  return `${from.day} ${fromMonth} ${from.year}${RANGE_SEPARATOR}${to.day} ${toMonth} ${to.year}`;
}

function formatFinnishPeriodRange(start: Date, end: Date): string {
  const from = utcDateParts(start);
  const to = utcDateParts(end);
  const fromMonth = from.month + 1;
  const toMonth = to.month + 1;

  if (from.year === to.year && from.month === to.month) {
    return `${from.day}.\u2013${to.day}.${toMonth}.${to.year}`;
  }

  if (from.year === to.year) {
    return `${from.day}.${fromMonth}.\u2013${to.day}.${toMonth}.${to.year}`;
  }

  return `${from.day}.${fromMonth}.${from.year}\u2013${to.day}.${toMonth}.${to.year}`;
}

export function formatWeeklyPeriodRange(
  periodStart: string,
  periodEnd: string,
  locale: AppLocale,
): string {
  const start = parseDateOnlyUtc(periodStart);
  const end = parseDateOnlyUtc(inclusivePeriodEnd(periodEnd));
  if (!start || !end) {
    return `${periodStart} – ${periodEnd}`;
  }

  return locale === "fi"
    ? formatFinnishPeriodRange(start, end)
    : formatEnglishPeriodRange(start, end);
}

export function defaultWeeklyJobListRange(timeZone: string, now = new Date()): WeeklyJobListRange {
  const week = getZonedWeekRange(timeZone, now);
  const monday = week.days[0];
  if (!monday) {
    throw new Error("Expected a Monday in the local week");
  }

  const fromMonday = getZonedDateString(timeZone, monday);
  const to = addMondayWeeks(fromMonday, 1);

  return {
    from: addMondayWeeks(to, -WEEKLY_JOB_LIST_MAX_WEEKS),
    to,
  };
}

export function shiftWeeklyJobListRange(
  range: WeeklyJobListRange,
  weeks: number,
): WeeklyJobListRange {
  return {
    from: addMondayWeeks(range.from, weeks),
    to: addMondayWeeks(range.to, weeks),
  };
}

export function mondaysInWeeklyJobListRange(range: WeeklyJobListRange): string[] {
  const mondays: string[] = [];
  let monday = range.from;

  while (monday < range.to) {
    mondays.push(monday);
    const next = addMondayWeeks(monday, 1);
    if (next <= monday) {
      break;
    }
    monday = next;
  }

  mondays.reverse();
  return mondays;
}

export type WeeklyIndexRow = {
  weekStart: string;
  periodEnd: string;
  job: WeeklyReportJob | null;
};

export function weeklyIndexRows(
  range: WeeklyJobListRange,
  jobs: WeeklyReportJob[],
): WeeklyIndexRow[] {
  const jobsByWeekStart = new Map(jobs.map((job) => [job.periodStart, job]));

  return mondaysInWeeklyJobListRange(range).map((weekStart) => {
    const job = jobsByWeekStart.get(weekStart) ?? null;
    return {
      weekStart,
      periodEnd: job?.periodEnd ?? addMondayWeeks(weekStart, 1),
      job,
    };
  });
}

export function resolveWeeklyJobListRange(
  query: { from?: string; to?: string },
  timeZone: string,
  now = new Date(),
): WeeklyJobListRange & { isDefault: boolean } {
  const fallback = defaultWeeklyJobListRange(timeZone, now);
  if (!query.from || !query.to || !isMondayDate(query.from) || !isMondayDate(query.to)) {
    return { ...fallback, isDefault: true };
  }

  const fromDate = parseDateOnlyUtc(query.from);
  const toDate = parseDateOnlyUtc(query.to);
  if (!fromDate || !toDate) {
    return { ...fallback, isDefault: true };
  }

  const days = (toDate.getTime() - fromDate.getTime()) / (24 * 60 * 60 * 1000);
  if (days <= 0 || days > WEEKLY_JOB_LIST_MAX_WEEKS * 7) {
    return { ...fallback, isDefault: true };
  }

  return {
    from: query.from,
    to: query.to,
    isDefault: query.from === fallback.from && query.to === fallback.to,
  };
}

const WEEKLY_REPORT_REGENERATION_LIMIT = 3;

export type WeeklyReportWriteAction = {
  mode: "create" | "regenerate" | "busy" | "limit";
  label: "generate" | "regenerate";
};

export function isCompletedWeeklyWeek(
  weekStart: string,
  timeZone: string,
  now = new Date(),
): boolean {
  if (!isMondayDate(weekStart)) {
    return false;
  }

  const week = getZonedWeekRange(timeZone, now);
  const monday = week.days[0];
  if (!monday) {
    return false;
  }

  return weekStart < getZonedDateString(timeZone, monday);
}

export function resolveWeeklyReportWrite(
  job: WeeklyReportJob | null,
  hasSummary: boolean,
): WeeklyReportWriteAction {
  const label = hasSummary || job?.status === "done" ? "regenerate" : "generate";

  if (!job || job.status === "skipped" || job.status === "failed") {
    return { mode: "create", label };
  }

  if (job.status === "done") {
    if (job.regenerationCount >= WEEKLY_REPORT_REGENERATION_LIMIT) {
      return { mode: "limit", label: "regenerate" };
    }

    return { mode: "regenerate", label: "regenerate" };
  }

  return { mode: "busy", label };
}
