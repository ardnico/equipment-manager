# 05. API設計

## API設計方針

MVP初期ではBackend/API/DBを実装せず、Mock Dataを使用する。

このドキュメントは、後続でMock DataをBackend APIへ置き換えるための契約を定義する。APIは3D描画用の座標ではなく、部屋、机、スロット、機材、予約、配線のドメインデータを返す。

## 共通仕様

- Base path: `/api`
- Request/Response: JSON
- DateTime: ISO 8601文字列
- 画面表示タイムゾーン: Asia/Tokyo
- 認証: MVPでは対象外
- ページング: MVPの机レイアウト取得では不要
- 並び順: Slotは `upper-01` から `lower-03` の固定順、予約は `startAt` 昇順

## API Client境界

フロントエンドは、Mock DataとBackend APIを同じ取得関数から扱えるようにする。

候補関数:

```ts
getDesks(): Promise<DeskSummaryResponse>
getDeskLayout(deskId: string): Promise<DeskLayoutResponse>
getDevice(deviceId: string): Promise<DeviceResponse>
getDeviceReservations(deviceId: string, range: DateRange): Promise<ReservationListResponse>
getDeviceWirings(deviceId: string): Promise<WiringListResponse>
```

MVPではこれらをMock Dataから返し、Backend導入時にHTTP実装へ差し替える。

## GET /api/desks

机一覧を取得する。

MVPでは1件のみ返す。

### Response 200

```json
{
  "desks": [
    {
      "id": "desk-01",
      "roomId": "room-01",
      "name": "White 3-tier desk",
      "roomName": "Lab Room",
      "slotCount": 9,
      "deviceCount": 6
    }
  ]
}
```

## GET /api/desks/:deskId/layout

机、スロット、機材、予約、配線をまとめて取得する。

メインダッシュボードの初期表示はこのAPIのレスポンスだけで成立することを目標にする。

### Query

| Name | Required | Description |
|---|---|---|
| reservationFrom | no | 予約取得開始日時。未指定時は現在時刻 |
| reservationTo | no | 予約取得終了日時。未指定時は現在時刻から7日後 |

### Response 200

```json
{
  "room": {
    "id": "room-01",
    "name": "Lab Room"
  },
  "desk": {
    "id": "desk-01",
    "roomId": "room-01",
    "name": "White 3-tier desk"
  },
  "slots": [
    {
      "id": "upper-01",
      "deskId": "desk-01",
      "tier": "upper",
      "index": 1,
      "label": "Slot 01"
    }
  ],
  "devices": [
    {
      "id": "plc-04",
      "slotId": "middle-02",
      "name": "PLC04",
      "model": "MI5000",
      "status": "maintenance",
      "owner": "にし",
      "purpose": "PCIeドライバ評価試験",
      "osFw": "WRLinux LTS23 / FW 2.1.3",
      "ipAddress": "192.168.10.4",
      "installedAt": "2026-05-20",
      "maintenanceUntil": "2026-06-25",
      "memo": "評価中",
      "updatedAt": "2026-06-20T09:00:00+09:00"
    }
  ],
  "reservations": [
    {
      "id": "reservation-01",
      "deviceId": "plc-04",
      "startAt": "2026-06-21T10:00:00+09:00",
      "endAt": "2026-06-21T12:00:00+09:00",
      "user": "にし",
      "purpose": "PCIe driver validation",
      "memo": ""
    }
  ],
  "wirings": [
    {
      "id": "wiring-01",
      "deviceId": "plc-04",
      "portName": "LAN1",
      "targetType": "external",
      "targetDeviceId": null,
      "targetName": "Lab Switch",
      "targetPort": "Gi0/4",
      "kind": "LAN",
      "memo": ""
    }
  ]
}
```

### Error

- 404 `DESK_NOT_FOUND`

## GET /api/devices/:deviceId

機材詳細を取得する。

机レイアウト取得済みの場合はキャッシュを使ってよい。個別詳細画面や更新後再取得用のAPIとして定義する。

### Response 200

```json
{
  "device": {
    "id": "plc-04",
    "slotId": "middle-02",
    "name": "PLC04",
    "model": "MI5000",
    "status": "maintenance",
    "owner": "にし",
    "purpose": "PCIeドライバ評価試験",
    "osFw": "WRLinux LTS23 / FW 2.1.3",
    "ipAddress": "192.168.10.4",
    "installedAt": "2026-05-20",
    "maintenanceUntil": "2026-06-25",
    "memo": "評価中",
    "updatedAt": "2026-06-20T09:00:00+09:00"
  }
}
```

### Error

- 404 `DEVICE_NOT_FOUND`

## GET /api/devices/:deviceId/reservations

選択機材の予約一覧を取得する。

### Query

| Name | Required | Description |
|---|---|---|
| from | no | 取得開始日時。未指定時は現在時刻 |
| to | no | 取得終了日時。未指定時は現在時刻から7日後 |
| includePast | no | `true` の場合のみ過去予約を含める |

### Response 200

```json
{
  "reservations": [
    {
      "id": "reservation-01",
      "deviceId": "plc-04",
      "startAt": "2026-06-21T10:00:00+09:00",
      "endAt": "2026-06-21T12:00:00+09:00",
      "user": "にし",
      "purpose": "PCIe driver validation",
      "memo": ""
    }
  ]
}
```

### Error

- 404 `DEVICE_NOT_FOUND`

## GET /api/devices/:deviceId/wirings

選択機材を起点にした配線一覧を取得する。

### Response 200

```json
{
  "wirings": [
    {
      "id": "wiring-01",
      "deviceId": "plc-04",
      "portName": "LAN1",
      "targetType": "external",
      "targetDeviceId": null,
      "targetName": "Lab Switch",
      "targetPort": "Gi0/4",
      "kind": "LAN",
      "memo": ""
    }
  ]
}
```

### Error

- 404 `DEVICE_NOT_FOUND`

## POST /api/reservations

予約を作成する。

MVP初期画面では表示専用のため、このAPIはBackend導入後の更新系APIとして扱う。

### Request

```json
{
  "deviceId": "plc-04",
  "startAt": "2026-06-21T10:00:00+09:00",
  "endAt": "2026-06-21T12:00:00+09:00",
  "user": "にし",
  "purpose": "PCIe driver validation",
  "memo": ""
}
```

### Response 201

```json
{
  "reservation": {
    "id": "reservation-01",
    "deviceId": "plc-04",
    "startAt": "2026-06-21T10:00:00+09:00",
    "endAt": "2026-06-21T12:00:00+09:00",
    "user": "にし",
    "purpose": "PCIe driver validation",
    "memo": ""
  }
}
```

### Validation

- `deviceId` が存在すること
- `startAt < endAt` であること
- 同一Deviceで予約時間が重複しないこと
- `user` と `purpose` が空でないこと

### Error

- 400 `VALIDATION_ERROR`
- 404 `DEVICE_NOT_FOUND`
- 409 `RESERVATION_OVERLAP`

## PATCH /api/devices/:deviceId

機材台帳情報を更新する。

MVP初期画面では表示専用のため、このAPIはBackend導入後の更新系APIとして扱う。

### Request

更新可能フィールドのみ送る。

```json
{
  "status": "maintenance",
  "owner": "にし",
  "purpose": "PCIeドライバ評価試験",
  "osFw": "WRLinux LTS23 / FW 2.1.3",
  "ipAddress": "192.168.10.4",
  "maintenanceUntil": "2026-06-25",
  "memo": "評価中",
  "version": 3
}
```

### Response 200

```json
{
  "device": {
    "id": "plc-04",
    "slotId": "middle-02",
    "name": "PLC04",
    "model": "MI5000",
    "status": "maintenance",
    "owner": "にし",
    "purpose": "PCIeドライバ評価試験",
    "osFw": "WRLinux LTS23 / FW 2.1.3",
    "ipAddress": "192.168.10.4",
    "installedAt": "2026-05-20",
    "maintenanceUntil": "2026-06-25",
    "memo": "評価中",
    "updatedAt": "2026-06-20T09:30:00+09:00"
  }
}
```

### Validation

- `status` は定義済みDeviceStatusであること
- `ipAddress` はIPv4文字列または `null` であること
- `maintenanceUntil` はISO 8601または `null` であること
- `slotId` の移動はこのAPIでは扱わない

### Error

- 400 `VALIDATION_ERROR`
- 404 `DEVICE_NOT_FOUND`
- 409 `VERSION_CONFLICT`

## PATCH /api/wirings/:wiringId

配線情報を更新する。

MVP初期画面では表示専用のため、このAPIはBackend導入後の更新系APIとして扱う。

### Request

```json
{
  "portName": "LAN1",
  "targetType": "external",
  "targetDeviceId": null,
  "targetName": "Lab Switch",
  "targetPort": "Gi0/4",
  "kind": "LAN",
  "memo": ""
}
```

### Response 200

```json
{
  "wiring": {
    "id": "wiring-01",
    "deviceId": "plc-04",
    "portName": "LAN1",
    "targetType": "external",
    "targetDeviceId": null,
    "targetName": "Lab Switch",
    "targetPort": "Gi0/4",
    "kind": "LAN",
    "memo": ""
  }
}
```

### Validation

- `kind` は定義済みWiringKindであること
- `targetType=device` の場合は `targetDeviceId` が存在すること
- 同一Deviceで `portName` が重複しないこと

### Error

- 400 `VALIDATION_ERROR`
- 404 `WIRING_NOT_FOUND`
- 404 `DEVICE_NOT_FOUND`
- 409 `PORT_ALREADY_USED`

## Error Format

```json
{
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "Device not found",
    "details": {}
  }
}
```

## Error Codes

| HTTP Status | Code | Meaning |
|---:|---|---|
| 400 | VALIDATION_ERROR | 入力値が不正 |
| 404 | DESK_NOT_FOUND | Deskが存在しない |
| 404 | DEVICE_NOT_FOUND | Deviceが存在しない |
| 404 | WIRING_NOT_FOUND | Wiringが存在しない |
| 409 | RESERVATION_OVERLAP | 予約時間が重複 |
| 409 | PORT_ALREADY_USED | 同一Deviceでポート名が重複 |
| 409 | VERSION_CONFLICT | 更新対象が競合 |
| 500 | INTERNAL_ERROR | 想定外エラー |

## API化時の移行方針

1. Mock Dataを返すAPI Client関数を先に作る
2. 画面コンポーネントはAPI Client関数だけを参照する
3. Backend導入時にAPI Clientの中身をHTTP通信へ差し替える
4. レスポンス型はMock DataとBackend APIで共通にする
5. Backend導入後も3D座標はフロントエンド側の表示ロジックで算出する
