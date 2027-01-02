# Apps Script manifest policy — v9.9.0

- 正本は apps-script/Code.gs と apps-script/appsscript.json。STARTER / FULL / S3 は同一コードとライセンスで管理する。
- 一般配布は distribution/appsscript.json（正本と同じ）。管理者専用導入でのみ distribution/admin-appsscript.json を使い、既存の特別診断許可リストと本人メール確認を有効にする。
- 今回、両マニフェストの内容・OAuth scope は変更していない。すでに導入済みの場合は現行の適切なマニフェストを維持する。管理者用のマニフェストや Script Properties を一般配布先へコピーしない。
- 新規のマニフェスト変更時は権限の再承認が必要になる場合がある。Personal Knowledge の Drive scope を維持する。

以下は過去の方針（旧版）：

# Apps Script Manifest Policy — v6.1.27

SIMS Managerの実行単位は `Code.gs` 単体ではなく、`Code.gs + appsscript.json` のペアです。

## 正式なEdition別配置

- Full: `apps-script/full/Code.gs` + `apps-script/full/appsscript.json`
- Starter: `apps-script/starter/Code.gs` + `apps-script/starter/appsscript.json`

両Editionは同じOAuth scopeを使用します。Personal KnowledgeはGoogle Driveへ読み書きするため、次のscopeを必須とします。

`https://www.googleapis.com/auth/drive`

Code.gs更新時だけでなく、manifestも同時に同期・確認してください。manifest変更後はApps Script側で再承認が必要になる場合があります。
