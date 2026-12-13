import { notFound, redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import { athleteReportsHref } from "@/components/dashboard/dashboard-nav";
import { MonthlyReportWriteForm } from "@/components/reports/monthly-report-write-form";
import { WEEKLY_JOB_STATUS_CHIP } from "@/components/reports/weekly-job-status";
import { MobileHeaderDetail } from "@/components/mobile-header-detail";
import { ReportPageCard } from "@/components/reports/report-page-card";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchMonthlyJobAndSummary } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { canGenerateWeeklyReport } from "@/lib/date-of-birth";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { formatMonthTitle, isMonthStart, resolveMonthlyReportWrite } from "@/lib/monthly-report";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import { formatWeeklyPeriodRange } from "@/lib/weekly-report";

export const maxDuration = 240;

type MonthlyReportPageProps = {
  params: Promise<{ athleteId: string; monthStart: string }>;
};

export default async function MonthlyReportPage({ params }: MonthlyReportPageProps) {
  const { athleteId, monthStart } = await params;
  if (!isMonthStart(monthStart)) {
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
  const reportsHref = athleteReportsHref(selectedAthlete.id, monthStart);
  let result;

  try {
    result = await fetchMonthlyJobAndSummary(token, selectedAthlete.id, monthStart, timeZone);
  } catch {
    return (
      <>
        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
          <BackLink fallbackHref={reportsHref} />
          <MobileHeaderDetail date={null} status={null} />
          <p className="mt-6 rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300">
            {messages.actions.loadReports}
          </p>
        </div>
        <AthleteSectionBottomNav athlete={selectedAthlete} current="reports" />
      </>
    );
  }

  const job = result.job;
  const periodStart = result.periodStart;
  const periodEnd = result.periodEnd;
  const detail = job?.reason ?? job?.error;
  const canWrite =
    result.canCreate &&
    canGenerateWeeklyReport(selectedAthlete.relationshipToAthlete, selectedAthlete.dateOfBirth);
  const summary = result.summary;

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <BackLink fallbackHref={reportsHref} />

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {formatMonthTitle(monthStart, locale)}
        </h1>
        <MobileHeaderDetail
          date={formatWeeklyPeriodRange(periodStart, periodEnd, locale)}
          status={job?.status ?? null}
        />
        <div
          className={`mt-4 flex flex-wrap items-center gap-2 lg:mt-2 ${detail ? "" : "max-lg:hidden"}`}
        >
          <p className="text-xs tracking-wide text-zinc-500 max-lg:hidden">
            {formatWeeklyPeriodRange(periodStart, periodEnd, locale)}
          </p>
          {job ? (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium max-lg:hidden ${WEEKLY_JOB_STATUS_CHIP[job.status]}`}
            >
              {messages.reports.status[job.status]}
            </span>
          ) : null}
          {detail ? <p className="text-sm text-zinc-400">{detail}</p> : null}
        </div>

        {canWrite ? (
          <MonthlyReportWriteForm
            athleteId={selectedAthlete.id}
            monthStart={monthStart}
            write={resolveMonthlyReportWrite(job, Boolean(summary))}
            emptyLabel={messages.reports.noMonthReport}
          >
            {summary ? <ReportPageCard summary={summary} locale={locale} /> : null}
          </MonthlyReportWriteForm>
        ) : summary ? (
          <div className="mt-6">
            <ReportPageCard summary={summary} locale={locale} />
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 text-sm text-zinc-400">
            {result.reason === "notEnoughWeeks"
              ? messages.reports.monthReason.notEnoughWeeks(
                  Math.ceil(result.weeks.length / 2),
                  result.weeks.length,
                )
              : result.reason
                ? messages.reports.monthReason[result.reason]
                : messages.reports.noMonthReport}
          </p>
        )}
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="reports" />
    </>
  );
}
