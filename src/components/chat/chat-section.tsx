import { ChatView } from "@/components/chat/chat-view";
import { NewGeneralChatView } from "@/components/chat/new-general-chat-view";
import { getActionMessages, passthroughOrGeneric } from "@/lib/action-messages";
import {
  ApiError,
  createChatThread,
  fetchAthleteOnboardingSummary,
  fetchChatThread,
  fetchLatestChatMessages,
} from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { loadActiveChatThreadsFirstPage } from "@/lib/chat-threads-data";
import { ONBOARDING_ATHLETE_QUERY_PARAM, onboardingChatQuery } from "@/lib/onboarding-chat";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import type { ChatMessage, ChatThread } from "@/lib/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ChatSectionProps = {
  searchParams?: Promise<Partial<Record<typeof ONBOARDING_ATHLETE_QUERY_PARAM, string | string[]>>>;
  threadId?: string;
};

export async function ChatSection({ searchParams, threadId: requestedThreadId }: ChatSectionProps) {
  const query = onboardingChatQuery(
    searchParams ? (await searchParams)[ONBOARDING_ATHLETE_QUERY_PARAM] : undefined,
  );
  const [token, timeZone, actions] = await Promise.all([
    getAuthBearerToken(),
    getRequestTimeZone(),
    getActionMessages(),
  ]);
  const nowIso = new Date().toISOString();

  const openingExistingThread = requestedThreadId !== undefined;
  const onboardingAthleteId =
    !openingExistingThread && query.kind === "interview" ? query.athleteId : null;
  const transcriptKey = openingExistingThread
    ? requestedThreadId
    : query.kind === "interview"
      ? query.athleteId
      : query.kind;
  let onboardingHasSummary = false;

  if (!token) {
    return (
      <ChatView
        key={transcriptKey}
        threadId={null}
        thread={null}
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

  if (!openingExistingThread && query.kind === "general") {
    const firstPage = await loadActiveChatThreadsFirstPage();
    return (
      <NewGeneralChatView
        timeZone={timeZone}
        nowIso={nowIso}
        hasActiveThreads={firstPage.items.length > 0}
      />
    );
  }

  let threadId: string | null = null;
  let thread: ChatThread | null = null;
  let messages: ChatMessage[] = [];
  let hasMore = false;
  let loadError: string | null = null;

  if (openingExistingThread) {
    const normalizedThreadId = requestedThreadId.trim();

    if (!UUID_PATTERN.test(normalizedThreadId)) {
      loadError = actions.chatThreadNotFound;
    } else {
      try {
        const fetchedThread = await fetchChatThread(token, normalizedThreadId);
        if (fetchedThread.kind !== "general") {
          loadError = actions.chatThreadNotFound;
        } else {
          threadId = fetchedThread.id;
          thread = fetchedThread;
        }
      } catch (error) {
        loadError =
          error instanceof ApiError && error.status === 404
            ? actions.chatThreadNotFound
            : passthroughOrGeneric(error, actions.loadChat);
      }
    }
  } else if (query.kind === "invalid") {
    loadError = actions.loadMessages;
  } else if (query.kind === "interview") {
    try {
      const createdThread = await createChatThread(token, {
        kind: "onboarding",
        scopeId: query.athleteId,
      });
      threadId = createdThread.id;
      thread = createdThread;
    } catch (error) {
      loadError = passthroughOrGeneric(error, actions.loadChat);
    }
  }

  if (threadId && !loadError && (openingExistingThread || query.kind === "interview")) {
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
      thread={thread}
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
