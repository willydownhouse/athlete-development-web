import Link from "next/link";
import { redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { athleteProfileHref, onboardingInterviewHref } from "@/components/dashboard/dashboard-nav";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { fetchAthleteOnboardingSummary } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { canStartOnboardingInterview } from "@/lib/date-of-birth";
import type { AppLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { formatZonedShortDate, formatZonedTime } from "@/lib/time-zone";
import { getRequestTimeZone } from "@/lib/time-zone-server";

type AthleteOnboardingPageProps = {
  params: Promise<{ athleteId: string }>;
};

function formatSummaryUpdatedAt(iso: string, timeZone: string, locale: AppLocale): string | null {
  const updatedAt = new Date(iso);
  if (Number.isNaN(updatedAt.getTime())) {
    return null;
  }

  const date = formatZonedShortDate(timeZone, updatedAt, new Date(), locale);
  return `${date} ${formatZonedTime(timeZone, updatedAt)}`;
}

export default async function AthleteOnboardingPage({ params }: AthleteOnboardingPageProps) {
  const { athleteId } = await params;
  const [token, locale, timeZone, selectedAthlete] = await Promise.all([
    getAuthBearerToken(),
    getRequestLocale(),
    getRequestTimeZone(),
    loadAccessibleAthlete(athleteId),
  ]);
  const messages = getMessages(locale);

  if (!token) {
    redirect("/");
  }

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  const summary = await fetchAthleteOnboardingSummary(token, selectedAthlete.id);
  const canStart = canStartOnboardingInterview(
    selectedAthlete.relationshipToAthlete,
    selectedAthlete.dateOfBirth,
  );

  const updatedAtLabel = summary
    ? formatSummaryUpdatedAt(summary.updatedAt, timeZone, locale)
    : null;

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
      <Link
        href={athleteProfileHref(selectedAthlete.id)}
        className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200 max-lg:hidden"
      >
        {messages.nav.profile}
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
        {messages.nav.onboarding}
      </h1>

      <section className="rounded-2xl bg-[#171b22] px-4 py-5 sm:px-5 lg:mt-6">
        {summary && updatedAtLabel ? (
          <time dateTime={summary.updatedAt} className="block text-xs text-zinc-500">
            {messages.profile.summaryUpdated(updatedAtLabel)}
          </time>
        ) : null}
        {summary ? (
          <p
            className={`whitespace-pre-wrap text-sm leading-6 text-zinc-300${
              updatedAtLabel ? " mt-3" : ""
            }`}
          >
            {summary.text}
          </p>
        ) : (
          <>
            <p className="text-sm leading-6 text-zinc-300">
              {messages.dashboard.interviewPendingBody(selectedAthlete.name)}
            </p>
            {canStart ? null : (
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                {messages.profile.interviewParentOnly}
              </p>
            )}
          </>
        )}
      </section>
      {canStart ? (
        <Link
          href={onboardingInterviewHref(selectedAthlete.id)}
          className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#b7d7ec] px-4 py-3 text-sm font-medium text-[#1a2430] transition hover:bg-[#c5dff0] lg:w-auto lg:self-start lg:px-5"
        >
          {summary ? messages.profile.updateInterview : messages.profile.startInterview}
        </Link>
      ) : null}
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </div>
  );
}
