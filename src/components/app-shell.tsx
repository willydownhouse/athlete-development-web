import { Suspense } from "react";

import { AppShellClient } from "@/components/app-shell-client";
import { ChatNavRow } from "@/components/chat/chat-thread-nav-client";
import { ChatThreadNav } from "@/components/chat/chat-thread-nav";
import { assertApiAccess } from "@/lib/assert-api-access";
import { loadAthleteAvatarUrls } from "@/lib/load-athlete-avatar-url";
import { loadPendingInviteCount } from "@/lib/load-invitation-inbox";
import { getRequestLocale } from "@/lib/locale-server";
import type { Athlete, ChatThread } from "@/lib/types";

type AppShellProps = {
  userName: string;
  userEmail: string;
  userImage?: string | null;
  isAdmin?: boolean;
  athletes?: Athlete[];
  initialThreads: ChatThread[];
  initialHasMore: boolean;
  children: React.ReactNode;
};

export async function AppShell(props: AppShellProps) {
  await assertApiAccess();
  const [pendingInviteCount, locale, athleteAvatarUrls] = await Promise.all([
    loadPendingInviteCount(),
    getRequestLocale(),
    loadAthleteAvatarUrls((props.athletes ?? []).map((athlete) => athlete.id)),
  ]);

  return (
    <AppShellClient
      {...props}
      pendingInviteCount={pendingInviteCount}
      locale={locale}
      athleteAvatarUrls={athleteAvatarUrls}
      chatNav={
        <Suspense
          fallback={
            <Suspense fallback={null}>
              <ChatNavRow />
            </Suspense>
          }
        >
          <ChatThreadNav />
        </Suspense>
      }
    />
  );
}
