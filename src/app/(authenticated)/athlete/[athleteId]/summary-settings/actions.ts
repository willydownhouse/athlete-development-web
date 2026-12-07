"use server";

import { updateAthleteSummarySettings } from "@/lib/api";
import { passthroughOrGeneric } from "@/lib/action-messages";
import { getAuthBearerToken } from "@/lib/auth-token";
import type { AppLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import type { AthleteSummaryTier } from "@/lib/types";

export type SummarySettingsActionState = {
  error?: string;
  success?: string;
};

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readLocale(value: string): AppLocale | null {
  return value === "en" || value === "fi" ? value : null;
}

function readTier(value: string): AthleteSummaryTier | null {
  return value === "standard" || value === "premium" ? value : null;
}

export async function updateAthleteSummarySettingsAction(
  _prevState: SummarySettingsActionState,
  formData: FormData,
): Promise<SummarySettingsActionState> {
  const [token, locale] = await Promise.all([getAuthBearerToken(), getRequestLocale()]);
  const messages = getMessages(locale);

  if (!token) {
    return { error: messages.actions.signInAgain };
  }

  const athleteId = readString(formData, "athleteId");
  const summariesEnabled = readString(formData, "summariesEnabled") === "true";
  const timeZone = readString(formData, "timeZone");
  const summaryLocale = readLocale(readString(formData, "summaryLocale"));
  const summaryTier = readTier(readString(formData, "summaryTier"));

  if (!athleteId) {
    return { error: messages.actions.athleteRequired };
  }

  if (!summaryTier) {
    return { error: messages.actions.generic };
  }

  if (summariesEnabled && (!timeZone || !summaryLocale)) {
    return { error: messages.summarySettings.enableRequires };
  }

  try {
    await updateAthleteSummarySettings(token, athleteId, {
      summariesEnabled,
      timeZone: timeZone || null,
      summaryLocale,
      summaryTier,
    });
  } catch (error) {
    return { error: passthroughOrGeneric(error, messages.actions.generic) };
  }

  return { success: messages.summarySettings.saved };
}
