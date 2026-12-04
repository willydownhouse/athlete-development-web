import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { athleteInitials } from "@/components/dashboard/athlete-meta";
import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import {
  athleteAccessHref,
  athleteCalendarHref,
  athleteEventsHref,
  athleteStatsHref,
  dashboardHref,
} from "@/components/dashboard/dashboard-nav";
import { AthleteProfileForm } from "@/components/profile/athlete-profile-form";
import { ProfileGoalsSection } from "@/components/profile/profile-goals-section";
import { ProfileOnboardingSection } from "@/components/profile/profile-onboarding-section";
import {
  ProfileWeeklyReportSection,
  ProfileWeeklyReportSkeleton,
} from "@/components/profile/profile-weekly-report-section";
import { AthleteProfilePhoto } from "@/components/profile/athlete-profile-photo";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchAthleteGoals, fetchAthleteProfileFields } from "@/lib/api";
import { isParentRelationship } from "@/lib/athlete-access-display";
import { getAuthBearerToken } from "@/lib/auth-token";
import { HOCKEY_SPORT_SLUG } from "@/lib/constants";
import { dateOnlyInputValue } from "@/lib/date-of-birth";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { loadAthleteProfileMedia } from "@/lib/load-athlete-profile-media";

type AthleteProfilePageProps = {
  params: Promise<{ athleteId: string }>;
};

export default async function AthleteProfilePage({ params }: AthleteProfilePageProps) {
  const { athleteId } = await params;
  const [token, locale, selectedAthlete] = await Promise.all([
    getAuthBearerToken(),
    getRequestLocale(),
    loadAccessibleAthlete(athleteId),
  ]);

  if (!token) {
    redirect("/");
  }

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  const [profileMedia, profileFields, goals] = await Promise.all([
    loadAthleteProfileMedia(token, selectedAthlete.id),
    fetchAthleteProfileFields(token, selectedAthlete.id, locale),
    fetchAthleteGoals(token, selectedAthlete.id),
  ]);
  const messages = getMessages(locale);

  const dateOfBirth = dateOnlyInputValue(selectedAthlete.dateOfBirth);
  const showAccess = isParentRelationship(selectedAthlete.relationshipToAthlete);
  const accessHref = showAccess ? athleteAccessHref(selectedAthlete.id) : undefined;
  const statsHref =
    selectedAthlete.focusSport.slug === HOCKEY_SPORT_SLUG
      ? athleteStatsHref(selectedAthlete.id)
      : undefined;
  const calendarHref = athleteCalendarHref(selectedAthlete.id);
  const historyHref = athleteEventsHref(selectedAthlete.id);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-24 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <BackLink desktopOnly fallbackHref={dashboardHref(selectedAthlete.id)} />

        <div className="flex items-center justify-between gap-3 lg:mt-4">
          <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only">
            {messages.nav.profile}
          </h1>
          <nav className="hidden shrink-0 items-center gap-3 lg:flex">
            {statsHref ? (
              <Link
                href={statsHref}
                className="text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                {messages.nav.stats}
              </Link>
            ) : null}
            <Link
              href={calendarHref}
              className="text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              {messages.nav.calendar}
            </Link>
            <Link
              href={historyHref}
              className="text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              {messages.nav.history}
            </Link>
            {accessHref ? (
              <Link
                href={accessHref}
                className="text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                {messages.nav.access}
              </Link>
            ) : null}
          </nav>
        </div>

        <section className="relative grid lg:mt-6 lg:flex lg:items-start lg:gap-8 lg:rounded-2xl lg:bg-[#171b22] lg:px-5 lg:py-5">
          <div
            aria-hidden="true"
            className="col-start-1 row-start-2 row-span-2 rounded-2xl bg-[#171b22] lg:hidden"
          />
          <AthleteProfilePhoto
            athleteId={selectedAthlete.id}
            athleteName={selectedAthlete.name}
            initials={athleteInitials(selectedAthlete.name)}
            initialMedia={profileMedia}
            mobileLeading={
              accessHref ? (
                <Link
                  href={accessHref}
                  className="text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  {messages.nav.access}
                </Link>
              ) : null
            }
          />

          <div className="col-start-1 row-start-3 mt-6 min-w-0 flex-1 px-4 pb-5 sm:px-5 lg:mt-0 lg:p-0 lg:pr-12">
            <AthleteProfileForm
              athleteId={selectedAthlete.id}
              name={selectedAthlete.name}
              dateOfBirth={dateOfBirth}
              focusSportName={selectedAthlete.focusSport.name}
              relationshipToAthlete={selectedAthlete.relationshipToAthlete}
              profileFields={profileFields}
            />
          </div>
        </section>

        <ProfileGoalsSection athleteId={selectedAthlete.id} goals={goals} />

        <Suspense fallback={<ProfileWeeklyReportSkeleton />}>
          <ProfileWeeklyReportSection athleteId={selectedAthlete.id} />
        </Suspense>

        <ProfileOnboardingSection
          athleteId={selectedAthlete.id}
          relationshipToAthlete={selectedAthlete.relationshipToAthlete}
          dateOfBirth={selectedAthlete.dateOfBirth}
        />
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}
