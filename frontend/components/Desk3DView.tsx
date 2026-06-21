"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { DeviceModel } from "@/components/DeviceModel";
import { MonitorModel } from "@/components/MonitorModel";
import { SlotMarker } from "@/components/SlotMarker";
import {
  buildDeskSlotPlacements,
  getDeskPosition,
  type SlotPosition,
} from "@/lib/desk-layout";
import type { Desk, Device, Monitor, Slot, SlotContent } from "@/types/domain";

interface Desk3DViewProps {
  desks: Desk[];
  slots: Slot[];
  slotContents: SlotContent[];
  devices: Device[];
  monitors: Monitor[];
  selectedSlotId: string | null;
  onSlotSelect: (slotId: string) => void;
}

const shelfYPositions = [2.4, 1.2, 0];

export function Desk3DView({
  desks,
  slots,
  slotContents,
  devices,
  monitors,
  selectedSlotId,
  onSlotSelect,
}: Desk3DViewProps) {
  const placements = buildDeskSlotPlacements(desks, slots, slotContents, devices, monitors);

  return (
    <article className="panel desk-3d-panel">
      <div className="panel-heading">
        <p>Visualization</p>
        <h2>3D Desk View</h2>
      </div>
      <div className="panel-body desk-3d-body">
        <Canvas
          camera={{ position: [8.4, 4.8, 14], fov: 48, near: 0.1, far: 100 }}
          className="desk-3d-canvas"
          dpr={[1, 2]}
          onCreated={({ camera }) => {
            camera.lookAt(0, 1.1, 0);
            camera.updateProjectionMatrix();
          }}
          shadows
        >
          <color attach="background" args={["#eef2f6"]} />
          <ambientLight intensity={0.72} />
          <directionalLight
            castShadow
            intensity={1.35}
            position={[5.5, 6, 5.2]}
            shadow-mapSize-height={1024}
            shadow-mapSize-width={1024}
          />
          <hemisphereLight args={["#ffffff", "#c8d2dc", 0.7]} />

          {desks.map((desk, index) => (
            <DeskFrame
              desk={desk}
              key={desk.id}
              position={getDeskPosition(index, desks.length)}
            />
          ))}

          {placements.map((placement) => (
            <SlotMarker
              isSelected={placement.slot.id === selectedSlotId}
              key={placement.slot.id}
              onSelect={onSlotSelect}
              placement={placement}
            />
          ))}

          {placements.map((placement) =>
            placement.device ? (
              <DeviceModel
                device={placement.device}
                isSelected={placement.slot.id === selectedSlotId}
                key={placement.device.id}
                onSelect={onSlotSelect}
                position={[
                  placement.worldPosition.x,
                  placement.worldPosition.y + 0.02,
                  placement.worldPosition.z,
                ]}
              />
            ) : null,
          )}

          {placements.map((placement) =>
            placement.monitor ? (
              <MonitorModel
                isSelected={placement.slot.id === selectedSlotId}
                key={placement.monitor.id}
                monitor={placement.monitor}
                onSelect={onSlotSelect}
                position={[
                  placement.worldPosition.x,
                  placement.worldPosition.y + 0.02,
                  placement.worldPosition.z,
                ]}
              />
            ) : null,
          )}

          <OrbitControls
            enableDamping
            maxDistance={24}
            maxPolarAngle={Math.PI * 0.48}
            minDistance={6}
            target={[0, 1.1, 0]}
          />
        </Canvas>
      </div>
    </article>
  );
}

function DeskFrame({ desk, position }: { desk: Desk; position: SlotPosition }) {
  return (
    <group position={[position.x, position.y, position.z]}>
      {shelfYPositions.map((y) => (
        <mesh castShadow key={y} position={[0, y - 0.06, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.12, 1.75]} />
          <meshStandardMaterial color="#f9fbfc" metalness={0.04} roughness={0.5} />
        </mesh>
      ))}

      {[-3.1, 3.1].map((x) =>
        [-0.78, 0.78].map((z) => (
          <mesh castShadow key={`${x}-${z}`} position={[x, 1.12, z]}>
            <boxGeometry args={[0.12, 2.42, 0.12]} />
            <meshStandardMaterial color="#f5f8fa" metalness={0.1} roughness={0.48} />
          </mesh>
        )),
      )}

      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[7.25, 0.04, 2.8]} />
        <meshStandardMaterial color="#d9e1e8" roughness={0.9} />
      </mesh>

      <Html center distanceFactor={8} position={[0, 3.05, -0.52]}>
        <div className="desk-name-label">{desk.name}</div>
      </Html>
    </group>
  );
}
