# WebXR Equipment Manager Base

白い3段机に配置された試験機材を、3Dビュー中心に管理するためのベースリポジトリです。

## MVP

- 白い机1台
- 上段/中段/下段、それぞれ3スロット
- PLC/MI5000風の機材を配置
- 状態ラベル表示
- 機材選択で詳細パネル表示
- 予約カレンダー表示
- 配線情報表示
- 編集は2D管理画面で実施
- SSH/ターミナル機能は対象外

## 推奨進行

1. `AGENTS.md` をCodexに読ませる
2. `docs/` の仕様書を確認させる
3. `tasks/phase_*.md` を順に実装させる
4. 各フェーズ完了ごとに `docs/progress.md` を更新させる

## 初期コマンド案

```bash
cd frontend
npm install
npm run dev
```

現時点では、実装前の設計・指示・雛形ファイル一式です。
