export function isTravelUnavailable(status: string | undefined, availableWeight: number | undefined) {
  return (status != null && status.trim().toLowerCase() !== 'active') ||
    !Number.isFinite(Number(availableWeight)) || Number(availableWeight) <= 0;
}
