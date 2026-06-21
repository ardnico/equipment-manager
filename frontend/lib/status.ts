import type { DeviceStatus, MonitorStatus, SlotContentKind } from "@/types/domain";

export function getStatusLabel(status: DeviceStatus): string {
  switch (status) {
    case "running":
      return "Running";
    case "reserved":
      return "Reserved";
    case "maintenance":
      return "Maintenance";
    case "stopped":
      return "Stopped";
  }
}

export function getMonitorStatusLabel(status: MonitorStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "standby":
      return "Standby";
    case "offline":
      return "Offline";
  }
}

export function getSlotContentKindLabel(kind: SlotContentKind): string {
  switch (kind) {
    case "empty":
      return "Empty";
    case "equipment":
      return "Equipment";
    case "monitor":
      return "Monitor";
  }
}
