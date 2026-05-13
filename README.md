# my-switchbot

SwitchBot公式API v1.1のリファレンス資料を管理するためのリポジトリです。

## 構成

- `docs_Switch_bot_official/README.md`: SwitchBot公式API v1.1ドキュメント
- `AGENTS.md`: リポジトリ運用ガイドライン

## 使い方

- APIリファレンスを検索する:
  - `rg "term" docs_Switch_bot_official/README.md`
- ドキュメント行数を確認する:
  - `wc -l docs_Switch_bot_official/README.md`
- 変更差分を確認する:
  - `git --no-pager diff -- docs_Switch_bot_official/README.md AGENTS.md README.md`

## 注意

- このリポジトリには現時点でビルドやテストの仕組みはありません。
- トークン・秘密鍵・デバイスIDなどの機密情報はコミットしないでください。
