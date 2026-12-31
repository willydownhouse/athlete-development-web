import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api";
import type { ChatRun, ChatThread } from "@/lib/types";

vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
}));

vi.mock("@/lib/auth-token", () => ({
  getAuthBearerToken: vi.fn(),
}));

vi.mock("@/lib/action-messages", () => ({
  getActionMessages: vi.fn(),
  passthroughOrGeneric: (error: unknown, generic: string) =>
    error instanceof Error ? error.message : generic,
}));

vi.mock("@/lib/time-zone-server", () => ({
  getRequestTimeZone: vi.fn(),
}));

vi.mock("@/lib/locale-server", () => ({
  getRequestLocale: vi.fn(),
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    createChatThread: vi.fn(),
    submitChatMessage: vi.fn(),
  };
});

const { getAuthBearerToken } = await import("@/lib/auth-token");
const { getActionMessages } = await import("@/lib/action-messages");
const { getRequestTimeZone } = await import("@/lib/time-zone-server");
const { getRequestLocale } = await import("@/lib/locale-server");
const { createChatThread, submitChatMessage } = await import("@/lib/api");
const { sendChatMessageAction } = await import("./actions");

const threadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const clientRequestId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function thread(): ChatThread {
  return {
    id: threadId,
    kind: "general",
    scopeId: null,
    title: null,
    lastMessageAt: "2026-09-01T12:00:00.000Z",
    archivedAt: null,
    createdAt: "2026-09-01T12:00:00.000Z",
    updatedAt: "2026-09-01T12:00:00.000Z",
  };
}

function run(): ChatRun {
  return {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    chatThreadId: threadId,
    status: "completed",
    failureCode: null,
    failureMessage: null,
    createdAt: "2026-09-01T12:00:00.000Z",
    updatedAt: "2026-09-01T12:00:00.000Z",
    completedAt: "2026-09-01T12:00:00.000Z",
    userMessage: {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      chatThreadId: threadId,
      role: "user",
      content: "Hello Toby",
      clientRequestId,
      createdAt: "2026-09-01T12:00:00.000Z",
    },
    assistantMessage: {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
      chatThreadId: threadId,
      role: "assistant",
      content: "Hi",
      clientRequestId: null,
      createdAt: "2026-09-01T12:00:01.000Z",
    },
    toolCalls: [],
  };
}

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

describe("sendChatMessageAction", () => {
  beforeEach(() => {
    vi.mocked(getAuthBearerToken).mockResolvedValue("token");
    vi.mocked(getActionMessages).mockResolvedValue({
      chatThreadMissing: "Chat thread is missing",
      couldNotSendMessage: "Could not send that message",
      writeMessageFirst: "Write a message first",
      messageTooLong: (max: number) => `Keep messages under ${max} characters`,
      couldNotCompleteReply: "Could not complete that reply",
      signInAgain: "Sign in again",
      generic: "Something went wrong",
    } as Awaited<ReturnType<typeof getActionMessages>>);
    vi.mocked(getRequestTimeZone).mockResolvedValue("Europe/Helsinki");
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    vi.mocked(createChatThread).mockReset();
    vi.mocked(submitChatMessage).mockReset();
    vi.mocked(createChatThread).mockResolvedValue(thread());
    vi.mocked(submitChatMessage).mockResolvedValue(run());
  });

  it("creates a general thread and sends the first message in one action", async () => {
    const result = await sendChatMessageAction(
      {},
      form({
        startGeneralThread: "1",
        clientRequestId,
        content: "Hello Toby",
      }),
    );

    expect(createChatThread).toHaveBeenCalledWith("token", { kind: "general" });
    expect(submitChatMessage).toHaveBeenCalledWith("token", threadId, {
      content: "Hello Toby",
      clientRequestId,
      timeZone: "Europe/Helsinki",
      locale: "en",
    });
    expect(result.threadId).toBe(threadId);
    expect(result.run?.chatThreadId).toBe(threadId);
  });

  it("sends later messages to the existing thread without creating another", async () => {
    await sendChatMessageAction(
      {},
      form({
        threadId,
        clientRequestId,
        content: "Second message",
      }),
    );

    expect(createChatThread).not.toHaveBeenCalled();
    expect(submitChatMessage).toHaveBeenCalledWith(
      "token",
      threadId,
      expect.objectContaining({ content: "Second message" }),
    );
  });

  it("returns the created thread id when the first send fails so a retry can reuse it", async () => {
    vi.mocked(submitChatMessage).mockRejectedValueOnce(new ApiError("Send failed", 500));

    const failed = await sendChatMessageAction(
      {},
      form({
        startGeneralThread: "1",
        clientRequestId,
        content: "Hello Toby",
      }),
    );

    expect(failed.threadId).toBe(threadId);
    expect(failed.error).toBe("Send failed");

    const retried = await sendChatMessageAction(
      failed,
      form({
        threadId: failed.threadId ?? "",
        clientRequestId,
        content: "Hello Toby",
      }),
    );

    expect(createChatThread).toHaveBeenCalledTimes(1);
    expect(submitChatMessage).toHaveBeenNthCalledWith(
      2,
      "token",
      threadId,
      expect.objectContaining({ content: "Hello Toby" }),
    );
    expect(retried.run?.chatThreadId).toBe(threadId);
  });
});
