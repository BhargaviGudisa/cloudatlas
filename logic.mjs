export const regions = [
  ["Virginia", "AWS", -77, 39, 0.096],
  ["Oregon", "AWS", -121, 45, 0.091],
  ["Frankfurt", "Azure", 8.68, 50, 0.117],
  ["London", "Google Cloud", -0.12, 51.5, 0.123],
  ["Mumbai", "AWS", 72.9, 19, 0.106],
  ["Singapore", "Google Cloud", 103.8, 1.3, 0.113],
  ["Tokyo", "Azure", 139.7, 35.7, 0.128],
  ["Sydney", "AWS", 151, -34, 0.121],
  ["São Paulo", "Google Cloud", -46.6, -23.5, 0.14],
  ["Cape Town", "Azure", 18.4, -33.9, 0.136],
];
export function distance(a, b) {
  const rad = Math.PI / 180;
  const d =
    Math.sin(((a[3] - b[3]) * rad) / 2) ** 2 +
    Math.cos(a[3] * rad) *
      Math.cos(b[3] * rad) *
      Math.sin(((a[2] - b[2]) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, d)));
}
export function plan(primary, backup, units, down) {
  if (
    primary === backup ||
    !Number.isInteger(units) ||
    units < 1 ||
    units > 500
  )
    throw Error("Choose distinct regions and 1–500 instances");
  const km = distance(primary, backup);
  const active = down ? backup : primary;
  const cost = units * 730 * (active[4] + (down ? 0 : backup[4] * 0.2));
  return { km, ms: Math.ceil(km * 0.015 + 5), cost, active };
}
