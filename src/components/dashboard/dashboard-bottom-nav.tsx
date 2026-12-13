import Link from "next/link";
import type { ReactNode } from "react";

import { getRequestLocale } from "@/lib/locale-server";
import { getMessages } from "@/lib/messages";

import { athleteBottomNavHrefs, type AthleteBottomNavPage } from "./dashboard-nav";

const linkClassName =
  "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition hover:text-white";

type DashboardBottomNavProps = {
  athleteId: string;
  current?: AthleteBottomNavPage;
};

export async function DashboardBottomNav({ athleteId, current }: DashboardBottomNavProps) {
  const messages = getMessages(await getRequestLocale());
  const hrefs = athleteBottomNavHrefs(athleteId);

  return (
    <nav
      aria-label={messages.nav.athletePages}
      className="fixed inset-x-0 bottom-0 z-30 bg-[#0b0d10]/95 backdrop-blur lg:hidden"
    >
      <div className="flex px-4 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6">
        <NavLink
          href={hrefs.todayHref}
          icon={<TodayIcon />}
          label={messages.nav.today}
          active={current === "today"}
        />
        <NavLink
          href={hrefs.calendarHref}
          icon={<CalendarIcon />}
          label={messages.nav.calendar}
          active={current === "calendar"}
        />
        <NavLink
          href={hrefs.reportsHref}
          icon={<ReportsIcon />}
          label={messages.nav.reports}
          active={current === "reports"}
        />
        <NavLink
          href={hrefs.profileHref}
          icon={<ProfileIcon />}
          label={messages.nav.profile}
          active={current === "profile"}
        />
      </div>
    </nav>
  );
}

function NavLink({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${linkClassName} ${active ? "text-white" : "text-zinc-400"}`}
    >
      {icon}
      <span className="text-[11px] font-medium leading-none">{label}</span>
      <span
        aria-hidden="true"
        className={`h-0.5 w-4 rounded-full ${active ? "bg-white" : "invisible"}`}
      />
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

function CalendarIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3v2m8-2v2M4.5 9.5h15M6 5.5h12a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z"
      />
    </NavIcon>
  );
}

function ReportsIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 3.75h6.25L18.5 8.5v11.75a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 3.75V8.5h5M8.5 12.5h7M8.5 16h7" />
    </NavIcon>
  );
}

function ProfileIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.75 19.25a7.25 7.25 0 0 1 14.5 0"
      />
    </NavIcon>
  );
}
