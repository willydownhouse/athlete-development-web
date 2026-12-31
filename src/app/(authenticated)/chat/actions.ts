"use server";

import { updateTag } from "next/cache";

import {
  createChatThread,
  fetchChatThreads,
  fetchOlderChatMessages,
  patchChatThread,
  submitChatMessage,
} from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { athleteEventsCacheTag, eventCacheTag } from "@/lib/cache-tags";
import { getActionMessages, passthroughOrGeneric } from "@/lib/action-messages";
import { CHAT_MESSAGE_CONTENT_MAX_LENGTH } from "@/lib/constants";
import { getRequestLocale } from "@/lib/locale-server";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import type { ChatMessage, ChatRun, ChatThread } from "@/lib/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SendChatMessageState = {
  error?: string;
  run?: ChatRun;
  threadId?: string;
};

async function actionError(error: unknown): Promise<{ error: string }> {
  return { error: passthroughOrGeneric(error, (await getActionMessages()).generic) };
}

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendChatMessageAction(
  _prevState: SendChatMessageState,
  formData: FormData,
): Promise<SendChatMessageState> {
  const [token, actions] = await Promise.all([getAuthBearerToken(), getActionMessages()]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  const threadId = readString(formData, "threadId");
  const startGeneralThread = readString(formData, "startGeneralThread") === "1";
  const clientRequestId = readString(formData, "clientRequestId");
  const content = readString(formData, "content");
  const eventId = readString(formData, "eventId");
  const athleteId = readString(formData, "athleteId");

  if (threadId && !UUID_PATTERN.test(threadId)) {
    return { error: actions.chatThreadMissing };
  }

  if (!threadId && !startGeneralThread) {
    return { error: actions.chatThreadMissing };
  }

  if (!UUID_PATTERN.test(clientRequestId)) {
    return { error: actions.couldNotSendMessage };
  }

  if (!content) {
    return { error: actions.writeMessageFirst };
  }

  if (content.length > CHAT_MESSAGE_CONTENT_MAX_LENGTH) {
    return { error: actions.messageTooLong(CHAT_MESSAGE_CONTENT_MAX_LENGTH) };
  }

  if (eventId && !UUID_PATTERN.test(eventId)) {
    return { error: actions.couldNotSendMessage };
  }

  if (athleteId && !UUID_PATTERN.test(athleteId)) {
    return { error: actions.couldNotSendMessage };
  }

  const [timeZone, locale] = await Promise.all([getRequestTimeZone(), getRequestLocale()]);
  let resolvedThreadId = threadId;

  try {
    if (!resolvedThreadId) {
      const thread = await createChatThread(token, { kind: "general" });
      resolvedThreadId = thread.id;
    }

    const run = await submitChatMessage(token, resolvedThreadId, {
      content,
      clientRequestId,
      timeZone,
      locale,
    });

    if (eventId) {
      updateTag(eventCacheTag(eventId));
    }
    if (athleteId) {
      updateTag(athleteEventsCacheTag(athleteId));
    }

    if (run.status === "failed") {
      return {
        run,
        threadId: resolvedThreadId,
        error: run.failureMessage ?? actions.couldNotCompleteReply,
      };
    }

    return { run, threadId: resolvedThreadId };
  } catch (error) {
    const failure = await actionError(error);
    return resolvedThreadId ? { ...failure, threadId: resolvedThreadId } : failure;
  }
}

export type LoadOlderChatMessagesResult = {
  error?: string;
  items?: ChatMessage[];
  hasMore?: boolean;
};

export async function loadOlderChatMessagesAction(
  threadId: string,
  before: string,
): Promise<LoadOlderChatMessagesResult> {
  const [token, actions] = await Promise.all([getAuthBearerToken(), getActionMessages()]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (!UUID_PATTERN.test(threadId) || !UUID_PATTERN.test(before)) {
    return { error: actions.loadOlderMessages };
  }

  try {
    const result = await fetchOlderChatMessages(token, threadId, before);
    return {
      items: result.items,
      hasMore: result.pagination.hasMore,
    };
  } catch (error) {
    return await actionError(error);
  }
}

export async function loadFocusedEventChatMessagesAction(
  threadId: string,
  before?: string,
): Promise<LoadOlderChatMessagesResult> {
  const [token, actions] = await Promise.all([getAuthBearerToken(), getActionMessages()]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (!UUID_PATTERN.test(threadId)) {
    return { error: actions.loadEarlierUpdates };
  }

  if (before && !UUID_PATTERN.test(before)) {
    return { error: actions.loadEarlierUpdates };
  }

  try {
    const result = await fetchOlderChatMessages(token, threadId, before);
    return {
      items: result.items,
      hasMore: result.pagination.hasMore,
    };
  } catch (error) {
    return await actionError(error);
  }
}

export type ListChatThreadsResult = {
  error?: string;
  items?: ChatThread[];
  hasMore?: boolean;
};

export async function listChatThreadsAction(
  before?: string,
  archived = false,
): Promise<ListChatThreadsResult> {
  const [token, actions] = await Promise.all([getAuthBearerToken(), getActionMessages()]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (before && !UUID_PATTERN.test(before)) {
    return { error: actions.loadThreads };
  }

  try {
    const result = await fetchChatThreads(token, { before, archived });
    return {
      items: result.items,
      hasMore: result.pagination.hasMore,
    };
  } catch (error) {
    return await actionError(error);
  }
}

export type SetChatThreadArchivedResult = {
  error?: string;
  thread?: ChatThread;
};

export async function setChatThreadArchivedAction(
  threadId: string,
  archived: boolean,
): Promise<SetChatThreadArchivedResult> {
  const [token, actions] = await Promise.all([getAuthBearerToken(), getActionMessages()]);

  if (!token) {
    return { error: actions.signInAgain };
  }

  if (!UUID_PATTERN.test(threadId)) {
    return { error: archived ? actions.archiveThread : actions.unarchiveThread };
  }

  try {
    const thread = await patchChatThread(token, threadId, { archived });
    return { thread };
  } catch (error) {
    return await actionError(error);
  }
}
