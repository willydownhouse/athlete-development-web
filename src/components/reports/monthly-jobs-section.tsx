import Link from "next/link";
import { redirect } from "next/navigation";

import {
  athleteMonthlyReportHref,
  athleteReportsHref,
  athleteWeeklyReportHref,
} from "@/components/dashboard/dashboard-nav";
import {
  WEEKLY_JOB_NONE_CHIP,
  WEEKLY_JOB_STATUS_CHIP,
} from "@/components/reports/weekly-job-status";
import { fetchMonthlySummaryMonths } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import type { AppLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { currentMonthStart, formatMonthTitle, shiftMonthStart } from "@/lib/monthly-report";
import type {
  MonthlySummaryListItem,
  MonthlySummaryListWeek,
  MonthlyWeekReadiness,
} from "@/lib/types";
import { formatWeeklyPeriodRange, isoWeekFromMonday } from "@/lib/weekly-report";

type MonthlyJobsSectionProps = {
  athleteId: string;
  timeZone: string;
  monthStart: string;
};

export async function MonthlyJobsSection({
  athleteId,
  timeZone,
  monthStart,
}: MonthlyJobsSectionProps) {
  const token = await getAuthBearerToken();
  if (!token) {
    redirect("/");
  }

  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  let months;

  try {
    months = await fetchMonthlySummaryMonths(
      token,
      athleteId,
      monthStart,
      shiftMonthStart(monthStart, 1),
      timeZone,
    );
  } catch {
    return (
      <p className="rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300 lg:mt-6">
        {messages.actions.loadReports}
      </p>
    );
  }

  const month = months[0];
  if (!month) {
    return <p className="text-sm text-zinc-400 lg:mt-6">{messages.reports.empty}</p>;
  }

  const current = currentMonthStart(timeZone);
  const previous = shiftMonthStart(month.monthStart, -1);
  const next = shiftMonthStart(month.monthStart, 1);
  const canGoNext = month.monthStart < current;
  const weeks = [...month.weeks].reverse();

  function pager() {
    return (
      <MonthPager
        athleteId={athleteId}
        previous={previous}
        next={next}
        canGoNext={canGoNext}
        isCurrentNext={next === current}
        previousLabel={messages.reports.previousMonth}
        nextLabel={messages.reports.nextMonth}
      />
    );
  }

  return (
    <div>
      <div className="mb-6 hidden lg:mt-6 lg:block">{pager()}</div>
      <div className="space-y-3">
        <MonthRow athleteId={athleteId} month={month} locale={locale} />
        <ul className="overflow-hidden rounded-2xl bg-[#171b22]">
          {weeks.map((week) => (
            <li key={week.weekStart} className="border-b border-white/5 last:border-b-0">
              <WeekRow athleteId={athleteId} week={week} locale={locale} />
            </li>
          ))}
        </ul>
      </div>
      <div className="fixed inset-x-0 z-20 border-t border-white/5 bg-[#0b0d10]/95 px-4 py-3 backdrop-blur bottom-[calc(4rem+max(0.5rem,env(safe-area-inset-bottom)))] sm:px-6 lg:hidden">
        <div className="mx-auto w-full max-w-md">{pager()}</div>
      </div>
    </div>
  );
}

function MonthPager({
  athleteId,
  previous,
  next,
  canGoNext,
  isCurrentNext,
  previousLabel,
  nextLabel,
}: {
  athleteId: string;
  previous: string;
  next: string;
  canGoNext: boolean;
  isCurrentNext: boolean;
  previousLabel: string;
  nextLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Link
        href={athleteReportsHref(athleteId, previous)}
        className="text-sm font-medium text-zinc-300 transition hover:text-white"
      >
        {previousLabel}
      </Link>
      {canGoNext ? (
        <Link
          href={athleteReportsHref(athleteId, isCurrentNext ? undefined : next)}
          className="text-sm font-medium text-zinc-300 transition hover:text-white"
        >
          {nextLabel}
        </Link>
      ) : (
        <span className="text-sm text-zinc-600">{nextLabel}</span>
      )}
    </div>
  );
}

function MonthRow({
  athleteId,
  month,
  locale,
}: {
  athleteId: string;
  month: MonthlySummaryListItem;
  locale: AppLocale;
}) {
  const messages = getMessages(locale);
  const status = month.job?.status ?? "none";
  const chipClass = month.job ? WEEKLY_JOB_STATUS_CHIP[month.job.status] : WEEKLY_JOB_NONE_CHIP;
  const detail = month.job?.reason ?? month.job?.error;

  return (
    <div className="overflow-hidden rounded-2xl bg-[#171b22]">
      <Link
        href={athleteMonthlyReportHref(athleteId, month.monthStart)}
        className="flex items-start justify-between gap-3 px-4 py-3.5 transition hover:bg-white/[0.03] sm:px-5"
      >
        <span className="min-w-0">
          <span className="block text-sm font-medium text-white">
            {formatMonthTitle(month.monthStart, locale)}
          </span>
          <span className="mt-0.5 block text-xs tracking-wide text-zinc-500">
            {formatWeeklyPeriodRange(month.periodStart, month.periodEnd, locale)}
          </span>
          {detail ? <span className="mt-1 block text-xs text-zinc-400">{detail}</span> : null}
        </span>
        <span
          className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${chipClass}`}
        >
          {messages.reports.status[status]}
        </span>
      </Link>
    </div>
  );
}

function readinessLabel(
  readiness: MonthlyWeekReadiness,
  labels: { noEvents: string; missing: string; notEnded: string },
): string | null {
  if (readiness === "done") {
    return null;
  }

  return labels[readiness];
}

function WeekRow({
  athleteId,
  week,
  locale,
}: {
  athleteId: string;
  week: MonthlySummaryListWeek;
  locale: AppLocale;
}) {
  const messages = getMessages(locale);
  const status = week.jobStatus ?? "none";
  const chipClass = week.jobStatus ? WEEKLY_JOB_STATUS_CHIP[week.jobStatus] : WEEKLY_JOB_NONE_CHIP;
  const isoWeek = isoWeekFromMonday(week.weekStart);
  const dates = formatWeeklyPeriodRange(week.weekStart, week.weekEnd, locale);
  const readiness = readinessLabel(week.readiness, messages.reports.readiness);

  return (
    <Link
      href={athleteWeeklyReportHref(athleteId, week.weekStart)}
      className="flex items-start justify-between gap-3 px-4 py-3.5 transition hover:bg-white/[0.03] sm:px-5"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-white">
          {isoWeek === null ? dates : messages.reports.week(isoWeek)}
        </span>
        {isoWeek === null ? null : (
          <span className="mt-0.5 block text-xs tracking-wide text-zinc-500">{dates}</span>
        )}
        {readiness ? <span className="mt-1 block text-xs text-zinc-500">{readiness}</span> : null}
        {week.jobReason && week.readiness !== "noEvents" ? (
          <span className="mt-1 block text-xs text-zinc-400">{week.jobReason}</span>
        ) : null}
      </span>
      <span
        className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${chipClass}`}
      >
        {messages.reports.status[status]}
      </span>
    </Link>
  );
}
