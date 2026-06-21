import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDeskSlotPlacements,
  compareSlots,
  getDeskPosition,
  getSlotPosition,
} from "../lib/desk-layout.ts";
import type { Desk, Device, Monitor, Slot, SlotContent } from "../types/domain.ts";

const desks: Desk[] = [
  { id: "desk-a", roomId: "room-a", name: "Desk A" },
  { id: "desk-b", roomId: "room-a", name: "Desk B" },
];

const slots: Slot[] = [
  { id: "desk-b-lower-03", deskId: "desk-b", tier: "lower", index: 3, label: "B Lower 03" },
  { id: "desk-a-upper-01", deskId: "desk-a", tier: "upper", index: 1, label: "A Upper 01" },
  {
    id: "desk-a-middle-02",
    deskId: "desk-a",
    tier: "middle",
    index: 2,
    label: "A Middle 02",
  },
  { id: "desk-b-upper-01", deskId: "desk-b", tier: "upper", index: 1, label: "B Upper 01" },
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
    osFw: "FW",
    ipAddress: "192.168.0.1",
    installedAt: "2024-01-01",
    maintenanceUntil: "2028-01-01",
    memo: "",
  },
];

const monitors: Monitor[] = [
  {
    id: "monitor-01",
    slotId: "desk-b-upper-01",
    name: "Monitor 01",
    model: "HDMI",
    status: "active",
    inputSource: "PLC",
    owner: "Shared",
    purpose: "Display",
    installedAt: "2024-01-02",
    memo: "",
  },
];

const slotContents: SlotContent[] = [
  { kind: "equipment", slotId: "desk-a-upper-01", deviceId: "plc-01" },
  { kind: "empty", slotId: "desk-a-middle-02" },
  { kind: "monitor", slotId: "desk-b-upper-01", monitorId: "monitor-01" },
  { kind: "empty", slotId: "desk-b-lower-03" },
];

test("maps desk and slot ids to fixed 3D desk coordinates", () => {
  assert.deepEqual(getDeskPosition(0, 3), { x: -7, y: 0, z: 0 });
  assert.deepEqual(getDeskPosition(1, 3), { x: 0, y: 0, z: 0 });
  assert.deepEqual(getDeskPosition(2, 3), { x: 7, y: 0, z: 0 });
  assert.deepEqual(getSlotPosition({ tier: "upper", index: 1 }), { x: -2, y: 2.4, z: 0 });
  assert.deepEqual(getSlotPosition({ tier: "middle", index: 2 }), { x: 0, y: 1.2, z: 0 });
  assert.deepEqual(getSlotPosition({ tier: "lower", index: 3 }), { x: 2, y: 0, z: 0 });
});

test("builds placements for multiple desks and preserves each content kind", () => {
  const placements = buildDeskSlotPlacements(desks, slots, slotContents, devices, monitors);

  assert.deepEqual(
    placements.map((placement) => placement.slot.id),
    ["desk-a-upper-01", "desk-a-middle-02", "desk-b-upper-01", "desk-b-lower-03"],
  );
  assert.equal(placements[0].content.kind, "equipment");
  assert.equal(placements[0].device?.name, "PLC01");
  assert.equal(placements[1].content.kind, "empty");
  assert.equal(placements[2].content.kind, "monitor");
  assert.equal(placements[2].monitor?.name, "Monitor 01");
  assert.equal(placements[3].content.kind, "empty");
});

test("applies desk offsets to slot world positions", () => {
  const placements = buildDeskSlotPlacements(desks, slots, slotContents, devices, monitors);
  const firstDeskSlot = placements.find((placement) => placement.slot.id === "desk-a-upper-01");
  const secondDeskSlot = placements.find((placement) => placement.slot.id === "desk-b-upper-01");

  assert.deepEqual(firstDeskSlot?.worldPosition, { x: -5.5, y: 2.4, z: 0 });
  assert.deepEqual(secondDeskSlot?.worldPosition, { x: 1.5, y: 2.4, z: 0 });
});

test("compares slots in upper, middle, lower order within a desk", () => {
  const sorted = slots.filter((slot) => slot.deskId === "desk-a").sort(compareSlots);

  assert.deepEqual(
    sorted.map((slot) => slot.id),
    ["desk-a-upper-01", "desk-a-middle-02"],
  );
});
