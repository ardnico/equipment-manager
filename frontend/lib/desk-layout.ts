import type { Desk, Device, Monitor, Slot, SlotContent, TierId } from "../types/domain";

export interface SlotPosition {
  x: number;
  y: number;
  z: number;
}

export interface SlotPlacement {
  desk: Desk;
  slot: Slot;
  deskPosition: SlotPosition;
  localPosition: SlotPosition;
  worldPosition: SlotPosition;
  content: SlotContent;
  device: Device | null;
  monitor: Monitor | null;
}

const deskSpacing = 7;

const tierOrder: Record<TierId, number> = {
  upper: 0,
  middle: 1,
  lower: 2,
};

const tierY: Record<TierId, number> = {
  upper: 2.4,
  middle: 1.2,
  lower: 0,
};

const slotXByIndex = new Map<number, number>([
  [1, -2],
  [2, 0],
  [3, 2],
]);

export function getDeskPosition(deskIndex: number, deskCount: number): SlotPosition {
  return {
    x: (deskIndex - (deskCount - 1) / 2) * deskSpacing,
    y: 0,
    z: 0,
  };
}

export function getSlotPosition(slot: Pick<Slot, "tier" | "index">): SlotPosition {
  const x = slotXByIndex.get(slot.index);

  if (x === undefined) {
    throw new Error(`Unsupported slot index: ${slot.index}`);
  }

  return {
    x,
    y: tierY[slot.tier],
    z: 0,
  };
}

export function compareSlots(left: Slot, right: Slot): number {
  const tierDiff = tierOrder[left.tier] - tierOrder[right.tier];

  if (tierDiff !== 0) {
    return tierDiff;
  }

  return left.index - right.index;
}

export function buildDeskSlotPlacements(
  desks: Desk[],
  slots: Slot[],
  slotContents: SlotContent[],
  devices: Device[],
  monitors: Monitor[],
): SlotPlacement[] {
  const slotContentBySlotId = new Map(slotContents.map((content) => [content.slotId, content]));
  const deviceById = new Map(devices.map((device) => [device.id, device]));
  const monitorById = new Map(monitors.map((monitor) => [monitor.id, monitor]));

  return desks.flatMap((desk, deskIndex) => {
    const deskPosition = getDeskPosition(deskIndex, desks.length);

    return slots
      .filter((slot) => slot.deskId === desk.id)
      .sort(compareSlots)
      .map((slot) => {
        const localPosition = getSlotPosition(slot);
        const content = slotContentBySlotId.get(slot.id) ?? { kind: "empty", slotId: slot.id };
        const device =
          content.kind === "equipment" ? deviceById.get(content.deviceId) ?? null : null;
        const monitor =
          content.kind === "monitor" ? monitorById.get(content.monitorId) ?? null : null;

        return {
          desk,
          slot,
          deskPosition,
          localPosition,
          worldPosition: {
            x: deskPosition.x + localPosition.x,
            y: deskPosition.y + localPosition.y,
            z: deskPosition.z + localPosition.z,
          },
          content,
          device,
          monitor,
        };
      });
  });
}
