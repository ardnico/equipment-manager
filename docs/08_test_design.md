# 08. テスト設計

## MVPテスト対象

### Unit Test

- status label conversion
- selected device lookup
- slot-device mapping
- tier summary calculation
- reservation filtering

### Component Test

- device click updates detail panel
- empty slot displays empty label
- reservation panel changes with selected device
- wiring panel changes with selected device

### Manual Test

- `npm run dev` で起動する
- 3段机が表示される
- 9スロットが表示される
- PLC01〜PLC06が表示される
- 空きスロットが表示される
- PLC04クリックで詳細が切り替わる
- 予約が表示される
- 配線情報が表示される

## 完了条件

- Runtime errorなし
- TypeScript errorなし
- Lint errorなし
- 基本テスト通過
