import Link from "next/link";
import { redirect } from "next/navigation";

import { AthleteNavLink, AthleteNavLinkList } from "@/components/athlete-nav-link-list";
import { AthleteSectionBottomNav } from "@/components/dashboard/athlete-section-bottom-nav";
import {
  athleteAccessHref,
  athleteProfileHref,
  athleteSummarySettingsHref,
} from "@/components/dashboard/dashboard-nav";
import { loadAccessibleAthlete } from "@/lib/accessible-athlete";
import { isParentRelationship } from "@/lib/athlete-access-display";
import { canGenerateWeeklyReport } from "@/lib/date-of-birth";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";

type AthleteSettingsPageProps = {
  params: Promise<{ athleteId: string }>;
};

export default async function AthleteSettingsPage({ params }: AthleteSettingsPageProps) {
  const { athleteId } = await params;
  const [selectedAthlete, locale] = await Promise.all([
    loadAccessibleAthlete(athleteId),
    getRequestLocale(),
  ]);
  const messages = getMessages(locale);

  if (!selectedAthlete) {
    redirect("/dashboard");
  }

  const showSummaries = canGenerateWeeklyReport(
    selectedAthlete.relationshipToAthlete,
    selectedAthlete.dateOfBirth,
  );

  if (!showSummaries) {
    redirect(athleteProfileHref(selectedAthlete.id));
  }

  const showAccess = isParentRelationship(selectedAthlete.relationshipToAthlete);
  const rows = [
    showAccess
      ? {
          href: athleteAccessHref(selectedAthlete.id),
          label: messages.nav.access,
          hint: messages.settings.accessHint,
          icon: "access" as const,
        }
      : null,
    {
      href: athleteSummarySettingsHref(selectedAthlete.id),
      label: messages.summarySettings.title,
      hint: messages.settings.summariesHint,
      icon: "reports" as const,
    },
  ].filter((row) => row !== null);

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-24 pt-6 sm:px-6 lg:max-w-3xl lg:px-10 lg:pb-6">
      <Link
        href={athleteProfileHref(selectedAthlete.id)}
        className="inline-flex items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200"
      >
        {messages.nav.profile}
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight text-white max-lg:sr-only lg:mt-4">
        {messages.nav.settings}
      </h1>
      <p className="mt-4 text-sm text-zinc-400 lg:mt-2">{messages.settings.pageHint}</p>

      <AthleteNavLinkList>
        {rows.map((row) => (
          <AthleteNavLink
            key={row.href}
            href={row.href}
            label={row.label}
            hint={row.hint}
            icon={row.icon}
          />
        ))}
      </AthleteNavLinkList>
      <AthleteSectionBottomNav athlete={selectedAthlete} current="profile" />
    </div>
  );
}
