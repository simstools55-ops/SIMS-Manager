## v5.0.3
Home charts: verify new image before deleting old; independent PNG rendering; retry placement; defer both charts until daily cleanup ends. GAS live verification pending.

# SIMS Manager v5.0.0 — 正式配布候補

開発基準: v9.4.12。Starter／Full共通。機能・Contract・マニフェストは変更しない。

製品番号を5.0.0へ変更。Shared Editorial Knowledgeは実行時の3.5.0を維持し、矛盾した管理情報のみ補正。

GAS実機、ライセンス認証、aシリーズ連携、配布用Google Sheetsの更新は未確認。正式公開は確認後。

## 正式配布前の追加診断過剰判定対策
公開可能な回答の明確な一般注意を除外し、未解決の正確性問題を優先。明示的な利用者判断と既存の追加診断再開を維持。プレビューと登録判定を統一。S3試験2本をtestsへ移動。
Node判定13件、既存followup-v9385/v9386、構文、版整合、S3 state gate合格。S3 registration dry-runは元ZIPでもStrategy_Cases欠落試験で失敗するため別課題。GAS実機未確認。
