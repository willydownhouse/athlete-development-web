"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { AthleteAvatarImage } from "@/components/dashboard/athlete-avatar-image";
import { athleteInitials } from "@/components/dashboard/athlete-meta";
import { navLinkClass } from "@/components/app-shell-nav-styles";
import {
  activeSidebarAthleteId,
  CHAT_HREF,
  dashboardHref,
  defaultDashboardHref,
  isChatPath,
  isGeneralChat,
} from "@/components/dashboard/dashboard-nav";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import { ONBOARDING_ATHLETE_QUERY_PARAM } from "@/lib/onboarding-chat";
import { roundedTileClassName } from "@/lib/rounded-tile";
import type { Athlete } from "@/lib/types";

type AppShellNavProps = {
  athletes?: Athlete[];
  selectedAthlete?: Athlete | null;
  athleteAvatarUrls?: Record<string, string>;
  onNavigate?: () => void;
};

function AthleteNavList({
  athletes,
  athleteAvatarUrls,
  onNavigate,
  onboardingAthleteId = null,
}: {
  athletes: Athlete[];
  athleteAvatarUrls: Record<string, string>;
  onNavigate?: () => void;
  onboardingAthleteId?: string | null;
}) {
  const pathname = usePathname();
  const activeAthleteId = activeSidebarAthleteId(pathname, onboardingAthleteId);

  return athletes.map((athlete) => (
    <AthleteNavLink
      key={athlete.id}
      athlete={athlete}
      avatarUrl={athleteAvatarUrls[athlete.id] ?? null}
      onNavigate={onNavigate}
      active={activeAthleteId === athlete.id}
    />
  ));
}

function AthleteNavLink({
  athlete,
  avatarUrl,
  onNavigate,
  active,
}: {
  athlete: Athlete;
  avatarUrl: string | null;
  onNavigate?: () => void;
  active: boolean;
}) {
  const initials = athleteInitials(athlete.name);

  return (
    <Link
      href={dashboardHref(athlete.id)}
      onClick={onNavigate}
      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-white/5 ${
        active ? "bg-white/5 text-white" : "text-zinc-300 hover:text-white"
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden bg-[#2a2f38] text-xs font-semibold ${roundedTileClassName}`}
      >
        {avatarUrl ? <AthleteAvatarImage src={avatarUrl} alt="" initials={initials} /> : initials}
      </span>
      <span className="min-w-0 flex-1 truncate font-medium">{athlete.name}</span>
    </Link>
  );
}

function NavLink({
  href,
  active,
  icon,
  children,
  onNavigate,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link href={href} onClick={onNavigate} className={navLinkClass(active)}>
      {icon}
      <span className="min-w-0 truncate">{children}</span>
    </Link>
  );
}

function NavIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      {children}
    </svg>
  );
}

function TodayIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 10.5 12 4l8.5 6.5M6 10v8.5a1 1 0 0 0 1 1h3.5V15a1.5 1.5 0 0 1 1.5-1.5h1A1.5 1.5 0 0 1 14.5 15v4.5H18a1 1 0 0 0 1-1V10"
      />
    </NavIcon>
  );
}

function ChatIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 18.5 4 20.5V7.5A2 2 0 0 1 6 5.5h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.5z"
      />
      <path strokeLinecap="round" d="M8.5 10.5h7M8.5 13.5h4.5" />
    </NavIcon>
  );
}

function AthleteNavListWithSearch(
  props: Omit<Parameters<typeof AthleteNavList>[0], "onboardingAthleteId">,
) {
  const onboardingAthleteId = useSearchParams().get(ONBOARDING_ATHLETE_QUERY_PARAM);

  return <AthleteNavList {...props} onboardingAthleteId={onboardingAthleteId} />;
}

function ChatNavLink({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const onboardingAthleteId = useSearchParams().get(ONBOARDING_ATHLETE_QUERY_PARAM);

  return (
    <NavLink
      href={CHAT_HREF}
      active={isGeneralChat(pathname, onboardingAthleteId)}
      icon={<ChatIcon />}
      onNavigate={onNavigate}
    >
      {label}
    </NavLink>
  );
}

export function AppShellNav({
  athletes = [],
  selectedAthlete = null,
  athleteAvatarUrls = {},
  onNavigate,
}: AppShellNavProps) {
  const pathname = usePathname();
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const dashboardLink =
    selectedAthlete !== null ? dashboardHref(selectedAthlete.id) : defaultDashboardHref(athletes);

  return (
    <nav className="space-y-1">
      <div>
        <NavLink href={dashboardLink} active={false} icon={<TodayIcon />} onNavigate={onNavigate}>
          {messages.nav.today}
        </NavLink>

        {athletes.length > 0 ? (
          <div className="ml-3 mt-1 space-y-1 border-l border-white/10 pl-3">
            <Suspense
              fallback={
                <AthleteNavList
                  athletes={athletes}
                  athleteAvatarUrls={athleteAvatarUrls}
                  onNavigate={onNavigate}
                />
              }
            >
              <AthleteNavListWithSearch
                athletes={athletes}
                athleteAvatarUrls={athleteAvatarUrls}
                onNavigate={onNavigate}
              />
            </Suspense>
          </div>
        ) : null}
      </div>

      <Suspense
        fallback={
          <NavLink
            href={CHAT_HREF}
            active={isChatPath(pathname)}
            icon={<ChatIcon />}
            onNavigate={onNavigate}
          >
            {messages.nav.chat}
          </NavLink>
        }
      >
        <ChatNavLink onNavigate={onNavigate} label={messages.nav.chat} />
      </Suspense>
    </nav>
  );
}
