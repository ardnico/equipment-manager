import type {
  Desk,
  Device,
  DeviceStatus,
  Monitor,
  Reservation,
  Slot,
  SlotContent,
  TierId,
  Wiring,
} from "@/types/domain";

const tierOrder: Record<TierId, number> = {
  upper: 0,
  middle: 1,
  lower: 2,
};

const emptyStatusCounts: Record<DeviceStatus, number> = {
  running: 0,
  reserved: 0,
  maintenance: 0,
  stopped: 0,
};

export interface SelectedSlotDisplayInfo {
  desk: Desk;
  slot: Slot;
  content: SlotContent;
  device: Device | null;
  monitor: Monitor | null;
  title: string;
}

export interface DeskUsageSummary {
  desk: Desk;
  totalSlots: number;
  usedSlots: number;
  emptySlots: number;
  equipmentSlots: number;
  monitorSlots: number;
  statusCounts: Record<DeviceStatus, number>;
}

export function getDeviceById(devices: Device[], deviceId: string | null): Device | null {
  if (!deviceId) return null;
  return devices.find((device) => device.id === deviceId) ?? null;
}

export function getDeviceBySlotId(devices: Device[], slotId: string): Device | null {
  return devices.find((device) => device.slotId === slotId) ?? null;
}

export function getMonitorById(monitors: Monitor[], monitorId: string | null): Monitor | null {
  if (!monitorId) return null;
  return monitors.find((monitor) => monitor.id === monitorId) ?? null;
}

export function getSlotsByDeskId(slots: Slot[], deskId: string): Slot[] {
  return slots
    .filter((slot) => slot.deskId === deskId)
    .sort((left, right) => compareSlots(left, right));
}

export function getSlotContentBySlotId(slotContents: SlotContent[], slotId: string): SlotContent {
  return slotContents.find((content) => content.slotId === slotId) ?? { kind: "empty", slotId };
}

export function getSelectedSlotDisplayInfo(
  desks: Desk[],
  slots: Slot[],
  slotContents: SlotContent[],
  devices: Device[],
  monitors: Monitor[],
  selectedSlotId: string | null,
): SelectedSlotDisplayInfo | null {
  if (!selectedSlotId) return null;

  const slot = slots.find((candidate) => candidate.id === selectedSlotId);
  if (!slot) return null;

  const desk = desks.find((candidate) => candidate.id === slot.deskId);
  if (!desk) return null;

  const content = getSlotContentBySlotId(slotContents, selectedSlotId);
  const device =
    content.kind === "equipment" ? getDeviceById(devices, content.deviceId) : null;
  const monitor =
    content.kind === "monitor" ? getMonitorById(monitors, content.monitorId) : null;

  return {
    desk,
    slot,
    content,
    device,
    monitor,
    title: device?.name ?? monitor?.name ?? slot.label,
  };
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

export function getTierUsage(
  slots: Slot[],
  slotContents: SlotContent[],
  tier: TierId,
  deskId?: string,
): {
  total: number;
  used: number;
} {
  const tierSlots = slots.filter(
    (slot) => slot.tier === tier && (deskId === undefined || slot.deskId === deskId),
  );
  const used = tierSlots.filter(
    (slot) => getSlotContentBySlotId(slotContents, slot.id).kind !== "empty",
  ).length;

  return {
    total: tierSlots.length,
    used,
  };
}

export function getDeskUsageSummaries(
  desks: Desk[],
  slots: Slot[],
  slotContents: SlotContent[],
  devices: Device[],
): DeskUsageSummary[] {
  return desks.map((desk) => getDeskUsageSummary(desk, slots, slotContents, devices));
}

export function getDeskUsageSummary(
  desk: Desk,
  slots: Slot[],
  slotContents: SlotContent[],
  devices: Device[],
): DeskUsageSummary {
  const deskSlots = getSlotsByDeskId(slots, desk.id);
  const statusCounts = { ...emptyStatusCounts };
  let equipmentSlots = 0;
  let monitorSlots = 0;
  let emptySlots = 0;

  for (const slot of deskSlots) {
    const content = getSlotContentBySlotId(slotContents, slot.id);

    if (content.kind === "equipment") {
      equipmentSlots += 1;
      const device = getDeviceById(devices, content.deviceId);
      if (device) {
        statusCounts[device.status] += 1;
      }
      continue;
    }

    if (content.kind === "monitor") {
      monitorSlots += 1;
      continue;
    }

    emptySlots += 1;
  }

  return {
    desk,
    totalSlots: deskSlots.length,
    usedSlots: equipmentSlots + monitorSlots,
    emptySlots,
    equipmentSlots,
    monitorSlots,
    statusCounts,
  };
}

function compareSlots(left: Slot, right: Slot): number {
  const tierDiff = tierOrder[left.tier] - tierOrder[right.tier];

  if (tierDiff !== 0) {
    return tierDiff;
  }

  return left.index - right.index;
}
