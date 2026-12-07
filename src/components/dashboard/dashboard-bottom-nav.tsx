import Link from "next/link";
import type { ReactNode } from "react";

import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";

const sharedLinkClassName =
  "flex flex-col items-center justify-center gap-0.5 py-2 text-zinc-300 transition hover:text-white";
const stretchedLinkClassName = `${sharedLinkClassName} flex-1`;
const compactLinkClassName = `${sharedLinkClassName} min-w-16`;

type DashboardBottomNavProps = {
  todayHref?: string;
  statsHref?: string;
  calendarHref?: string;
  historyHref?: string;
  profileHref?: string;
  settingsHref?: string;
  accessHref?: string;
};

export async function DashboardBottomNav({
  todayHref,
  statsHref,
  calendarHref,
  historyHref,
  profileHref,
  settingsHref,
  accessHref,
}: DashboardBottomNavProps) {
  const messages = getMessages(await getRequestLocale());
  const itemCount = [
    todayHref,
    statsHref,
    settingsHref,
    calendarHref,
    historyHref,
    profileHref,
    accessHref,
  ].filter(Boolean).length;
  const singleItem = itemCount === 1;

  return (
    <nav
      aria-label={messages.nav.athletePages}
      className="fixed inset-x-0 bottom-0 z-30 bg-[#0b0d10]/95 backdrop-blur lg:hidden"
    >
      <div
        className={`flex px-4 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-10 ${
          singleItem ? "justify-end" : ""
        }`}
      >
        {todayHref ? (
          <NavLink
            href={todayHref}
            icon={<TodayIcon />}
            label={messages.nav.today}
            compact={singleItem}
          />
        ) : null}
        {statsHref ? (
          <NavLink
            href={statsHref}
            icon={<StatsIcon />}
            label={messages.nav.stats}
            compact={singleItem}
          />
        ) : null}
        {calendarHref ? (
          <NavLink
            href={calendarHref}
            icon={<CalendarIcon />}
            label={messages.nav.calendar}
            compact={singleItem}
          />
        ) : null}
        {historyHref ? (
          <NavLink
            href={historyHref}
            icon={<HistoryIcon />}
            label={messages.nav.history}
            compact={singleItem}
          />
        ) : null}
        {profileHref ? (
          <NavLink
            href={profileHref}
            icon={<ProfileIcon />}
            label={messages.nav.profile}
            compact={singleItem}
          />
        ) : null}
        {settingsHref ? (
          <NavLink
            href={settingsHref}
            icon={<SettingsIcon />}
            label={messages.nav.settings}
            compact={singleItem}
          />
        ) : null}
        {accessHref ? (
          <NavLink
            href={accessHref}
            icon={<AccessIcon />}
            label={messages.nav.access}
            compact={singleItem}
          />
        ) : null}
      </div>
    </nav>
  );
}

function NavLink({
  href,
  icon,
  label,
  compact = false,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className={compact ? compactLinkClassName : stretchedLinkClassName}>
      {icon}
      <span className="text-[11px] font-medium leading-none">{label}</span>
    </Link>
  );
}

function TodayIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 10.5 12 4l8.5 6.5M6 10v8.5a1 1 0 0 0 1 1h3.5V15a1.5 1.5 0 0 1 1.5-1.5h1A1.5 1.5 0 0 1 14.5 15v4.5H18a1 1 0 0 0 1-1V10"
      />
    </svg>
  );
}

function StatsIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 19.5v-6.75M12 19.5V4.5M19.5 19.5v-4.5"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.431.992a6.932 6.932 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.544-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3v2m8-2v2M4.5 9.5h15M6 5.5h12a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8v4l2.5 1.5M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 5.5v4h4"
      />
    </svg>
  );
}

function AccessIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.5 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 19.5v-1.25A3.25 3.25 0 0 1 6.75 15h5.5A3.25 3.25 0 0 1 15.5 18.25V19.5M16.75 8.1a2.75 2.75 0 1 1 0 5.15M20.5 19.5v-1.1a2.9 2.9 0 0 0-2.15-2.8"
      />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.75 19.25a7.25 7.25 0 0 1 14.5 0"
      />
    </svg>
  );
}
