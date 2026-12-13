import type { AppLocale } from "@/lib/locale";
import { getZonedDateString } from "@/lib/time-zone";
import type { WeeklyReportJobStatus } from "@/lib/types";
import type { WeeklyReportWriteAction } from "@/lib/weekly-report";

const dateOnlyPattern = /^(\d{4})-(\d{2})-01$/;
const MONTHLY_REPORT_REGENERATION_LIMIT = 3;

export type MonthlyReportWriteJob = {
  status: WeeklyReportJobStatus;
  regenerationCount: number;
};

function parseMonthStart(value: string): Date | null {
  const match = dateOnlyPattern.exec(value);
  if (!match?.[1] || !match[2]) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = new Date(Date.UTC(year, month - 1, 1));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month) {
    return null;
  }

  return date;
}

function formatMonthStart(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}-01`;
}

export function isMonthStart(value: string): boolean {
  return parseMonthStart(value) !== null;
}

export function formatMonthTitle(monthStart: string, locale: AppLocale): string {
  const date = parseMonthStart(monthStart);
  if (!date) {
    return monthStart;
  }

  const formatted = new Intl.DateTimeFormat(locale === "fi" ? "fi-FI" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  const language = locale === "fi" ? "fi" : "en";

  return formatted.charAt(0).toLocaleUpperCase(language) + formatted.slice(1);
}

export function currentMonthStart(timeZone: string, now = new Date()): string {
  return `${getZonedDateString(timeZone, now).slice(0, 7)}-01`;
}

export function shiftMonthStart(monthStart: string, months: number): string {
  const date = parseMonthStart(monthStart);
  if (!date) {
    return monthStart;
  }

  date.setUTCMonth(date.getUTCMonth() + months);
  return formatMonthStart(date);
}

export function resolveReportsMonth(
  query: { month?: string },
  timeZone: string,
  now = new Date(),
): { monthStart: string; isDefault: boolean } {
  const current = currentMonthStart(timeZone, now);
  if (!query.month || !isMonthStart(query.month) || query.month > current) {
    return { monthStart: current, isDefault: true };
  }

  return { monthStart: query.month, isDefault: query.month === current };
}

export function resolveMonthlyReportWrite(
  job: MonthlyReportWriteJob | null,
  hasSummary: boolean,
): WeeklyReportWriteAction {
  const label = hasSummary || job?.status === "done" ? "regenerate" : "generate";

  if (!job || job.status === "skipped" || job.status === "failed") {
    return { mode: "create", label };
  }

  if (job.status === "done") {
    if (job.regenerationCount >= MONTHLY_REPORT_REGENERATION_LIMIT) {
      return { mode: "limit", label: "regenerate" };
    }

    return { mode: "regenerate", label: "regenerate" };
  }

  return { mode: "busy", label };
}
