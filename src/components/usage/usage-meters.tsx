import { Skeleton } from "@/components/ui/skeleton";
import { loadMonthlyUsage } from "@/lib/load-monthly-usage";
import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";
import { formatUsagePercent, formatUsagePeriod } from "@/lib/usage-display";
import type { MonthlyUsage } from "@/lib/types";

export function UsageMetersSkeleton() {
  return (
    <section className="rounded-2xl bg-[#171b22] px-4 py-4 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-10" />
      </div>
      <Skeleton className="mt-3 h-2 w-full rounded-full" />
    </section>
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
        <p className="text-sm font-semibold text-white sm:text-base">
          {formatUsagePeriod(usage.periodStart, locale)}
        </p>
        <p className="text-sm tabular-nums text-zinc-400">
          {formatUsagePercent(usage.percent, locale)}
        </p>
      </div>

      {usage.limitReached ? (
        <p className="mt-2 text-sm text-[#f0d4a8]">{messages.usage.limitReached}</p>
      ) : null}

      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={messages.usage.title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={usage.percent}
        aria-valuetext={formatUsagePercent(usage.percent, locale)}
      >
        <div className="h-full rounded-full bg-[#9ec9e8]" style={{ width: `${usage.percent}%` }} />
      </div>
    </section>
  );
}
