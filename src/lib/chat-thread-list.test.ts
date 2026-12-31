import { describe, expect, it } from "vitest";

import {
  chatThreadFromSend,
  chatThreadTitleFromMessage,
  existingChatThreadForSend,
  insertChatThreadByActivity,
  mergeChatThreadsByActivity,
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

describe("insertChatThreadByActivity", () => {
  it("puts an unarchived thread back in last-message order", () => {
    const current = [
      thread("thread-1", "First", "2026-09-03T12:00:00.000Z"),
      thread("thread-3", "Third", "2026-09-01T12:00:00.000Z"),
    ];
    const restored = thread("thread-2", "Second", "2026-09-02T12:00:00.000Z");

    expect(insertChatThreadByActivity(current, restored).map((item) => item.id)).toEqual([
      "thread-1",
      "thread-2",
      "thread-3",
    ]);
  });
});

describe("mergeChatThreadsByActivity", () => {
  it("keeps the list ordered when a newer page is appended after an older insert", () => {
    const current = [
      thread("thread-1", "First", "2026-09-03T12:00:00.000Z"),
      thread("thread-2", "Second", "2026-09-02T12:00:00.000Z"),
      thread("thread-4", "Fourth", "2026-09-01T12:00:00.000Z"),
    ];
    const page = [
      thread("thread-3", "Third", "2026-09-01T18:00:00.000Z"),
      thread("thread-5", "Fifth", "2026-08-31T12:00:00.000Z"),
    ];

    expect(mergeChatThreadsByActivity(current, page).map((item) => item.id)).toEqual([
      "thread-1",
      "thread-2",
      "thread-3",
      "thread-4",
      "thread-5",
    ]);
  });

  it("places a newer refreshed thread in activity order and keeps the client copy", () => {
    const current = [
      thread("thread-1", "Client title", "2026-09-02T12:00:00.000Z"),
      thread("thread-3", "Third", "2026-09-01T12:00:00.000Z"),
    ];
    const refreshed = [
      thread("thread-2", "Server title", "2026-09-03T12:00:00.000Z"),
      thread("thread-1", "Server title", "2026-09-02T12:00:00.000Z"),
    ];

    const merged = mergeChatThreadsByActivity(current, refreshed);
    expect(merged.map((item) => item.id)).toEqual(["thread-2", "thread-1", "thread-3"]);
    expect(merged[1]?.title).toBe("Client title");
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

  it("keeps the loaded thread title when the thread is not in the list", () => {
    const loaded = thread("thread-6", "Older conversation", "2026-08-01T12:00:00.000Z");
    const current = [thread("thread-1", "First", "2026-09-01T12:00:00.000Z")];
    const existing = existingChatThreadForSend(current, loaded.id, loaded);
    const updated = chatThreadFromSend({
      threadId: loaded.id,
      content: "Later message",
      sentAt: "2026-09-02T12:00:00.000Z",
      existing,
    });

    const result = upsertChatThread(current, updated);
    expect(existing?.title).toBe("Older conversation");
    expect(result.map((item) => item.id)).toEqual(["thread-6", "thread-1"]);
    expect(result[0]?.title).toBe("Older conversation");
    expect(result[0]?.createdAt).toBe("2026-08-01T12:00:00.000Z");
  });
});

describe("existingChatThreadForSend", () => {
  it("prefers the listed thread over the loaded fallback", () => {
    const listed = thread("thread-1", "Listed title", "2026-09-01T12:00:00.000Z");
    const loaded = thread("thread-1", "Loaded title", "2026-08-01T12:00:00.000Z");

    expect(existingChatThreadForSend([listed], "thread-1", loaded)?.title).toBe("Listed title");
  });

  it("uses the loaded thread when it is missing from the list", () => {
    const loaded = thread("thread-6", "Older conversation", "2026-08-01T12:00:00.000Z");

    expect(existingChatThreadForSend([], "thread-6", loaded)).toEqual(loaded);
    expect(existingChatThreadForSend([], "thread-6", null)).toBeUndefined();
  });
});
