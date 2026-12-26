import Link from "next/link";
import type { ReactNode } from "react";

import { roundedTileClassName } from "@/lib/rounded-tile";

type AthleteNavLinkIcon = "onboarding" | "history" | "settings" | "access" | "reports";

type AthleteNavLinkListProps = {
  children: ReactNode;
  className?: string;
};

type AthleteNavLinkProps = {
  href: string;
  label: string;
  hint: string;
  icon: AthleteNavLinkIcon;
  className?: string;
};

export function AthleteNavLinkList({ children, className }: AthleteNavLinkListProps) {
  return (
    <nav className={`mt-6 rounded-2xl bg-[#171b22] p-1.5${className ? ` ${className}` : ""}`}>
      {children}
    </nav>
  );
}

export function AthleteNavLink({ href, label, hint, icon, className }: AthleteNavLinkProps) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-[#1c222c] sm:px-3${
        className ? ` ${className}` : ""
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center bg-white/[0.06] text-zinc-300 ${roundedTileClassName}`}
      >
        <AthleteNavLinkIconGlyph icon={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-0.5 block truncate text-sm text-zinc-400">{hint}</span>
      </span>
      <ChevronIcon />
    </Link>
  );
}

function AthleteNavLinkIconGlyph({ icon }: { icon: AthleteNavLinkIcon }) {
  switch (icon) {
    case "onboarding":
      return <OnboardingIcon />;
    case "history":
      return <HistoryIcon />;
    case "settings":
      return <SettingsIcon />;
    case "access":
      return <AccessIcon />;
    case "reports":
      return <ReportsIcon />;
  }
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

function OnboardingIcon() {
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

function HistoryIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 7.5V12l3 1.75M12 4.5a7.5 7.5 0 1 1-6.7 4.15"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.2 5.8v3.4H8.6" />
    </NavIcon>
  );
}

function SettingsIcon() {
  return (
    <NavIcon>
      <g transform="translate(12 12) scale(0.8) translate(-12 -12)" strokeWidth="2.1875">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
        />
        <circle cx="12" cy="12" r="3" />
      </g>
    </NavIcon>
  );
}

function AccessIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.5 19.25v-1.1A3.15 3.15 0 0 0 12.35 15H7.15A3.15 3.15 0 0 0 4 18.15v1.1M9.75 11.75a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM16.25 11.5a2.6 2.6 0 1 0 0-5.2M20 19.25v-.85A2.65 2.65 0 0 0 17.7 15.8"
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

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0 text-zinc-500"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m8 5 5 5-5 5" />
    </svg>
  );
}
