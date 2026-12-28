import { describe, expect, it } from "vitest";

import {
  EVENT_DATE_PICKER_FUTURE_YEARS,
  NEXT_YEAR_DATE_PICKER_FUTURE_YEARS,
  eventDatePickerToYear,
  nextYearDatePickerToYear,
} from "./date-range";

describe("eventDatePickerToYear", () => {
  it("allows event form dates up to 5 years ahead", () => {
    const referenceDate = new Date(2026, 11, 28);

    expect(EVENT_DATE_PICKER_FUTURE_YEARS).toBe(5);
    expect(eventDatePickerToYear(referenceDate)).toBe(2031);
  });
});

describe("nextYearDatePickerToYear", () => {
  it("allows copy and filter dates through next year", () => {
    const referenceDate = new Date(2026, 11, 28);

    expect(NEXT_YEAR_DATE_PICKER_FUTURE_YEARS).toBe(1);
    expect(nextYearDatePickerToYear(referenceDate)).toBe(2027);
  });
});
