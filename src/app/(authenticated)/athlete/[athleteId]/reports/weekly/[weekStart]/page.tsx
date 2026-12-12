import { notFound, redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import { dashboardHref, weeklyReportTitle } from "@/components/dashboard/dashboard-nav";
import { WEEKLY_JOB_STATUS_CHIP } from "@/components/reports/weekly-job-status";
import { MobileHeaderDetail } from "@/components/mobile-header-detail";
import { ReportPageCard } from "@/components/reports/report-page-card";
import { WeeklyReportWriteForm } from "@/components/reports/weekly-report-write-form";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchWeeklyJobAndSummary } from "@/lib/api";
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
  try {
    result = await fetchWeeklyJobAndSummary(token, selectedAthlete.id, weekStart);
  } catch {
    return (
      <>
        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
          <BackLink fallbackHref={dashboardHref(selectedAthlete.id)} />
          <MobileHeaderDetail date={null} status={null} />
          <p className="mt-6 rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300">
            {messages.actions.loadReports}
          </p>
        </div>
        <AthleteSectionBottomNav athlete={selectedAthlete} current="reports" />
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
        <BackLink fallbackHref={dashboardHref(selectedAthlete.id)} />

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {weeklyReportTitle(weekStart, locale)}
        </h1>
        <MobileHeaderDetail
          date={formatWeeklyPeriodRange(periodStart, periodEnd, locale)}
          status={result.job?.status ?? null}
        />
        <div
          className={`mt-4 flex flex-wrap items-center gap-2 lg:mt-2 ${detail ? "" : "max-lg:hidden"}`}
        >
          <p className="text-xs tracking-wide text-zinc-500 max-lg:hidden">
            {formatWeeklyPeriodRange(periodStart, periodEnd, locale)}
          </p>
          {result.job ? (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium max-lg:hidden ${WEEKLY_JOB_STATUS_CHIP[result.job.status]}`}
            >
              {messages.reports.status[result.job.status]}
            </span>
          ) : null}
          {detail ? <p className="text-sm text-zinc-400">{detail}</p> : null}
        </div>

        {canWrite ? (
          <WeeklyReportWriteForm
            athleteId={selectedAthlete.id}
            weekStart={weekStart}
            write={resolveWeeklyReportWrite(result.job, Boolean(result.summary))}
            emptyLabel={messages.reports.noReport}
          >
            {result.summary ? <ReportPageCard summary={result.summary} locale={locale} /> : null}
          </WeeklyReportWriteForm>
        ) : result.summary ? (
          <div className="mt-6">
            <ReportPageCard summary={result.summary} locale={locale} />
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 text-sm text-zinc-400">
            {weekEnded ? messages.reports.noReport : messages.reports.weekNotEnded}
          </p>
        )}
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="reports" />
    </>
  );
}
