const navItems = [
  { label: "Home", active: true },
  { label: "3D View", active: false },
  { label: "Devices", active: false },
  { label: "Reservations", active: false },
  { label: "Wiring", active: false },
  { label: "Alerts", active: false },
  { label: "Settings", active: false },
];

export function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-section">
        <p className="sidebar-label">Dashboard</p>
        <ul className="sidebar-list">
          {navItems.map((item) => (
            <li key={item.label}>
              <span className={item.active ? "sidebar-item is-active" : "sidebar-item"}>
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
