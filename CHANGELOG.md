## v9.9.0 — 正式配布用ソース

- RC78の実環境ガイド確認完了、修正済み品質履歴2記事を読取確認。製品版番号に統一。
- 品質修正履歴の登録済み照合後、既存の改善日降順ネイティブソートを改善履歴だけに適用。ソート失敗は登録成功と区別。従来履歴の自動移行、ブログ更新、通常測定/状態変更はなし。
- 管理者機能の制限と標準/管理者マニフェストを維持。配布マスター同期は別途。

---

## v9.9.0-RC78 — サイト品質監査の操作ガイド

- 新規点検・保存済み作業の再開・公開HTML監査の3ルート。標準はてなドメイン以外の従来MT/手動操作ルートも維持。
- 現在工程、次にする作業、作業位置への移動、処理中の表示を上部に集約。
- MTからの準備→バックアップ→記事別修正・履歴の順に配置。作業一覧・詳細証拠・手動補助・JSON表示・その他操作を折りたたみ、必要時にはガイドで祖先の折りたたみを展開。
- 記事状態に応じて主操作を切り替える。既存の個別判断、保留、再照合、コピー、履歴照会もアクセス可能。作業方法を切り替えても画面内データを自動破棄しない。
- サーバー側の品質修正・履歴登録・権限・安全条件はRC77と同じ。ブログへの自動書込なし。改善履歴シートの物理順は変更しない。

---

## v9.9.0-RC77 — サイト品質修正の改善履歴連携

- 保存済みバックアップと現在原稿・リンク応答の厳密な照合後、管理者の明示確認により「サイト品質修正」履歴1行を登録。
- 既存記事管理・通常改善・モニタリング・再診・改善実績集計から品質履歴を分離。並行する通常観察には品質修正日・履歴を補足表示。
- バックアップ由来の識別子と観測由来の識別子で重複登録を防止。登録済み履歴の読取照会で再開。
- 公開記事・下書きへのAPI書込なし。照合用APIキー、本文、応答XMLは履歴に保存しない。

---

## v9.9.0-RC76 — 更新後原文の限定変換照合

- A000291の利用者提供HTMLと修正予定原文で、画像1/br16/hr1の終端表記差・生成済み外枠の単一移動だけで全文を完全再現。
- 限定終端差は修正後の別区分にし、外枠移動時は管理者の公開表示確認を必須とする。修正前・コピー条件は変更なし、書込なし。

## v9.9.0-RC75 — 記事別更新後の相違診断改善

- A000291の手動更新後、対象リンク数・公開日時・リンク応答は一致したが本文不一致。原因の実測は未確認。
- HTML区分の相違数、限定img/br/hr終端差、その他差、最大8区分の抜粋と全体再現可否を表示。参考診断のみ、修正前・修正後の照合、コピー条件は変更しない。
- 未予期の本文相違は診断詳細を自動展開。修正前リンク数が一致する場合は正常な修正前と明示。
- 照合結果に対象記事IDを併記し、記事切替時に前記事の進捗表示を消去。ブログ・台帳・改善履歴への書込なし。

## v9.9.0-RC74 — はてな記事別修正作業・更新後照合

- 保存済みバックアップを一度検証し、記事別の照合、完全版HTMLコピー、手動更新後照合、次記事・保留を同画面で操作。コピーを更新完了と記録しない。修正後一致なら再コピー不可。
- 新規バックアップ生成後、端末保存の管理者確認を経て、再読込なしで同じ作業画面へ移行。
- APIキーの入力欄を消去。明示選択に限り画面内メモリに最長15分保持、解除・期限・対象切替・通信未確認で失効。
- 旧リンク・新リンク・原稿の最も早い証拠時刻から最長2分のコピー期限を維持・厳密化。更新前完全一致、更新後の限定IMG表記差条件は維持。ブログ・台帳・改善履歴の書込なし。

## v9.9.0-RC73 — はてな下書きAPI読取診断・書込試験停止

- RC72実測で不一致If-Match付きPUTがHTTP 200、更新後GETで安全照合停止。実更新・復元・競合防止は未確認。
- RC72の書込処理を削除し旧RPCを停止。既存専用下書きの個別GETだけで状態・本文・ETagを診断。
- 専用試験名と個別ID確認後の限定情報のみ表示。新規作成・更新・復元・公開・削除・台帳書込なし。

## v9.9.0-RC72 — はてな専用下書きAPI試験

- 管理者限定・別画面で新しい専用下書き1件を識別し、条件付きPUT、再GET、復元を実施。既存記事のIDやHTMLは受付不可。
- 不一致If-Matchと旧ETagを確認。強いETagが未確認・無視の場合も実験結果のみを表示。公開記事書込は許可しない。
- 不確定応答で追加書込停止、再試行なし、下書きは削除せず残す。進捗・経過時間を表示。

## v9.9.0-RC71 — 更新後の画像タグ終端表記差を限定照合

- RC70実環境の観測をもとに、はてなフォトライフの完全引用属性付きIMGの末尾 ` />` → `>` のみを別区分で判定。差分全体を再現し、その他1文字でも違えば要確認。
- 修正前・コピー条件、公開日時、管理者制限、読取専用を維持。

## v9.9.0-RC70 — 更新後の照合不一致を詳細診断

- 修正前・修正後完全一致、改行差、その他相違を区別。公開日時・編集時刻・更新日時、旧新href件数、静的テキスト・画像などの補助観測を表示。
- 不一致時の再上書きを禁止し、コピー成功・未確認を明示。手動変更とSIMSからの書込なしを区別。
- 完全一致とコピーの条件は維持。

## v9.9.0-RC69 — 保存済みバックアップから更新前・更新後を照合

- 管理者専用の読取専用バックアップ再読込、ハッシュ・限定href差分再現・現在の台帳整合性検証。
- リンク先と個別原文のGET照合、修正前／修正後／要確認の表示、条件付き手動コピー。自動更新なし。
- 公式資料でIf-Match/ETagの保証を確認できず、RC67の実測もETag未確認。API書込は実装しない。

## v9.9.0-RC68 — はてな原稿処理の進捗表示改善

- 一括取得・再照合・バックアップ準備の状態を画面上部に追従表示。実際の処理件数、現在段階、経過時間、通信応答待ちを通知。
- 中止要求・エラー・照合不一致・保存代替手順を明示。JSONのダウンロード要求と端末での保存を区別。
- 読取専用、管理者専用、既存の照合・承認・期限条件を維持。

## v9.9.0-RC67 — はてな個別原文の再取得・更新前バックアップ

- RC66実環境で2記事3箇所の案作成、A000322は元MTと本文対応不一致で保留（意図どおり）。
- 完全な修正案に限り、個別記事AtomPub GETで記事ID・URL・公開状態・HTML原文・原文の完全一致・編集時刻・同じ差分を再確認。保留・一部準備・変更検出は除外。
- 対象記事の原文・個別応答XML・修正案・差分・SHA256をバックアップJSONに収録。最新台帳、承認、再取得時刻を再確認して端末に保存要求。入力したAPIキーは収録しない。
- ETagの有無・種別だけを表示し、排他的更新は未検証。公開APIの書込なし、管理者専用、OAuthスコープ変更なし。

## v9.9.0-RC66 — はてなAtomPub応答互換性・安全な停止理由

- RC65実環境でHTTP 200後の応答検証停止（修正案0／未処理3）。具体的な原因は未確定。公式例の7件固定を1ページ50件以下の安全上限へ変更。クライアント側の件数判定も同期。
- XML名前空間は接頭辞ではなくローカル名とURIで照合。next/editの旧HTTP表記は厳密に公式HTTPS固定URLへ照合するメタデータとしてのみ使用。認証付き通信は従来通りHTTPS GET固定・リダイレクト不可。
- 生XML・例外・APIキー・URL・非対象記事は停止理由に出さず、HTTP状態・停止段階と安全な整数カウントのみ表示。ブログ／台帳／履歴未更新、管理者専用。

## v9.9.0-RC65 — はてな編集原文の一括取得・修正案準備

- 管理者専用。承認済み記事の編集HTML原文を公式AtomPub GETのみで読み取る。HTTPS固定接続、台帳と公開URLの照合、下書き・プレビュー・非HTML原稿は対象外。
- 認証情報は処理中のみ使用。アプリによる保存やログ出力、外部AIへの連携なし。取得時点の原稿から既存のhref安全判定を経て修正案を準備する。
- 最大20記事、100ページ、元本文5M文字を保持上限。中止・期限切れ・不一致・認証失敗に対応。ブログ・台帳・履歴の書込、WordPress連携は未実装。

## v9.9.0-RC64 — AI推奨リンクの一括承認・記事別作業一覧

- AI評価と引用根拠を一覧化し、全出現箇所MATCH・HTTP/台帳確認済み・未判断・表示URL注意なしの候補を明示選択。管理者の確認後、台帳と期限・評価を再確認して一括承認。
- リンク表示文字列内に旧記事URLのパスが残る案件は一括・個別承認とhref置換処理から除外し、手動修正に分類。AIの意味評価とは別。
- 承認済みリンクを対象記事ごとに集約し、未準備・準備・コピー・一部準備・要確認・期限切れを画面内で管理。記録JSONに準備状況・表示URL注意・承認方式を含める（未反映）。
- AI回答変更や再取込・再確認ではAI一括承認を解除。新規API、ブログ・台帳・履歴更新なし。

## v9.9.0-RC63 — 内部リンク置換先の一括AI判断支援

- 元MTのリンク文言・前後・見出しと候補先の公開静的本文抜粋を集め、HTTP確認済み案件の一括評価依頼を生成。外部AI呼出しやAPIキー追加なし。
- 返却JSONの依頼ID・全案件・URL・出現箇所ID・引用を照合。推奨／要確認／非推奨を表示するが、自動承認・ブログ更新は行わない。
- 管理者認証・台帳指紋・HTTP有効時間・現在編集本文の安全確認を維持。

## v9.9.0-RC62 — 同じ内部リンク候補の一括確認と記事単位の修正案

- 元MTの通常年違いリンク候補だけを対象として旧URLと候補先のHTTP応答を確認する。旧404/410、候補先200・自己canonical・静的本文抽出範囲の確認時のみ承認候補。埋め込み記法・候補なしは手動確認。
- 管理者が旧URL・候補先・各リンク文言を確認して承認。現在の編集本文と元MTの内容対応・リンク文言・件数・通常の引用符付きhrefが一致した場合、記事単位で承認リンクをまとめて修正案準備。
- 管理者限定・台帳再確認・通信異常停止・非追跡・応答記録の30分有効時間。判断記録JSON保存、ブログ・台帳・元ファイル・履歴は変更しない。

## v9.9.0-RC61 — 不一致時の現在編集本文の再点検

- RC60の厳密一致と安全停止を維持。独立した再点検で元MTの差分を流用せず、本文文字列の対応を確認して同じ問題群の限定差分を生成する。
- 静的目次がない場合に限り、先頭のリテラル空H1のみ除去する新規の保守的条件。HTMLの全文ページ、意図不明な属性、異なる本文、異なる重複IDは修正しない。
- 元MT不一致・現在本文再点検の結果、現在本文ハッシュ・新しい修正後ハッシュを別に保持。判断記録JSONに本文全文を含めない。
- 記事・台帳・履歴・元ファイル変更なし。権限・台帳再確認と新しい差分確認・明示承認を要求する。

## v9.9.0-RC60 — 限定差分の判断と貼付本文照合

- 元MTと管理者貼付の編集HTML本文をSHA256で完全照合。一意の台帳ID/URL、差分範囲、修正後ハッシュを再確認。違えば出力なし。
- 明示的な承認後のみ修正後本文を表示・コピー。保留、除外、未判断を区別し、判断記録を本文を含まないローカルJSONへ保存する。
- 既存の管理者認証・台帳指紋を照合/承認/保存で再確認。記事・台帳・元ファイル・改善履歴の更新なし。

## v9.9.0-RC59 — 元MTエクスポート直接点検・限定差分

- UTF-8 MTファイルをPC内で直接点検。公開・下書き・台帳対象外を分離。管理者権限と現在台帳の指紋を確認してからローカル読込する。
- 既存RC58作業一覧に接続。空H1と対応する空目次親項目、内容のある同一IDを残せる末尾空見出しの限定形状のみ、修正前後・ハッシュを作成。リンク候補の自動置換なし。差分は未承認でHTML文字列として表示・JSON保存する。
- 元ファイル、記事、台帳、改善履歴、測定を変更しない。新規ネットワーク取得・権限スコープなし。元WXR、既存記事の公開反映、承認保存は次工程。

## v9.9.0-RC58 — 監査から具体的な作業一覧へ

- 記事単位で指摘をまとめ、限定差分準備／リンク確認／本文と役割確認／取得・管理情報確認に分類。実際の記事を開くリンク、作業案内、絞込、作業一覧JSONを追加。低品質・合否・修正必須とは判定しない。
- 同一旧URLを集約して、前年同月日・時刻、埋め込み接尾辞除去などの完全一致候補を現在台帳で再計算。意図やHTTP応答の確認前は未承認。
- はてなブログの解析済みJSON（SIMS_HATENA_EXPORT_AUDIT_PROTOTYPE_V1）をローカルで読み込み、管理者権限・台帳指紋を再照合、記事URLの完全一致と対象ステータスを確認。元MT/WXR読込・修正の実行は未実装。
- RC57の管理者判定、静的監査、既存業務コード・権限スコープを維持。管理者限定UAT候補。

## v9.9.0-RC57 — サイト品質監査の管理者限定化

- 特別診断の管理者許可リスト・アクティブ利用者メール・Full/S3条件を再利用。スターターと一般Full/S3にはメニューを表示しない。
- サーバー側の監査入口ごとに再判定し、権限のない取得・実行を拒否する。既存の有効ライセンス確認・停止条件・読取専用監査を維持。
- RC55/RC56の全エディション提供計画を撤回。今後の品質改善ガイド・一括品質改善も管理者限定を前提とし、一般公開は成果の検証後に別途決定する。
- RC56の監査エンジン、JSON形式、既存機能、aCreator v3.2.0は変更なし。管理者専用のUAT候補。

## v9.9.0-RC56 — サイト品質監査の高度化（読取専用・試験）

- 完全一致構成に加え、見出しレベルの隣接3要素パターンの一致度・見出し数の比率から類似候補を表示。品質採点や意味上の重複の断定はしない。
- 本文発・受リンクとも未観測の記事、管理タイトルの未取得・仮表示、公開HTMLの単一H1候補を一覧化。未観測は孤立と断定しない。記事管理を自動変更しない。
- トップページから実際に観測した同一公開HTTPSサイトの安全な固定ページ候補（各役割1件、計4件まで）のHTTP応答を確認。リダイレクトは追跡せず、429/5xx/通信失敗や状態変化で停止。固定ページの内容・機能やAdSense合否は判定しない。
- 優先確認順、新規一覧、JSON追加フィールド。RC55の既存指摘・レポート主要フィールド、手動実行・中止/再開・保存、全エディションの既存ライセンス制御を維持。日次処理・記事や改善履歴・収益連携・スクリプト権限への変更なし。

## v9.9.0-RC55 — サイト品質監査（読取専用・試験）

- 記事管理・ブログ設定に対応する公開HTTPS URLのみ、利用者が手動開始した場合に静的HTMLを取得。別サイト・リダイレクトは追跡しない。2記事単位、通信制限時停止。
- アンカー・自己参照・空見出し・ID重複・目次候補・記事間リンク・構成傾向・トップページの基盤リンク候補を確認。確認事実、要確認、未確認を分離する。採点・AdSense合否判定・自動修正はしない。
- 中止・同一画面の続きから再開・JSON保存・絞り込み。日次処理、既存記事・記録・予約、権限・共有知識の変更なし。RC54互換。正式配布は実環境試験後。

## v9.9.0-RC54 — 旧aDoctor追加観察予約の復帰

- 旧WAIT/MONITORの治療計画内に明示された再診日と引継ぎの期間を照合。日次処理で期限到来の正規予約を再診候補へ復帰する。
- 通常測定日、矛盾する記録、別記事、未完了処置の保護を維持。特別診断のエラーに正規予約の確認手順を表示。
- RC53までの処置・測定・Home機能を維持。

## v9.9.0-RC53 — aWriter登録完了通知修正

- 90秒経過時の再登録可能化・遅延成功通知の破棄を廃止。同一操作の状態確認に移行。
- 検証済み改善履歴・効果測定・Case確定時の一時通知と最終応答を利用し、完了通知の消失・処理遅延を区別。未確認時は照会のみ。
- RC52のHome、既存処置・公開チェック・測定・再診ガードを維持。

## v9.9.0-RC52 — Homeグラフの見直し

- 円グラフと凡例を単一の件数・割合付き横棒表示へ変更。記事ランクと異なる紫・ローズ系。
- 記事ランク構成を直近84暦日まで拡大し、未取得日を空白表示。取得済み日数を明示。既存履歴・改善処置・効果測定は変更しない。

## v9.9.0-RC51 — 精密診断の公開完了確認修正

- 公開チェックの受け渡しを修正し、特別診断の公開後の測定切替を正常化。未公開時の保護は維持。

## v9.9.0-RC50 — 次工程のコピー先案内修正

- aMerge Packageコピー後にaWriterへ誤案内する表示を修正。経路別のボタン・成功メッセージを統一。

## v9.9.0-RC49 — 旧履歴の識別・重複整合

- 厳密一致する旧下書きの継承・識別IDの復元、旧再診予約の互換強化。
- 既存の測定値・診断原文を保持。RC48の安全ガードと既存機能を維持。

## v9.9.0-RC48 — 再診予約と旧再診状態の整合
- 旧aDoctor明示予約の認識、期限到来・未到来の区別。
- 同日数効果測定・未完了処置の保護、旧再診残留の安全な日次整合。

## v9.9.0-RC47 — 統合依頼時の参照専用記事の状態保護
- aDoctor V2の treatment_plan.merge_target を構造化された明示ペアとして認識。本文に登場する参照記事を統合対象に混ぜない。
- 旧形式で対象が推測のみの場合の作業状態更新を診断対象に限定。既存の測定・予約を一括変更しない。
- 旧依頼の再開表示では明示ペアを優先。Writer起点の2記事・連続統合を維持。

## v9.9.0-RC46 — 旧Doctor案件の列配置互換
- 改善履歴IDが確認日時欄に、作成日時と更新日時がその次の2欄に保存された旧形式を、ID・URL・日時・完了履歴の厳密な整合に限り読み取り対応。旧記録は変更しない。

## v9.9.0-RC45 — 特別診断の旧通常測定日による誤拒否修正
- 処置・測定完了の証跡を照合して旧日付による特別診断の誤拒否を回避。真の再診予約・未完了処置・履歴不整合は保護。
- 再診競合メッセージに予定日と対処方法を追加。RC44の機能を維持。

# SIMS Manager v9.9.0-RC44 — 通常改善取りやめ時の状態復元 UAT候補

改善ナビの誤起動による「改善中」の残存を安全に復元し、特別診断の拒否理由と対処手順を表示する。RC43の管理者特別診断・効果測定切替を維持する。詳細は RC44-NORMAL-CANCEL-RESTORE.md。正式配布前。

# SIMS Manager v9.9.0-RC43 — モニター中特別診断 UAT候補

管理者が測定切替の注意事項を確認して特別診断を依頼可能。修正公開・改善結果登録後に新しい7・14・21・28日測定へ切り替える。RC41の日次Growthと既存機能を維持。詳細は RC43-SPECIAL-MONITOR.md。正式配布前。

# SIMS Manager v9.9.0-RC42 — 管理者特別診断 UAT候補

RC41の日次Growth出力を維持。管理者環境でのみ特別診断を有効化する。正式配布前。詳細は RC42-SPECIAL-DIAGNOSIS.md を参照。以下は過去の履歴。

# v9.9.0-RC38 — WorkStatus更新経路追加

- 旧状態移行、孤立状態整合、90日再評価、Creator登録、重複回答復旧で更新を試行。ロック競合時は日次出力に依存。

# v9.9.0-RC34 — 当日通常枠の消費記録・開始時参考情報保存修正

# v9.9.0-RC33 — 処置開始時の参考情報保持

- 通常改善Workflowに承認済み参考情報を保持。旧AdSense自動補足呼び出しを停止。

# v9.9.0-RC31 — 方針反映候補

- AdSense参考情報の自動候補化・通常Writer自動補足・共通受付画面からの新規受付を停止。既存保存・検証機能は保持。Affiliateのみ共用枠へ。

# v9.9.0-RC30 — 開発候補（本番配布不可）

- 共通収益候補選定・受付メニュー・期限と履歴による抑止を追加。詳細と未完了事項は RC30-IMPLEMENTATION-STATUS.md。

# v9.9.0-RC11 — 隔離試験版

- 設定・メンテナンスに収益ナビ連携（試験）を接続。既存Editionフィルタを維持。実案件の変更禁止を維持。

# SIMS Manager v9.7.2 — 正式配布版（2026-12-12）

- 改善完了登録日を基準に、当日を除く前後7・14・21・28日間を比較する。
- GSC確定データを再利用し、未取得期間のみ取得する。旧方式の値は参考扱い。
- aDoctorへの比較指示、追加経過観察の指定日優先、登録完了ボタンの表示制御を改善。
- UAT6のコードとマニフェストを変更せず使用。aDoctor v2.0.10は変更なし。
- 3サイト873記事の日次処理、過去GSCデータ比較、再診移行を実環境で確認。新方式の実時間経過による週次保存と最終判定は継続検証。
- 配布用マスターの表示・初期設定・共有コピー許可・一時関数削除を確認済み。新規利用者の初回セットアップ実機試験は合意により省略。公開操作は運営者の最終承認後。
- 旧管理行未確認案件の一括修復は対象外。旧Case表示、追加観察の測定回数表示は改善候補。

# SIMS Manager v9.7.1 (2026-12-10)

- 利用者確認のトップレベル項目、分岐、handoff指示、明示的な利用者文字列に対応。
- 完了登録後に既存経過観察処理を利用し、今日の改善を終了表示にする。
- 確認完了後のみ明示的な再診予約を認識。aDoctor・マニフェスト変更なし。
- A000046の関連フィールドによる模擬試験、A000018既存試験を実施。GAS実環境未試験。

# SIMS Manager v9.7.0 — 配布用製品版 (2026-12-10)

- v9.6.9の処理を維持し、製品バージョンと配布文書を統一。4サイトの再診表示は36件から30件に減少（v9.6.9実環境）。配布テンプレート同期は未確認。

# SIMS Manager v9.6.9

- 経過観察済みDoctor処置推奨の過剰保護を修正。

# SIMS Manager v9.6.8

- 保存済み28日測定に基づく既存再診処置の再評価を追加。

# SIMS Manager v9.6.7 — 配布用製品版 (2026-12-10)

- 再診予約日の自動判定を追加。製品バージョン表記を統一。実環境未確認。

# SIMS Manager v9.6.5 — 配布用製品版 (2026-12-09)

- 新規に完了する4週測定のみ、改善傾向・変化小・データ不足を原則「現状維持で完了」とする。記事管理は既存の完了、再評価90日。改善成功数とは区別する。
- 例外：改善前表示20以上で50%以上減少、または改善前クリック5以上で50%以上減少なら再診。測定値が欠落する場合は旧判定へ戻す。閾値は暫定設計値。
- 既存の最終判定を保持し、一括再判定しない。測定点数・API・シート構造・追加観察の基本判定は変更しない。
- v9.6.5対象モック試験17件、v9.6.4試験8件、v9.6.3回帰22件（バージョン期待値更新）合格。実環境未確認。

# SIMS Manager v9.6.4 — 配布用製品版 (2026-12-08)

- 今日の改善の再診処置で不一致の改善履歴を除外し、現況で再診する。対象記事の本人性チェックは維持・強化。既存履歴は変更しない。
- 対象経路のモック試験8件、v9.6.3回帰試験22件合格。実機確認済み（2026-12-08、A000017の再診からモニター移行まで）。
- Shared 3.5.0、マニフェスト、他機能は維持。

# SIMS Manager v9.6.3 — 正式運用版 (2026-12-06)

- モニター整合性、Home円・棒グラフ、東京暦とタイムゾーン確認を改善。
- aWriterのH1・SEOタイトル・メタ・変更箇所・改善概要の取得と保存を改善。
- A000025の既存履歴をバックアップ付きで個別修復。正式コードから個別修復関数を除外。
- Full実環境で新規改善登録、日次処理、RCのHomeと整合性診断を確認（35記事、8モニター、不整合0）。
- Starter・S3・aDoctor/aMerge全経路の実機再試験および配布テンプレート同期は未確認。
- Shared 3.5.0を維持。

# v9.6.2 UAT_CANDIDATE
- 公開OK変更の優先、日本語項目名とH1の反映。
- 東京暦による週次予定日統一。
- 旧観察の終了順序と履歴ダイアログ表示修正。
- 既存の誤登録メタデータは自動修復しない。実シート確認後に個別修復を検討。
- A000018のR2修正を維持。実環境試験未実施。

## v9.6.1 — UAT_CANDIDATE

A000018: USER処置の確認事項抽出、保存済み結果からの再開、明示された経過観察への移行。実環境未確認。

## v9.6.0 — 2026-12-05 実用配布版

v9.5.3を基準とする実用配布版。A000003の完了登録・新モニター登録・旧履歴保持・未完了一覧からの除外を利用者が実環境で確認済み。機能変更なし。

製品管理情報・配布案内・バージョン整合性を更新。Shared 3.5.0、OAuthスコープ、連携契約は維持。

## v9.5.3

記載サービス変更の完了登録で旧形式の履歴ID空欄に対応。記事ID・URL・履歴情報・状態で終了対象を限定し、阻止理由を表示。ローカル照合試験合格、GAS実機未確認。

## v9.5.2

記載サービス変更のWriter削除処置の互換性、登録ボタン直下の受付・エラー表示、未完了案件の再開を改善。ローカル回答検証合格、GAS実機未確認。

## v9.5.1
通常改善の利用者確認・追加診断・再依頼ダイアログの共通非同期処理に回転マークを追加。質問と理由を分離し、質問コピーと公開確認の配置を改善。登録ロジック変更なし。GAS実機未確認。

## v9.5.0
作業状態の絵文字付き表記を正規化し、改善中Workflowの旧履歴による除外とモニター中判定の不一致を修正。既存の利用者判断復旧経路を維持。GAS実機未確認。

## v5.0.5
v5.0.5: 改善中の記事は旧改善履歴のみで通常改善Workflowを除外しない。日次の移管済みデータ削除は記事管理がモニター中の場合に限定。既に削除されたWorkflowは復元しない。GAS実機未確認。

## v5.0.4
利用者判断を追加診断から分離。質問表示、確定回答・見送り登録、空欄依頼防止、旧空欄案件の再評価。既存重大警告基準を維持。Node構文・模擬保存回帰試験合格。GAS実機未確認。

## v5.0.3
Home charts: verify new image before deleting old; independent PNG rendering; retry placement; defer both charts until daily cleanup ends. GAS live verification pending.

# SIMS Manager v5.0.2 — 追加診断原則通過

通常改善は原則登録・モニター。具体的な重大被害と未解決の明示がある警告のみ追加診断。公開不可・利用者判断の既存ゲート、進行中案件、警告保存、測定・再診は維持。自由文の判定には限界がある。GAS実機未確認。

# SIMS Manager v5.0.1 — 追加診断判定修正

基準: v5.0.0 Followup Fix。公開OK・利用者判断なし・remeasureの場合、既存記述の根拠未確認かつ未変更の警告を通常登録へ。明示的な誤り・重大リスク・修正要求は除外しない。公開不可の明示は診断へ。既存進行中案件は維持。GAS実機未確認。

# SIMS Manager v5.0.0 — 正式配布候補

開発基準: v9.4.12。Starter／Full共通。機能・Contract・マニフェストは変更しない。

製品番号を5.0.0へ変更。Shared Editorial Knowledgeは実行時の3.5.0を維持し、矛盾した管理情報のみ補正。

GAS実機、ライセンス認証、aシリーズ連携、配布用Google Sheetsの更新は未確認。正式公開は確認後。

# v9.4.12 — Completed STEP5 navigation
- When remaining is zero, show Next instead of Run and hide deferral; use existing execution endpoint to persist completion and advance.
- Pending cases retain existing controls. GAS verification pending.

# v9.4.11 — Exclude unmanaged articles from supplementation
- Shared exclusion predicate for setup selection, counts, pending details and normal information update. Preserve excluded rows; restored rows are eligible again.
- Setup uses live eligible counts, separately displays registered and excluded counts. GAS verification pending.

# v9.4.10 — Setup API and pending article diagnostics UAT
- STEP2: validated project-specific direct link and inline guidance.
- STEP5: pending IDs, URLs and recorded reasons; bypass metadata cache and retry transient failures once; preserve incomplete status while allowing explicit deferral if at least one article is supplemented. Reopen STEP5 to retry. No automatic article exclusion.
- Existing completion criterion (any title, SEO title, description or query) unchanged. Home and daily code unchanged. GAS verification pending.

# v9.4.9 — Daily rank chart final placement UAT
- Defer rank image placement until after daily cleanup and log writes; retain manual placement and pie logic. Verify rank anchor after final flush. GAS rendering unverified.

# v9.4.8 — Daily Home refresh UAT
- Daily finalization uses full Home rendering with a fresh shared snapshot; changed images are removed and flushed before insertion. GAS verification pending.

# v9.4.7 — Home refresh diagnostics UAT
- Manual refresh preserves unchanged correctly placed images; removes redundant outer flush; logs image metadata at refresh boundaries. GAS rendering unverified.

# v9.4.6 — Home image replacement UAT
- Complete cleanup before rendering; replace existing over-grid images in place. GAS rendering pending.

# v9.4.5 — Home manual redraw UAT
- Force fresh PNG on manual refresh and pie refresh without rank history; restrict rank image cleanup to tagged rank images.
- GAS rendering pending.

# v9.4.4 — Home pie anchor and no-history isolation UAT
- Validate image anchor and offsets; invalidate old pie signature once; protect pie from rank cleanup. GAS rendering pending.

# v9.4.3 — Home PNG diagnostics UAT
- Restore v9.3.127 data-table builder invocation; report chart failures in manual refresh and verify image objects.
- GAS rendering pending.

# v9.4.2 — Home PNG recovery UAT
- Restore in-memory PNG charts, explicitly build data tables, stage new images before removing old objects.
- Pie 230px; rank 425px; preserve cell legend and actual history.
- GAS rendering not verified.

# v9.4.1 — Home chart same-sheet source UAT
- 非表示シートを直接参照せず、Homeの非表示列K:Tをグラフの参照元にする。SHOW_BOTHを維持。
- 凡例、横幅、実履歴、ライセンス制御は維持。
- GAS実機描画は未確認。

# v9.4.0 — Home native chart recovery UAT
- PNG画像方式を廃止し、シート埋め込みグラフに変更。凡例セルと横幅は維持。
- 既存グラフを更新し、登録確認後に旧画像を除去。実履歴なしの場合はランクグラフを表示しない。
- GAS実機未検証。

# v9.3.128 — Home chart layout repair UAT
- 円グラフを230pxに固定し、D:Eのセル凡例との間に余白を確保。
- Homeレイアウト識別子更新で旧画像を除去し再構築。画像の寸法・アンカー・重複を確認してから再利用。
- ライセンス・記事データ・M6処理は変更なし。GAS実機の描画確認は未実施。

## v9.3.127 — S3 Edition license integration UAT
- License Center v0.6.0 の STARTER / FULL / S3 を認識。S3はFULL機能を継承。
- S3専用メニューは有効な認証キャッシュがある場合のみ表示。実行時は毎サーバー実行でオンライン認証、通信猶予では許可しない。既存UAT ON/OFFゲート維持。
- 再認証後Home版表示を同期。F5でメニュー更新（GASの既存メニューを即時削除できないため）。
- 既存記事・履歴・M6業務ロジック変更なし。S3本体の認証は別工程。
- Node構文検査、実コード抽出によるメニュー・権限・降格・通信猶予・OFF試験合格。GAS実機未試験。本番配布不可、試験用ライセンスのみ。

## v9.3.126 — メニュー整理 UAT
- サイドバー7分類、トップ4分類。既存処理・Edition制御を維持。

## v9.3.125 — Home legend and edition UAT
- 件数・割合のセル凡例と実効エディション表示。

## v9.3.124 — Home dashboard UAT
- 紺色Home、モニター集計照合、実績ベースの案内。

## v9.3.123 (2026-11-23) — 公開済み改善の復旧UI改善 UAT候補
- A000289の確認画面に登録できる理由、登録後の動作、公開更新チェックを明記。
- aDoctor原文は通常不要な詳細に格納。
- 保存済みPARTIAL / PUBLIC_OK_READYが適合する場合のみ復旧ボタンを表示。
- チェック前の登録ボタンを無効化。既存の登録API・状態遷移は変更なし。

## v9.3.121 (2026-11-23) — PARTIAL公開確認ゲート修正 UAT候補
- PARTIAL / PUBLIC_OK_READYを無条件に完了扱いせず、実際の公開更新の明示確認を必要とする。
- 既存の利用者判断待ちCaseに保存された同形式のaWriter回答を再利用し、再診をやり直さずモニターへ移行できる復旧操作を追加。
- 未公開の場合は公開待ちとして保持。既存の通常完了・Merge・他の判断条件は変更しない。
- ローカル構文・契約分岐試験済み、GAS実機試験未実施。

## v9.3.120 (2026-11-23) — M6統合UAT候補
承認判定・署名検証・Doctor登録/復旧/回答受付を統合。実機未検証、本番適用禁止。

## v9.3.96
- S3連携試験メニューの配置修正、既定OFFのScript Propertiesフラグとサーバー側ガードを追加。

## v9.3.93 (2026-11-20)

FULLのカニバリ続行案件に限り、利用者判断と候補を紹介状に自動反映。指定語を維持し、代替企画等は判定画面に分離。SERP依頼文の改行を修正。順位判定・他製品・マニフェストは変更なし。実機試験待ち。

## v9.3.92 (2026-11-19)

FULL限定でカニバリ停止後に「利用者判断でSERPを精査する」を表示。サーバー側でライセンスを確認し、既存候補と続行記録を依頼文・再開データへ引き継ぐ。判定基準とマニフェストは変更なし。実機試験待ち。

## v9.3.91 (2026-11-19)

改善履歴のタイトル225px、改善概要365px、週別判定53px。概要・判定9pt。通常の文字列に限り句点の後に改行を追加し、原文の文字は削除しない。数式・複合リッチテキスト・リンク付きセルは対象外。行高は既存方式で調整。実機試験待ち。

## v9.3.90 (2026-11-19)

改善履歴の改善概要を10pt・上詰め・折り返し、判定欄を10ptに設定。表示内容・列幅が変化した場合のみ行高を自動調整。列幅・データ・マニフェストは維持。実機試験待ち。

## v9.3.89 (2026-11-19)

Three primary tables use compact widths and 9pt wrapped headers. Effect daily and repair widths are aligned. Strict timezone-bearing ISO history strings are converted to Date without changing their instant; formulas and unrecognized values are untouched. Existing new-row date normalization retained. 実環境での新判定確認は未実施（内部品質管理事項）。

## v9.3.88 (2026-11-19)
- Article and history widths consolidated; improvement route hidden, summary visible, history URL hidden. One-time visual migration on version sync. No schema or measurement changes. Live Apps Script UAT pending. Existing view formatting paths retained.

## v9.3.87 (2026-11-19)
- History detail and all history use the selected history row; no data mutation. Effect detail uses selected effect row.
- Upper and sidebar effect navigation share the view-only path.
- Sidebar opens only 今日の作業 and displays runtime version.
- Correct stale version metadata and replace obsolete multi-edition version audit with single-source audit.
- Live Apps Script UAT pending.

## v9.3.86 (2026-11-19)
- Combine Doctor response and final registration in one dialog; require explicit publication confirmation, serialize submissions, preserve checkpoints.

## v9.3.85 (2026-11-19)
- v9.3.85: conservative resolved-warning triage; follow-up dialog styling, receipt and copy feedback; explicit final registration retained.

## v9.3.84 (2026-11-18)
- Fix nested newline escaping in generated diagnostic JavaScript.
- Show immediate receipt and elapsed time; lock operations after timeout until response or dialog close.
- Add generated HTML regression tests with mocked server responses. No Apps Script live test.

## v9.3.83 (2026-11-18)
- Hide chart data and rank history after updates; hide new internal sheets via common helper.
- Hide improvement route column in trend views.
- Accept short metric headers and preserve aliases during migration. Existing missing values are not restored.
- Apps Script runtime not tested. Explicit maintenance views can still display internal sheets.

## v9.3.82 (2026-11-18)
- Home C6:C12に残る旧ランク件数表示を除去し、日次更新による再発を防止。

## v9.3.81 (2026-11-18)
- Major-sheet read-only diagnosis now displays repair necessity and safe next actions. No automatic history or article changes.

## v9.3.80 (2026-11-18)
- Fix generated sheet diagnostic dialog JavaScript; add execution feedback, elapsed timer, timeout warning, duplicate-click prevention, and safe error recovery.
- No changes to monitoring data or repair engine.

## v9.3.79 (2026-11-18)
- 主要シートの読み取り専用一括診断を追加。
- 改善履歴・記事管理の推測による削除・統合・復元は行わない。
- 改善の推移の既存診断・修復を維持。

## v9.3.78 (2026-11-17)
- 初回セットアップ完了時と更新後初回起動時のタブ表示同期を追加。データ非破壊。

## v9.3.77 (2026-11-17)
- 現行バージョン識別と配布案内を整理。実行ロジック変更なし。
- Homeのモニター件数修正はv9.3.76の実機試験待ち。

## v9.3.76
- Refresh Home current monitoring totals from live Improvement Trends on lightweight Home open.
- Invalidate Home snapshot after explicit Improvement Trends repair.
- Preserve article/history data and existing monitoring measurements.

## v9.3.75
- Recognize both 👀 モニター中 and モニター中 in sheet-repair inspection.
- Display active ArticleIDs and prohibit repair when monitoring count is zero.
- Synchronize runtime and package identity version to 9.3.75.

## v9.3.73
- Improve individual effect-trend diagnosis: read only required article columns, use exact monitoring status, and show a 120-second client-side warning.
- Remove redundant dialog heading.
- No automatic sheet repair on view.

## v9.3.72
- 設定・メンテナンスのシート修復を対象別ダイアログ化（改善の推移）。
- モニター中の正本照合、診断、バックアップ、測定値保持を優先した再構築。
- 閲覧時の自動行削除を廃止。

## v9.3.71
- 改善の推移のモニター対象整合と400px/60px表示を統一。


### v9.3.117
- Prevent diagnostic HOLD snapshots from overwriting existing decision records.

## 正式配布前の追加診断過剰判定対策
公開可能な回答の明確な一般注意を除外し、未解決の正確性問題を優先。明示的な利用者判断と既存の追加診断再開を維持。プレビューと登録判定を統一。S3試験2本をtestsへ移動。
Node判定13件、既存followup-v9385/v9386、構文、版整合、S3 state gate合格。S3 registration dry-runは元ZIPでもStrategy_Cases欠落試験で失敗するため別課題。GAS実機未確認。

## 9.9.0-RC12
- AdSense read-only intake preview; no dispatch.
