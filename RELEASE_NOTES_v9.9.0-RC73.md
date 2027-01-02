# SIMS Manager v9.9.0-RC73 (UAT)
RC72の実環境で不一致If-Match付きPUTがHTTP 200、続くGETの安全照合で停止したことを受け、試験専用下書きの書込機能を廃止。旧RPCも拒否し、専用下書きの状態・原稿・ETag等を個別GETだけで診断する。既存品質監査と台帳・履歴は読取専用を維持。現行では自動更新を実施しない。詳細はRC73-HATENA-DRAFT-DIAGNOSTIC.md、試験結果はRC73-TEST-RESULT.txt。
