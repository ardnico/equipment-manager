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
