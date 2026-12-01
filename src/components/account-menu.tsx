"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { navLinkClass } from "@/components/app-shell-nav-styles";
import { AthleteAvatarImage } from "@/components/dashboard/athlete-avatar-image";
import { athleteInitials } from "@/components/dashboard/athlete-meta";
import {
  INVITES_HREF,
  isInvitesPath,
  isOnboardingPath,
  isUsagePath,
  USAGE_HREF,
} from "@/components/dashboard/dashboard-nav";
import { LanguageToggle } from "@/components/language-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import type { AppLocale } from "@/lib/locale";
import { getMessages } from "@/lib/messages";
import { roundedTileClassName } from "@/lib/rounded-tile";

type AccountMenuProps = {
  name: string;
  email: string;
  imageUrl?: string | null;
  isAdmin?: boolean;
  pendingInviteCount?: number;
  locale: AppLocale;
  onNavigate?: () => void;
};

function accountLabel(name: string, email: string): string {
  const trimmedName = name.trim();

  if (trimmedName) {
    return trimmedName;
  }

  return email.trim();
}

export function AccountMenu({
  name,
  email,
  imageUrl = null,
  isAdmin = false,
  pendingInviteCount = 0,
  locale,
  onNavigate,
}: AccountMenuProps) {
  const pathname = usePathname();
  const messages = getMessages(locale);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const open = openPathname === pathname;
  const label = accountLabel(name, email);
  const initials = athleteInitials(label || "?");

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenPathname(null);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setOpenPathname(null);
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const close = () => {
    setOpenPathname(null);
    onNavigate?.();
  };

  return (
    <div ref={rootRef} className="relative">
      {open ? (
        <div
          id={menuId}
          className="absolute right-0 bottom-full left-0 z-10 mb-2 max-h-[calc(100svh-7.5rem)] space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-[#1c222c] p-1.5 shadow-lg"
        >
          <MenuLink href="/onboarding" active={isOnboardingPath(pathname)} onClick={close}>
            <AddAthleteIcon />
            {messages.nav.addAthlete}
          </MenuLink>
          <MenuLink href={USAGE_HREF} active={isUsagePath(pathname)} onClick={close}>
            <UsageIcon />
            {messages.nav.usage}
          </MenuLink>
          <MenuLink href={INVITES_HREF} active={isInvitesPath(pathname)} onClick={close}>
            <InvitesIcon />
            <span className="min-w-0 flex-1 truncate">{messages.nav.invites}</span>
            {pendingInviteCount > 0 ? <CountBadge count={pendingInviteCount} /> : null}
          </MenuLink>
          {isAdmin ? (
            <MenuLink href="/admin" active={pathname.startsWith("/admin")} onClick={close}>
              <AdminIcon />
              {messages.common.admin}
            </MenuLink>
          ) : null}
          <div className="border-t border-white/10 px-1.5 pt-2 pb-1">
            <LanguageToggle locale={locale} />
          </div>
          <SignOutButton
            className={`${navLinkClass(false)} w-full text-left`}
            icon={<SignOutIcon />}
            label={messages.common.signOut}
          />
        </div>
      ) : null}

      <button
        type="button"
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-white/5 ${
          open ? "bg-white/5 text-white" : "text-zinc-300 hover:text-white"
        }`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        aria-label={
          pendingInviteCount > 0
            ? [label, messages.nav.accountMenuPending(pendingInviteCount)]
                .filter(Boolean)
                .join(", ")
            : undefined
        }
        onClick={() => setOpenPathname((current) => (current === pathname ? null : pathname))}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden bg-[#2a2f38] text-xs font-semibold text-white ${roundedTileClassName}`}
        >
          {imageUrl ? <AthleteAvatarImage src={imageUrl} alt="" initials={initials} /> : initials}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium text-white">{label}</span>
        {pendingInviteCount > 0 ? <PendingInvitesMark /> : null}
      </button>
    </div>
  );
}

function MenuLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Link href={href} onClick={onClick} className={navLinkClass(active)}>
      {children}
    </Link>
  );
}

function PendingInvitesMark() {
  return (
    <span
      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#b7d7ec]/15 text-[#b7d7ec]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.5 8 12 13.25 19.5 8M5.5 6.5h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"
        />
      </svg>
    </span>
  );
}

function CountBadge({ count }: { count: number }) {
  return (
    <span
      className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#b7d7ec] px-1.5 text-[11px] font-semibold text-[#1a2430]"
      aria-hidden="true"
    >
      {count}
    </span>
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

function InvitesIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 8 12 13.25 19.5 8M5.5 6.5h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"
      />
    </NavIcon>
  );
}

function UsageIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 19.5v-6.75M12 19.5V4.5M19.5 19.5v-4.5"
      />
    </NavIcon>
  );
}

function AddAthleteIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.5 19.5v-1.25A3.25 3.25 0 0 0 12.25 15h-5.5A3.25 3.25 0 0 0 3.5 18.25v1.25M9.5 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 8.5v5M14.5 11H19.5"
      />
    </NavIcon>
  );
}

function SignOutIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.5 7V6a2 2 0 0 1 2-2H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7.5a2 2 0 0 1-2-2v-1"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h10M11 8.5 14.5 12 11 15.5" />
    </NavIcon>
  );
}

function AdminIcon() {
  return (
    <NavIcon>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.5 19.5 7v4.5c0 4.5-3.1 7.8-7.5 9-4.4-1.2-7.5-4.5-7.5-9V7L12 3.5Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.2 11.2 14l3.3-3.5" />
    </NavIcon>
  );
}
