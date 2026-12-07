import { Suspense } from "react";

import { HOCKEY_SPORT_SLUG } from "@/lib/constants";
import { canGenerateWeeklyReport } from "@/lib/date-of-birth";
import { loadAthleteAvatarUrl } from "@/lib/load-athlete-avatar-url";
import { loadDashboardEventsBundle } from "@/lib/dashboard-event-data";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import type { Athlete, EventType } from "@/lib/types";

import { athleteEventsThisWeekLabel } from "./athlete-meta";
import {
  athleteCalendarHref,
  athleteEventsHref,
  athleteProfileHref,
  athleteSettingsHref,
  athleteStatsHref,
} from "./dashboard-nav";
import { DashboardAthletePhoto } from "./dashboard-athlete-photo";
import { DashboardHeader } from "./dashboard-header";
import { DashboardInterviewCard } from "./dashboard-interview-card";
import { DashboardInteractionsProvider } from "./dashboard-interactions";
import { QuickLogSection } from "./quick-log-section";
import { StreakCard } from "./streak-card";
import { StreakCardSkeleton, TodaysEventsSkeleton } from "./dashboard-skeletons";
import { TodaysEventsCard } from "./todays-events-card";

const inlineSkeletonClassName =
  "inline-block h-4 w-36 animate-pulse rounded-lg bg-white/[0.07] align-middle";

type DashboardAthleteContentProps = {
  selectedAthlete: Athlete;
  eventTypes: EventType[];
  eventTypesError?: string | null;
};

async function DashboardWeekEventsMeta({
  athleteId,
  timeZone,
}: {
  athleteId: string;
  timeZone: string;
}) {
  const eventsBundle = await loadDashboardEventsBundle(athleteId, timeZone);

  return athleteEventsThisWeekLabel(eventsBundle.weekEvents.length, await getRequestLocale());
}

async function DashboardTodaysEventsSection({
  selectedAthlete,
  timeZone,
}: {
  selectedAthlete: Athlete;
  timeZone: string;
}) {
  const eventsBundle = await loadDashboardEventsBundle(selectedAthlete.id, timeZone);

  return (
    <TodaysEventsCard
      athleteId={selectedAthlete.id}
      events={eventsBundle.todayEvents}
      timeZone={timeZone}
      loadError={eventsBundle.error}
    />
  );
}

export async function DashboardAthleteContent({
  selectedAthlete,
  eventTypes,
  eventTypesError,
}: DashboardAthleteContentProps) {
  const [timeZone, avatarUrl, locale] = await Promise.all([
    getRequestTimeZone(),
    loadAthleteAvatarUrl(selectedAthlete.id),
    getRequestLocale(),
  ]);
  const statsHref =
    selectedAthlete.focusSport.slug === HOCKEY_SPORT_SLUG
      ? athleteStatsHref(selectedAthlete.id)
      : undefined;

  return (
    <DashboardInteractionsProvider
      key={selectedAthlete.id}
      athleteId={selectedAthlete.id}
      timeZone={timeZone}
      eventTypes={eventTypes}
      focusSportName={selectedAthlete.focusSport.name}
      eventTypesError={eventTypesError}
    >
      <DashboardHeader
        selectedAthlete={selectedAthlete}
        calendarHref={athleteCalendarHref(selectedAthlete.id)}
        statsHref={statsHref}
        historyHref={athleteEventsHref(selectedAthlete.id)}
        profileHref={athleteProfileHref(selectedAthlete.id)}
        settingsHref={
          canGenerateWeeklyReport(
            selectedAthlete.relationshipToAthlete,
            selectedAthlete.dateOfBirth,
          )
            ? athleteSettingsHref(selectedAthlete.id)
            : undefined
        }
        photo={
          <DashboardAthletePhoto
            athleteName={selectedAthlete.name}
            profileHref={athleteProfileHref(selectedAthlete.id)}
            avatarUrl={avatarUrl}
            photoAlt={getMessages(locale).profile.photoAlt(selectedAthlete.name)}
          />
        }
        eventsMeta={
          <Suspense fallback={<span aria-hidden="true" className={inlineSkeletonClassName} />}>
            <DashboardWeekEventsMeta athleteId={selectedAthlete.id} timeZone={timeZone} />
          </Suspense>
        }
      />
      <div className="mt-3 flex flex-col gap-3.5 lg:mt-6">
        <Suspense fallback={null}>
          <DashboardInterviewCard athlete={selectedAthlete} />
        </Suspense>
        <Suspense fallback={<TodaysEventsSkeleton />}>
          <DashboardTodaysEventsSection selectedAthlete={selectedAthlete} timeZone={timeZone} />
        </Suspense>
        <Suspense fallback={<StreakCardSkeleton />}>
          <StreakCard athleteId={selectedAthlete.id} timeZone={timeZone} />
        </Suspense>
        <QuickLogSection
          eventTypes={eventTypes}
          focusSportName={selectedAthlete.focusSport.name}
          eventTypesError={eventTypesError}
        />
      </div>
    </DashboardInteractionsProvider>
  );
}
