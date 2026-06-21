export type DeviceStatus =
  | "running"
  | "reserved"
  | "maintenance"
  | "stopped";

export type MonitorStatus = "active" | "standby" | "offline";

export type SlotContentKind = "empty" | "equipment" | "monitor";

export type TierId = "upper" | "middle" | "lower";

export type SlotIndex = 1 | 2 | 3;

export interface Room {
  id: string;
  name: string;
}

export interface Desk {
  id: string;
  roomId: string;
  name: string;
}

export interface Slot {
  id: string;
  deskId: string;
  tier: TierId;
  index: SlotIndex;
  label: string;
}

export type SlotContent =
  | {
      kind: "empty";
      slotId: string;
    }
  | {
      kind: "equipment";
      slotId: string;
      deviceId: string;
    }
  | {
      kind: "monitor";
      slotId: string;
      monitorId: string;
    };

export interface Device {
  id: string;
  slotId: string;
  name: string;
  model: string;
  status: DeviceStatus;
  owner: string;
  purpose: string;
  osFw: string;
  ipAddress: string;
  installedAt: string;
  maintenanceUntil: string;
  memo: string;
}

export interface Monitor {
  id: string;
  slotId: string;
  name: string;
  model: string;
  status: MonitorStatus;
  inputSource: string;
  owner: string;
  purpose: string;
  installedAt: string;
  memo: string;
}

export interface Reservation {
  id: string;
  deviceId: string;
  startAt: string;
  endAt: string;
  user: string;
  purpose: string;
}

export interface Wiring {
  id: string;
  deviceId: string;
  portName: string;
  targetName: string;
  targetPort: string;
  kind: "LAN" | "COM" | "PCIe" | "Power" | "ManagementLAN";
}
