import { describe, expect, it } from "vitest";

import { EVENT_DATE_PICKER_FUTURE_YEARS, eventDatePickerToYear } from "./date-range";

describe("eventDatePickerToYear", () => {
  it("includes future years beyond the current calendar year", () => {
    const referenceDate = new Date(2026, 11, 28);

    expect(eventDatePickerToYear(referenceDate)).toBe(2026 + EVENT_DATE_PICKER_FUTURE_YEARS);
    expect(eventDatePickerToYear(referenceDate)).toBeGreaterThan(referenceDate.getFullYear());
  });
});
