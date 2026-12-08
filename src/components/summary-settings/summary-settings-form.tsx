"use client";

import { useActionState, useState } from "react";

import {
  updateAthleteSummarySettingsAction,
  type SummarySettingsActionState,
} from "@/app/(authenticated)/athlete/[athleteId]/summary-settings/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { FormSelect } from "@/components/form/form-select";
import { useAppLocale } from "@/lib/locale-context";
import type { AppLocale } from "@/lib/locale";
import { getMessages } from "@/lib/messages";
import { FINLAND_TIME_ZONE } from "@/lib/time-zone";
import type { AthleteSummarySettings, AthleteSummaryTier } from "@/lib/types";

const initialState: SummarySettingsActionState = {};

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-[#1c222c] px-3 py-2.5 text-sm text-white focus:border-[#9ec9e8] focus:outline-none focus:ring-2 focus:ring-[#9ec9e8]/20";

type SummarySettingsFormProps = {
  athleteId: string;
  settings: AthleteSummarySettings;
  timeZone: string;
  timeZones: string[];
};

export function SummarySettingsForm({
  athleteId,
  settings,
  timeZone,
  timeZones,
}: SummarySettingsFormProps) {
  const [state, formAction] = useActionState(updateAthleteSummarySettingsAction, initialState);
  const fieldKey = [
    settings.summariesEnabled,
    settings.timeZone ?? "",
    settings.summaryLocale ?? "",
    settings.summaryTier,
    timeZone,
  ].join("|");

  return (
    <section className="rounded-2xl bg-[#171b22] px-4 py-4 sm:px-5">
      <div className="space-y-4">
        <FormMessage error={state.error} success={state.success} />
        <SummarySettingsFields
          key={fieldKey}
          athleteId={athleteId}
          settings={settings}
          timeZone={timeZone}
          timeZones={timeZones}
          formAction={formAction}
        />
      </div>
    </section>
  );
}

function SummarySettingsFields({
  athleteId,
  settings,
  timeZone: initialTimeZone,
  timeZones,
  formAction,
}: SummarySettingsFormProps & {
  formAction: (payload: FormData) => void;
}) {
  const messages = getMessages(useAppLocale()).summarySettings;
  const [timeZone, setTimeZone] = useState(initialTimeZone);
  const [summaryLocale, setSummaryLocale] = useState<AppLocale | "">(settings.summaryLocale ?? "");
  const [summaryTier, setSummaryTier] = useState<AthleteSummaryTier>(settings.summaryTier);
  const timeZoneOptions = timeZones.map((zone) => ({
    value: zone,
    label: zone === FINLAND_TIME_ZONE ? messages.finland : zone,
  }));
  const languageOptions = [
    { value: "en", label: messages.english },
    { value: "fi", label: messages.finnish },
  ];
  const tierOptions: Array<{
    value: AthleteSummaryTier;
    label: string;
    hint: string;
  }> = [
    { value: "standard", label: messages.standard, hint: messages.standardHint },
    { value: "premium", label: messages.premium, hint: messages.premiumHint },
  ];

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="athleteId" value={athleteId} />
      <input
        type="hidden"
        name="summariesEnabled"
        value={settings.summariesEnabled ? "true" : "false"}
      />
      <input type="hidden" name="summaryTier" value={summaryTier} />

      {/*
        Restore when automatic weekly summaries are in use.
        const [enabled, setEnabled] = useState(settings.summariesEnabled);
        Point the summariesEnabled input at enabled.
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white">{messages.enabled}</p>
            <p className="mt-1 text-sm text-zinc-400">{messages.enabledHint}</p>
            <p className="mt-1 text-sm text-zinc-400">{messages.createdHint}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={messages.enabled}
            onClick={() => setEnabled((current) => !current)}
            className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition ${
              enabled ? "bg-[#b7d7ec]" : "bg-white/15"
            }`}
          >
            <span
              className={`absolute top-0.5 size-5 rounded-full transition ${
                enabled ? "left-5 bg-[#1a2430]" : "left-0.5 bg-white"
              }`}
            />
          </button>
        </div>
      */}

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-300">{messages.timeZone}</span>
        <FormSelect
          name="timeZone"
          value={timeZone}
          options={timeZoneOptions}
          onValueChange={setTimeZone}
          className={inputClassName}
        />
        <span className="text-zinc-500">{messages.timeZoneHint}</span>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-300">{messages.language}</span>
        <FormSelect
          name="summaryLocale"
          value={summaryLocale}
          placeholder={messages.chooseLanguage}
          options={languageOptions}
          onValueChange={(value) => {
            setSummaryLocale(value === "en" || value === "fi" ? value : "");
          }}
          className={inputClassName}
        />
        <span className="text-zinc-500">{messages.languageHint}</span>
      </label>

      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-300">{messages.tier}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {tierOptions.map((option) => {
            const selected = summaryTier === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setSummaryTier(option.value)}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  selected
                    ? "border-[#9ec9e8]/45 bg-[#1c222c] text-white"
                    : "border-white/10 bg-[#1c222c]/60 text-zinc-300 hover:border-white/20 hover:text-white"
                }`}
              >
                <span className="block text-sm font-medium">{option.label}</span>
                <span className="mt-1 block text-xs text-zinc-400">{option.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <SubmitButton pendingLabel={messages.saving}>{messages.save}</SubmitButton>
    </form>
  );
}
