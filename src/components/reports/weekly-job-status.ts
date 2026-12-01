import type { WeeklyReportJobStatus } from "@/lib/types";

export const WEEKLY_JOB_STATUS_CHIP: Record<WeeklyReportJobStatus, string> = {
  pending: "bg-[#2c2114] text-[#ffb35a]",
  running: "bg-[#2c2114] text-[#ffb35a]",
  done: "bg-[#163028] text-[#8ee0b8]",
  skipped: "bg-[#1a2c3a] text-[#9ec9e8]",
  failed: "bg-[#2c1618] text-[#ff8d7a]",
};

export const WEEKLY_JOB_NONE_CHIP = "bg-white/5 text-zinc-500";
