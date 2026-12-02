import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import { dashboardHref } from "@/components/dashboard/dashboard-nav";
import { HockeyStats } from "@/components/dashboard/hockey-stats";
import { HockeyStatsSection } from "@/components/dashboard/hockey-stats-section";
import { HockeyStatsGridSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { HOCKEY_SPORT_SLUG } from "@/lib/constants";
import { parseHockeyStatsPeriod } from "@/lib/hockey-stats/period";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { getRequestTimeZone } from "@/lib/time-zone-server";

type AthleteStatsPageProps = {
  params: Promise<{ athleteId: string }>;
  searchParams: Promise<{ statsPeriod?: string }>;
};

export default async function AthleteStatsPage({ params, searchParams }: AthleteStatsPageProps) {
  const { athleteId } = await params;
  const { statsPeriod } = await searchParams;

  const [selectedAthlete, timeZone, locale] = await Promise.all([
    loadAccessibleAthlete(athleteId),
    getRequestTimeZone(),
    getRequestLocale(),
  ]);
  const messages = getMessages(locale);

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  if (selectedAthlete.focusSport.slug !== HOCKEY_SPORT_SLUG) {
    redirect(dashboardHref(selectedAthlete.id));
  }

  const period = parseHockeyStatsPeriod(statsPeriod);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <BackLink desktopOnly fallbackHref={dashboardHref(selectedAthlete.id)} />

        <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {messages.stats.title}
        </h1>

        <div className="lg:mt-6">
          <HockeyStatsSection
            athleteId={selectedAthlete.id}
            sportName={selectedAthlete.focusSport.name}
            period={period}
          >
            <Suspense key={period} fallback={<HockeyStatsGridSkeleton />}>
              <HockeyStats
                athleteId={selectedAthlete.id}
                sportId={selectedAthlete.focusSportId}
                period={period}
                timeZone={timeZone}
              />
            </Suspense>
          </HockeyStatsSection>
        </div>
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="stats" />
    </>
  );
}
