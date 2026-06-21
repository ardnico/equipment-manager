"use client";

import { Edges, Html, useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useState } from "react";
import { getSlotContentKindLabel } from "@/lib/status";
import type { SlotPlacement } from "@/lib/desk-layout";

interface SlotMarkerProps {
  placement: SlotPlacement;
  isSelected: boolean;
  onSelect: (slotId: string) => void;
}

export function SlotMarker({ placement, isSelected, onSelect }: SlotMarkerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { content, slot, worldPosition } = placement;
  const isEmpty = content.kind === "empty";
  const markerOpacity = isSelected ? 0.34 : isEmpty ? 0.28 : 0.18;
  const markerColor = isSelected ? "#4cc9a7" : isEmpty ? "#ffffff" : "#dbe3ea";
  const edgeColor = isSelected ? "#4cc9a7" : isEmpty ? "#6f7f90" : "#aebbc7";

  useCursor(isHovered);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onSelect(slot.id);
  }

  function handlePointerOver(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    setIsHovered(true);
  }

  return (
    <group
      onClick={handleClick}
      onPointerOut={() => setIsHovered(false)}
      onPointerOver={handlePointerOver}
      position={[worldPosition.x, worldPosition.y, worldPosition.z]}
    >
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[1.58, 0.03, 1.08]} />
        <meshStandardMaterial color={markerColor} opacity={markerOpacity} transparent />
        <Edges color={edgeColor} scale={1.01} />
      </mesh>

      {isEmpty ? (
        <>
          <mesh position={[0, 0.29, 0]}>
            <boxGeometry args={[1.4, 0.5, 0.9]} />
            <meshStandardMaterial color="#ffffff" opacity={0.16} transparent wireframe />
          </mesh>
          <Html center distanceFactor={6} position={[0, 0.66, 0.28]}>
            <button
              aria-label={`${slot.label} empty slot detail`}
              className={`empty-slot-label${isSelected ? " is-selected" : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(slot.id);
              }}
              onMouseDown={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
              type="button"
            >
              <strong>{slot.label}</strong>
              <span>{getSlotContentKindLabel("empty")}</span>
            </button>
          </Html>
        </>
      ) : null}
    </group>
  );
}
