# Version Management Policy

SIMS Manager and Shared Editorial Knowledge use independent version lines.

- SIMS Manager current candidate version: `9.9.0-RC53`
- Full display: `v9.9.0-RC53`
- Starter display: `v9.9.0-RC53（エディション別表示は実行時ライセンス）`
- Shared Editorial Knowledge: `v3.5.0`

Before every Repository ZIP is created:

1. Run `python tests/check_version_consistency.py`.
2. The script must exit with `PASS`.
3. Confirm the single canonical apps-script/Code.gs.
4. Confirm unified runtime licensing.
5. Do not create separate edition source copies.
6. Confirm ZIP filename, `VERSION`, `SBM_VERSION`, `PRODUCT_IDENTITY.json`, README current-release fields and release notes all match.
7. Do not change the Shared version when only Manager code changes.

v9.7.2はv9.6.5を開発基準とする。

## 配布用製品版の管理（v9.6.4以降）
製品版のZIP名・現行製品情報・利用者向け手順には UAT / RC / Candidate を付けない。試験の進捗は内部品質記録に事実として記載し、未確認事項を合格扱いしない。過去の開発履歴は保持する。
