import { describe, expect, it } from "vitest";

import {
  addMondayWeeks,
  defaultWeeklyJobListRange,
  formatWeeklyPeriodRange,
  inclusivePeriodEnd,
  isCompletedWeeklyWeek,
  isMondayDate,
  isoWeekFromMonday,
  mondaysInWeeklyJobListRange,
  resolveWeeklyJobListRange,
  resolveWeeklyReportWrite,
  shiftWeeklyJobListRange,
  WEEKLY_JOB_LIST_MAX_WEEKS,
  weeklyIndexRows,
} from "./weekly-report";
import type { WeeklyReportJob } from "./types";

describe("inclusivePeriodEnd", () => {
  it("returns the Sunday before an exclusive Monday end", () => {
    expect(inclusivePeriodEnd("2026-10-26")).toBe("2026-10-25");
    expect(inclusivePeriodEnd("2026-11-01")).toBe("2026-10-31");
  });
});

describe("weekly job list range", () => {
  it("uses the local Monday window of 12 weeks", () => {
    expect(
      defaultWeeklyJobListRange("Europe/Helsinki", new Date("2026-12-01T10:00:00.000Z")),
    ).toEqual({
      from: "2026-09-14",
      to: "2026-12-07",
    });
    expect(WEEKLY_JOB_LIST_MAX_WEEKS).toBe(12);
  });

  it("accepts a Monday window and falls back when it is invalid", () => {
    const timeZone = "UTC";
    const now = new Date("2026-12-01T12:00:00.000Z");

    expect(
      resolveWeeklyJobListRange({ from: "2026-10-12", to: "2026-10-26" }, timeZone, now),
    ).toEqual({
      from: "2026-10-12",
      to: "2026-10-26",
      isDefault: false,
    });
    expect(
      resolveWeeklyJobListRange({ from: "2026-10-13", to: "2026-10-26" }, timeZone, now).isDefault,
    ).toBe(true);
    expect(resolveWeeklyJobListRange({}, timeZone, now).isDefault).toBe(true);
    expect(
      resolveWeeklyJobListRange({ from: "2026-06-08", to: "2026-12-07" }, timeZone, now).isDefault,
    ).toBe(true);
  });

  it("shifts the window by whole weeks", () => {
    expect(shiftWeeklyJobListRange({ from: "2026-09-14", to: "2026-12-07" }, -12)).toEqual({
      from: "2026-06-22",
      to: "2026-09-14",
    });
    expect(addMondayWeeks("2026-11-30", 1)).toBe("2026-12-07");
    expect(isMondayDate("2026-11-30")).toBe(true);
    expect(isMondayDate("2026-12-01")).toBe(false);
  });

  it("lists Mondays newest first and maps jobs onto those weeks", () => {
    const range = { from: "2026-10-12", to: "2026-11-02" };

    expect(mondaysInWeeklyJobListRange(range)).toEqual(["2026-10-26", "2026-10-19", "2026-10-12"]);

    const job = {
      id: "00000000-0000-4000-8000-000000000012",
      type: "weekly" as const,
      periodStart: "2026-10-19",
      periodEnd: "2026-10-26",
      status: "done" as const,
      reason: null,
      error: null,
      locale: "en" as const,
      model: "gpt-6-luna",
      attempts: 1,
      regenerationCount: 0,
      createdAt: "2026-12-01T09:00:00.000Z",
      startedAt: "2026-12-01T09:00:00.000Z",
      finishedAt: "2026-12-01T09:00:02.000Z",
    };

    expect(weeklyIndexRows(range, [job])).toEqual([
      { weekStart: "2026-10-26", periodEnd: "2026-11-02", job: null },
      { weekStart: "2026-10-19", periodEnd: "2026-10-26", job },
      { weekStart: "2026-10-12", periodEnd: "2026-10-19", job: null },
    ]);
  });

  it("formats an exclusive Monday end as an inclusive range", () => {
    expect(formatWeeklyPeriodRange("2026-10-19", "2026-10-26", "en")).toBe(
      "19\u2009\u2013\u200925 Oct 2026",
    );
    expect(formatWeeklyPeriodRange("2026-10-19", "2026-10-26", "fi")).toBe("19.\u201325.10.2026");
    expect(formatWeeklyPeriodRange("2026-10-26", "2026-11-02", "en")).toBe(
      "26 Oct\u2009\u2013\u20091 Nov 2026",
    );
    expect(formatWeeklyPeriodRange("2026-10-26", "2026-11-02", "fi")).toBe("26.10.\u20131.11.2026");
    expect(formatWeeklyPeriodRange("2026-12-28", "2027-01-04", "en")).toBe(
      "28 Dec 2026\u2009\u2013\u20093 Jan 2027",
    );
    expect(formatWeeklyPeriodRange("2026-12-28", "2027-01-04", "fi")).toBe(
      "28.12.2026\u20133.1.2027",
    );
  });

  it("reads the ISO week from a Monday date", () => {
    expect(isoWeekFromMonday("2026-10-19")).toBe(43);
    expect(isoWeekFromMonday("2026-12-28")).toBe(53);
    expect(isoWeekFromMonday("2025-12-29")).toBe(1);
  });
});

describe("isCompletedWeeklyWeek", () => {
  it("treats a week as complete at local Monday midnight of the next week", () => {
    const timeZone = "Europe/Helsinki";
    const justBeforeEnd = new Date("2026-10-25T21:59:59.999Z");
    const atEnd = new Date("2026-10-25T22:00:00.000Z");

    expect(isCompletedWeeklyWeek("2026-10-19", timeZone, justBeforeEnd)).toBe(false);
    expect(isCompletedWeeklyWeek("2026-10-19", timeZone, atEnd)).toBe(true);
    expect(isCompletedWeeklyWeek("2026-10-26", timeZone, atEnd)).toBe(false);
    expect(isCompletedWeeklyWeek("2026-10-12", timeZone, justBeforeEnd)).toBe(true);
    expect(isCompletedWeeklyWeek("2026-10-20", timeZone, atEnd)).toBe(false);
  });
});

describe("resolveWeeklyReportWrite", () => {
  const job = (status: WeeklyReportJob["status"]): WeeklyReportJob => ({
    id: "00000000-0000-4000-8000-000000000012",
    type: "weekly",
    periodStart: "2026-10-19",
    periodEnd: "2026-10-26",
    status,
    reason: status === "skipped" ? "no events" : null,
    error: status === "failed" ? "model failed" : null,
    locale: "en",
    model: "gpt-6-luna",
    attempts: 1,
    regenerationCount: 0,
    createdAt: "2026-12-01T09:00:00.000Z",
    startedAt: "2026-12-01T09:00:00.000Z",
    finishedAt: status === "running" || status === "pending" ? null : "2026-12-01T09:00:02.000Z",
  });

  it("creates when there is no job, including a CLI summary without a job", () => {
    expect(resolveWeeklyReportWrite(null, false)).toEqual({ mode: "create", label: "generate" });
    expect(resolveWeeklyReportWrite(null, true)).toEqual({ mode: "create", label: "regenerate" });
  });

  it("retries skipped or failed jobs with create", () => {
    expect(resolveWeeklyReportWrite(job("skipped"), false)).toEqual({
      mode: "create",
      label: "generate",
    });
    expect(resolveWeeklyReportWrite(job("failed"), false)).toEqual({
      mode: "create",
      label: "generate",
    });
  });

  it("regenerates a done job and waits while one is running", () => {
    expect(resolveWeeklyReportWrite(job("done"), true)).toEqual({
      mode: "regenerate",
      label: "regenerate",
    });
    expect(resolveWeeklyReportWrite(job("running"), false)).toEqual({
      mode: "busy",
      label: "generate",
    });
  });

  it("hides regenerate after three replacements of a done report", () => {
    expect(resolveWeeklyReportWrite({ ...job("done"), regenerationCount: 2 }, true)).toEqual({
      mode: "regenerate",
      label: "regenerate",
    });
    expect(resolveWeeklyReportWrite({ ...job("done"), regenerationCount: 3 }, true)).toEqual({
      mode: "limit",
      label: "regenerate",
    });
    expect(resolveWeeklyReportWrite({ ...job("failed"), regenerationCount: 3 }, false)).toEqual({
      mode: "create",
      label: "generate",
    });
  });
});
