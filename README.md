# my-switchbot

SwitchBot公式API v1.1のリファレンス資料と、Next.js アプリの土台を管理するためのリポジトリです。

## 構成

- `app/`: Next.js App Router の画面
- `docs_Switch_bot_official/README.md`: SwitchBot公式API v1.1ドキュメント
- `AGENTS.md`: リポジトリ運用ガイドライン

## 使い方

- 依存関係をインストールする:
  - `npm install`
- 開発サーバーを起動する:
  - `npm run dev`
- 本番ビルドを確認する:
  - `npm run build`
- APIリファレンスを検索する:
  - `rg "term" docs_Switch_bot_official/README.md`
- ドキュメント行数を確認する:
  - `wc -l docs_Switch_bot_official/README.md`
- 変更差分を確認する:
  - `git --no-pager diff`

## 注意

- トークン・秘密鍵・デバイスIDなどの機密情報はコミットしないでください。
