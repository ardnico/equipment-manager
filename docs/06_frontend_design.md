# 06. フロントエンド設計

## ディレクトリ案

```text
frontend/
  app/
    page.tsx
    layout.tsx
    globals.css
  components/
    AppShell.tsx
    Sidebar.tsx
    Header.tsx
    Desk3DView.tsx
    DeviceModel.tsx
    SlotMarker.tsx
    DeviceDetailPanel.tsx
    DeskSummaryPanel.tsx
    ReservationPanel.tsx
    WiringPanel.tsx
  lib/
    mock-data.ts
    selectors.ts
    status.ts
  types/
    domain.ts
```

## Component Responsibilities

### AppShell

全体レイアウトを構成する。

### Desk3DView

3Dの机・機材・スロットを表示する。

### DeviceModel

PLC風機材を箱型で表示する。

### DeviceDetailPanel

選択中機材の詳細を表示する。

### DeskSummaryPanel

上段/中段/下段の使用状況を表示する。

### ReservationPanel

選択中機材の予約を表示する。

### WiringPanel

選択中機材の配線情報を表示する。

## Styling

- ダークUI
- 青系アクセント
- 状態色は補助に留め、必ずラベル文字を併用する

## WebXR

MVPでは通常3Dビューを優先する。WebXRボタンは後続Phaseで追加する。
## 2026-06-21 Update: Placement UI Before Editing

This phase extends the frontend to render and select multiple desks and slot contents.
It intentionally does not add editing forms, saving, APIs, reservation editing, or drag-and-drop.

### State and Selection

- Selection state is stored as `selectedSlotId`.
- Clicking an equipment model, monitor model, empty slot marker, or its model-following label selects the owning slot.
- `AppShell` derives panel data through `getSelectedSlotDisplayInfo(...)`.
- Reservation and wiring panels continue to show records only when the selected slot contains equipment.

### 3D View

- `Desk3DView` receives `desks`, `slots`, `slotContents`, `devices`, and `monitors`.
- Desks are laid out side by side as white three-tier desk frames.
- Every desk renders nine clickable slot markers.
- Equipment is rendered by `DeviceModel`.
- Monitors are rendered by `MonitorModel` with a flatter screen-like shape.
- Empty slots render a visible wireframe/label and are clickable.

### Panels

- The right detail panel is slot-first:
  - equipment slots show equipment metadata.
  - monitor slots show monitor metadata.
  - empty slots show desk/slot/tier/index and future-edit readiness.
- Desk summary aggregates used, empty, equipment, and monitor counts per desk.
- Equipment status chips continue to count equipment only.
