import type { ReactNode } from "react";

import { VisibleViewportFrame } from "@/components/visible-viewport-frame";

export function ChatPageFrame({ children }: { children: ReactNode }) {
  return (
    <VisibleViewportFrame className="relative mx-auto flex h-[calc(100svh-3.75rem)] w-full max-w-md flex-col overflow-hidden px-4 pt-4 sm:px-6 lg:h-svh lg:max-w-3xl lg:px-10">
      {children}
    </VisibleViewportFrame>
  );
}
