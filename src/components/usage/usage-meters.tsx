import { Skeleton } from "@/components/ui/skeleton";
import { loadMonthlyUsage } from "@/lib/load-monthly-usage";
import type { AppLocale } from "@/lib/locale";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { formatUsagePercent, formatUsagePeriod, formatUsageRenewalDate } from "@/lib/usage-display";
import type { MonthlyUsage, MonthlyUsageMeter } from "@/lib/types";

export function UsageMetersSkeleton() {
  return (
    <section className="rounded-2xl bg-[#171b22] px-4 py-4 sm:px-5">
      <Skeleton className="h-4 w-40" />
      <div className="mt-5 space-y-5">
        <UsageBarSkeleton />
        <UsageBarSkeleton />
      </div>
      <Skeleton className="mt-5 h-4 w-48" />
    </section>
  );
}

function UsageBarSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-2 h-2 w-full rounded-full" />
    </div>
  );
}

export async function UsageMeters() {
  const result = await loadMonthlyUsage();

  if (!result.usage) {
    return <UsageMetersError message={result.error} />;
  }

  return <UsageMetersCard usage={result.usage} />;
}

function UsageMetersError({ message }: { message: string }) {
  return (
    <section className="rounded-2xl bg-[#171b22] px-4 py-4 sm:px-5">
      <p className="text-sm text-red-300">{message}</p>
    </section>
  );
}

async function UsageMetersCard({ usage }: { usage: MonthlyUsage }) {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);

  return (
    <section className="rounded-2xl bg-[#171b22] px-4 py-4 sm:px-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-white sm:text-base">
          {messages.usage.thisMonth}
        </h2>
        <p className="text-sm text-zinc-400">{formatUsagePeriod(usage.periodStart, locale)}</p>
      </div>

      <div className="mt-5 space-y-5">
        <UsageMeter
          label={messages.usage.standard}
          meter={usage.standard}
          locale={locale}
          limitReachedMessage={messages.usage.limitReached}
        />
        <UsageMeter
          label={messages.usage.assistant}
          meter={usage.assistant}
          locale={locale}
          limitReachedMessage={messages.usage.limitReached}
        />
      </div>
      <p className="mt-5 text-sm text-zinc-400">
        {messages.usage.renewsOn(formatUsageRenewalDate(usage.periodEnd, locale))}
      </p>
    </section>
  );
}

function UsageMeter({
  label,
  meter,
  locale,
  limitReachedMessage,
}: {
  label: string;
  meter: MonthlyUsageMeter;
  locale: AppLocale;
  limitReachedMessage: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-zinc-300">{label}</p>
        <p className="text-sm tabular-nums text-zinc-400">
          {formatUsagePercent(meter.percent, locale)}
        </p>
      </div>

      {meter.limitReached ? (
        <p className="mt-2 text-sm text-[#f0d4a8]">{limitReachedMessage}</p>
      ) : null}

      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={meter.percent}
        aria-valuetext={formatUsagePercent(meter.percent, locale)}
      >
        <div className="h-full rounded-full bg-[#9ec9e8]" style={{ width: `${meter.percent}%` }} />
      </div>
    </div>
  );
}
