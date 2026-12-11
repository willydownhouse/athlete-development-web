"use client";

import { useActionState, type ReactNode } from "react";

import {
  writeMonthlyReportAction,
  type WeeklyReportActionState,
} from "@/app/(authenticated)/athlete/[athleteId]/reports/actions";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import type { WeeklyReportWriteAction } from "@/lib/weekly-report";

const initialState: WeeklyReportActionState = {};

type MonthlyReportWriteFormProps = {
  athleteId: string;
  monthStart: string;
  write: WeeklyReportWriteAction;
  emptyLabel: string;
  children?: ReactNode;
};

export function MonthlyReportWriteForm({
  athleteId,
  monthStart,
  write,
  emptyLabel,
  children,
}: MonthlyReportWriteFormProps) {
  const [state, formAction, pending] = useActionState(writeMonthlyReportAction, initialState);
  const messages = getMessages(useAppLocale());
  const label =
    write.label === "regenerate" ? messages.reports.regenerate : messages.reports.generate;
  const loading = pending || write.mode === "busy";

  return (
    <>
      <div className="relative mt-6" aria-busy={loading}>
        {children ? (
          <div
            className={`relative overflow-hidden rounded-2xl${loading ? " pointer-events-none" : ""}`}
          >
            {children}
            {loading ? <ReportBusyOverlay label={messages.reports.generating} /> : null}
          </div>
        ) : (
          <div className="flex min-h-48 items-center justify-center rounded-2xl bg-[#171b22] px-4 py-10 sm:px-5">
            {loading ? (
              <ReportBusyStatus label={messages.reports.generating} />
            ) : (
              <p className="text-sm text-zinc-400">{emptyLabel}</p>
            )}
          </div>
        )}
      </div>

      {write.mode === "busy" ? (
        <div className="mt-6">
          <SubmitButton pending pendingLabel={messages.reports.generating} disabled>
            {label}
          </SubmitButton>
        </div>
      ) : write.mode === "limit" ? (
        <p className="mt-6 text-sm text-zinc-400">{messages.reports.monthRegenerationLimit}</p>
      ) : (
        <form action={formAction} className="mt-6 space-y-3">
          <input type="hidden" name="athleteId" value={athleteId} />
          <input type="hidden" name="monthStart" value={monthStart} />
          <input type="hidden" name="mode" value={write.mode} />
          <FormMessage error={state.error} />
          <SubmitButton pending={pending} pendingLabel={messages.reports.generating}>
            {label}
          </SubmitButton>
        </form>
      )}
    </>
  );
}

function ReportBusyOverlay({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-[#0f1318]/70">
      <ReportBusyStatus label={label} />
    </div>
  );
}

function ReportBusyStatus({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-600 border-t-[#9ec9e8]"
        aria-hidden="true"
      />
      <p className="text-sm text-zinc-400">{label}</p>
    </div>
  );
}
