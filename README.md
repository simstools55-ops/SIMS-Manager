# SIMS Manager v9.9.0-RC62 — 年違い内部リンクの一括応答確認と記事別修正案（管理者専用・読取専用）

RC61を基準に、元MTから抽出した通常の年違い内部リンク候補をまとめてHTTP確認する。厳密な応答・現在台帳・リンク文言確認・明示承認を経て、現在の編集HTML本文から承認済みリンクを記事別にまとめて置換する修正案を作る。記事・台帳・元ファイル・改善履歴は変更しない。詳細はRC62-HATENA-LINK-REVIEW.md。

---

以下は過去版の履歴。

# SIMS Manager v9.9.0-RC61 — 元MT不一致時の現在編集本文の再点検（管理者専用・読取専用）

RC60を基準に、元MTと貼付編集HTML本文が不一致の場合、本文内容の対応を確認し、現在の貼付本文そのものを独立解析して限定差分を再作成する機能を追加。承認後の本文はローカル出力のみ。記事、台帳、元ファイル、改善履歴は変更しない。詳細はRC61-HATENA-EDITOR-RECHECK.md。

---

以下は過去版の履歴。

# SIMS Manager v9.9.0-RC60 — 限定差分の判断・貼付本文照合（管理者専用・読取専用）

RC59を基準に、管理者が限定差分を承認・保留・除外し、元MTと貼付された編集HTML本文の完全一致を確認した場合のみ修正後本文を準備する。判断記録はローカルJSON出力のみ。記事・記事管理・改善履歴を変更せず、はてな更新API、WordPress WXR、再インポート、一般提供は未実装。詳細はRC60-HATENA-PATCH-REVIEW.md。

---

以下は過去版の履歴。

# SIMS Manager v9.9.0-RC59 — 元MTファイルの直接点検と限定差分（管理者専用・読取専用）

RC58を基準に、はてなブログの元MTエクスポートをブラウザー内で直接読み込み、作業一覧・限定差分を生成する機能を追加。公開記事の更新、承認確定、一括インポート、WordPress WXRは未実装。特別診断と同じ管理者認証、既存の業務機能とRC58解析済みJSON読込を維持。管理者限定UAT候補。詳細はRC59-HATENA-MT-PATCH-PREVIEW.md。

---

以下は過去版の履歴（RC55/56の全エディション提供計画はRC57で撤回済み）。

# SIMS Manager v9.9.0-RC58 — 監査結果から作業一覧へ（管理者専用・読取専用）

RC57を基準に、監査結果を記事単位の作業候補へ整理し、同じリンク先の確認を集約。はてなブログの解析済みJSONをブラウザー内で読み込み、現在の記事台帳へ正確に照合する試験機能を追加。元MT/WXRの直接読込・差分承認・記事更新は未実装。特別診断と同じ管理者制限、既存業務機能、読取専用を維持。一般公開は管理者の運用成果検証後の別承認まで見送り。詳細はRC58-SITE-QUALITY-WORK-PLAN.md。

---

以下は過去版の履歴（RC55/56の全エディション提供方針はRC57で撤回済み）。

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

# SIMS Manager v9.8.0 — 正式安定版

実運用8項目確認済み。配布用マスターの同期・確認後に新規配布を開始する。以下は履歴。

# SIMS Manager v9.7.3 — UAT candidate / 配布未承認

正式版は v9.7.2。以下は旧版の履歴。

# SIMS Manager

> **Previous product:** SIMS Manager v9.7.2
> **Version policy:** `vX.Y.Z` (major.minor.patch)  
> **Shared Editorial Knowledge:** v3.5.0

## Previous release

- Product Version: `9.7.2`
- Shared Version: `3.5.0`
- Repository Type: `Product`
- Release type: `RELEASE`
- Edition model: Unified runtime license

> Current release: SIMS Manager Product v9.7.2

## v6.5.20 — 記事固有の改善指示を画面とaWriterで共通化

- 記事本文とSearch Consoleデータから、今回の記事で実際に行う具体的な改善指示を一度だけ生成します。
- Fullの改善ガイドとaWriter依頼文へ同一の具体的指示を使用します。
- 共通ルールだけを説明する抽象的なFull改善ガイドを廃止しました。
- Starter Editionの自己修正向け改善ガイドは変更しません。

## v6.5.19 — Full改善ガイドとaWriter依頼文の統一

- Full Editionの改善ガイドは、aWriter依頼文の改善目的・優先順位・変更方針・保護条件から直接生成します。
- Starter Editionは従来の自己修正向け改善ガイドを維持します。
- 「CTR機会値」を使わず、表示回数・CTR・現在順位を基にした改善余地として平易に説明します。
- 「今回の方針」の定型表示を削除しました。

## v6.5.18 — Starter EditionのaDoctor連携除外

- StarterのaDoctor精密診断候補・診断依頼・追加診断・再診への導線を除外します。
- サイト健康診断はManager内蔵機能として維持します。
- Starterの未発芽・発芽・要改善・観察後要見直しは改善ナビへ接続します。
- Full EditionのaDoctor連携動作は維持します。

## v6.5.16 — 記事タイトル・本文領域の正規化

- はてなブログのSEOタイトルに付随するブログ名を除去し、記事固有タイトルだけを取得します。
- 改善ナビの本文取得では記事本文コンテナを優先し、ブログ名・共通見出し・関連記事等の混入を抑止します。
- GA4プロトタイプで確認した抽出方針をSBMへ反映し、タイトル/H2/H3診断の入力精度を改善します。
- GSC・改善判定・aWriter依頼文は変更しません。

## v6.5.1 — 記事詳細のSIMSトリアージ

- 未発芽・発芽の記事は、記事詳細から改善ナビへ直接送らずaDoctor精密診断を優先します。
- 改善開始済み・モニター中・要確認・インデックス要確認等の既存Workflowは優先順位を維持します。
- 任意の記事を無制限にaDoctorへ送る独立メニューは追加しません。


## v6.2.81 — Repository版管理の整合修正

- Product versionを `6.2.81` に統一
- `VERSION` / `PRODUCT_IDENTITY.json` / README / Distribution / Full / Starterを同期
- Shared Editorial KnowledgeはManagerとは独立した `v3.5.0` として版情報を統一
- ZIP生成前に実行する版整合チェックスクリプトを追加
- 機能ロジックは変更なし

## v6.2.80 — 未発芽aDoctor診断を原因診断優先へ変更

- 未発芽記事を「全面リライト前提」で診断する仕様を廃止しました。
- aDoctorは検索需要・検索意図・インデックス・カニバリ・SERP Gap・現行内容を先に診断します。
- 診断結果から、全面リライト／部分改善／Merge／インデックス対応／管理対象外・noindex／観察の適切な処置を選択します。
- 未発芽判定式、日次GSC取得、14日ゲート、記事情報更新、Merge処理は変更していません。

## v6.2.77 — 未発芽処置導線と診断入口の整理

- 未発芽記事は記事詳細からaDoctor精密診断へ進めます。
- 記事管理の重複するaDoctor直結メニューを削除し、状態連動の主操作へ一本化しました。
- インデックス問題処置の追加診断判定の潜在不具合を修正しました。
- 未発芽判定式・日次処理・14日ゲート・記事情報更新・Merge処理は変更していません。


## v6.2.76 — Repository整合修正

- 機能ロジックは変更せず、Repository内の版番号・Edition定義・管理文書を同期。
- root `Code.gs` / Full派生は `SBM_EDITION = 'FULL'`。
- Starter派生コードは `SBM_EDITION = 'STARTER'`。
- Code先頭製品表記、`SBM_VERSION`、README、PRODUCT_IDENTITY、VERSION、Release Notesをv6.2.76へ統一。
- v6.2.75までのMerge、未発芽、14日ゲート、記事情報更新を維持。

## v6.2.75 — Merge効果測定表示の標準化

- Merge完了画面・処理中表示・完了メッセージを「7日目・14日目・21日目・28日目」に統一。
- 実際の4回測定ロジックは変更なし。

## v6.2.47 — 記事情報更新を不足記事限定方式へ再構築

正常動作確認済みv6.2.37を正本に、点検をArticleID・URL・記事タイトル・メインクエリの保存値確認だけへ簡素化。対象記事だけを更新し、書込後の再確認を追加。日次処理は変更しません。

## v6.2.37 — 記事情報更新の正本化

- 記事タイトルとメインクエリの欠損補完に限定
- メインクエリ未取得記事は過去6か月GSCで補完
- ArticleID＋正規化URL＋更新前値の三重照合で安全書込
- 日次処理、SEOタイトル、メタディスクリプションの既存仕様は維持


## Product 5.6.12 — 改善推移指標・Homeモニター表示

- 改善の推移はクリック数と表示回数を比較表示します。
- Homeにモニター中の記事の判定別件数をコンパクトに表示します。
- Homeの高さは従来どおり24行に維持します。

## Product 5.6.11 — 運用改善

- 改善の推移を経過日数の多い順に表示
- クリック重視・経過日数考慮の段階判定へ更新
- 保存済みBefore／Afterの「修正前を確認」を追加
- 今日の改善は候補10件を保持し、初期5件・1～10件で表示設定

## Product 5.6.10 — Search Console列マッピング緊急修正

Search Consoleのページデータを記事DBへ渡す配列にH1タイトル用の空欄を追加し、数値4項目の列ずれを修正しました。異常値を検出した場合はDB更新を停止します。

# SIMS Manager v6.5.1

Google Search Consoleのデータを使い、改善する記事の選定、改善結果の記録、7日目・14日目・21日目・28日目（1週間ごと）の改善推移確認をGoogleスプレッドシートで管理する製品です。

## 正式バージョン

`6.5.1`

## Creatorで作った新記事の登録

Creatorで新記事を公開したら、`SIMS-Blog-Manager` → `Creatorで作った新記事を登録` を開き、Creatorの回答全文（JSONを含む）を貼り付けて登録します。SBMは公開URL・Creator案件・SiteIDを検証し、Search Consoleにまだ現れていない記事も `検索露出待ち` / `👀 モニター中` として管理します。後日GSCに同じURLが現れたときは、既存ArticleIDへ実績を合流させます。

## v6標準メニュー

上部メニューは、左から次の順に並びます。

1. **SIMS今日の作業**：Home、日次処理、今日の改善、選択記事の改善内容
2. **改善の推移・履歴**：改善効果、観察終了後の処置、改善履歴
3. **記事管理**：記事一覧、要確認記事の処理、記事詳細、改善履歴、管理状態
4. **サイト健康診断**：サイト健康診断、精密診断候補、選択候補のaDoctor診断
5. **新記事関連**：新記事キーワードの参入余地確認、aCreator新記事登録（Full）
6. **設定・メンテナンス**：設定、修復、途中再開、製品情報（サブメニューなし・直接実行）

番号は日常的に順番を意識して操作する項目だけに付けます。参照・任意操作・設定・メンテナンスには原則として番号を付けません。診断と設定・メンテナンスはサブメニューを使わず、セパレーターで区切った1階層の直接実行メニューとします。

## Edition管理と配布物

- GitHubリポジトリは1つだけを使用します。
- ルート `Code.gs` は **Full Editionの機能正本**です。
- Starter Editionは `editions/starter/Code.gs` を使用し、Full正本から派生管理します。
- Starter / Fullは同一バージョン体系・同一Spreadsheetデータ構造を共有します。
- 利用者向けDistribution ZIPは必要になった時だけ生成します。v6.2.77はRepository Baselineであり、配布版リリースではありません。Starterの利用者向け表示は v6.2.77-ST です。

詳細は `EDITION_POLICY.md` を参照してください。

## 初回導入

1. テンプレートをGoogleドライブへアップロードし、Googleスプレッドシートとして開きます。
2. Apps Scriptの`Code.gs`を配布版の内容で全置換します。
3. `appsscript.json`を設定します。
4. スプレッドシートを再読み込みします。
5. **SIMS-Blog-Manager → シートの作成・修復**を1回実行します。
6. **SIMS-Blog-Manager → 初回セットアップ**から接続設定を進めます。

## 既存スプレッドシートの更新

既存データはそのまま継続利用できます。`Code.gs`を更新して再読み込みし、**シートの作成・修復**を1回実行してください。

## リポジトリ構成

- `apps-script/`：開発・管理用Apps Script
- `distribution/`：利用者向け配布元ファイル
- `docs/`：GitHub Pagesマニュアル
- `product/`：製品仕様・設計資料
- `spreadsheet/`：テンプレートとシート仕様
- `tests/`：テスト手順


## Product 5.6.9 — 改善の推移の表示強化

- 現在順位と改善前順位を小数第1位で表示
- 判定をステータス別に色分けして視認性を改善
- シートを開くたびに書式を再適用


## Product 5.6.8 — 記事一覧H1表示・改善の推移表示修正

- 記事一覧で、保存済みH1タイトルをメインクエリとクリック数の間に表示
- 改善の推移で現在順位と判定まで必ず表示
- 日次処理や外部取得処理は変更なし

## Product 5.6.7 — SIMS Writer Contract v4.2対応

改善結果登録は `publication_result.public_ok_changes` を最優先で解析し、存在しない場合のみ旧 `changes` を利用します。`publication_result.user_decision_changes` と `publication_result.change_summary` は改善履歴へ保存します。過去のWriter JSONとの後方互換性を維持しています。

## Product 5.4.3 — changes配列対応

SIMS Writer v1.0.0以降の `changes: []` 配列形式と、従来の `changes: {}` オブジェクト形式の両方を登録できます。`change_flags` と未知フィールドも許容し、元JSONを改善履歴へ保持します。

## Product 5.3.1の改善ナビ

改善ナビは、Search Console上位20クエリ、改善優先順位、記事ランク、変更方針、本文JSON、内部リンク候補をまとめてSIMS-Core向け依頼文へ出力します。内部リンク候補には推奨アンカーテキスト、関連クエリ、関連度が付きます。

改善ナビを開くたびに、選択した記事URLを指定してSearch Consoleから最新クエリを取得します。通常は数秒で完了し、取得した上位20件を依頼文と内部リンク候補の再計算に使用します。

SIMS-Coreは候補を採用・保留・不採用に分類し、テキストリンクはHTMLを埋め込んだコピペ可能な完成形で返します。


## Product 5.3.1 — SIMS Feedback Forward Compatibility

改善結果登録は `SIMS_FEEDBACK_V1`、`SIMS_FEEDBACK_V2` および将来の `SIMS_FEEDBACK_V数字` を受け入れます。SBMが利用する必須項目だけを検証し、`learning`、`swls`、`diagnostics`、`reason_codes`、`warning_codes`、`version_candidate` などの未知フィールドはエラーにしません。

改善履歴には内部管理情報として `Feedback Format` と `Writer Version` を保存します。既存データは「シートの作成・修復」で新しい列構成へ移行できます。

Product 5.3.1では、Writer依頼文のサイト情報を `SiteID / SiteName / SiteURL` に統一しました。また、「シートの作成・修復」の完了後はHomeを更新し、Homeへ戻ります。


## SIMS Article Doctor 記事診断連携（5.7.0 RC2）

選択した1記事について、独立製品SIMS Article Doctor向けの診断依頼JSONを手動生成できます。日次処理や記事ランクには接続していません。

v9.5.3を基準とする実用配布版。A000003の完了登録・新モニター登録・旧履歴保持・未完了一覧からの除外を利用者が実環境で確認済み。機能変更なし。

正式配布版のコードを収録しています。Google Sheets配布テンプレートへの同期と初回セットアップ確認は別途必要です。同期済みと確認できるまでは利用者向けテンプレートの公開・差し替えを行わないでください。
