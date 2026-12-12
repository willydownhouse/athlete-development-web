import { describe, expect, it } from "vitest";

import {
  currentMonthStart,
  formatMonthTitle,
  isMonthStart,
  resolveMonthlyReportWrite,
  resolveReportsMonth,
  shiftMonthStart,
} from "./monthly-report";

describe("reports month", () => {
  it("uses the calendar month in the request time zone", () => {
    expect(currentMonthStart("UTC", new Date("2026-12-01T00:30:00.000Z"))).toBe("2026-12-01");
    expect(currentMonthStart("Europe/Helsinki", new Date("2026-11-30T22:30:00.000Z"))).toBe(
      "2026-12-01",
    );
    expect(currentMonthStart("Europe/Helsinki", new Date("2026-11-30T21:30:00.000Z"))).toBe(
      "2026-11-01",
    );
  });

  it("steps whole months and rejects a day that is not the first", () => {
    expect(shiftMonthStart("2026-01-01", -1)).toBe("2025-12-01");
    expect(shiftMonthStart("2026-12-01", 1)).toBe("2027-01-01");
    expect(formatMonthTitle("2026-02-01", "en")).toBe("February 2026");
    expect(formatMonthTitle("2026-02-01", "fi")).toBe("Helmikuu 2026");
    expect(isMonthStart("2026-02-01")).toBe(true);
    expect(isMonthStart("2026-02-02")).toBe(false);
    expect(isMonthStart("2026-13-01")).toBe(false);
  });

  it("keeps a past month and falls back when the query is missing, invalid, or in the future", () => {
    const now = new Date("2026-12-11T12:00:00.000Z");

    expect(resolveReportsMonth({ month: "2026-02-01" }, "UTC", now)).toEqual({
      monthStart: "2026-02-01",
      isDefault: false,
    });
    expect(resolveReportsMonth({}, "UTC", now)).toEqual({
      monthStart: "2026-12-01",
      isDefault: true,
    });
    expect(resolveReportsMonth({ month: "2026-12-11" }, "UTC", now).isDefault).toBe(true);
    expect(resolveReportsMonth({ month: "2027-01-01" }, "UTC", now)).toEqual({
      monthStart: "2026-12-01",
      isDefault: true,
    });
  });
});

describe("monthly report write", () => {
  it("creates, regenerates, waits, or stops at the limit", () => {
    expect(resolveMonthlyReportWrite(null, false)).toEqual({ mode: "create", label: "generate" });
    expect(resolveMonthlyReportWrite({ status: "skipped", regenerationCount: 0 }, false)).toEqual({
      mode: "create",
      label: "generate",
    });
    expect(resolveMonthlyReportWrite({ status: "failed", regenerationCount: 0 }, true)).toEqual({
      mode: "create",
      label: "regenerate",
    });
    expect(resolveMonthlyReportWrite({ status: "done", regenerationCount: 2 }, true)).toEqual({
      mode: "regenerate",
      label: "regenerate",
    });
    expect(resolveMonthlyReportWrite({ status: "done", regenerationCount: 3 }, true)).toEqual({
      mode: "limit",
      label: "regenerate",
    });
    expect(resolveMonthlyReportWrite({ status: "running", regenerationCount: 0 }, false)).toEqual({
      mode: "busy",
      label: "generate",
    });
  });
});
