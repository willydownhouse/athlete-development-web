export const GENERAL_CHAT_THREAD_COOKIE = "generalChatThreadId";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseGeneralChatThreadId(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return UUID_PATTERN.test(trimmed) ? trimmed : null;
}
