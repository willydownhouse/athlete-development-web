"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { AcentAppWordmark } from "@/components/acent-app-wordmark";
import { navLinkClass } from "@/components/app-shell-nav-styles";
import { AthleteAvatarImage } from "@/components/dashboard/athlete-avatar-image";
import { athleteInitials } from "@/components/dashboard/athlete-meta";
import { roundedTileClassName } from "@/lib/rounded-tile";

import { AdminNav } from "./admin-nav";

type AdminShellProps = {
  userName: string;
  userEmail: string;
  userImage?: string | null;
  children: React.ReactNode;
};

function accountLabel(name: string, email: string): string {
  const trimmedName = name.trim();

  if (trimmedName) {
    return trimmedName;
  }

  return email.trim();
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function AdminShell({ userName, userEmail, userImage = null, children }: AdminShellProps) {
  const label = accountLabel(userName, userEmail);
  const initials = athleteInitials(label || "?");
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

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
    <div className="scheme-dark flex min-h-screen bg-[#0b0d10] text-white">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,16rem)] flex-col border-r border-white/5 bg-[#12161d] transition-transform duration-200 ease-in-out lg:w-64 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-4 pt-5 pb-3 sm:px-5 sm:pt-6 sm:pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Admin</p>
          <AcentAppWordmark as="p" className="mt-1 text-lg" />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <AdminNav onNavigate={closeMobile} />
        </div>

        <div className="px-3 py-3">
          <Link href="/dashboard" className={navLinkClass(false)} onClick={closeMobile}>
            Back to app
          </Link>
          <div className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden bg-[#2a2f38] text-xs font-semibold text-white ${roundedTileClassName}`}
            >
              {userImage ? (
                <AthleteAvatarImage src={userImage} alt="" initials={initials} />
              ) : (
                initials
              )}
            </span>
            <span className="min-w-0 flex-1 truncate font-medium text-white">{label}</span>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/5 bg-[#0b0d10]/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#171b22] p-2 text-zinc-200 transition hover:bg-[#1f2530]"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </button>
          <p className="min-w-0 truncate text-lg font-semibold text-white">Admin</p>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
