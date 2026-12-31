import { Suspense } from "react";

import { ChatPageFrame } from "@/components/chat/chat-page-frame";
import { ChatSection } from "@/components/chat/chat-section";
import { ChatSectionSkeleton } from "@/components/chat/chat-section-skeleton";

export const maxDuration = 240;

type ChatThreadPageProps = {
  params: Promise<{ threadId: string }>;
};

export default function ChatThreadPage({ params }: ChatThreadPageProps) {
  return (
    <ChatPageFrame>
      <Suspense fallback={<ChatSectionSkeleton />}>
        <ChatThreadSection params={params} />
      </Suspense>
    </ChatPageFrame>
  );
}

async function ChatThreadSection({ params }: ChatThreadPageProps) {
  const { threadId } = await params;
  return <ChatSection threadId={threadId} />;
}
