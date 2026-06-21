# 04. データ設計

## データ設計方針

MVPではMock Dataを正とし、後続でDB/APIへ移行しやすい形にする。

3D表示用の座標やReact Three Fiber固有の状態はドメインデータに含めない。ドメインデータは、部屋、机、段、スロット、機材、予約、配線を表す。

空きはDeviceの状態ではなく、SlotにDeviceが紐づいていない状態として扱う。

## TypeScript Domain Types

```ts
export type TierId = "upper" | "middle" | "lower";

export type SlotIndex = 1 | 2 | 3;

export type SlotId =
  | "upper-01"
  | "upper-02"
  | "upper-03"
  | "middle-01"
  | "middle-02"
  | "middle-03"
  | "lower-01"
  | "lower-02"
  | "lower-03";

export type DeviceStatus =
  | "running"
  | "reserved"
  | "maintenance"
  | "stopped";

export type SlotOccupancyStatus = "occupied" | "empty";

export type WiringKind =
  | "LAN"
  | "COM"
  | "PCIe"
  | "Power"
  | "ManagementLAN";

export interface Room {
  id: string;
  name: string;
}

export interface Desk {
  id: string;
  roomId: string;
  name: string;
}

export interface Slot {
  id: SlotId;
  deskId: string;
  tier: TierId;
  index: SlotIndex;
  label: string;
}

export interface Device {
  id: string;
  slotId: SlotId;
  name: string;
  model: string;
  status: DeviceStatus;
  owner: string;
  purpose: string;
  osFw: string;
  ipAddress: string | null;
  installedAt: string;
  maintenanceUntil: string | null;
  memo: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  deviceId: string;
  startAt: string;
  endAt: string;
  user: string;
  purpose: string;
  memo: string;
}

export interface Wiring {
  id: string;
  deviceId: string;
  portName: string;
  targetType: "device" | "external" | "power";
  targetDeviceId: string | null;
  targetName: string;
  targetPort: string;
  kind: WiringKind;
  memo: string;
}
```

## Derived View Types

画面では、ドメインデータから以下の派生データを作る。

```ts
export interface SlotPlacement {
  slot: Slot;
  device: Device | null;
  occupancy: SlotOccupancyStatus;
}

export interface TierSummary {
  tier: TierId;
  totalSlots: number;
  usedSlots: number;
  emptySlots: number;
  statusCounts: Record<DeviceStatus, number>;
}

export interface DeskLayout {
  room: Room;
  desk: Desk;
  slots: Slot[];
  devices: Device[];
  reservations: Reservation[];
  wirings: Wiring[];
}

export interface SelectionState {
  selectedDeviceId: string | null;
  selectedSlotId: SlotId | null;
}
```

`SlotPlacement`、`TierSummary`、`DeskLayout`、`SelectionState` は画面・セレクタ用の型であり、DBテーブルをそのまま表すものではない。

## IDルール

| 対象 | ルール |
|---|---|
| Room | MVPでは `room-01` |
| Desk | MVPでは `desk-01` |
| Slot | `upper-01` など、`tier-index` 形式 |
| Device | `plc-01` など、機材台帳上の一意ID |
| Reservation | `reservation-01` など、一意ID |
| Wiring | `wiring-01` など、一意ID |

Slot IDはMVPでは固定9件とする。Slotの `index` は1から3までで、表示ラベルは `Slot 01` などに変換できる。

## データ制約

### Room / Desk

- MVPではRoomは1件のみ
- MVPではDeskは1件のみ
- Deskは必ずRoomに属する

### Slot

- MVPではDeskに9件のSlotが必ず存在する
- 各Tierには3件のSlotが存在する
- 同一Desk内でSlot IDは一意
- Slot自体は削除しない

### Device

- Deviceは0件以上9件以下
- Deviceは必ず1つのSlotに配置される
- 1つのSlotに配置できるDeviceは最大1件
- Device.statusに `empty` は含めない
- 空きはDeviceが存在しないSlotとして判定する
- `ipAddress` は未設定の場合 `null` とする
- `installedAt`、`maintenanceUntil`、`updatedAt` はISO 8601文字列とする
- SSH接続情報、認証情報、秘密鍵、パスワード、トークンはDeviceに持たせない

### Reservation

- Reservationは必ずDeviceに紐づく
- `startAt` は `endAt` より前である
- 同一Deviceで時間範囲が重なる予約は作成しない
- 日時はISO 8601文字列で保持する
- 表示時はAsia/Tokyoで `YYYY-MM-DD HH:mm` に変換する
- 過去予約は保存してよいが、MVP画面では直近表示対象から除外する

### Wiring

- Wiringは選択中Deviceを起点にした接続情報を表す
- `deviceId + portName` は同一時点で一意とする
- 接続先が管理対象Deviceの場合は `targetDeviceId` を設定する
- 接続先が外部設備、電源、ハブ、治具の場合は `targetDeviceId` を `null` にし、`targetName` に名称を入れる
- 詳細な3Dケーブル経路や座標は保持しない

## 状態設計

### DeviceStatus

| Status | 意味 | 例 |
|---|---|---|
| running | 稼働中 | 試験中、使用中 |
| reserved | 予約あり | 直近利用予定がある |
| maintenance | メンテ中 | 保守、点検、修理中 |
| stopped | 停止中 | 電源断、利用停止、故障隔離 |

状態表示の優先順位は以下とする。

1. maintenance
2. stopped
3. running
4. reserved

予約データが存在する場合でも、Device.statusが `maintenance` または `stopped` のときは、予約よりも運用停止系の表示を優先する。

### SlotOccupancyStatus

| Status | 意味 |
|---|---|
| occupied | SlotにDeviceが配置されている |
| empty | SlotにDeviceが配置されていない |

`empty` は画面表示・集計用のSlot状態であり、DeviceStatusではない。

## Mock Data

MVPでは `frontend/lib/mock-data.ts` に固定データを置く想定とする。

Mock Dataの最低条件:

- Room 1件
- Desk 1件
- Slot 9件
- Device 6件程度
- 空きSlotを1件以上含める
- Reservationを1件以上含める
- Wiringを1件以上含める
- 予約なしDevice、配線なしDeviceも含める

Mock DataはAPIレスポンスへ移行しやすいように、`DeskLayout` と同等の配列構造で保持する。

## DB化時のテーブル候補

将来DB化する場合の候補テーブルは以下とする。

- rooms
- desks
- slots
- devices
- reservations
- wirings
- users
- audit_logs

MVPではDBを実装しない。テーブル候補は、Mock DataからAPI/DBへ移行するときの境界をそろえるための設計メモとする。

## データ不整合時の扱い

MVPのMock Dataでも、以下はエラーまたは開発時検出対象とする。

- Deviceが存在しないSlot IDを参照している
- 複数Deviceが同じSlot IDを参照している
- Reservationが存在しないDevice IDを参照している
- Wiringが存在しないDevice IDを参照している
- `startAt >= endAt` の予約が存在する
- DeviceStatusに未定義値が入っている

画面では、不整合データを無理に補完せず、該当パネルで「データ不整合」と分かる表示にする。
## 2026-06-21 Update: Multiple Desk Placement Model

The current mock-domain model supports one room with multiple white three-tier desks.
Each desk owns nine slots: upper/middle/lower tiers x slot indexes 1..3.

### Domain Changes

- `Desk[]` is the room-level desk collection.
- `Slot` has `id`, `deskId`, `tier`, `index`, and `label`.
- Slot ids are globally unique and include the desk id, for example `desk-a-upper-01`.
- `SlotContent` is the explicit placement state for every slot.
- `SlotContent.kind` is one of `empty`, `equipment`, or `monitor`.
- Existing `Device` records represent equipment occupants.
- `Monitor` records represent monitor occupants and have their own status and input metadata.
- `DeviceStatus` does not include `empty`; empty is a slot-content state.

### Mock Data Rules

- `frontend/lib/mock-data.ts` currently defines three desks: `desk-a`, `desk-b`, and `desk-c`.
- Each desk has nine generated slots, so the mock room has 27 slots.
- Some slots contain equipment via `SlotContent.kind = "equipment"` and `deviceId`.
- Some slots contain monitors via `SlotContent.kind = "monitor"` and `monitorId`.
- Remaining slots are represented explicitly as `SlotContent.kind = "empty"`.
- No DB, API, save flow, reservation editing, or drag-and-drop behavior is implemented in this phase.

### Selector Contract

- `getSlotsByDeskId(slots, deskId)` returns slots for one desk in tier/index order.
- `getSlotContentBySlotId(slotContents, slotId)` returns the slot placement state.
- `getSelectedSlotDisplayInfo(...)` derives desk, slot, content, equipment, monitor, and display title from `selectedSlotId`.
- `getDeskUsageSummaries(...)` aggregates used, empty, equipment, monitor, and equipment-status counts per desk.
