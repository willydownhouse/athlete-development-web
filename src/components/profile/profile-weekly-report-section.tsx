import Link from "next/link";
import { redirect } from "next/navigation";

import { athleteReportsHref } from "@/components/dashboard/dashboard-nav";
import { WeeklyReportCard } from "@/components/reports/weekly-report-card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAthleteWeeklySummary } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import type { AthleteWeeklySummary } from "@/lib/types";

type ProfileWeeklyReportSectionProps = {
  athleteId: string;
};

export function ProfileWeeklyReportSkeleton() {
  return (
    <section className="mt-6 overflow-hidden rounded-2xl bg-[#171b22]">
      <div className="bg-gradient-to-b from-[#1e2530] to-[#171b22] px-4 py-5 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-2 h-3 w-36" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
      <div className="px-4 py-5 sm:px-5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-3/5" />
      </div>
    </section>
  );
}

export async function ProfileWeeklyReportSection({ athleteId }: ProfileWeeklyReportSectionProps) {
  const token = await getAuthBearerToken();
  if (!token) {
    redirect("/");
  }

  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  let summary: AthleteWeeklySummary | null;

  try {
    summary = await fetchAthleteWeeklySummary(token, athleteId);
  } catch {
    return (
      <section className="mt-6 rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300 sm:px-5">
        {messages.actions.loadReports}
      </section>
    );
  }

  const allReportsLink = (
    <Link
      href={athleteReportsHref(athleteId)}
      className="text-sm font-medium text-[#9ec9e8] transition hover:text-white"
    >
      {messages.profile.allReports}
    </Link>
  );

  if (!summary) {
    return (
      <section className="mt-6 rounded-2xl bg-[#171b22] px-4 py-5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#9ec9e8]">{messages.profile.weeklyReport}</p>
          {allReportsLink}
        </div>
      </section>
    );
  }

  return (
    <div className="mt-6">
      <WeeklyReportCard summary={summary} locale={locale} headerAction={allReportsLink} />
    </div>
  );
}
