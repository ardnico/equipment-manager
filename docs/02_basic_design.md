# 02. 上位設計

## システム構成

```text
Browser
  ├ Frontend UI
  │   ├ 3D Desk View
  │   ├ Device Detail Panel
  │   ├ Reservation Panel
  │   ├ Wiring Panel
  │   └ 2D Management Screens
  │
  └ API Client
      ↓
Backend API
      ↓
Database
```

MVPではBackend/API/DBは未実装でもよい。まずはMock DataでUIを成立させる。

## 画面構成

```text
┌─────────────────────────────────────────────┐
│ Header                                      │
├──────────┬──────────────────────┬───────────┤
│ Sidebar  │ 3D Desk View          │ Detail    │
│          │                       │ Panel     │
├──────────┴──────────┬───────────┴───────────┤
│ Desk Summary         │ Reservation/Wiring    │
└─────────────────────┴───────────────────────┘
```

## データフロー

1. mock data/APIから机・スロット・機材・予約・配線情報を取得する
2. 3Dビューに配置する
3. ユーザーが機材を選択する
4. selectedDeviceIdを更新する
5. 詳細パネル・予約パネル・配線パネルが更新される

## 状態管理

MVPでは以下を状態として持つ。

- selectedDeviceId
- selectedDeskId
- displayMode
- filterStatus

Zustandの利用を推奨する。

## 3D表現方針

- 机は白い棚状モデルで表現する
- 機材は白い箱型モデルで表現する
- 高精細モデルは使わない
- 状態ラベルを機材前面または上部に表示する
- 空き枠は破線枠または半透明ボックスで表示する
