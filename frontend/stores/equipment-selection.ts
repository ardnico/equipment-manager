"use client";

import { create } from "zustand";

interface EquipmentSelectionState {
  selectedSlotId: string | null;
  selectSlot: (slotId: string) => void;
  clearSelectedSlot: () => void;
}

export const useEquipmentSelectionStore = create<EquipmentSelectionState>((set) => ({
  selectedSlotId: null,
  selectSlot: (selectedSlotId) => set({ selectedSlotId }),
  clearSelectedSlot: () => set({ selectedSlotId: null }),
}));
