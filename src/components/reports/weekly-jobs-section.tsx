import Link from "next/link";
import { redirect } from "next/navigation";

import { athleteReportsHref, athleteWeeklyReportHref } from "@/components/dashboard/dashboard-nav";
import {
  WEEKLY_JOB_NONE_CHIP,
  WEEKLY_JOB_STATUS_CHIP,
} from "@/components/reports/weekly-job-status";
import { fetchWeeklyJobs } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import type { AppLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import type { WeeklyReportJob } from "@/lib/types";
import {
  defaultWeeklyJobListRange,
  formatWeeklyPeriodRange,
  isoWeekFromMonday,
  shiftWeeklyJobListRange,
  WEEKLY_JOB_LIST_MAX_WEEKS,
  weeklyIndexRows,
  type WeeklyIndexRow,
  type WeeklyJobListRange,
} from "@/lib/weekly-report";

type WeeklyJobsSectionProps = {
  athleteId: string;
  timeZone: string;
  range: WeeklyJobListRange;
};

export async function WeeklyJobsSection({ athleteId, timeZone, range }: WeeklyJobsSectionProps) {
  const token = await getAuthBearerToken();
  if (!token) {
    redirect("/");
  }

  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  let jobs: WeeklyReportJob[];

  try {
    jobs = await fetchWeeklyJobs(token, athleteId, range.from, range.to);
  } catch {
    return (
      <p className="rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300">
        {messages.actions.loadReports}
      </p>
    );
  }

  const latest = defaultWeeklyJobListRange(timeZone);
  const previous = shiftWeeklyJobListRange(range, -WEEKLY_JOB_LIST_MAX_WEEKS);
  const next = shiftWeeklyJobListRange(range, WEEKLY_JOB_LIST_MAX_WEEKS);
  const canGoNext = range.to < latest.to;
  const weeks = weeklyIndexRows(range, jobs);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={athleteReportsHref(athleteId, previous)}
          className="text-sm font-medium text-zinc-300 transition hover:text-white"
        >
          {messages.reports.previousWindow}
        </Link>
        {canGoNext ? (
          <Link
            href={athleteReportsHref(athleteId, isDefaultNext(next, latest) ? undefined : next)}
            className="text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            {messages.reports.nextWindow}
          </Link>
        ) : (
          <span className="text-sm text-zinc-600">{messages.reports.nextWindow}</span>
        )}
      </div>

      {weeks.length === 0 ? (
        <p className="rounded-2xl bg-[#171b22] px-4 py-5 text-sm text-zinc-400">
          {messages.reports.empty}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-[#171b22]">
          {weeks.map((week) => (
            <li key={week.weekStart} className="border-b border-white/5 last:border-b-0">
              <WeekRow athleteId={athleteId} week={week} locale={locale} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function isDefaultNext(next: WeeklyJobListRange, latest: WeeklyJobListRange): boolean {
  return next.from === latest.from && next.to === latest.to;
}

function WeekRow({
  athleteId,
  week,
  locale,
}: {
  athleteId: string;
  week: WeeklyIndexRow;
  locale: AppLocale;
}) {
  const messages = getMessages(locale);
  const detail = week.job?.reason ?? week.job?.error;
  const status = week.job?.status ?? "none";
  const chipClass = week.job ? WEEKLY_JOB_STATUS_CHIP[week.job.status] : WEEKLY_JOB_NONE_CHIP;
  const isoWeek = isoWeekFromMonday(week.weekStart);
  const dates = formatWeeklyPeriodRange(week.weekStart, week.periodEnd, locale);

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
        {detail ? <span className="mt-1 block text-xs text-zinc-400">{detail}</span> : null}
      </span>
      <span
        className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${chipClass}`}
      >
        {messages.reports.status[status]}
      </span>
    </Link>
  );
}
