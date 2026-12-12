import Link from "next/link";
import { redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import {
  athleteCalendarHref,
  athleteEventsHref,
  athleteReportsHref,
  athleteSettingsHref,
  dashboardHref,
} from "@/components/dashboard/dashboard-nav";
import { AthleteProfileForm } from "@/components/profile/athlete-profile-form";
import { ProfileGoalsSection } from "@/components/profile/profile-goals-section";
import { ProfileOnboardingSection } from "@/components/profile/profile-onboarding-section";
import { AthleteProfilePhoto } from "@/components/profile/athlete-profile-photo";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchAthleteGoals, fetchAthleteProfileFields } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { canGenerateWeeklyReport, dateOnlyInputValue } from "@/lib/date-of-birth";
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
  const showSettings = canGenerateWeeklyReport(
    selectedAthlete.relationshipToAthlete,
    selectedAthlete.dateOfBirth,
  );
  const calendarHref = athleteCalendarHref(selectedAthlete.id);
  const reportsHref = athleteReportsHref(selectedAthlete.id);

  return (
    <>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-24 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
        <BackLink desktopOnly fallbackHref={dashboardHref(selectedAthlete.id)} />

        <div className="flex items-center justify-between gap-3 lg:mt-4">
          <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only">
            {messages.nav.profile}
          </h1>
          <nav className="flex shrink-0 items-center gap-3 max-lg:ml-auto">
            <Link
              href={calendarHref}
              className="text-sm font-medium text-zinc-300 transition hover:text-white max-lg:hidden"
            >
              {messages.nav.calendar}
            </Link>
            <Link
              href={reportsHref}
              className="text-sm font-medium text-zinc-300 transition hover:text-white max-lg:hidden"
            >
              {messages.nav.reports}
            </Link>
            <Link
              href={athleteEventsHref(selectedAthlete.id)}
              className="text-sm font-medium text-zinc-300 transition hover:text-white max-lg:hidden"
            >
              {messages.nav.history}
            </Link>
            {showSettings ? (
              <Link
                href={athleteSettingsHref(selectedAthlete.id)}
                className="text-sm font-medium text-zinc-300 transition hover:text-white max-lg:hidden"
              >
                {messages.nav.settings}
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
            initialMedia={profileMedia}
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

        <ProfileOnboardingSection
          athleteId={selectedAthlete.id}
          relationshipToAthlete={selectedAthlete.relationshipToAthlete}
          dateOfBirth={selectedAthlete.dateOfBirth}
        />

        <ProfileActionLink
          href={athleteEventsHref(selectedAthlete.id)}
          label={messages.nav.history}
          hint={messages.profile.historyHint}
        />
        {showSettings ? (
          <ProfileActionLink
            href={athleteSettingsHref(selectedAthlete.id)}
            label={messages.nav.settings}
            hint={messages.settings.pageHint}
          />
        ) : null}
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}

function ProfileActionLink({ href, label, hint }: { href: string; label: string; hint: string }) {
  return (
    <Link
      href={href}
      className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-[#171b22] px-4 py-4 transition hover:bg-[#1c222c] sm:px-5 lg:hidden"
    >
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-1 block text-sm text-zinc-400">{hint}</span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="h-4 w-4 shrink-0 text-zinc-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="m8 5 5 5-5 5" />
      </svg>
    </Link>
  );
}
