import Link from "next/link";
import { redirect } from "next/navigation";

import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import { BackLink } from "@/components/dashboard/back-link";
import { athleteProfileHref, dashboardHref } from "@/components/dashboard/dashboard-nav";
import { SummarySettingsForm } from "@/components/summary-settings/summary-settings-form";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { ApiError, fetchAthleteSummarySettings } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { canGenerateWeeklyReport } from "@/lib/date-of-birth";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { FINLAND_TIME_ZONE } from "@/lib/time-zone";

type SummarySettingsPageProps = {
  params: Promise<{ athleteId: string }>;
};

export default async function SummarySettingsPage({ params }: SummarySettingsPageProps) {
  const { athleteId } = await params;
  const [selectedAthlete, locale, token] = await Promise.all([
    loadAccessibleAthlete(athleteId),
    getRequestLocale(),
    getAuthBearerToken(),
  ]);
  const messages = getMessages(locale);

  if (!selectedAthlete || !token) {
    redirect("/dashboard");
  }

  if (
    !canGenerateWeeklyReport(selectedAthlete.relationshipToAthlete, selectedAthlete.dateOfBirth)
  ) {
    redirect(dashboardHref(selectedAthlete.id));
  }

  let settings;
  try {
    settings = await fetchAthleteSummarySettings(token, selectedAthlete.id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
      redirect(dashboardHref(selectedAthlete.id));
    }

    throw error;
  }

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
          <BackLink desktopOnly fallbackHref={dashboardHref(selectedAthlete.id)} />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
          {messages.summarySettings.title}
        </h1>
        <p className="mt-4 text-sm text-zinc-400 lg:mt-2">{messages.summarySettings.pageHint}</p>

        <div className="mt-6">
          <SummarySettingsForm
            athleteId={selectedAthlete.id}
            settings={settings}
            timeZone={settings.timeZone ?? FINLAND_TIME_ZONE}
            timeZones={
              settings.timeZone && settings.timeZone !== FINLAND_TIME_ZONE
                ? [settings.timeZone, FINLAND_TIME_ZONE]
                : [FINLAND_TIME_ZONE]
            }
          />
        </div>
      </div>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </>
  );
}
