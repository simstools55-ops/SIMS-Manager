# SIMS Manager v9.6.3 release
1. Back up the spreadsheet and current Apps Script source.
2. Replace Code.gs in full; retain the existing manifest if identical to the included manifest. Time zone must be Asia/Tokyo in both spreadsheet and script.
3. Remove the separately added SBM-v963-A000025-Audit.gs diagnostic file, if present. Do not remove other production files.
4. Save, reload Home, run sbmV963LogReadOnlyAudit and verify both charts. No repair or re-registration is required on the tested site.
5. Retain the previous version and backup until acceptance.
