import type { HockeyStatsPeriod } from "@/lib/hockey-stats/period";
import { DEFAULT_APP_LOCALE, type AppLocale } from "@/lib/locale";
import { getMessages } from "@/lib/messages";
import { ONBOARDING_ATHLETE_QUERY_PARAM, onboardingChatQuery } from "@/lib/onboarding-chat";
import { formatMonthTitle } from "@/lib/monthly-report";
import { isoWeekFromMonday } from "@/lib/weekly-report";

export const CHAT_HREF = "/chat";

export function chatThreadHref(threadId: string): string {
  return `${CHAT_HREF}/${encodeURIComponent(threadId)}`;
}

export function chatThreadIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/chat\/([^/]+)\/?$/);
  if (!match?.[1]) {
    return null;
  }

  return decodeURIComponent(match[1]);
}

export function threadIdToRestoreFromNewChat(pathname: string): string | null {
  return chatThreadIdFromPath(pathname);
}

export function shouldResetNewChatUrl(newChatViewMounted: boolean, pathname: string): boolean {
  return newChatViewMounted && chatThreadIdFromPath(pathname) !== null;
}

export const USAGE_HREF = "/usage";
export const INVITES_HREF = "/invites";
export const HISTORY_NAV_LABEL = getMessages("en").nav.history;
export const ACCESS_NAV_LABEL = getMessages("en").nav.access;

export function pendingInvitesNavLabel(
  count: number,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  return getMessages(locale).nav.pendingInvites(count);
}

export function pendingInvitesMenuButtonLabel(
  count: number,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  return getMessages(locale).nav.pendingMenu(count);
}

export function backToEventLabel(locale: AppLocale = DEFAULT_APP_LOCALE): string {
  return getMessages(locale).nav.backToEvent;
}

export function dashboardHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/dashboard`;
}

export function athleteCalendarHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/calendar`;
}

export function athleteStatsHref(athleteId: string, period: HockeyStatsPeriod = "week"): string {
  const params = new URLSearchParams({ statsPeriod: period });

  return `/athlete/${encodeURIComponent(athleteId)}/stats?${params.toString()}`;
}

export function athleteEventHref(athleteId: string, eventId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/event/${encodeURIComponent(eventId)}`;
}

export function athleteEventIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/athlete\/[^/]+\/event\/([^/]+)(?:\/media\/[^/]+)?\/?$/);

  if (!match?.[1]) {
    return null;
  }

  return decodeURIComponent(match[1]);
}

export function athleteEventMediaHref(athleteId: string, eventId: string, mediaId: string): string {
  return `${athleteEventHref(athleteId, eventId)}/media/${encodeURIComponent(mediaId)}`;
}

export function athleteEventsHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/events`;
}

export function athleteAccessHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/access`;
}

export function athleteProfileHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/profile`;
}

export function athleteOnboardingHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/onboarding`;
}

export function athleteSettingsHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/settings`;
}

export function athleteSummarySettingsHref(athleteId: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/summary-settings`;
}

export function athleteReportsHref(athleteId: string, month?: string): string {
  const path = `/athlete/${encodeURIComponent(athleteId)}/reports`;
  if (!month) {
    return path;
  }

  const params = new URLSearchParams({ month });
  return `${path}?${params.toString()}`;
}

export function athleteWeeklyReportHref(athleteId: string, weekStart: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/reports/weekly/${encodeURIComponent(weekStart)}`;
}

export function athleteMonthlyReportHref(athleteId: string, monthStart: string): string {
  return `/athlete/${encodeURIComponent(athleteId)}/reports/monthly/${encodeURIComponent(monthStart)}`;
}

export function onboardingInterviewHref(athleteId: string): string {
  const params = new URLSearchParams({
    [ONBOARDING_ATHLETE_QUERY_PARAM]: athleteId,
  });

  return `${CHAT_HREF}?${params.toString()}`;
}

export type AthleteBottomNavPage = "today" | "calendar" | "reports" | "profile";

export function athleteBottomNavHrefs(athleteId: string) {
  return {
    todayHref: dashboardHref(athleteId),
    calendarHref: athleteCalendarHref(athleteId),
    reportsHref: athleteReportsHref(athleteId),
    profileHref: athleteProfileHref(athleteId),
  };
}

export function defaultDashboardHref(athletes: { id: string }[]): string {
  const firstAthlete = athletes[0];

  return firstAthlete ? dashboardHref(firstAthlete.id) : "/dashboard";
}

export function activeAthleteIdFromPath(pathname: string): string | null {
  const prefix = "/athlete/";
  if (!pathname.startsWith(prefix)) {
    return null;
  }

  const athleteId = pathname.slice(prefix.length).split("/")[0];
  return athleteId ? decodeURIComponent(athleteId) : null;
}

export function activeSidebarAthleteId(
  pathname: string,
  onboardingAthleteId: string | string[] | null | undefined,
): string | null {
  const fromPath = activeAthleteIdFromPath(pathname);
  if (fromPath) {
    return fromPath;
  }

  if (!isOnboardingChat(pathname, onboardingAthleteId)) {
    return null;
  }

  const query = onboardingChatQuery(onboardingAthleteId ?? undefined);
  return query.kind === "interview" ? query.athleteId : null;
}

function isAthleteDashboardPath(pathname: string): boolean {
  return /^\/athlete\/[^/]+\/dashboard\/?$/.test(pathname);
}

export function isChatPath(pathname: string): boolean {
  return pathname === CHAT_HREF || pathname.startsWith(`${CHAT_HREF}/`);
}

export function onboardingHeaderCaption(
  athletes: ReadonlyArray<{ id: string; name: string }>,
  onboardingAthleteId: string | string[] | null | undefined,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  const label = getMessages(locale).nav.onboarding;
  const query = onboardingChatQuery(onboardingAthleteId ?? undefined);
  const athleteId = query.kind === "interview" ? query.athleteId : null;
  const name = athletes.find((athlete) => athlete.id === athleteId)?.name.trim() ?? "";

  if (!name) {
    return label;
  }

  return `${name} ${label.toLowerCase()}`;
}

export function isOnboardingChat(
  pathname: string,
  onboardingAthleteId: string | string[] | null | undefined,
): boolean {
  return (
    isChatPath(pathname) &&
    onboardingChatQuery(onboardingAthleteId ?? undefined).kind === "interview"
  );
}

export function isGeneralChat(
  pathname: string,
  onboardingAthleteId: string | string[] | null | undefined,
): boolean {
  return isChatPath(pathname) && !isOnboardingChat(pathname, onboardingAthleteId);
}

export function isUsagePath(pathname: string): boolean {
  return pathname === USAGE_HREF || pathname.startsWith(`${USAGE_HREF}/`);
}

export function isInvitesPath(pathname: string): boolean {
  return pathname === INVITES_HREF || pathname.startsWith(`${INVITES_HREF}/`);
}

export function isOnboardingPath(pathname: string): boolean {
  return pathname === "/onboarding" || pathname.startsWith("/onboarding/");
}

export function isAthleteOnboardingPath(pathname: string): boolean {
  return /^\/athlete\/[^/]+\/onboarding\/?$/.test(pathname);
}

export function appShellMobileTitle(
  pathname: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  const messages = getMessages(locale);

  if (isChatPath(pathname)) {
    return messages.nav.chat;
  }

  if (isInvitesPath(pathname)) {
    return messages.nav.invites;
  }

  if (isUsagePath(pathname)) {
    return messages.nav.usage;
  }

  if (isAthleteDashboardPath(pathname) || pathname === "/dashboard") {
    return messages.nav.today;
  }

  if (/^\/athlete\/[^/]+\/calendar\/?$/.test(pathname)) {
    return messages.nav.calendar;
  }

  if (/^\/athlete\/[^/]+\/stats\/?$/.test(pathname)) {
    return messages.nav.stats;
  }

  if (/^\/athlete\/[^/]+\/events\/?$/.test(pathname)) {
    return messages.nav.history;
  }

  if (/^\/athlete\/[^/]+\/access\/?$/.test(pathname)) {
    return messages.nav.access;
  }

  if (/^\/athlete\/[^/]+\/profile\/?$/.test(pathname)) {
    return messages.nav.profile;
  }

  if (isAthleteOnboardingPath(pathname)) {
    return messages.nav.onboarding;
  }

  if (/^\/athlete\/[^/]+\/settings\/?$/.test(pathname)) {
    return messages.nav.settings;
  }

  if (/^\/athlete\/[^/]+\/summary-settings\/?$/.test(pathname)) {
    return messages.summarySettings.title;
  }

  const weeklyReportWeek = weeklyReportWeekStart(pathname);
  if (weeklyReportWeek) {
    return weeklyReportTitle(weeklyReportWeek, locale);
  }

  const monthlyReportMonth = monthlyReportMonthStart(pathname);
  if (monthlyReportMonth) {
    return formatMonthTitle(monthlyReportMonth, locale);
  }

  if (/^\/athlete\/[^/]+\/reports\/?$/.test(pathname)) {
    return messages.nav.reports;
  }

  if (/^\/athlete\/[^/]+\/event\/[^/]+\/media\/[^/]+\/?$/.test(pathname)) {
    return messages.nav.video;
  }

  if (/^\/athlete\/[^/]+\/event\/[^/]+\/?$/.test(pathname)) {
    return messages.nav.event;
  }

  if (isOnboardingPath(pathname)) {
    return messages.nav.addAthlete;
  }

  return messages.brand;
}

const weeklyReportPath = /^\/athlete\/[^/]+\/reports\/weekly\/([^/]+)\/?$/;
const monthlyReportPath = /^\/athlete\/[^/]+\/reports\/monthly\/([^/]+)\/?$/;

function weeklyReportWeekStart(pathname: string): string | null {
  const weekStart = weeklyReportPath.exec(pathname)?.[1];
  return weekStart ? decodeURIComponent(weekStart) : null;
}

function monthlyReportMonthStart(pathname: string): string | null {
  const monthStart = monthlyReportPath.exec(pathname)?.[1];
  return monthStart ? decodeURIComponent(monthStart) : null;
}

export function expectsMobileHeaderDetail(pathname: string): boolean {
  return weeklyReportWeekStart(pathname) !== null || monthlyReportMonthStart(pathname) !== null;
}

export function weeklyReportTitle(
  weekStart: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  const messages = getMessages(locale);
  const isoWeek = isoWeekFromMonday(weekStart);
  if (isoWeek === null) {
    return messages.profile.weeklyReport;
  }

  return messages.reports.week(isoWeek);
}
