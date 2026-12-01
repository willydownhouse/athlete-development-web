"use server";

import { revalidatePath } from "next/cache";

import {
  athleteProfileHref,
  athleteReportsHref,
  athleteWeeklyReportHref,
} from "@/components/dashboard/dashboard-nav";
import { createWeeklyReport, regenerateWeeklyReport } from "@/lib/api";
import { getActionMessages, passthroughOrGeneric } from "@/lib/action-messages";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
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

  const refresh = () => {
    revalidatePath(athleteWeeklyReportHref(athleteId, weekStart));
    revalidatePath(athleteReportsHref(athleteId));
    revalidatePath(athleteProfileHref(athleteId));
  };

  try {
    const body = { weekStart, timeZone, locale };
    if (mode === "regenerate") {
      await regenerateWeeklyReport(token, athleteId, body);
    } else {
      await createWeeklyReport(token, athleteId, body);
    }

    refresh();
    return {};
  } catch (error) {
    refresh();
    return { error: passthroughOrGeneric(error, actions.generic) };
  }
}
