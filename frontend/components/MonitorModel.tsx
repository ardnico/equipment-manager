"use client";

import { Html, useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useState } from "react";
import { getMonitorStatusLabel } from "@/lib/status";
import type { Monitor, MonitorStatus } from "@/types/domain";

const statusColors: Record<MonitorStatus, string> = {
  active: "#60a5fa",
  standby: "#d6a84b",
  offline: "#8b96a3",
};

interface MonitorModelProps {
  monitor: Monitor;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: (slotId: string) => void;
}

export function MonitorModel({ monitor, position, isSelected, onSelect }: MonitorModelProps) {
  const [isHovered, setIsHovered] = useState(false);
  const statusColor = statusColors[monitor.status];

  useCursor(isHovered);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    onSelect(monitor.slotId);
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
        <mesh position={[0, 0.53, 0]}>
          <boxGeometry args={[1.38, 0.88, 0.12]} />
          <meshBasicMaterial color="#60a5fa" wireframe />
        </mesh>
      ) : null}

      <mesh castShadow receiveShadow position={[0, 0.54, 0]}>
        <boxGeometry args={[1.24, 0.76, 0.08]} />
        <meshStandardMaterial
          color="#101827"
          emissive={isSelected ? "#0f3150" : "#000000"}
          emissiveIntensity={isSelected ? 0.28 : 0.08}
          metalness={0.12}
          roughness={0.5}
        />
      </mesh>

      <mesh position={[0, 0.54, 0.046]}>
        <boxGeometry args={[1.06, 0.52, 0.015]} />
        <meshStandardMaterial color="#1d4d75" emissive="#0b3352" emissiveIntensity={0.28} />
      </mesh>

      <mesh position={[-0.5, 0.2, 0]}>
        <sphereGeometry args={[0.045, 18, 18]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.5} />
      </mesh>

      <mesh castShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[0.18, 0.26, 0.12]} />
        <meshStandardMaterial color="#cbd5df" roughness={0.55} />
      </mesh>

      <mesh castShadow position={[0, 0.02, 0]}>
        <boxGeometry args={[0.72, 0.08, 0.42]} />
        <meshStandardMaterial color="#d8e0e7" roughness={0.58} />
      </mesh>

      <Html center distanceFactor={6} position={[0, 1.08, 0.34]}>
        <button
          aria-label={`${monitor.name} slot detail`}
          className={`monitor-status-label${isSelected ? " is-selected" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(monitor.slotId);
          }}
          onMouseDown={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          type="button"
        >
          <strong>{monitor.name}</strong>
          <span>{getMonitorStatusLabel(monitor.status)}</span>
        </button>
      </Html>
    </group>
  );
}
