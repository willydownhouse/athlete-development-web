"use client";

import { useRouter } from "next/navigation";

import { defaultDashboardHref } from "@/components/dashboard/dashboard-nav";
import { useAppShellAthletes } from "@/lib/app-shell-context";
import { canGoBackInApp } from "@/lib/in-app-history";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";

type BackLinkProps = {
  fallbackHref?: string;
  desktopOnly?: boolean;
};

export function BackLink({ fallbackHref, desktopOnly = false }: BackLinkProps) {
  const router = useRouter();
  const athletes = useAppShellAthletes();
  const locale = useAppLocale();

  return (
    <button
      type="button"
      className={`${
        desktopOnly ? "hidden lg:inline-flex" : "inline-flex"
      } items-center text-sm font-medium text-zinc-400 transition hover:text-zinc-200`}
      onClick={() => {
        if (canGoBackInApp()) {
          router.back();
          return;
        }

        router.push(fallbackHref ?? defaultDashboardHref(athletes));
      }}
    >
      {`← ${getMessages(locale).common.back}`}
    </button>
  );
}
