import type { DeviceStatus } from "@/types/domain";

export interface HeaderStatusItem {
  status: DeviceStatus;
  label: string;
  count: number;
}

interface HeaderProps {
  roomName: string;
  deskName: string;
  displayMode: string;
  statusItems: HeaderStatusItem[];
  deviceCount: number;
  slotCount: number;
  alertCount: number;
}

export function Header({
  roomName,
  deskName,
  displayMode,
  statusItems,
  deviceCount,
  slotCount,
  alertCount,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-title">
        <p className="header-context">
          {roomName} / {deskName}
        </p>
        <h1>Equipment Desk Manager</h1>
      </div>

      <div className="header-metrics" aria-label="Dashboard status">
        <span className="mode-pill">{displayMode}</span>
        <span className="metric">
          <strong>{deviceCount}</strong>
          <span>devices</span>
        </span>
        <span className="metric">
          <strong>{slotCount}</strong>
          <span>slots</span>
        </span>
        {statusItems.map((item) => (
          <span className={`status-chip status-${item.status}`} key={item.status}>
            <strong>{item.count}</strong>
            <span>{item.label}</span>
          </span>
        ))}
        <span className="alert-chip">
          <strong>{alertCount}</strong>
          <span>alerts</span>
        </span>
        <span className="user-chip">Viewer</span>
      </div>
    </header>
  );
}
