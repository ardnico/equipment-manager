"use client";

import { useState } from "react";
import { Desk3DView } from "@/components/Desk3DView";
import { Header } from "@/components/Header";
import { MainLayout } from "@/components/MainLayout";
import {
  DeskSummaryPanel,
  DeviceDetailPanel,
  ReservationPanel,
  SlotContentEditPanel,
  WiringPanel,
} from "@/components/PlaceholderPanels";
import { Sidebar } from "@/components/Sidebar";
import {
  desks,
  devices as initialDevices,
  monitors as initialMonitors,
  reservations,
  rooms,
  slotContents as initialSlotContents,
  slots,
  wirings,
} from "@/lib/mock-data";
import {
  getReservationsByDeviceId,
  getSelectedSlotDisplayInfo,
  getWiringsByDeviceId,
} from "@/lib/selectors";
import { applySlotContentDraft, type SlotContentDraft } from "@/lib/slot-content-editor";
import { getStatusLabel } from "@/lib/status";
import { useEquipmentSelectionStore } from "@/stores/equipment-selection";
import type { DeviceStatus } from "@/types/domain";

const statusOrder: DeviceStatus[] = ["running", "reserved", "maintenance", "stopped"];

export function AppShell() {
  const room = rooms[0];
  const selectedSlotId = useEquipmentSelectionStore((state) => state.selectedSlotId);
  const selectSlot = useEquipmentSelectionStore((state) => state.selectSlot);
  const [editableSlotContentState, setEditableSlotContentState] = useState(() => ({
    devices: initialDevices,
    monitors: initialMonitors,
    slotContents: initialSlotContents,
  }));
  const { devices, monitors, slotContents } = editableSlotContentState;
  const selectedInfo = getSelectedSlotDisplayInfo(
    desks,
    slots,
    slotContents,
    devices,
    monitors,
    selectedSlotId,
  );
  const selectedDevice = selectedInfo?.device ?? null;
  const selectedReservations = getReservationsByDeviceId(reservations, selectedDevice?.id ?? null);
  const selectedWirings = getWiringsByDeviceId(wirings, selectedDevice?.id ?? null);
  const statusItems = statusOrder.map((status) => ({
    status,
    label: getStatusLabel(status),
    count: devices.filter((device) => device.status === status).length,
  }));
  const alertCount = devices.filter(
    (device) => device.status === "maintenance" || device.status === "stopped",
  ).length;

  function handleSlotContentSave(selectedSlotId: string, draft: SlotContentDraft) {
    setEditableSlotContentState((currentState) =>
      applySlotContentDraft(currentState, selectedSlotId, draft),
    );
  }

  return (
    <div className="app-shell">
      <Header
        roomName={room?.name ?? "Room"}
        deskName={`${desks.length} white desks`}
        displayMode="3D View"
        statusItems={statusItems}
        deviceCount={devices.length}
        slotCount={slots.length}
        alertCount={alertCount}
      />
      <MainLayout
        sidebar={<Sidebar />}
        mainView={
          <Desk3DView
            desks={desks}
            devices={devices}
            monitors={monitors}
            onSlotSelect={selectSlot}
            selectedSlotId={selectedSlotId}
            slotContents={slotContents}
            slots={slots}
          />
        }
        detailPanel={
          <div className="detail-panel-stack">
            <DeviceDetailPanel selection={selectedInfo} />
            <SlotContentEditPanel onSave={handleSlotContentSave} selection={selectedInfo} />
          </div>
        }
        summaryPanel={
          <DeskSummaryPanel
            desks={desks}
            devices={devices}
            slotContents={slotContents}
            slots={slots}
          />
        }
        reservationPanel={
          <ReservationPanel
            device={selectedDevice}
            reservations={selectedReservations}
            selection={selectedInfo}
          />
        }
        wiringPanel={
          <WiringPanel device={selectedDevice} selection={selectedInfo} wirings={selectedWirings} />
        }
      />
    </div>
  );
}
