import { intlDateLocale } from "@/lib/date-fns-locale";
import { DEFAULT_APP_LOCALE, type AppLocale } from "@/lib/locale";

export function formatUsagePercent(
  percent: number,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  return new Intl.NumberFormat(intlDateLocale(locale), {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(percent / 100);
}

export function formatUsagePeriod(
  periodStartIso: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  const formatted = new Intl.DateTimeFormat(intlDateLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(periodStartIso));

  return formatted.charAt(0).toLocaleUpperCase(intlDateLocale(locale)) + formatted.slice(1);
}

export function formatUsageRenewalDate(
  periodEndIso: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): string {
  return new Intl.DateTimeFormat(intlDateLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(periodEndIso));
}
