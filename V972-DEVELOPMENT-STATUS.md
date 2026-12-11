# v9.7.2 development status (2026-12-11)

NOT FOR DEPLOYMENT. The production Code.gs is unchanged. v9.7.1 remains frozen.

## Confirmed code defects
- sbmUpdateEffectivenessCore_ reads pre-improvement values from history and current values from article DB; no matched windows.
- catchup while loop reuses one currentJudgment and one metrics object for multiple overdue weeks.
- invalid improvement date falls back to new Date().
- sbmRecordWeeklyMeasurement_ persists judgments and can transition to REVIEW_REQUIRED based on these comparisons.

## Implemented (isolated)
- apps-script/MeasurementWindowV972.gs: exact pre/post 7/14/21/28 day window calculation; no publication-day inclusion; invalid-date rejection; aggregate/zero/error distinction; same-length comparison.
- tests/measurement_windows_v972.test.js: offline assertions passed.

## NOT implemented / NOT tested
- GSC data completeness, date-level finalization, URL canonical matching, batch throttling and retry.
- Binding to sbmUpdateEffectivenessCore_, history persistence, aDoctor request construction.
- Legacy cycle compatibility and onOpen/integration tests.
- No Update/Distribution ZIP should be published from this candidate.

## Stage 2
Isolated GSC adapter added; mocked tests pass. Not wired into daily processing. Exact canonical URL must be verified by caller; freshness probe uses conservative four-day delay and site metadata, live behavior unverified. No version bump or distribution approval. Next: publication provenance, durable evidence storage, integration and Doctor contract audit.

## Stage 3
Confirmed completed_at normalization defaults to current date; normal history append uses completed_at, merge constructs current timestamp, Doctor observation has separate plan and review date. These are not proof of publication. Added isolated explicit anchor validation and additive measurement_v972 plan serialization in existing 改善計画JSON, with immutable anchor and legacy detection. Offline tests pass. No production Code.gs changes yet: UI date capture, all registration routes, baseline persistence, daily integration and legacy hold enforcement remain outstanding. Do not deploy.

## Stage 4 (partial integration)
User approved registration-day proxy; no UI input. Anchor fields changed to improvement_registered_day/action_registered_day. Shared feedback history append now persists registration provenance for non-Creator feedback, without changing historical display dates or raw AI JSON. Existing duplicate registration branch precedes append. Doctor observation/user action/restore/info-update routes and daily measurement remain unwired. Existing daily engine still unsafe for deployment. Three isolated test suites and Code.gs syntax check passed; no live or full integration tests. No production deployment.

## Stage 5 (partial daily integration)
New anchored effect cycles use fixed-window GSC collection in sbmUpdateEffectivenessCore_, persist window evidence before weekly recording, and use week-specific metrics. Legacy ordinary cycles are held in this function; Creator Direct and Doctor observation retain old paths pending separate integration. Cap: five collection attempts and 90-second admission budget per invocation (not a hard runtime bound). Existing tests and syntax passed; no full daily integration test. Outstanding: atomic/idempotent writes, starvation prevention, URL verification, other state-sync paths, all registration routes, Doctor evidence, observation and legacy migration policy, single-file deployment packaging. Not deployable.

## Stage 6
Removed fixed five-attempt cap; retained 90-second admission budget. Per-history daily final-data cache reuses exact property, URL and anchor; fetches missing contiguous date ranges only; explicit null records successful zero days. Mock tests cover 2 initial calls, 1 incremental call and 0 repeat calls. Cache persists with weekly evidence; registration-time prefetch and navigation/Doctor cache sharing are not implemented. No full integration or live tests. Not deployable.

## Stage 7 (partial)
Optional registration-time baseline prefetch after history commit; only finalized dates are cached, failures do not block registration. Mock test verifies missing baseline dates are fetched at first measurement. Other registration routes, atomic weekly writes, navigation sharing, legacy state-sync and Doctor contract remain open. Not deployable.

Stage8: restore registration anchor; single-row measurement commit; stale count guard; mock interruption test. Legacy hold resolution and full integration pending.

Stage9 partial: Doctor comparison_window no longer certifies rolling metrics solely on elapsed days. Exact history ID and committed fourth measurement checked; comparison_period_valid remains false until improvement_context is aligned. Existing contract fields retained. Observation/user action routing not changed yet. No live tests. Not deployable.

Stage10: validated 28-day Doctor comparison replaces improvement_context metrics; rolling article metrics unchanged. Unit tests passed. Live integration pending.

Stage11 partial: explicit user treatment confirmation receives registration-day anchor; ordinary Doctor observation receives observation-only anchor; legacy Doctor initial observation route recognized. Review date fields preserved. No claim of full scheduled-review protection, legacy hold resolution, cache sharing or live integration. Six offline measurement suites passed. Not deployable.

Stage13: shared Doctor cache isolation, eviction and query bypass tests passed. Improvement Navi already uses local query cache then live fallback; query dimensions deliberately not shared with page/day data. Full integration and live tests pending. Not deployable.

Stage14: integrated engine into Code.gs; updated test harnesses for single-file loading and Range formatting. Offline tests only; live daily workflow not verified.

Stage15: version metadata set to 9.7.2 UAT_CANDIDATE; malformed shared Doctor date/filter requests bypass cache. 16 selected offline test files passed (version-only assertion updated in separate test_v972_prior.js); syntax passed; manifest unchanged. No live or end-to-end daily workflow verification. UAT candidate only, not distribution.

### UAT Candidate 2 — 2026-12-11
- 旧方式の改善前値・記事管理現在値を参考表示。差分・評価点は空欄、週次判定は「旧参考：」を付与。Homeでは参考件数を別集計。測定・再診移行条件は変更なし。
- 16テストファイル（measurement 9件、既存回帰7件）および構文検査合格。実環境再試験未実施。指定再診日への実際の移行は未確認。

### UAT3
- Writer依頼文の測定基準日を改善完了登録日に修正。4週の保存・重複防止・最終判定をモックで追加検証。実シートの日次処理による状態遷移は未確認。

### UAT4 — test only
- Homeと日次完了のモニター集計を統一（Home snapshot成功時）。管理行未確認を見出しで別集計。
- Site Doctor関連記事の無条件モニター移行を停止。旧完了チェックは最新ACTIVE履歴がある場合のみ許可。
- 17選定テスト合格（追加監査テスト1、測定10、既存6）、構文検査合格。実環境未検証。既存10件の状態修復なし。3件の移行原因未確定。正式配布禁止。

## UAT5
Doctor export: separate rolling current_performance from fixed-window comparison; invalid comparison metrics null, legacy baseline reference retained. 18 selected Node test files passed; live test pending.

UAT6: registration success UI lock, explicit target_date and Japanese weekday parsing, legacy comparison instructions. Existing lifecycle and server idempotency retained; live verification pending. 18 targeted test files passed.
