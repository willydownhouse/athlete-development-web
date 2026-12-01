import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import {
  athleteReportsHref,
  backToTodayLabel,
  dashboardHref,
} from "@/components/dashboard/dashboard-nav";
import { WEEKLY_JOB_STATUS_CHIP } from "@/components/reports/weekly-job-status";
import { WeeklyReportCard } from "@/components/reports/weekly-report-card";
import { WeeklyReportWriteForm } from "@/components/reports/weekly-report-write-form";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchAthleteGoals, fetchWeeklyJobAndSummary } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { canGenerateWeeklyReport } from "@/lib/date-of-birth";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import {
  addMondayWeeks,
  formatWeeklyPeriodRange,
  isCompletedWeeklyWeek,
  isMondayDate,
  resolveWeeklyReportWrite,
} from "@/lib/weekly-report";

export const maxDuration = 240;

type WeeklyReportPageProps = {
  params: Promise<{ athleteId: string; weekStart: string }>;
};

export default async function WeeklyReportPage({ params }: WeeklyReportPageProps) {
  const { athleteId, weekStart } = await params;
  if (!isMondayDate(weekStart)) {
    notFound();
  }

  const token = await getAuthBearerToken();
  if (!token) {
    redirect("/");
  }

  const [selectedAthlete, locale, timeZone] = await Promise.all([
    loadAccessibleAthlete(athleteId),
    getRequestLocale(),
    getRequestTimeZone(),
  ]);

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  const messages = getMessages(locale);
  let result;
  let goals;
  try {
    [result, goals] = await Promise.all([
      fetchWeeklyJobAndSummary(token, selectedAthlete.id, weekStart),
      fetchAthleteGoals(token, selectedAthlete.id),
    ]);
  } catch {
    return (
      <>
        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
          <Link
            href={athleteReportsHref(selectedAthlete.id)}
            className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200"
          >
            {messages.nav.backToReports}
          </Link>
          <p className="mt-6 rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300">
            {messages.actions.loadReports}
          </p>
        </div>
        <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
      </>
    );
  }
  const periodStart = result.job?.periodStart ?? result.summary?.periodStart ?? weekStart;
  const periodEnd =
    result.job?.periodEnd ?? result.summary?.periodEnd ?? addMondayWeeks(weekStart, 1);
  const detail = result.job?.reason ?? result.job?.error;
  const weekEnded = isCompletedWeeklyWeek(weekStart, timeZone);
  const canWrite =
    weekEnded &&
    canGenerateWeeklyReport(selectedAthlete.relationshipToAthlete, selectedAthlete.dateOfBirth);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={athleteReportsHref(selectedAthlete.id)}
            className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200"
          >
            {messages.nav.backToReports}
          </Link>
          <Link
            href={dashboardHref(selectedAthlete.id)}
            className="hidden items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200 lg:inline-flex"
          >
            {backToTodayLabel(locale)}
          </Link>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {messages.profile.weeklyReport}
        </h1>
        {result.summary ? null : (
          <p className="mt-4 text-lg font-semibold tracking-tight text-white lg:mt-2">
            {formatWeeklyPeriodRange(periodStart, periodEnd, locale)}
          </p>
        )}

        {result.job ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${WEEKLY_JOB_STATUS_CHIP[result.job.status]}`}
            >
              {messages.reports.status[result.job.status]}
            </span>
            {detail ? <p className="text-sm text-zinc-400">{detail}</p> : null}
          </div>
        ) : null}

        {canWrite ? (
          <WeeklyReportWriteForm
            athleteId={selectedAthlete.id}
            weekStart={weekStart}
            write={resolveWeeklyReportWrite(result.job, Boolean(result.summary))}
            emptyLabel={messages.reports.noReport}
          >
            {result.summary ? (
              <WeeklyReportCard summary={result.summary} goals={goals} locale={locale} />
            ) : null}
          </WeeklyReportWriteForm>
        ) : result.summary ? (
          <div className="mt-6">
            <WeeklyReportCard summary={result.summary} goals={goals} locale={locale} />
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 text-sm text-zinc-400">
            {weekEnded ? messages.reports.noReport : messages.reports.weekNotEnded}
          </p>
        )}
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}
