import { describe, expect, it } from "vitest";

import { formatUsagePercent, formatUsagePeriod } from "./usage-display";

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
});
