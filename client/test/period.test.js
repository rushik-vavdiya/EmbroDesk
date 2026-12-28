import { describe, expect, it } from "vitest";
import { previousRange } from "../src/lib/period.js";

describe("the period to compare with", () => {
  it("sets a month so far against the same days of the month before", () => {
    expect(previousRange("2026-12-01", "2026-12-28")).toEqual(["2026-11-01", "2026-11-28"]);
    expect(previousRange("2027-01-01", "2027-01-15")).toEqual(["2026-12-01", "2026-12-15"]);
    expect(previousRange("2026-03-01", "2026-03-30")).toEqual(["2026-02-01", "2026-02-28"]);
  });
  it("sets a whole month against the whole month before", () => expect(previousRange("2026-11-01", "2026-11-30")).toEqual(["2026-10-01", "2026-10-31"]));
  it("sets a financial year so far against the year before", () => expect(previousRange("2026-04-01", "2026-12-28")).toEqual(["2025-04-01", "2025-12-28"]));
  it("sets other periods against the same number of days just before", () => {
    expect(previousRange("2026-12-28", "2026-12-28")).toEqual(["2026-12-27", "2026-12-27"]);
    expect(previousRange("2026-12-22", "2026-12-28")).toEqual(["2026-12-15", "2026-12-21"]);
  });
});
