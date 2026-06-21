# 設計レビュー 02: Design Update

Date: 2026-06-20

## 1. 対応範囲

以下の設計ドキュメントを更新した。

- `docs/03_screen_design.md`
- `docs/04_data_design.md`
- `docs/05_api_design.md`

実装ファイルは変更していない。

## 2. レビューコメントへの対応

| 指摘 | 対応内容 | 対応先 |
|---|---|---|
| 画面レイアウトの幅、高さ、レスポンシブ挙動、スクロール領域が不足 | Desktop/Tablet/Mobileのレイアウト、領域サイズ、スクロール方針を追記 | `docs/03_screen_design.md` |
| 未選択時・空きスロット選択時のパネル表示が未確定 | 未選択、機材選択、空きスロット選択、背景クリック時の表示と状態更新を定義 | `docs/03_screen_design.md` |
| 3D座標仕様が不足 | 机・段・スロット・機材サイズ、スロットIDと座標の対応、カメラ初期位置を定義 | `docs/03_screen_design.md` |
| 機材状態の意味と優先順位が不足 | `maintenance > stopped > running > reserved` の主ラベル優先順位を定義 | `docs/03_screen_design.md`, `docs/04_data_design.md` |
| `empty` がDeviceStatusとSlot空き状態で混ざるリスク | `empty` をDeviceStatusから外し、SlotにDeviceがない表示状態として整理 | `docs/03_screen_design.md`, `docs/04_data_design.md` |
| 予約仕様が不足 | 表示期間、タイムゾーン、空表示、重複禁止、日時制約、APIクエリを定義 | `docs/03_screen_design.md`, `docs/04_data_design.md`, `docs/05_api_design.md` |
| 配線仕様が不足 | 選択中Device起点、接続種別、接続先種別、ポート一意制約、3Dケーブル経路は対象外と定義 | `docs/03_screen_design.md`, `docs/04_data_design.md`, `docs/05_api_design.md` |
| ドメインデータ制約が不足 | IDルール、1スロット1機材、日時形式、IP未設定、秘密情報を持たせない方針を追記 | `docs/04_data_design.md` |
| API移行時の境界仕様が浅い | 主要APIのレスポンス例、リクエスト例、バリデーション、エラーコード、Mock DataからAPIへの移行方針を追記 | `docs/05_api_design.md` |

## 3. 設計判断

### emptyの扱い

`empty` はSlotの表示状態として扱う。Deviceが存在しないSlotを空きと判定し、DeviceStatusには含めない。

これにより、Deviceの運用状態とSlotの占有状態を分離し、集計・選択・表示ロジックの責務を明確にした。

### 予約と運用状態の優先順位

予約が存在しても、保守中または停止中の機材は利用可能とはみなさない。そのため主ラベルは `maintenance`、`stopped`、`running`、`reserved` の順で決める。

将来予約がある場合は、主ラベルとは別に予約チップとして表示してよい。

### APIの位置づけ

MVP初期ではAPIを実装しない。`docs/05_api_design.md` は、Mock Dataを後からBackend APIへ置き換えるための契約として定義した。

## 4. 今回対応しなかった事項

- `docs/01_requirements.md` の状態表は今回の対象外のため更新していない。ただし、`empty` は以後Slot表示状態として扱う前提を `docs/03_screen_design.md` と `docs/04_data_design.md` に明記した。
- `docs/08_test_design.md` のテストランナーや実行コマンドの具体化は今回の対象外とした。
- `tasks/phase_*.md` のフェーズ別詳細化は今回の対象外とした。
- 実装、パッケージ追加、テスト基盤追加、API実装は行っていない。

## 5. 残課題

- 要件定義側の `empty` 表記を、次回のドキュメント整備でSlot表示状態として合わせる。
- テスト設計に、今回追加した座標マッピング、Slot空き判定、予約重複、配線ポート一意制約のテスト観点を反映する。
- 実装フェーズ開始時に、Mock DataとTypeScript型を今回のデータ設計に合わせる。
