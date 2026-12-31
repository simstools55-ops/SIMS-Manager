# SIMS Manager v9.9.0-RC57 — サイト品質監査の管理者限定化（試験・読取専用）

RC56を基準に、サイト品質監査を特別診断と同じ管理者許可リストで管理します。スターター・一般Full/S3への提供計画は撤回し、管理者の実運用で成果を検証した後、別途承認があるまで一般公開しません。既存の精密診断、サイトの健康診断、日次処理・記事管理・改善履歴・収益連携は変更しません。管理者専用のUAT候補です。詳細は RC57-SITE-QUALITY-ADMIN-ACCESS.md。

---

以下は過去バージョンの履歴です。RC55/RC56の全エディション提供方針はRC57で撤回されています。

# SIMS Manager v9.9.0-RC56 — サイト品質監査の高度化（読取専用・試験）

RC55を基準に、類似見出し構成・本文リンク未観測記事・サイト基盤の限定HTTP取得・管理タイトル情報・優先確認順を表示する機能を追加。全エディションの有効ライセンスで利用可能。既存業務方式と権限を維持。正式配布前のUAT候補。詳細は RC56-SITE-QUALITY-AUDIT.md。

# SIMS Manager v9.9.0-RC55 — サイト品質監査（読取専用・試験）

RC54を基準に、公開記事の静的HTML・構成傾向・内部リンク・サイト基盤リンク候補を手動確認する機能を追加。既存の日次処理・記事管理・改善履歴・予約・収益連携は変更しない。正式配布前のUAT候補。詳細は RC55-SITE-QUALITY-AUDIT.md。

# SIMS Manager v9.9.0-RC54 — 旧aDoctor追加観察予約の復帰（UAT候補）

旧WAIT/MONITOR形式の明示再診日を厳密に認識し、日次処理で正規の再診候補へ復帰。予約・測定・RC53までの機能を維持。詳細は RC54-LEGACY-OBSERVATION-RESERVATION.md。正式配布前。

# SIMS Manager v9.9.0-RC53 — aWriter登録完了通知の修正（UAT候補）

90秒を超える登録でも遅延応答を受理し、同一操作の完了状況を照会。未確定時の再送を防止。RC52のHomeと既存登録・測定機能を維持。詳細は RC53-WRITER-REGISTRATION-RECEIPT.md。正式配布前。

# SIMS Manager v9.9.0-RC52 — Homeグラフの見直し（UAT候補）

記事改善の状況を件数・割合付き横棒へ統合し、記事ランク構成を直近84暦日へ拡張。RC51の機能を維持。詳細は RC52-HOME-CHARTS.md。正式配布前。

# SIMS Manager v9.9.0-RC51 — 精密診断の公開完了確認修正（UAT候補）

精密診断→aWriterの登録画面から実際の公開完了チェックをサーバーに渡す。RC50以前の機能を維持。詳細は RC51-WRITER-PUBLICATION-CONFIRMATION.md。正式配布前。

# SIMS Manager v9.9.0-RC50 — 次工程のコピー先案内修正（UAT候補）

aDoctor診断後の処置担当別に、コピー成功メッセージとボタン名を修正。RC49の機能を維持。詳細は RC50-DOCTOR-COPY-DESTINATION.md。正式配布前。

# SIMS Manager v9.9.0-RC49 — 旧改善履歴の識別・重複整合（UAT候補）

旧改善履歴の重複状態と欠落した識別IDを安全に整理し、明示再診予約を維持します。詳細は RC49-LEGACY-HISTORY-RECOVERY.md。正式配布前。

# SIMS Manager v9.9.0-RC48 — 再診予約・旧再診状態の整合（UAT候補）

日次処理で旧再診の状態不整合を安全に整理し、明示されたaDoctor予約と効果測定を保護します。詳細は RC48-REVIEW-QUEUE-RECONCILIATION.md。正式配布前。

# SIMS Manager v9.9.0-RC47 — 統合依頼時の参照専用記事の状態保護（UAT候補）

aDoctor V2の構造化された統合元・統合先を厳密に採用し、参照専用記事の作業状態・測定を保護します。RC46以前の改修は維持。詳細は RC47-MERGE-REFERENCE-PROTECTION.md。正式配布前。

# SIMS Manager v9.9.0-RC46 — 旧Doctor案件の列ずれ互換（UAT候補）

特別診断で完了済みの旧Doctor_Cases記録（改善履歴ID・作成日時・更新日時が2列左に保存）の照合を読み取り専用で補完。RC45の予約保護、RC44の取りやめ復元を維持。詳細は RC46-LEGACY-CASE-LAYOUT.md。正式配布前。

# SIMS Manager v9.9.0-RC45 — 完了済み通常測定の特別診断予約判定修正（UAT候補）

処置・効果測定が完了済みで旧通常測定日が残る場合の特別診断誤拒否を修正。実際の独立再診予約、作業競合、管理者認可、RC44の取りやめ復元を維持。詳細は RC45-COMPLETED-RESERVATION.md。正式配布前。

# SIMS Manager v9.9.0-RC44 — 通常改善取りやめ時の状態復元 UAT候補

改善ナビの誤起動による「改善中」の残存を安全に復元し、特別診断の拒否理由と対処手順を表示する。RC43の管理者特別診断・効果測定切替を維持する。詳細は RC44-NORMAL-CANCEL-RESTORE.md。正式配布前。

# SIMS Manager v9.9.0-RC43 — モニター中特別診断 UAT候補

管理者が測定切替の注意事項を確認して特別診断を依頼可能。修正公開・改善結果登録後に新しい7・14・21・28日測定へ切り替える。RC41の日次Growthと既存機能を維持。詳細は RC43-SPECIAL-MONITOR.md。正式配布前。

# SIMS Manager v9.9.0-RC42 — 管理者特別診断 UAT候補

RC41の日次Growth出力を維持。管理者環境でのみ特別診断を有効化する。正式配布前。詳細は RC42-SPECIAL-DIAGNOSIS.md を参照。以下は過去の履歴。

# SIMS Manager v9.7.2 正式版リポジトリ

開発管理用。新規利用者は会員サイトの配布用マスターをコピー。既存利用者はUPDATE_GUIDE.md参照。
