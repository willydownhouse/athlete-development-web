"use server";

import { revalidatePath } from "next/cache";

import {
  athleteMonthlyReportHref,
  athleteProfileHref,
  athleteReportsHref,
  athleteWeeklyReportHref,
} from "@/components/dashboard/dashboard-nav";
import {
  createMonthlySummary,
  createWeeklySummary,
  regenerateMonthlySummary,
  regenerateWeeklySummary,
} from "@/lib/api";
import { getActionMessages, passthroughOrGeneric } from "@/lib/action-messages";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { isMonthStart } from "@/lib/monthly-report";
import { getRequestTimeZoneCookie } from "@/lib/time-zone-server";
import { isCompletedWeeklyWeek, isMondayDate } from "@/lib/weekly-report";

export type WeeklyReportActionState = {
  error?: string;
};

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function writeWeeklyReportAction(
  _prevState: WeeklyReportActionState,
  formData: FormData,
): Promise<WeeklyReportActionState> {
  const [token, actions, timeZone, locale] = await Promise.all([
    getAuthBearerToken(),
    getActionMessages(),
    getRequestTimeZoneCookie(),
    getRequestLocale(),
  ]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (!timeZone) {
    return { error: actions.timeZoneNotReady };
  }

  const athleteId = readString(formData, "athleteId");
  const weekStart = readString(formData, "weekStart");
  const mode = readString(formData, "mode");

  if (!athleteId) {
    return { error: actions.athleteRequired };
  }

  if (!isMondayDate(weekStart)) {
    return { error: actions.invalidDate };
  }

  if (!isCompletedWeeklyWeek(weekStart, timeZone)) {
    return { error: getMessages(locale).reports.weekNotEnded };
  }

  if (mode !== "create" && mode !== "regenerate") {
    return { error: actions.generic };
  }

  try {
    const body = { weekStart, timeZone, locale };
    if (mode === "regenerate") {
      await regenerateWeeklySummary(token, athleteId, body);
    } else {
      await createWeeklySummary(token, athleteId, body);
    }

    revalidatePath(athleteWeeklyReportHref(athleteId, weekStart));
    revalidatePath(athleteReportsHref(athleteId));
    revalidatePath(athleteProfileHref(athleteId));
    return {};
  } catch (error) {
    return { error: passthroughOrGeneric(error, actions.generic) };
  }
}

export async function writeMonthlyReportAction(
  _prevState: WeeklyReportActionState,
  formData: FormData,
): Promise<WeeklyReportActionState> {
  const [token, actions, timeZone, locale] = await Promise.all([
    getAuthBearerToken(),
    getActionMessages(),
    getRequestTimeZoneCookie(),
    getRequestLocale(),
  ]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (!timeZone) {
    return { error: actions.timeZoneNotReady };
  }

  const athleteId = readString(formData, "athleteId");
  const monthStart = readString(formData, "monthStart");
  const mode = readString(formData, "mode");

  if (!athleteId) {
    return { error: actions.athleteRequired };
  }

  if (!isMonthStart(monthStart)) {
    return { error: actions.invalidDate };
  }

  if (mode !== "create" && mode !== "regenerate") {
    return { error: actions.generic };
  }

  try {
    const body = { monthStart, timeZone, locale };
    if (mode === "regenerate") {
      await regenerateMonthlySummary(token, athleteId, body);
    } else {
      await createMonthlySummary(token, athleteId, body);
    }

    revalidatePath(athleteMonthlyReportHref(athleteId, monthStart));
    revalidatePath(athleteReportsHref(athleteId));
    revalidatePath(athleteReportsHref(athleteId, monthStart));
    revalidatePath(athleteProfileHref(athleteId));
    return {};
  } catch (error) {
    return { error: passthroughOrGeneric(error, actions.generic) };
  }
}
