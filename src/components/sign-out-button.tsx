import type { ReactNode } from "react";

import { signOutAction } from "@/app/actions/auth";

type SignOutButtonProps = {
  className?: string;
  label?: string;
  icon?: ReactNode;
};

export function SignOutButton({
  className = "rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100",
  label = "Sign out",
  icon,
}: SignOutButtonProps) {
  return (
    <form action={signOutAction}>
      <button type="submit" className={className}>
        {icon}
        {label}
      </button>
    </form>
  );
}
