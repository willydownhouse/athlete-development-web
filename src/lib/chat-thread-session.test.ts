import { describe, expect, it } from "vitest";

import { parseGeneralChatThreadId } from "./chat-thread-session";

describe("parseGeneralChatThreadId", () => {
  it("returns a UUID thread id", () => {
    expect(parseGeneralChatThreadId("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(
      "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
  });

  it("rejects a missing or invalid value", () => {
    expect(parseGeneralChatThreadId(undefined)).toBeNull();
    expect(parseGeneralChatThreadId("not-a-thread")).toBeNull();
  });
});
