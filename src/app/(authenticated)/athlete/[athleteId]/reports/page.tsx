import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { athleteProfileHref } from "@/components/dashboard/dashboard-nav";
import { MonthlyJobsSection } from "@/components/reports/monthly-jobs-section";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { resolveReportsMonth } from "@/lib/monthly-report";
import { getRequestTimeZone } from "@/lib/time-zone-server";

type AthleteReportsPageProps = {
  params: Promise<{ athleteId: string }>;
  searchParams: Promise<{ month?: string }>;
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

  const month = resolveReportsMonth(query, timeZone);
  const messages = getMessages(locale);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <Link
          href={athleteProfileHref(selectedAthlete.id)}
          className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200 max-lg:hidden"
        >
          {messages.nav.profile}
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {messages.nav.reports}
        </h1>

        <Suspense
          fallback={<div className="h-40 animate-pulse rounded-2xl bg-[#171b22] lg:mt-6" />}
        >
          <MonthlyJobsSection
            athleteId={selectedAthlete.id}
            timeZone={timeZone}
            monthStart={month.monthStart}
          />
        </Suspense>
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="reports" topBorder />
    </>
  );
}
