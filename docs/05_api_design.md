# 05. API設計

MVPではMock Dataを使用する。Backend導入時は以下のAPIを想定する。

## GET /api/desks

机一覧を取得する。

## GET /api/desks/:deskId/layout

机、段、スロット、機材配置を取得する。

## GET /api/devices/:deviceId

機材詳細を取得する。

## GET /api/devices/:deviceId/reservations

機材予約一覧を取得する。

## GET /api/devices/:deviceId/wirings

機材配線情報を取得する。

## POST /api/reservations

予約を作成する。

## PATCH /api/devices/:deviceId

機材情報を更新する。

## PATCH /api/wirings/:wiringId

配線情報を更新する。

## Error Format

```json
{
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "Device not found"
  }
}
```
