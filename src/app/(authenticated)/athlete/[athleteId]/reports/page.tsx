import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import {
  athleteProfileHref,
  backToTodayLabel,
  dashboardHref,
} from "@/components/dashboard/dashboard-nav";
import { WeeklyJobsSection } from "@/components/reports/weekly-jobs-section";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import { formatWeeklyPeriodRange, resolveWeeklyJobListRange } from "@/lib/weekly-report";

type AthleteReportsPageProps = {
  params: Promise<{ athleteId: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
};

export default async function AthleteReportsPage({
  params,
  searchParams,
}: AthleteReportsPageProps) {
  const { athleteId } = await params;
  const query = await searchParams;
  const [selectedAthlete, locale, timeZone] = await Promise.all([
    loadAccessibleAthlete(athleteId),
    getRequestLocale(),
    getRequestTimeZone(),
  ]);

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  const range = resolveWeeklyJobListRange(query, timeZone);
  const messages = getMessages(locale);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={athleteProfileHref(selectedAthlete.id)}
            className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200"
          >
            {messages.nav.profile}
          </Link>
          <Link
            href={dashboardHref(selectedAthlete.id)}
            className="hidden items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200 lg:inline-flex"
          >
            {backToTodayLabel(locale)}
          </Link>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {messages.nav.reports}
        </h1>
        <p className="mt-4 text-sm text-zinc-400 lg:mt-2">
          {formatWeeklyPeriodRange(range.from, range.to, locale)}
        </p>

        <div className="mt-6">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-[#171b22]" />}>
            <WeeklyJobsSection
              athleteId={selectedAthlete.id}
              timeZone={timeZone}
              range={{ from: range.from, to: range.to }}
            />
          </Suspense>
        </div>
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}
