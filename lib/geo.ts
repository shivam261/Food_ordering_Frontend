/** Client-side haversine — used only for the *estimated* delivery fee in the
 * bill; the backend computes the authoritative fee at order creation. */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(a));
}

export function estimateDeliveryFee(distanceKm: number): number {
  return Math.round((30 + 10 * distanceKm) * 100) / 100;
}
