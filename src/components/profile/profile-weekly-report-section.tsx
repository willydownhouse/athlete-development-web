import Link from "next/link";
import { redirect } from "next/navigation";

import { athleteReportsHref } from "@/components/dashboard/dashboard-nav";
import { WeeklyReportCard } from "@/components/reports/weekly-report-card";
import { fetchAthleteWeeklySummary } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import type { AthleteGoal } from "@/lib/types";

type ProfileWeeklyReportSectionProps = {
  athleteId: string;
  goals: AthleteGoal[];
};

export async function ProfileWeeklyReportSection({
  athleteId,
  goals,
}: ProfileWeeklyReportSectionProps) {
  const token = await getAuthBearerToken();
  if (!token) {
    redirect("/");
  }

  const [summary, locale] = await Promise.all([
    fetchAthleteWeeklySummary(token, athleteId),
    getRequestLocale(),
  ]);
  const messages = getMessages(locale);
  const allReportsLink = (
    <Link
      href={athleteReportsHref(athleteId)}
      className="text-xs font-medium text-[#9ec9e8] transition hover:text-white"
    >
      {messages.profile.allReports}
    </Link>
  );

  if (!summary) {
    return (
      <section className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#9ec9e8]">{messages.profile.weeklyReport}</p>
          {allReportsLink}
        </div>
      </section>
    );
  }

  return (
    <div className="mt-6">
      <WeeklyReportCard
        summary={summary}
        goals={goals}
        locale={locale}
        headerAction={allReportsLink}
      />
    </div>
  );
}
