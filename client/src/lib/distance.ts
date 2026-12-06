export type DistanceUnit = "km" | "mi";

const METERS_PER_UNIT: Record<DistanceUnit, number> = {
  km: 1000,
  mi: 1609.344,
};

export function formatDistanceValue(meters: number, unit: DistanceUnit): string {
  return (meters / METERS_PER_UNIT[unit]).toFixed(1);
}

export function getDistanceUnitLabel(unit: DistanceUnit): string {
  return unit === "km" ? "kilometers" : "miles";
}
