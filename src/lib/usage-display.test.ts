import { describe, expect, it } from "vitest";

import { formatUsagePercent, formatUsagePeriod, formatUsageRenewalDate } from "./usage-display";

describe("usage display", () => {
  it("formats the bar percent", () => {
    expect(formatUsagePercent(0)).toBe("0%");
    expect(formatUsagePercent(47)).toBe("47%");
    expect(formatUsagePercent(100)).toBe("100%");
    expect(formatUsagePercent(47, "fi")).toBe("47\u00A0%");
  });

  it("formats the UTC month and year from periodStart", () => {
    expect(formatUsagePeriod("2026-09-01T00:00:00.000Z")).toBe("September 2026");
    expect(formatUsagePeriod("2026-12-01T00:00:00.000Z", "fi")).toBe("Joulukuu 2026");
  });

  it("formats the UTC renewal date from periodEnd", () => {
    expect(formatUsageRenewalDate("2026-10-01T00:00:00.000Z")).toBe("1 October 2026");
    expect(formatUsageRenewalDate("2027-01-01T00:00:00.000Z", "fi")).toBe("1. tammikuuta 2027");
  });
});
