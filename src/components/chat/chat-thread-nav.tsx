import { ChatThreadNavClient } from "@/components/chat/chat-thread-nav-client";
import { getRequestTimeZone } from "@/lib/time-zone-server";

export async function ChatThreadNav() {
  const timeZone = await getRequestTimeZone();

  return <ChatThreadNavClient timeZone={timeZone} />;
}
