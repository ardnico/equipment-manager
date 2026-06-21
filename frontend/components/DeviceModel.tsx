"use client";

import { Html, useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useState } from "react";
import { getStatusLabel } from "@/lib/status";
import type { Device, DeviceStatus } from "@/types/domain";

const statusColors: Record<DeviceStatus, string> = {
  running: "#4cc9a7",
  reserved: "#d6a84b",
  maintenance: "#e06d5f",
  stopped: "#8b96a3",
};

interface DeviceModelProps {
  device: Device;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: (slotId: string) => void;
}

export function DeviceModel({ device, position, isSelected, onSelect }: DeviceModelProps) {
  const [isHovered, setIsHovered] = useState(false);
  const statusColor = statusColors[device.status];
  const bodyColor = isSelected ? "#ffffff" : "#eef3f7";

  useCursor(isHovered);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onSelect(device.slotId);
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
      position={position}
    >
      {isSelected ? (
        <mesh position={[0, 0.32, 0]}>
          <boxGeometry args={[1.52, 0.64, 1.02]} />
          <meshBasicMaterial color="#4cc9a7" wireframe />
        </mesh>
      ) : null}

      <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
        <boxGeometry args={[1.4, 0.55, 0.9]} />
        <meshStandardMaterial
          color={bodyColor}
          emissive={isSelected ? "#173d34" : "#000000"}
          emissiveIntensity={isSelected ? 0.2 : 0}
          metalness={0.08}
          roughness={0.62}
        />
      </mesh>

      <mesh position={[0, 0.33, 0.462]}>
        <boxGeometry args={[1.14, 0.32, 0.025]} />
        <meshStandardMaterial color="#25313a" roughness={0.55} />
      </mesh>

      <mesh position={[-0.5, 0.41, 0.48]}>
        <sphereGeometry args={[0.055, 18, 18]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.45} />
      </mesh>

      <mesh position={[0.38, 0.27, 0.48]}>
        <boxGeometry args={[0.38, 0.08, 0.02]} />
        <meshStandardMaterial color="#9fb0bd" roughness={0.5} />
      </mesh>

      <Html center distanceFactor={6} position={[0, 0.88, 0.46]}>
        <button
          aria-label={`${device.name} slot detail`}
          className={`device-status-label status-${device.status}${
            isSelected ? " is-selected" : ""
          }`}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(device.slotId);
          }}
          onMouseDown={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          type="button"
        >
          <strong>{device.name}</strong>
          <span>{getStatusLabel(device.status)}</span>
        </button>
      </Html>
    </group>
  );
}
