"use client";

import { Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { AccountMenu } from "@/components/account-menu";
import { AcentAppWordmark } from "@/components/acent-app-wordmark";
import { AppShellNav } from "@/components/app-shell-nav";
import { ChatThreadListProvider } from "@/lib/chat-thread-list-context";
import {
  activeAthleteIdFromPath,
  appShellMobileTitle,
  athleteEventIdFromPath,
  expectsMobileHeaderDetail,
  isAthleteOnboardingPath,
  isOnboardingChat,
  onboardingHeaderCaption,
  pendingInvitesMenuButtonLabel,
} from "@/components/dashboard/dashboard-nav";
import { AppShellAthletesProvider } from "@/lib/app-shell-context";
import {
  MobileHeaderDetailProvider,
  useMobileHeaderDetail,
} from "@/components/mobile-header-detail";
import { WEEKLY_JOB_STATUS_CHIP } from "@/components/reports/weekly-job-status";
import { recordInAppPath } from "@/lib/in-app-history";
import type { AppLocale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import { forgetLocalEventVideosOutsideEvent } from "@/lib/local-event-video";
import { Skeleton } from "@/components/ui/skeleton";
import { ONBOARDING_ATHLETE_QUERY_PARAM } from "@/lib/onboarding-chat";
import type { Athlete, ChatThread } from "@/lib/types";

const mobileHeaderTitleClassName = "min-w-0 truncate text-lg font-semibold text-white";

function MobileHeaderStack({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-lg font-semibold leading-tight text-white">{title}</p>
      {children}
    </div>
  );
}

function MobileHeaderDetailSkeleton() {
  return (
    <div className="mt-px flex h-4 items-center gap-2">
      <Skeleton className="h-2.5 w-28 rounded-full" />
      <Skeleton className="h-4 w-12 rounded-full" />
    </div>
  );
}

function athleteNameFromPath(pathname: string, athletes: Athlete[]): string {
  const athleteId = activeAthleteIdFromPath(pathname);
  return athletes.find((athlete) => athlete.id === athleteId)?.name.trim() ?? "";
}

function MobileHeaderCaption({ children }: { children: ReactNode }) {
  return <p className="mt-px truncate text-xs leading-tight text-zinc-500">{children}</p>;
}

function MobileHeaderFallback({
  pathname,
  locale,
  athletes,
}: {
  pathname: string;
  locale: AppLocale;
  athletes: Athlete[];
}) {
  const title = appShellMobileTitle(pathname, locale);

  if (expectsMobileHeaderDetail(pathname)) {
    return (
      <MobileHeaderStack title={title}>
        <MobileHeaderDetailSkeleton />
      </MobileHeaderStack>
    );
  }

  const athleteName = isAthleteOnboardingPath(pathname)
    ? athleteNameFromPath(pathname, athletes)
    : "";
  if (athleteName) {
    return (
      <MobileHeaderStack title={title}>
        <MobileHeaderCaption>{athleteName}</MobileHeaderCaption>
      </MobileHeaderStack>
    );
  }

  return <p className={mobileHeaderTitleClassName}>{title}</p>;
}

function MobileHeaderTitle({
  pathname,
  locale,
  athletes,
}: {
  pathname: string;
  locale: AppLocale;
  athletes: Athlete[];
}) {
  const onboardingAthleteId = useSearchParams().get(ONBOARDING_ATHLETE_QUERY_PARAM);
  const title = appShellMobileTitle(pathname, locale);
  const detail = useMobileHeaderDetail();

  if (isOnboardingChat(pathname, onboardingAthleteId)) {
    return (
      <MobileHeaderStack title={title}>
        <MobileHeaderCaption>
          {onboardingHeaderCaption(athletes, onboardingAthleteId, locale)}
        </MobileHeaderCaption>
      </MobileHeaderStack>
    );
  }

  if (isAthleteOnboardingPath(pathname)) {
    const athleteName = athleteNameFromPath(pathname, athletes);
    if (!athleteName) {
      return <p className={mobileHeaderTitleClassName}>{title}</p>;
    }

    return (
      <MobileHeaderStack title={title}>
        <MobileHeaderCaption>{athleteName}</MobileHeaderCaption>
      </MobileHeaderStack>
    );
  }

  if (expectsMobileHeaderDetail(pathname) && !detail) {
    return (
      <MobileHeaderStack title={title}>
        <MobileHeaderDetailSkeleton />
      </MobileHeaderStack>
    );
  }

  if (!detail?.date) {
    return <p className={mobileHeaderTitleClassName}>{title}</p>;
  }

  return (
    <MobileHeaderStack title={title}>
      <div className="mt-px flex min-w-0 items-center gap-2">
        <p className="truncate text-xs tracking-wide text-zinc-500">{detail.date}</p>
        {detail.status ? (
          <span
            className={`inline-flex h-4 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] font-medium leading-none ${WEEKLY_JOB_STATUS_CHIP[detail.status]}`}
          >
            {getMessages(locale).reports.status[detail.status]}
          </span>
        ) : null}
      </div>
    </MobileHeaderStack>
  );
}

type AppShellClientProps = {
  userName: string;
  userEmail: string;
  userImage?: string | null;
  isAdmin?: boolean;
  athletes?: Athlete[];
  athleteAvatarUrls?: Record<string, string>;
  initialThreads: ChatThread[];
  initialHasMore: boolean;
  pendingInviteCount: number;
  locale: AppLocale;
  chatNav?: React.ReactNode;
  children: React.ReactNode;
};

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function AppShellClient({
  userName,
  userEmail,
  userImage = null,
  isAdmin = false,
  athletes = [],
  athleteAvatarUrls = {},
  initialThreads,
  initialHasMore,
  pendingInviteCount,
  locale,
  chatNav,
  children,
}: AppShellClientProps) {
  const pathname = usePathname();
  const activeAthleteId = activeAthleteIdFromPath(pathname);
  const selectedAthlete = athletes.find((athlete) => athlete.id === activeAthleteId) ?? null;
  const [mobileOpen, setMobileOpen] = useState(false);
  const messages = getMessages(locale);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    recordInAppPath(pathname);
    forgetLocalEventVideosOutsideEvent(athleteEventIdFromPath(pathname));
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobile();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, closeMobile]);

  return (
    <LocaleProvider locale={locale}>
      <ChatThreadListProvider initialThreads={initialThreads} initialHasMore={initialHasMore}>
        <MobileHeaderDetailProvider>
          <div className="scheme-dark flex min-h-svh bg-[#0b0d10] text-white">
            {mobileOpen ? (
              <button
                type="button"
                className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                aria-label={messages.common.closeMenu}
                onClick={closeMobile}
              />
            ) : null}

            <aside
              className={`fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,16rem)] flex-col border-r border-white/5 bg-[#12161d] transition-transform duration-200 ease-in-out lg:static lg:z-auto lg:w-64 lg:shrink-0 lg:translate-x-0 ${
                mobileOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div className="px-4 pt-5 pb-3 sm:px-5 sm:pt-6 sm:pb-3">
                <AcentAppWordmark as="p" className="text-lg" />
              </div>

              <div className="flex-1 overflow-y-auto px-3 pt-2 pb-4">
                <AppShellNav
                  athletes={athletes}
                  selectedAthlete={selectedAthlete}
                  athleteAvatarUrls={athleteAvatarUrls}
                  onNavigate={closeMobile}
                  chatNav={chatNav}
                />
              </div>

              <div className="px-3 py-3">
                <AccountMenu
                  name={userName}
                  email={userEmail}
                  imageUrl={userImage}
                  isAdmin={isAdmin}
                  pendingInviteCount={pendingInviteCount}
                  locale={locale}
                  onNavigate={closeMobile}
                />
              </div>
            </aside>

            <div className="flex min-h-svh min-w-0 flex-1 flex-col">
              <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/5 bg-[#0b0d10]/95 px-4 py-3 backdrop-blur lg:hidden">
                <button
                  type="button"
                  className="relative inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#171b22] p-2 text-zinc-200 transition hover:bg-[#1f2530]"
                  aria-label={pendingInvitesMenuButtonLabel(pendingInviteCount, locale)}
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                >
                  <MenuIcon />
                  {pendingInviteCount > 0 ? (
                    <span
                      className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[#b7d7ec]"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
                <Suspense
                  fallback={
                    <MobileHeaderFallback pathname={pathname} locale={locale} athletes={athletes} />
                  }
                >
                  <MobileHeaderTitle pathname={pathname} locale={locale} athletes={athletes} />
                </Suspense>
              </header>

              <AppShellAthletesProvider athletes={athletes}>{children}</AppShellAthletesProvider>
            </div>
          </div>
        </MobileHeaderDetailProvider>
      </ChatThreadListProvider>
    </LocaleProvider>
  );
}
