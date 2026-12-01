SBM 5.10.0-RC8.14 Site Diagnosis Unified Flow

Apps Script反映対象:
- Code.gs を既存の Code.gs へ全文上書き

新規追加:
- なし（Apps Script）

変更なし:
- その他すべてのApps Scriptファイル

主な変更:
- SIMS Doctorメニューの5/6を「5．Site Diagnosisの処置を進める」へ統合
- Doctor診断結果登録 → 記事を開く → Writer紹介状コピー → Writer処置結果登録を1画面化
- ダイアログ下部に「閉じる」ボタンを常設
- 既存のDoctor/Writer登録ロジックとモニター同期は維持

Version:
- 5.10.0-RC8.14

v5.0.5: 改善中の記事は旧改善履歴のみで通常改善Workflowを除外しない。日次の移管済みデータ削除は記事管理がモニター中の場合に限定。既に削除されたWorkflowは復元しない。GAS実機未確認。
