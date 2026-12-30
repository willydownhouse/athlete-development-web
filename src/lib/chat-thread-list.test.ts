import { describe, expect, it } from "vitest";

import {
  chatThreadFromSend,
  chatThreadTitleFromMessage,
  upsertChatThread,
} from "./chat-thread-list";
import type { ChatThread } from "./types";

function thread(id: string, title: string, lastMessageAt: string): ChatThread {
  return {
    id,
    kind: "general",
    scopeId: null,
    title,
    lastMessageAt,
    archivedAt: null,
    createdAt: lastMessageAt,
    updatedAt: lastMessageAt,
  };
}

describe("chatThreadTitleFromMessage", () => {
  it("uses the first 60 characters of the message", () => {
    expect(chatThreadTitleFromMessage(`  ${"a".repeat(70)}  `)).toBe("a".repeat(60));
  });
});

describe("upsertChatThread", () => {
  it("adds a new thread at the top", () => {
    const current = [thread("thread-1", "First", "2026-09-01T12:00:00.000Z")];
    const next = thread("thread-2", "Second", "2026-09-02T12:00:00.000Z");

    expect(upsertChatThread(current, next).map((item) => item.id)).toEqual([
      "thread-2",
      "thread-1",
    ]);
  });

  it("moves an existing thread to the top and keeps its title", () => {
    const current = [
      thread("thread-1", "First", "2026-09-01T12:00:00.000Z"),
      thread("thread-2", "Second", "2026-09-01T11:00:00.000Z"),
    ];
    const updated = chatThreadFromSend({
      threadId: "thread-2",
      content: "Later message",
      sentAt: "2026-09-02T12:00:00.000Z",
      existing: current[1],
    });

    const result = upsertChatThread(current, updated);
    expect(result.map((item) => item.id)).toEqual(["thread-2", "thread-1"]);
    expect(result[0]?.title).toBe("Second");
    expect(result[0]?.lastMessageAt).toBe("2026-09-02T12:00:00.000Z");
  });
});
