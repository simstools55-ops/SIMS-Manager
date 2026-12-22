# SIMS Manager v9.8.1 — review triage maintenance candidate

Base: official v9.8.0 repository. Source remains untouched.

## Changes
- Added `sbmV981ReviewDecision_`: material losses require both absolute change and percentage, with a minimum baseline and recoverable traffic.
- Prefer stored v9.7.2 same-duration measurements; do not compare unverified legacy data to current article values.
- Removed automatic Doctor recheck solely because a legacy unverified cycle passed 28 days.
- Explicit linked aDoctor recheck dates and pending Doctor actions remain protected.
- Completed cycles with no verified material decline may close as `現状維持で完了`; monitoring and article status are synchronized by the existing daily update path.
- Legacy review rows without material verified loss are hidden from the Today's Improvement review candidates, without destructive history deletion.
- Preserved 7/14/21/28-day measurement schedule, emergency handling, growth exports and a-series integration code.

## Cautions
- This is a source-level candidate, not a live spreadsheet acceptance test.
- Previously stored legacy final labels may remain in the history sheet; the active monitoring lifecycle and article work status are updated through existing flows, not by a blanket migration.
- Selection of normal growth candidates is unchanged in this patch; this candidate primarily reduces unnecessary review competition.
- Thresholds in the new helper are conservative implementation defaults and are not claimed to reproduce unavailable prior-chat numeric thresholds.
