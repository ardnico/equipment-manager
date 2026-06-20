import type { Device, Reservation, Slot, TierId, Wiring } from "@/types/domain";

export function getDeviceById(devices: Device[], deviceId: string | null): Device | null {
  if (!deviceId) return null;
  return devices.find((device) => device.id === deviceId) ?? null;
}

export function getDeviceBySlotId(devices: Device[], slotId: string): Device | null {
  return devices.find((device) => device.slotId === slotId) ?? null;
}

export function getReservationsByDeviceId(
  reservations: Reservation[],
  deviceId: string | null,
): Reservation[] {
  if (!deviceId) return [];
  return reservations.filter((reservation) => reservation.deviceId === deviceId);
}

export function getWiringsByDeviceId(wirings: Wiring[], deviceId: string | null): Wiring[] {
  if (!deviceId) return [];
  return wirings.filter((wiring) => wiring.deviceId === deviceId);
}

export function getTierUsage(slots: Slot[], devices: Device[], tier: TierId): {
  total: number;
  used: number;
} {
  const tierSlots = slots.filter((slot) => slot.tier === tier);
  const used = tierSlots.filter((slot) =>
    devices.some((device) => device.slotId === slot.id),
  ).length;

  return {
    total: tierSlots.length,
    used,
  };
}
