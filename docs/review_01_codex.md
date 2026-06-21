# 設計レビュー 01: Codex

Date: 2026-06-20

## 1. 現在のシステム理解

このリポジトリは、試験室・開発室に置かれた白い3段机上の試験機材を、3Dビュー中心に管理するためのMVPベースである。対象はサーバラック管理ではなく、PLC/MI5000風の制御装置・評価機材の配置、状態、予約、配線情報を一元的に把握する機材管理システムである。

管理階層は `Room -> Desk -> Tier -> Slot -> Device` で、MVPでは1部屋、1台の白い3段机、上段・中段・下段それぞれ3スロット、合計9スロットを扱う。現時点の仕様では、機材はスロットに配置され、機材クリックにより詳細パネル、予約パネル、配線パネルが更新される想定である。

アーキテクチャはフロントエンド優先で、Next.js / React / TypeScript / Three.js / React Three Fiber を前提とする。MVP初期ではBackend/API/DBは実装せず、`frontend/lib/mock-data.ts` の固定データでUIを成立させる方針である。Backendは将来フェーズでRust + Axum、PostgreSQL、SQLx、OpenAPIなどが候補として記載されている。

現状のリポジトリは、設計ドキュメント、フェーズ別タスク、Next.js雛形、TypeScriptドメイン型、モックデータ、セレクタ、状態ラベル変換ヘルパーが存在する。`frontend/app/page.tsx` はまだプレースホルダー表示であり、AppShell、3D Desk View、各種パネル、Zustand store、テストは未実装である。

既存モックデータでは、9スロット中6台のPLC風機材が配置されている。予約情報と配線情報は主に `plc-04` に紐づいており、手動テスト例でも `PLC04` を選択対象としている。

## 2. 不足している仕様

- 画面レイアウトの詳細が不足している。Header、Sidebar、3D View、Detail Panel、Desk Summary、Reservation/Wiringの領域は定義されているが、幅、高さ、レスポンシブ挙動、モバイル対応、スクロール領域、未選択時の各パネル表示は未確定である。
- 3D表現の座標仕様が不足している。机・棚板・スロット・機材のサイズ、段間隔、スロット間隔、カメラ初期位置、カメラ操作、クリック判定、ラベル配置、空きスロットの見え方を明文化する必要がある。
- 機材状態の意味と優先順位が不足している。`running`、`reserved`、`maintenance`、`stopped`、`empty` は定義されているが、予約ありと稼働中が同時に成立する場合、保守中と予約の競合、手動停止の意味、状態更新元が未定義である。
- `empty` を `DeviceStatus` に含める設計は再確認が必要である。空きは通常「Deviceが存在しないSlot」として表現できるため、Deviceの状態としての `empty` とスロット空き状態が混ざる可能性がある。
- 予約仕様が不足している。予約の表示対象期間、時刻表示形式、タイムゾーン、重複予約の扱い、過去予約の表示有無、予約なしの場合の表示、予約作成・編集をMVPに含めるかが未確定である。
- 配線仕様が不足している。接続方向、複数接続、ポートの一意性、電源系と通信系の扱い、接続先が機材か外部設備か、将来DB化時の参照関係が未定義である。
- ドメインデータの制約が不足している。`slotId` の一意配置、1スロット1機材制約、IPアドレス形式、日付形式、保守期限切れの扱い、owner/userの表現が未定義である。
- API移行時の境界仕様が浅い。エンドポイント候補はあるが、レスポンススキーマ、ページング、ソート、エラーコード一覧、更新時のバリデーション、楽観ロック、監査ログ連携は未定義である。
- テスト実行環境が不足している。`docs/08_test_design.md` にはテスト対象があるが、`package.json` に `test` スクリプトやテストランナーが存在しない。
- フェーズ別タスクが抽象的である。`tasks/phase_*.md` は各フェーズの名前と共通指示のみで、フェーズ固有の成果物、対象ファイル、完了確認コマンド、範囲外事項が薄い。
- READMEは「実装前の設計・指示・雛形」と記載しているが、実際には型・モック・セレクタが既に存在するため、現状説明を更新する余地がある。

## 3. 設計上のリスク

- 3D/WebXRが先行しすぎると、台帳・予約・配線という管理データの正確性より表示実装が優先されるリスクがある。AGENTS.mdの方針どおり、3Dはドメインモデルの可視化層として扱うべきである。
- `latest` 依存により、Next.js、React、Three.js、React Three Fiberの破壊的変更を受けやすい。lockfileも未存在のため、環境ごとに挙動が変わる可能性がある。
- Next.js App Router上でReact Three Fiberを使う場合、3D CanvasやブラウザAPI依存部品はClient Component化が必要になる。SSR境界を曖昧にするとhydration errorやruntime errorの原因になる。
- Zustandを導入する場合、選択状態やフィルタ状態を安易にグローバル化すると、後続の2D編集画面、WebXR、APIキャッシュとの責務境界が曖昧になる。
- `empty` 状態と空きスロット表示の責務が混ざると、集計ロジックや表示ロジックが複雑になる。空きはSlot中心、機材状態はDevice中心に分ける方が安全である。
- 予約・配線のモックが `PLC04` に偏っているため、選択切替や空データ表示の不具合を見落としやすい。
- `scripts/check_repo.sh` はbash前提であり、Windows PowerShell環境ではそのまま実行できない可能性がある。MVPの検証コマンドはWindowsでも実行できる形を明記した方がよい。
- `npm run lint` が `next lint` に依存しているため、採用するNext.jsのバージョンによっては見直しが必要になる可能性がある。
- テスト設計はあるが、実装上のテスト基盤がない。後半にまとめて追加すると、3D表示と状態管理の不具合を切り分けにくくなる。

## 4. MVP完成条件

MVP完成条件は、AGENTS.mdとdocsの内容から以下と理解する。

- `cd frontend && npm run dev` でフロントエンドが起動する。
- メインダッシュボードがruntime errorなしで表示される。
- 白い3段机が3Dビューで表示される。
- 上段・中段・下段それぞれ3つ、合計9スロットが表示される。
- モックデータまたはAPIデータから機材がスロットに配置される。
- 空きスロットが視覚的に判別できる。
- 機材に状態ラベルが表示され、色だけでなく文字でも状態を判別できる。
- 機材クリックで選択状態が更新され、選択中ハイライトが表示される。
- 詳細パネルに選択機材の台帳情報が表示される。
- 予約パネルに選択機材の予約情報が表示される。
- 配線パネルに選択機材の接続先情報が表示される。
- 机概要で段ごとの使用数と状態別件数を確認できる。
- WebXR非対応の通常ブラウザでも基本機能が使える。
- TypeScript error、lint error、runtime errorがない。
- mapping、selection、status label、tier summary、reservation filteringなどの基本テストが通る。
- READMEにセットアップと起動手順が記載されている。
- `docs/progress.md` にフェーズごとの実装履歴、変更ファイル、実行コマンド、テスト結果、残課題が記録されている。

## 5. 実装フェーズ案

### Phase 0: 仕様固定と実装境界整理

- 既存docsとtasksの差分を整理する。
- MVPに含める範囲と後続に回す範囲を再確認する。
- `empty` の扱い、予約表示範囲、配線表示単位、3D座標ルールを決める。
- フェーズ別タスクに、成果物と検証コマンドを追記する。

### Phase 1: Frontend Shell

- AppShell、Header、Sidebar、メイン領域、右パネル、下部パネルの骨格を実装する。
- まだ3Dを入れず、ダークUIの情報配置を固める。
- 未選択状態のDetail/Reservation/Wiring表示を実装する。

### Phase 2: Domain Data and Selectors

- 既存のdomain types、mock-data、selectors、status helperをMVP仕様に合わせて整える。
- slot-device mapping、selected device lookup、tier summary、reservation filteringの単体テストを先に追加する。
- 空きスロットとDeviceStatusの責務を整理する。

### Phase 3: Panels First

- DeviceDetailPanel、DeskSummaryPanel、ReservationPanel、WiringPanelをモックデータで表示する。
- `PLC04` 以外の機材選択や予約・配線なし表示も確認できるようにする。
- 3D実装前に、選択状態と台帳表示のデータ正しさを固める。

### Phase 4: 3D Desk View

- React Three Fiberで白い3段机、9スロット、箱型機材を表示する。
- スロットIDから3D座標へのマッピングを明示的な関数にする。
- 状態ラベル、空きスロット、段ラベルを表示する。

### Phase 5: Interaction

- 機材クリックで `selectedDeviceId` を更新する。
- 選択中ハイライトと各パネル更新を連動させる。
- 空きスロットクリック時の挙動を定義し、必要なら選択解除または空きスロット情報表示にする。

### Phase 6: Test and Polish

- TypeScript、lint、unit test、component/manual testを通す。
- READMEのセットアップ・起動・検証手順を実態に合わせる。
- `docs/progress.md` に各フェーズの作業履歴を記録する。

### Phase 7以降: API and WebXR

- MVP UIが安定した後、API clientの境界を導入する。
- Backend/API/DBはMock Data置換が容易な形で段階導入する。
- WebXRは通常3Dビューが完成してから、VRモード切替、XRコントローラ選択、XR内パネル表示を追加する。
