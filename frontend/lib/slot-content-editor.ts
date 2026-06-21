import type {
  Device,
  DeviceStatus,
  Monitor,
  MonitorStatus,
  SlotContent,
  SlotContentKind,
} from "@/types/domain";

export const slotContentKindOptions: SlotContentKind[] = ["empty", "equipment", "monitor"];
export const deviceStatusOptions: DeviceStatus[] = [
  "running",
  "reserved",
  "maintenance",
  "stopped",
];
export const monitorStatusOptions: MonitorStatus[] = ["active", "standby", "offline"];

export type SlotContentDraft =
  | {
      kind: "empty";
    }
  | {
      kind: "equipment";
      name: string;
      model: string;
      status: DeviceStatus;
      owner: string;
      purpose: string;
      osFw: string;
      ipAddress: string;
      memo: string;
    }
  | {
      kind: "monitor";
      name: string;
      model: string;
      status: MonitorStatus;
      owner: string;
      inputSource: string;
      memo: string;
    };

export interface EditableSlotContentState {
  slotContents: SlotContent[];
  devices: Device[];
  monitors: Monitor[];
}

export function createDefaultSlotContentDraft(kind: SlotContentKind): SlotContentDraft {
  if (kind === "equipment") {
    return {
      kind,
      name: "New Equipment",
      model: "MI5000",
      status: "stopped",
      owner: "Unassigned",
      purpose: "",
      osFw: "",
      ipAddress: "",
      memo: "",
    };
  }

  if (kind === "monitor") {
    return {
      kind,
      name: "New Monitor",
      model: "HDMI Monitor",
      status: "standby",
      owner: "Shared",
      inputSource: "Unassigned",
      memo: "",
    };
  }

  return { kind };
}

export function createSlotContentDraft(
  content: SlotContent,
  device: Device | null,
  monitor: Monitor | null,
): SlotContentDraft {
  if (content.kind === "equipment" && device) {
    return {
      kind: "equipment",
      name: device.name,
      model: device.model,
      status: device.status,
      owner: device.owner,
      purpose: device.purpose,
      osFw: device.osFw,
      ipAddress: device.ipAddress,
      memo: device.memo,
    };
  }

  if (content.kind === "monitor" && monitor) {
    return {
      kind: "monitor",
      name: monitor.name,
      model: monitor.model,
      status: monitor.status,
      owner: monitor.owner,
      inputSource: monitor.inputSource,
      memo: monitor.memo,
    };
  }

  return createDefaultSlotContentDraft(content.kind);
}

export function applySlotContentDraft(
  state: EditableSlotContentState,
  selectedSlotId: string,
  draft: SlotContentDraft,
): EditableSlotContentState {
  if (draft.kind === "empty") {
    return {
      slotContents: replaceSlotContent(state.slotContents, {
        kind: "empty",
        slotId: selectedSlotId,
      }),
      devices: state.devices.filter((device) => device.slotId !== selectedSlotId),
      monitors: state.monitors.filter((monitor) => monitor.slotId !== selectedSlotId),
    };
  }

  if (draft.kind === "equipment") {
    const existingDevice = state.devices.find((device) => device.slotId === selectedSlotId);
    const nextDevice: Device = {
      id: existingDevice?.id ?? getMockEquipmentId(selectedSlotId),
      slotId: selectedSlotId,
      name: draft.name,
      model: draft.model,
      status: draft.status,
      owner: draft.owner,
      purpose: draft.purpose,
      osFw: draft.osFw,
      ipAddress: draft.ipAddress,
      installedAt: existingDevice?.installedAt ?? "",
      maintenanceUntil: existingDevice?.maintenanceUntil ?? "",
      memo: draft.memo,
    };

    return {
      slotContents: replaceSlotContent(state.slotContents, {
        kind: "equipment",
        slotId: selectedSlotId,
        deviceId: nextDevice.id,
      }),
      devices: [
        ...state.devices.filter(
          (device) => device.slotId !== selectedSlotId && device.id !== nextDevice.id,
        ),
        nextDevice,
      ],
      monitors: state.monitors.filter((monitor) => monitor.slotId !== selectedSlotId),
    };
  }

  const existingMonitor = state.monitors.find((monitor) => monitor.slotId === selectedSlotId);
  const nextMonitor: Monitor = {
    id: existingMonitor?.id ?? getMockMonitorId(selectedSlotId),
    slotId: selectedSlotId,
    name: draft.name,
    model: draft.model,
    status: draft.status,
    inputSource: draft.inputSource,
    owner: draft.owner,
    purpose: existingMonitor?.purpose ?? "",
    installedAt: existingMonitor?.installedAt ?? "",
    memo: draft.memo,
  };

  return {
    slotContents: replaceSlotContent(state.slotContents, {
      kind: "monitor",
      slotId: selectedSlotId,
      monitorId: nextMonitor.id,
    }),
    devices: state.devices.filter((device) => device.slotId !== selectedSlotId),
    monitors: [
      ...state.monitors.filter(
        (monitor) => monitor.slotId !== selectedSlotId && monitor.id !== nextMonitor.id,
      ),
      nextMonitor,
    ],
  };
}

function replaceSlotContent(slotContents: SlotContent[], nextContent: SlotContent): SlotContent[] {
  let didReplace = false;
  const nextSlotContents = slotContents.map((content) => {
    if (content.slotId !== nextContent.slotId) {
      return content;
    }

    didReplace = true;
    return nextContent;
  });

  return didReplace ? nextSlotContents : [...nextSlotContents, nextContent];
}

function getMockEquipmentId(slotId: string): string {
  return `mock-equipment-${slotId}`;
}

function getMockMonitorId(slotId: string): string {
  return `mock-monitor-${slotId}`;
}
