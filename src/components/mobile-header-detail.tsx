"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";

import type { WeeklyReportJobStatus } from "@/lib/types";

export type MobileHeaderDetailValue = {
  date: string | null;
  status: WeeklyReportJobStatus | null;
};

const MobileHeaderDetailContext = createContext<MobileHeaderDetailValue | null>(null);
const SetMobileHeaderDetailContext = createContext<
  (detail: MobileHeaderDetailValue | null) => void
>(() => {});

export function MobileHeaderDetailProvider({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<MobileHeaderDetailValue | null>(null);

  return (
    <SetMobileHeaderDetailContext.Provider value={setDetail}>
      <MobileHeaderDetailContext.Provider value={detail}>
        {children}
      </MobileHeaderDetailContext.Provider>
    </SetMobileHeaderDetailContext.Provider>
  );
}

export function useMobileHeaderDetail(): MobileHeaderDetailValue | null {
  return useContext(MobileHeaderDetailContext);
}

export function MobileHeaderDetail({
  date,
  status,
}: {
  date: string | null;
  status: WeeklyReportJobStatus | null;
}) {
  const setDetail = useContext(SetMobileHeaderDetailContext);

  useLayoutEffect(() => {
    setDetail({ date, status });
    return () => setDetail(null);
  }, [date, status, setDetail]);

  return null;
}
