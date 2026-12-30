import { cookies } from "next/headers";

import { ChatView } from "@/components/chat/chat-view";
import { getActionMessages, passthroughOrGeneric } from "@/lib/action-messages";
import {
  createChatThread,
  fetchAthleteOnboardingSummary,
  fetchChatThread,
  fetchLatestChatMessages,
} from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { GENERAL_CHAT_THREAD_COOKIE, parseGeneralChatThreadId } from "@/lib/chat-thread-session";
import { ONBOARDING_ATHLETE_QUERY_PARAM, onboardingChatQuery } from "@/lib/onboarding-chat";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import type { ChatMessage } from "@/lib/types";

type ChatSectionProps = {
  searchParams: Promise<Partial<Record<typeof ONBOARDING_ATHLETE_QUERY_PARAM, string | string[]>>>;
};

export async function ChatSection({ searchParams }: ChatSectionProps) {
  const query = onboardingChatQuery((await searchParams)[ONBOARDING_ATHLETE_QUERY_PARAM]);
  const [token, timeZone, actions] = await Promise.all([
    getAuthBearerToken(),
    getRequestTimeZone(),
    getActionMessages(),
  ]);
  const nowIso = new Date().toISOString();

  const onboardingAthleteId = query.kind === "interview" ? query.athleteId : null;
  const transcriptKey = query.kind === "interview" ? query.athleteId : query.kind;
  let onboardingHasSummary = false;

  if (!token) {
    return (
      <ChatView
        key={transcriptKey}
        threadId={null}
        messages={[]}
        hasMore={false}
        timeZone={timeZone}
        nowIso={nowIso}
        onboardingAthleteId={onboardingAthleteId}
        onboardingHasSummary={false}
        loadError={actions.signInAgain}
      />
    );
  }

  let threadId: string | null = null;
  let messages: ChatMessage[] = [];
  let hasMore = false;
  let loadError: string | null = null;

  try {
    if (query.kind === "general") {
      const cookieThreadId = parseGeneralChatThreadId(
        (await cookies()).get(GENERAL_CHAT_THREAD_COOKIE)?.value,
      );

      if (cookieThreadId) {
        try {
          const existing = await fetchChatThread(token, cookieThreadId);
          if (existing.kind === "general") {
            threadId = existing.id;
          }
        } catch {
          threadId = null;
        }
      }
    }

    if (!threadId) {
      const thread =
        query.kind === "interview"
          ? await createChatThread(token, { kind: "onboarding", scopeId: query.athleteId })
          : await createChatThread(token, { kind: "general" });
      threadId = thread.id;
    }
  } catch (error) {
    loadError = passthroughOrGeneric(error, actions.loadChat);
  }

  if (threadId && query.kind === "invalid") {
    loadError = actions.loadMessages;
  } else if (threadId) {
    try {
      const latest = await fetchLatestChatMessages(token, threadId);
      messages = latest.items;
      hasMore = latest.pagination.hasMore;
    } catch (error) {
      loadError = passthroughOrGeneric(error, actions.loadMessages);
    }

    if (!loadError && query.kind === "interview" && messages.length === 0) {
      try {
        onboardingHasSummary =
          (await fetchAthleteOnboardingSummary(token, query.athleteId)) !== null;
      } catch {
        onboardingHasSummary = false;
      }
    }
  }

  return (
    <ChatView
      key={transcriptKey}
      threadId={threadId}
      messages={messages}
      hasMore={hasMore}
      timeZone={timeZone}
      nowIso={nowIso}
      onboardingAthleteId={onboardingAthleteId}
      onboardingHasSummary={onboardingHasSummary}
      loadError={loadError}
    />
  );
}
