// Fixed fare per trip, in RWF, for each service.
// SAMPLE PRICES — replace with the real fares the owner sets.
export const fares: Record<string, number> = {
  "Land Way": 15000,
  "Water Way": 40000,
  "Air Way": 250000,
  "Special & Events": 100000,
};

export const serviceNames = Object.keys(fares);

export function formatRwf(amount: number): string {
  return `${amount.toLocaleString("en-US")} RWF`;
}
