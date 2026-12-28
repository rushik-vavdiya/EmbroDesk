import { addDays } from "../../../shared/format.js";

const pad = (n) => String(n).padStart(2, "0");
// Day `d` of a month, or its last day when the month is shorter. `m` may run below 1.
const day = (y, m, d) => {
  const last = new Date(Date.UTC(y, m, 0));
  return `${last.getUTCFullYear()}-${pad(last.getUTCMonth() + 1)}-${pad(Math.min(d, last.getUTCDate()))}`;
};

// The period to compare with. A month so far is set against the same days of the month before,
// a financial year so far against the year before, and anything else against the same number of days just before it.
export const previousRange = (from, to, fyStartMonth = 4) => {
  const [y, m, d] = from.split("-").map(Number), [ty, tm, td] = to.split("-").map(Number);
  if (d === 1 && y === ty && m === tm) return [day(y, m - 1, 1), day(y, m - 1, to === day(ty, tm, 31) ? 31 : td)];
  const nextYearStart = `${y + 1}-${pad(fyStartMonth)}-01`;
  if (d === 1 && m === fyStartMonth && to < nextYearStart) return [day(y - 1, m, 1), day(ty - 1, tm, to === day(ty, tm, 31) ? 31 : td)];
  const length = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
  return [addDays(from, -length), addDays(from, -1)];
};
