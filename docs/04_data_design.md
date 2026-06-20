# 04. データ設計

## TypeScript Domain Types

```ts
export type DeviceStatus =
  | "running"
  | "reserved"
  | "maintenance"
  | "stopped"
  | "empty";

export type TierId = "upper" | "middle" | "lower";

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
  index: number;
  label: string;
}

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
```

## DB化時のテーブル候補

- rooms
- desks
- slots
- devices
- reservations
- wirings
- users
- audit_logs

## 初期Mock Data

MVPでは `frontend/lib/mock-data.ts` に固定データを置く。
