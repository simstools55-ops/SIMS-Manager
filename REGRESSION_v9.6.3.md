# Regression v9.6.3
Local Node mock tests: 22 passed. Fixtures are reduced from actual responses, with URLs anonymized.
Full live ChangeRepair: A000025 repair and post-audit passed; A000002 registered H000020, three sheets confirmed by operator; daily 35 articles, 8 monitors, both charts visible, audit clean.
The 21-test UAT suite including one-off repair was rerun before removing the one-off functions. Final runtime suite excludes those two tests and adds three tests.
PASS v9.6.3 version
PASS H1 and Japanese metadata alias
PASS feedback extraction and change summary
PASS read only audit identifies stale row
PASS missing monitor row blocks repair
PASS manual audit logs JSON
PASS Tokyo weekly boundary
PASS missing history date does not invent due
PASS manual chart refresh invalidates pie only
PASS date plan uses raw dates and backup failure prevents writes
PASS native pie insert and update
PASS native pie insertion failure preserves image
PASS timezone mismatch preview is read only and apply blocked
PASS timezone guard blocks daily and setup before other services
PASS both zones required, matching zones allowed without mutation
PASS native rank insert update and empty history cleanup
PASS native rank failure preserves old image
PASS actual A000025 survives double normalization
PASS legacy and deferred changes preserved
PASS Doctor USER treatment confirmation
PASS edition capability and fallback
PASS actual A000002 nine changes and three FAQs
RELEASE TOTAL 22 PASS
