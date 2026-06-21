import type {
  Desk,
  Device,
  Monitor,
  Reservation,
  Room,
  Slot,
  SlotContent,
  SlotIndex,
  TierId,
  Wiring,
} from "@/types/domain";

const tierDefinitions: Array<{ id: TierId; label: string }> = [
  { id: "upper", label: "Upper" },
  { id: "middle", label: "Middle" },
  { id: "lower", label: "Lower" },
];

const slotIndexes: SlotIndex[] = [1, 2, 3];

export const rooms: Room[] = [{ id: "room-a", name: "Test Lab A" }];

export const desks: Desk[] = [
  { id: "desk-a", roomId: "room-a", name: "White Desk A" },
  { id: "desk-b", roomId: "room-a", name: "White Desk B" },
  { id: "desk-c", roomId: "room-a", name: "White Desk C" },
];

export const slots: Slot[] = desks.flatMap((desk) =>
  tierDefinitions.flatMap((tier) =>
    slotIndexes.map((index) => ({
      id: getSlotId(desk.id, tier.id, index),
      deskId: desk.id,
      tier: tier.id,
      index,
      label: `${desk.name} ${tier.label} ${String(index).padStart(2, "0")}`,
    })),
  ),
);

export const devices: Device[] = [
  {
    id: "plc-01",
    slotId: "desk-a-upper-01",
    name: "PLC01",
    model: "MI5000",
    status: "running",
    owner: "Yamada",
    purpose: "Baseline control test",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.11",
    installedAt: "2024-04-01",
    maintenanceUntil: "2028-03-31",
    memo: "",
  },
  {
    id: "plc-02",
    slotId: "desk-a-upper-02",
    name: "PLC02",
    model: "MI5000",
    status: "reserved",
    owner: "Tanaka",
    purpose: "Software validation",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.12",
    installedAt: "2024-04-05",
    maintenanceUntil: "2028-03-31",
    memo: "",
  },
  {
    id: "plc-03",
    slotId: "desk-a-middle-01",
    name: "PLC03",
    model: "MI5000",
    status: "running",
    owner: "Sato",
    purpose: "Communication test",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.13",
    installedAt: "2024-04-10",
    maintenanceUntil: "2028-03-31",
    memo: "",
  },
  {
    id: "plc-04",
    slotId: "desk-a-middle-02",
    name: "PLC04",
    model: "MI5000",
    status: "maintenance",
    owner: "Niwa",
    purpose: "PCIe driver evaluation",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.14",
    installedAt: "2024-04-15",
    maintenanceUntil: "2028-03-31",
    memo: "PCIe Gen3 x4 card attached",
  },
  {
    id: "plc-05",
    slotId: "desk-b-upper-01",
    name: "PLC05",
    model: "MI5000",
    status: "reserved",
    owner: "Suzuki",
    purpose: "Long running endurance test",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.21",
    installedAt: "2024-04-20",
    maintenanceUntil: "2028-03-31",
    memo: "",
  },
  {
    id: "plc-06",
    slotId: "desk-b-lower-02",
    name: "PLC06",
    model: "MI5000",
    status: "stopped",
    owner: "Unassigned",
    purpose: "Spare equipment",
    osFw: "WRLinux LTS23 / FW 2.1.3",
    ipAddress: "192.168.10.22",
    installedAt: "2024-04-25",
    maintenanceUntil: "2028-03-31",
    memo: "Powered down",
  },
  {
    id: "plc-07",
    slotId: "desk-c-middle-01",
    name: "PLC07",
    model: "MI5000",
    status: "running",
    owner: "Kobayashi",
    purpose: "HMI integration",
    osFw: "WRLinux LTS23 / FW 2.2.0",
    ipAddress: "192.168.10.31",
    installedAt: "2024-05-02",
    maintenanceUntil: "2028-04-30",
    memo: "",
  },
  {
    id: "plc-08",
    slotId: "desk-c-lower-03",
    name: "PLC08",
    model: "MI5000",
    status: "maintenance",
    owner: "Ito",
    purpose: "Power-cycle investigation",
    osFw: "WRLinux LTS23 / FW 2.2.0",
    ipAddress: "192.168.10.32",
    installedAt: "2024-05-08",
    maintenanceUntil: "2028-04-30",
    memo: "Under inspection before reuse",
  },
];

export const monitors: Monitor[] = [
  {
    id: "monitor-01",
    slotId: "desk-a-lower-02",
    name: "Monitor 01",
    model: "24 inch HDMI",
    status: "active",
    inputSource: "PLC04 HDMI",
    owner: "Shared",
    purpose: "Local console display",
    installedAt: "2024-04-15",
    memo: "",
  },
  {
    id: "monitor-02",
    slotId: "desk-b-upper-03",
    name: "Monitor 02",
    model: "21 inch HDMI",
    status: "standby",
    inputSource: "Bench HDMI switch",
    owner: "Shared",
    purpose: "Firmware update display",
    installedAt: "2024-04-20",
    memo: "Input reserved for desk B equipment",
  },
  {
    id: "monitor-03",
    slotId: "desk-b-middle-02",
    name: "Monitor 03",
    model: "Portable USB-C",
    status: "active",
    inputSource: "USB-C dock",
    owner: "Shared",
    purpose: "Temporary HMI verification",
    installedAt: "2024-05-01",
    memo: "",
  },
  {
    id: "monitor-04",
    slotId: "desk-c-upper-02",
    name: "Monitor 04",
    model: "27 inch DisplayPort",
    status: "offline",
    inputSource: "Unassigned",
    owner: "Shared",
    purpose: "Spare display",
    installedAt: "2024-05-05",
    memo: "Cable disconnected",
  },
];

export const slotContents: SlotContent[] = slots.map((slot) => {
  const device = devices.find((candidate) => candidate.slotId === slot.id);

  if (device) {
    return { kind: "equipment", slotId: slot.id, deviceId: device.id };
  }

  const monitor = monitors.find((candidate) => candidate.slotId === slot.id);

  if (monitor) {
    return { kind: "monitor", slotId: slot.id, monitorId: monitor.id };
  }

  return { kind: "empty", slotId: slot.id };
});

export const reservations: Reservation[] = [
  {
    id: "reservation-1",
    deviceId: "plc-04",
    startAt: "2026-06-21T09:00:00+09:00",
    endAt: "2026-06-21T12:00:00+09:00",
    user: "Yamada",
    purpose: "PCIe regression",
  },
  {
    id: "reservation-2",
    deviceId: "plc-04",
    startAt: "2026-06-21T13:00:00+09:00",
    endAt: "2026-06-21T17:00:00+09:00",
    user: "Niwa",
    purpose: "Driver validation",
  },
  {
    id: "reservation-3",
    deviceId: "plc-07",
    startAt: "2026-06-22T10:00:00+09:00",
    endAt: "2026-06-22T15:00:00+09:00",
    user: "Kobayashi",
    purpose: "HMI integration check",
  },
];

export const wirings: Wiring[] = [
  {
    id: "wiring-1",
    deviceId: "plc-04",
    portName: "LAN",
    targetName: "SW-HUB01",
    targetPort: "Port 08",
    kind: "LAN",
  },
  {
    id: "wiring-2",
    deviceId: "plc-04",
    portName: "COM1",
    targetName: "Test controller",
    targetPort: "Port 1",
    kind: "COM",
  },
  {
    id: "wiring-3",
    deviceId: "plc-04",
    portName: "PCIe",
    targetName: "Evaluation board",
    targetPort: "Slot 1",
    kind: "PCIe",
  },
  {
    id: "wiring-4",
    deviceId: "plc-04",
    portName: "Management LAN",
    targetName: "MGMT-SW02",
    targetPort: "Port 12",
    kind: "ManagementLAN",
  },
  {
    id: "wiring-5",
    deviceId: "plc-07",
    portName: "LAN",
    targetName: "HMI-PANEL01",
    targetPort: "Port 02",
    kind: "LAN",
  },
  {
    id: "wiring-6",
    deviceId: "plc-07",
    portName: "Power",
    targetName: "Bench power strip C",
    targetPort: "Outlet 3",
    kind: "Power",
  },
];

function getSlotId(deskId: string, tier: TierId, index: SlotIndex): string {
  return `${deskId}-${tier}-${String(index).padStart(2, "0")}`;
}
