# Version audit
- SBM_VERSION = 9.6.3 (one declaration); display version derives from SBM_VERSION.
- Manifest V8 / Asia/Tokyo.
- Compared against v9.6.2: Doctor USER treatment functions, Merge submission/storage, edition capability and backup snapshot/daily functions unchanged.
- Removed only the three A000025-specific preview/plan/apply functions from the tested ChangeRepair runtime, and updated the header comment.
- Full live UAT passed on ChangeRepair; cleaned release candidate requires final smoke test. Starter/S3 and Doctor/Merge end-to-end live tests not repeated.
