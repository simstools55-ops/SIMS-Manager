# 内部品質記録
実環境未確認。

```
$ python tests/check_version_consistency.py
PASS: Manager 9.6.6 / Shared 3.5.0

$ node test_v965.js
PASS 大きく改善
PASS 改善
PASS 改善傾向
PASS 変化小
PASS データ不足
PASS 見直し候補
PASS 元に戻す検討
PASS 測定待ち
PASS incomplete
PASS impression drop
PASS click drop
PASS missing metrics
PASS legacy unchanged
PASS new stored closure
PASS lifecycle
PASS final measurement writes consistent history and performance
PASS article completion reason
17 PASS

$ node test_v966.js
PASS not due
PASS due
PASS overdue
PASS old cycle
PASS no explicit date
PASS no defer action
PASS active work protected
PASS incomplete cycle
PASS invalid date
PASS daily activation
PASS idempotent rerun
11 PASS

$ node test_v965_prior.js
PASS v9.6.6 version
PASS H1 and Japanese metadata alias
PASS feedback extraction and change summary
PASS read only audit identifies stale row
PASS missing monitor row blocks repair
TOTAL 5 PASS
PASS manual audit logs JSON
PASS Tokyo weekly boundary
PASS missing history date does not invent due
PASS manual chart refresh invalidates pie only
{
  "ok": true,
  "backupId": "test",
  "changed": 1,
  "remaining": []
}
PASS date plan uses raw dates and backup failure prevents writes
SBM_V963_PIE_NATIVE {"signature":"six","objectVerified":true,"visualVerified":false}
SBM_V963_PIE_NATIVE {"signature":"six","objectVerified":true,"visualVerified":false}
PASS native pie insert and update
PASS native pie insertion failure preserves image
{"readOnly":true,"spreadsheetTimeZone":"America/Los_Angeles","scriptTimeZone":"Asia/Tokyo","repairBlocked":true,"effectCount":1,"historyCount":1}
{"row":2,"ArticleID":{"raw":"A000024","display":"A000024","type":"[object String]"},"改善履歴ID":{"raw":"H1","display":"H1","type":"[object String]"}}
{"row":2,"ArticleID":{"raw":"A000024","display":"A000024","type":"[object String]"},"改善履歴ID":{"raw":"H1","display":"H1","type":"[object String]"}}
PASS timezone mismatch preview is read only and apply blocked
FINAL TOTAL 13 PASS
PASS timezone guard blocks daily and setup before other services
PASS both zones required, matching zones allowed without mutation
GUARD TOTAL 15 PASS
SBM_V963_RANK_NATIVE {"rows":28,"objectVerified":true,"visualVerified":false}
SBM_V963_RANK_NATIVE {"rows":1,"objectVerified":true,"visualVerified":false}
SBM_V963_RANK_NATIVE {"rows":0,"objectVerified":true,"visualVerified":false}
PASS native rank insert update and empty history cleanup
PASS native rank failure preserves old image
NATIVE RANK TOTAL 17 PASS
PASS actual A000025 survives double normalization
PASS legacy and deferred changes preserved
CHANGE TOTAL 19 PASS
PASS Doctor USER treatment confirmation
PASS edition capability and fallback
PASS actual A000002 nine changes and three FAQs
RELEASE TOTAL 22 PASS

構文検証 PASS
```
