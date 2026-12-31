import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { RefreshOnResume } from "@/components/refresh-on-resume";
import { fetchChatThreads } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getIsAdminUser } from "@/lib/is-admin-user";
import { loadShellAthletes } from "@/lib/shell-data";
import type { ChatThread } from "@/lib/types";

async function loadActiveChatThreads(
  token: string,
): Promise<{ items: ChatThread[]; hasMore: boolean }> {
  try {
    const result = await fetchChatThreads(token);
    return { items: result.items, hasMore: result.pagination.hasMore };
  } catch {
    return { items: [], hasMore: false };
  }
}

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  const token = await getAuthBearerToken();

  if (!token) {
    redirect("/");
  }

  const [athletes, isAdmin, threadPage] = await Promise.all([
    loadShellAthletes(token),
    getIsAdminUser(),
    loadActiveChatThreads(token),
  ]);

  return (
    <AppShell
      userName={session.user.name ?? ""}
      userEmail={session.user.email ?? ""}
      userImage={session.user.image ?? null}
      isAdmin={isAdmin}
      athletes={athletes}
      initialThreads={threadPage.items}
      initialHasMore={threadPage.hasMore}
    >
      <RefreshOnResume />
      {children}
    </AppShell>
  );
}
