import Link from "next/link";
import { redirect } from "next/navigation";

import { AthleteNavLink, AthleteNavLinkList } from "@/components/athlete-nav-link-list";
import { ageGroupFromDateOfBirth } from "@/components/dashboard/athlete-meta";
import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import {
  athleteCalendarHref,
  athleteEventsHref,
  athleteReportsHref,
  athleteSettingsHref,
  dashboardHref,
  onboardingInterviewHref,
} from "@/components/dashboard/dashboard-nav";
import { AthleteProfileForm } from "@/components/profile/athlete-profile-form";
import { ProfileGoalsSection } from "@/components/profile/profile-goals-section";
import { AthleteProfilePhoto } from "@/components/profile/athlete-profile-photo";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import {
  fetchAthleteGoals,
  fetchAthleteOnboardingSummary,
  fetchAthleteProfileFields,
} from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import {
  canGenerateWeeklyReport,
  canStartOnboardingInterview,
  dateOnlyInputValue,
} from "@/lib/date-of-birth";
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

  const [profileMedia, profileFields, goals, onboardingSummary] = await Promise.all([
    loadAthleteProfileMedia(token, selectedAthlete.id),
    fetchAthleteProfileFields(token, selectedAthlete.id, locale),
    fetchAthleteGoals(token, selectedAthlete.id),
    fetchAthleteOnboardingSummary(token, selectedAthlete.id),
  ]);
  const messages = getMessages(locale);

  const dateOfBirth = dateOnlyInputValue(selectedAthlete.dateOfBirth);
  const showSettings = canGenerateWeeklyReport(
    selectedAthlete.relationshipToAthlete,
    selectedAthlete.dateOfBirth,
  );
  const showOnboarding =
    onboardingSummary !== null ||
    canStartOnboardingInterview(selectedAthlete.relationshipToAthlete, selectedAthlete.dateOfBirth);
  const calendarHref = athleteCalendarHref(selectedAthlete.id);
  const reportsHref = athleteReportsHref(selectedAthlete.id);
  const ageGroup = ageGroupFromDateOfBirth(selectedAthlete.dateOfBirth);
  const headerMeta = [selectedAthlete.focusSport.name, ageGroup].filter(Boolean).join(" · ");

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-24 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <BackLink desktopOnly fallbackHref={dashboardHref(selectedAthlete.id)} />

        <header className="lg:mt-4">
          <div className="flex items-center gap-3">
            <AthleteProfilePhoto
              athleteId={selectedAthlete.id}
              athleteName={selectedAthlete.name}
              initialMedia={profileMedia}
            />
            <h1 className="min-w-0 truncate text-3xl font-semibold tracking-tight text-white">
              {selectedAthlete.name}
            </h1>
          </div>
          <div className="mt-1 flex items-center justify-between gap-3 text-sm text-zinc-400">
            <p className="min-w-0 truncate">{headerMeta}</p>
            <nav className="hidden shrink-0 items-center gap-3 lg:flex">
              <Link
                href={calendarHref}
                className="text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                {messages.nav.calendar}
              </Link>
              <Link
                href={reportsHref}
                className="text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                {messages.nav.reports}
              </Link>
              <Link
                href={athleteEventsHref(selectedAthlete.id)}
                className="text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                {messages.nav.history}
              </Link>
              {showSettings ? (
                <Link
                  href={athleteSettingsHref(selectedAthlete.id)}
                  className="text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  {messages.nav.settings}
                </Link>
              ) : null}
            </nav>
          </div>
        </header>

        <AthleteProfileForm
          athleteId={selectedAthlete.id}
          name={selectedAthlete.name}
          dateOfBirth={dateOfBirth}
          focusSportName={selectedAthlete.focusSport.name}
          relationshipToAthlete={selectedAthlete.relationshipToAthlete}
          profileFields={profileFields}
        />

        <ProfileGoalsSection athleteId={selectedAthlete.id} goals={goals} />

        <AthleteNavLinkList className={showOnboarding ? undefined : "lg:hidden"}>
          {showOnboarding ? (
            <AthleteNavLink
              href={onboardingInterviewHref(selectedAthlete.id)}
              label={messages.profile.onboarding}
              hint={messages.profile.onboardingHint}
              icon="onboarding"
            />
          ) : null}
          <AthleteNavLink
            href={athleteEventsHref(selectedAthlete.id)}
            label={messages.nav.history}
            hint={messages.profile.historyHint}
            icon="history"
            className="lg:hidden"
          />
          {showSettings ? (
            <AthleteNavLink
              href={athleteSettingsHref(selectedAthlete.id)}
              label={messages.nav.settings}
              hint={messages.profile.settingsHint}
              icon="settings"
              className="lg:hidden"
            />
          ) : null}
        </AthleteNavLinkList>
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}
