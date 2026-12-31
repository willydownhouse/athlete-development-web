import { Suspense } from "react";

import { ChatPageFrame } from "@/components/chat/chat-page-frame";
import { ChatSection } from "@/components/chat/chat-section";
import { ChatSectionSkeleton } from "@/components/chat/chat-section-skeleton";

export const maxDuration = 240;

type ChatPageProps = {
  searchParams: Promise<{ onboardingAthleteId?: string | string[] }>;
};

export default function ChatPage({ searchParams }: ChatPageProps) {
  return (
    <ChatPageFrame>
      <Suspense fallback={<ChatSectionSkeleton />}>
        <ChatSection searchParams={searchParams} />
      </Suspense>
    </ChatPageFrame>
  );
}
