# v9.6.1 regression — UAT_CANDIDATE

Fixture: relevant routing, action, branch and review fields transcribed from the supplied actual A000018 JSON; not a full-payload replay. Storage and monitoring service are mocked; not a live GAS test.

Command: node tests/user-treatment-monitor-v9.6.1.js

- PASS: USER extraction and 28-day schedule
- PASS: saved result resume
- PASS: incomplete/invalid remains pending
- PASS: completion and duplicate guard (mock storage)
- PASS: writer/merge routing
- PASS: legacy confirmation
- PASS: normal diagnosis intake and saved state

A000003 service-change completion code not modified; live regression not executed. Monitoring implementation reused; only review-day helper changed for explicit USER monitoring. Browser interaction and live spreadsheet/history synchronization not tested. Full repository historical suite not executed. Full-payload replay and live GAS validation remain outstanding. Branch text asserted in initial intake and resume.
