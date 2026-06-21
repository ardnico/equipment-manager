import assert from "node:assert/strict";
import test from "node:test";
import {
  getDeskUsageSummaries,
  getReservationsByDeviceId,
  getSelectedSlotDisplayInfo,
  getSlotContentBySlotId,
  getSlotsByDeskId,
  getTierUsage,
  getWiringsByDeviceId,
} from "../lib/selectors.ts";
import { applySlotContentDraft } from "../lib/slot-content-editor.ts";
import { useEquipmentSelectionStore } from "../stores/equipment-selection.ts";
import type {
  Desk,
  Device,
  Monitor,
  Reservation,
  Slot,
  SlotContent,
  Wiring,
} from "../types/domain.ts";

const desks: Desk[] = [
  { id: "desk-a", roomId: "room-a", name: "Desk A" },
  { id: "desk-b", roomId: "room-a", name: "Desk B" },
];

const devices: Device[] = [
  {
    id: "plc-01",
    slotId: "desk-a-upper-01",
    name: "PLC01",
    model: "MI5000",
    status: "running",
    owner: "Owner",
    purpose: "Test",
    osFw: "FW 1.0",
    ipAddress: "192.168.0.1",
    installedAt: "2026-01-01",
    maintenanceUntil: "2028-01-01",
    memo: "",
  },
  {
    id: "plc-02",
    slotId: "desk-b-upper-02",
    name: "PLC02",
    model: "MI5000",
    status: "maintenance",
    owner: "Owner",
    purpose: "Maintenance",
    osFw: "FW 1.1",
    ipAddress: "192.168.0.2",
    installedAt: "2026-01-02",
    maintenanceUntil: "2028-01-02",
    memo: "",
  },
];

const monitors: Monitor[] = [
  {
    id: "monitor-01",
    slotId: "desk-a-upper-02",
    name: "Monitor 01",
    model: "HDMI",
    status: "standby",
    inputSource: "Switcher",
    owner: "Shared",
    purpose: "Console",
    installedAt: "2026-01-03",
    memo: "",
  },
];

const slots: Slot[] = [
  { id: "desk-a-upper-01", deskId: "desk-a", tier: "upper", index: 1, label: "A Upper 01" },
  { id: "desk-a-upper-02", deskId: "desk-a", tier: "upper", index: 2, label: "A Upper 02" },
  { id: "desk-a-middle-01", deskId: "desk-a", tier: "middle", index: 1, label: "A Middle 01" },
  { id: "desk-b-upper-02", deskId: "desk-b", tier: "upper", index: 2, label: "B Upper 02" },
];

const slotContents: SlotContent[] = [
  { kind: "equipment", slotId: "desk-a-upper-01", deviceId: "plc-01" },
  { kind: "monitor", slotId: "desk-a-upper-02", monitorId: "monitor-01" },
  { kind: "empty", slotId: "desk-a-middle-01" },
  { kind: "equipment", slotId: "desk-b-upper-02", deviceId: "plc-02" },
];

const reservations: Reservation[] = [
  {
    id: "reservation-1",
    deviceId: "plc-02",
    startAt: "2026-06-21T09:00:00+09:00",
    endAt: "2026-06-21T12:00:00+09:00",
    user: "User A",
    purpose: "Maintenance slot",
  },
  {
    id: "reservation-2",
    deviceId: "plc-01",
    startAt: "2026-06-22T09:00:00+09:00",
    endAt: "2026-06-22T10:00:00+09:00",
    user: "User B",
    purpose: "Smoke test",
  },
];

const wirings: Wiring[] = [
  {
    id: "wiring-1",
    deviceId: "plc-02",
    portName: "LAN",
    targetName: "SW-HUB01",
    targetPort: "Port 08",
    kind: "LAN",
  },
  {
    id: "wiring-2",
    deviceId: "plc-01",
    portName: "COM1",
    targetName: "Tester",
    targetPort: "Port 01",
    kind: "COM",
  },
];

test("tracks selectedSlotId in the equipment selection store", () => {
  useEquipmentSelectionStore.getState().clearSelectedSlot();
  assert.equal(useEquipmentSelectionStore.getState().selectedSlotId, null);

  useEquipmentSelectionStore.getState().selectSlot("desk-a-upper-02");
  assert.equal(useEquipmentSelectionStore.getState().selectedSlotId, "desk-a-upper-02");

  useEquipmentSelectionStore.getState().clearSelectedSlot();
  assert.equal(useEquipmentSelectionStore.getState().selectedSlotId, null);
});

test("gets slots by desk id in tier and index order", () => {
  assert.deepEqual(
    getSlotsByDeskId(slots, "desk-a").map((slot) => slot.id),
    ["desk-a-upper-01", "desk-a-upper-02", "desk-a-middle-01"],
  );
});

test("gets slot content by slot id including empty slots", () => {
  assert.equal(getSlotContentBySlotId(slotContents, "desk-a-upper-01").kind, "equipment");
  assert.equal(getSlotContentBySlotId(slotContents, "desk-a-upper-02").kind, "monitor");
  assert.equal(getSlotContentBySlotId(slotContents, "desk-a-middle-01").kind, "empty");
  assert.equal(getSlotContentBySlotId(slotContents, "missing-slot").kind, "empty");
});

test("applies an equipment draft to the selected slot mock state", () => {
  const result = applySlotContentDraft(
    { devices, monitors, slotContents },
    "desk-a-middle-01",
    {
      kind: "equipment",
      name: "PLC99",
      model: "MI5000",
      status: "reserved",
      owner: "Owner 99",
      purpose: "New validation",
      osFw: "FW 9.9",
      ipAddress: "192.168.0.99",
      memo: "Created from empty slot",
    },
  );
  const content = getSlotContentBySlotId(result.slotContents, "desk-a-middle-01");
  const device = result.devices.find((candidate) => candidate.slotId === "desk-a-middle-01");

  assert.equal(content.kind, "equipment");
  assert.equal(device?.name, "PLC99");
  assert.equal(device?.status, "reserved");
  assert.equal(result.monitors.some((candidate) => candidate.slotId === "desk-a-middle-01"), false);
});

test("switches the selected equipment slot to monitor mock state", () => {
  const result = applySlotContentDraft(
    { devices, monitors, slotContents },
    "desk-a-upper-01",
    {
      kind: "monitor",
      name: "Console Monitor",
      model: "24 inch HDMI",
      status: "active",
      owner: "Shared",
      inputSource: "PLC01 HDMI",
      memo: "Moved into equipment slot",
    },
  );
  const content = getSlotContentBySlotId(result.slotContents, "desk-a-upper-01");
  const monitor = result.monitors.find((candidate) => candidate.slotId === "desk-a-upper-01");

  assert.equal(content.kind, "monitor");
  assert.equal(monitor?.name, "Console Monitor");
  assert.equal(result.devices.some((candidate) => candidate.slotId === "desk-a-upper-01"), false);
});

test("switches the selected monitor slot to empty mock state", () => {
  const result = applySlotContentDraft(
    { devices, monitors, slotContents },
    "desk-a-upper-02",
    { kind: "empty" },
  );
  const content = getSlotContentBySlotId(result.slotContents, "desk-a-upper-02");

  assert.equal(content.kind, "empty");
  assert.equal(result.devices.some((candidate) => candidate.slotId === "desk-a-upper-02"), false);
  assert.equal(result.monitors.some((candidate) => candidate.slotId === "desk-a-upper-02"), false);
});

test("resolves selected slot display info for equipment, monitor, and empty", () => {
  const equipmentInfo = getSelectedSlotDisplayInfo(
    desks,
    slots,
    slotContents,
    devices,
    monitors,
    "desk-a-upper-01",
  );
  const monitorInfo = getSelectedSlotDisplayInfo(
    desks,
    slots,
    slotContents,
    devices,
    monitors,
    "desk-a-upper-02",
  );
  const emptyInfo = getSelectedSlotDisplayInfo(
    desks,
    slots,
    slotContents,
    devices,
    monitors,
    "desk-a-middle-01",
  );

  assert.equal(equipmentInfo?.device?.name, "PLC01");
  assert.equal(monitorInfo?.monitor?.name, "Monitor 01");
  assert.equal(emptyInfo?.content.kind, "empty");
  assert.equal(emptyInfo?.title, "A Middle 01");
  assert.equal(getSelectedSlotDisplayInfo(desks, slots, slotContents, devices, monitors, null), null);
});

test("filters reservations for the selected equipment", () => {
  assert.deepEqual(getReservationsByDeviceId(reservations, null), []);
  assert.deepEqual(
    getReservationsByDeviceId(reservations, "plc-02").map((reservation) => reservation.id),
    ["reservation-1"],
  );
});

test("filters wirings for the selected equipment", () => {
  assert.deepEqual(getWiringsByDeviceId(wirings, null), []);
  assert.deepEqual(
    getWiringsByDeviceId(wirings, "plc-02").map((wiring) => wiring.id),
    ["wiring-1"],
  );
});

test("summarizes tier slot usage from slot content", () => {
  assert.deepEqual(getTierUsage(slots, slotContents, "upper", "desk-a"), { total: 2, used: 2 });
  assert.deepEqual(getTierUsage(slots, slotContents, "middle", "desk-a"), { total: 1, used: 0 });
  assert.deepEqual(getTierUsage(slots, slotContents, "lower", "desk-a"), { total: 0, used: 0 });
});

test("summarizes usage by desk", () => {
  const summaries = getDeskUsageSummaries(desks, slots, slotContents, devices);

  assert.deepEqual(
    summaries.map((summary) => ({
      deskId: summary.desk.id,
      totalSlots: summary.totalSlots,
      usedSlots: summary.usedSlots,
      equipmentSlots: summary.equipmentSlots,
      monitorSlots: summary.monitorSlots,
      emptySlots: summary.emptySlots,
    })),
    [
      {
        deskId: "desk-a",
        totalSlots: 3,
        usedSlots: 2,
        equipmentSlots: 1,
        monitorSlots: 1,
        emptySlots: 1,
      },
      {
        deskId: "desk-b",
        totalSlots: 1,
        usedSlots: 1,
        equipmentSlots: 1,
        monitorSlots: 0,
        emptySlots: 0,
      },
    ],
  );
  assert.equal(summaries[1].statusCounts.maintenance, 1);
});
