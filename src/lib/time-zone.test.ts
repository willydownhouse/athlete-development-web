import { describe, expect, it } from "vitest";

import {
  formatZonedDateTimeRange,
  formatZonedShortDate,
  formatZonedTimeRange,
  getZonedDayRange,
  getZonedMonthRange,
  getZonedWeekRange,
  isTimeRangeWithin,
  mergeTimeRanges,
  zonedDateTimeToUtcIso,
} from "./time-zone";

describe("zonedDateTimeToUtcIso", () => {
  it("converts Norway summer local time to UTC", () => {
    expect(zonedDateTimeToUtcIso("2026-08-05", "10:00", "Europe/Oslo")).toBe(
      "2026-08-05T08:00:00.000Z",
    );
  });

  it("converts Norway winter local time to UTC", () => {
    expect(zonedDateTimeToUtcIso("2026-01-05", "10:00", "Europe/Oslo")).toBe(
      "2026-01-05T09:00:00.000Z",
    );
  });

  it("defaults missing event time to local midnight", () => {
    expect(zonedDateTimeToUtcIso("2026-08-05", "", "Europe/Oslo")).toBe("2026-08-04T22:00:00.000Z");
  });

  it("rejects invalid local dates and times", () => {
    expect(zonedDateTimeToUtcIso("2026-02-30", "10:00", "Europe/Oslo")).toBeNull();
    expect(zonedDateTimeToUtcIso("2026-08-05", "24:00", "Europe/Oslo")).toBeNull();
    expect(zonedDateTimeToUtcIso("2026-08-05", "10:00", "Invalid/Zone")).toBeNull();
  });
});

describe("zoned ranges", () => {
  it("builds a Norway local day range as UTC boundaries", () => {
    expect(getZonedDayRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"))).toEqual({
      startedAtFrom: "2026-08-04T22:00:00.000Z",
      startedAtTo: "2026-08-05T22:00:00.000Z",
    });
  });

  it("builds a Norway local week range as UTC boundaries", () => {
    const range = getZonedWeekRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"));

    expect(range.startedAtFrom).toBe("2026-08-02T22:00:00.000Z");
    expect(range.startedAtTo).toBe("2026-08-09T22:00:00.000Z");
    expect(range.days.map((day) => day.toISOString())).toEqual([
      "2026-08-02T22:00:00.000Z",
      "2026-08-03T22:00:00.000Z",
      "2026-08-04T22:00:00.000Z",
      "2026-08-05T22:00:00.000Z",
      "2026-08-06T22:00:00.000Z",
      "2026-08-07T22:00:00.000Z",
      "2026-08-08T22:00:00.000Z",
    ]);
  });

  it("builds a Norway local month range as UTC boundaries", () => {
    expect(getZonedMonthRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"))).toEqual({
      startedAtFrom: "2026-07-31T22:00:00.000Z",
      startedAtTo: "2026-08-31T22:00:00.000Z",
    });
  });

  it("merges overlapping ranges to the widest half-open interval", () => {
    const month = getZonedMonthRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"));
    const week = getZonedWeekRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"));

    expect(mergeTimeRanges(month, week)).toEqual({
      startedAtFrom: "2026-07-31T22:00:00.000Z",
      startedAtTo: "2026-08-31T22:00:00.000Z",
    });
  });

  it("detects when a range fits within another", () => {
    const month = getZonedMonthRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"));
    const week = getZonedWeekRange("Europe/Oslo", new Date("2026-08-05T12:00:00.000Z"));
    const merged = mergeTimeRanges(month, week);

    expect(isTimeRangeWithin(week, merged)).toBe(true);
    expect(isTimeRangeWithin(month, merged)).toBe(true);
    expect(
      isTimeRangeWithin(
        getZonedMonthRange("Europe/Oslo", new Date("2026-07-05T12:00:00.000Z")),
        merged,
      ),
    ).toBe(false);
  });
});

describe("formatZonedTimeRange", () => {
  it("formats a start-only time", () => {
    expect(formatZonedTimeRange("Europe/Helsinki", new Date("2026-08-05T16:00:00.000Z"))).toBe(
      "19:00",
    );
  });

  it("formats a same-day start and end as times", () => {
    expect(
      formatZonedTimeRange(
        "Europe/Helsinki",
        new Date("2026-08-05T16:00:00.000Z"),
        new Date("2026-08-05T18:30:00.000Z"),
      ),
    ).toBe("19:00 – 21:30");
  });

  it("includes dates when start and end are on different local days", () => {
    expect(
      formatZonedTimeRange(
        "Europe/Helsinki",
        new Date("2026-08-05T20:00:00.000Z"),
        new Date("2026-08-05T22:00:00.000Z"),
      ),
    ).toBe("Wed 5 Aug 23:00 – Thu 6 Aug 01:00");
  });

  it("includes years when the range crosses a year boundary", () => {
    expect(
      formatZonedTimeRange(
        "Europe/Helsinki",
        new Date("2026-12-31T21:00:00.000Z"),
        new Date("2026-12-31T23:00:00.000Z"),
      ),
    ).toBe("Thu 31 Dec 2026 23:00 – Fri 1 Jan 2027 01:00");
  });
});

describe("formatZonedDateTimeRange", () => {
  const referenceDate = new Date("2026-09-01T12:00:00.000Z");

  it("always includes a short date with the start time", () => {
    expect(
      formatZonedDateTimeRange(
        "Europe/Helsinki",
        new Date("2026-08-05T16:00:00.000Z"),
        null,
        "en",
        referenceDate,
      ),
    ).toBe("Wed 5 Aug · 19:00");
  });

  it("keeps a same-day range on one date", () => {
    expect(
      formatZonedDateTimeRange(
        "Europe/Helsinki",
        new Date("2026-08-05T16:00:00.000Z"),
        new Date("2026-08-05T18:30:00.000Z"),
        "en",
        referenceDate,
      ),
    ).toBe("Wed 5 Aug · 19:00 – 21:30");
  });

  it("shows both dates when the range crosses midnight", () => {
    expect(
      formatZonedDateTimeRange(
        "Europe/Helsinki",
        new Date("2026-08-05T20:00:00.000Z"),
        new Date("2026-08-05T22:00:00.000Z"),
        "en",
        referenceDate,
      ),
    ).toBe("Wed 5 Aug 23:00 – Thu 6 Aug 01:00");
  });

  it("includes the year when the event is from another year", () => {
    expect(
      formatZonedDateTimeRange(
        "Europe/Helsinki",
        new Date("2025-12-20T11:30:00.000Z"),
        null,
        "en",
        referenceDate,
      ),
    ).toBe("Sat 20 Dec 2025 · 13:30");
  });
});

describe("formatZonedShortDate", () => {
  it("keeps the English weekday-day-month shape", () => {
    expect(formatZonedShortDate("Europe/Helsinki", new Date("2026-08-05T16:00:00.000Z"))).toBe(
      "Wed 5 Aug",
    );
  });

  it("formats Finnish weekday and month names", () => {
    expect(
      formatZonedShortDate(
        "Europe/Helsinki",
        new Date("2026-08-05T16:00:00.000Z"),
        new Date(),
        "fi",
      ),
    ).toMatch(/ke 5 /i);
  });
});
