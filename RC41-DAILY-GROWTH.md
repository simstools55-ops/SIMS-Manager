# v9.9.0-RC41 実ブログ試験候補
RC40からの差分：Growth JSONの出力間隔を7日から1日に変更。日次処理完了後の別実行で出力。同日重複防止、FULL制御、既存フォルダ・JSON契約、排他・時間制限を維持。WorkStatus生成はGrowth生成の後（Growth失敗時もfinallyで実施）。記事管理・改善判定・Writer・効果測定には変更なし。
適用：既存のApps Script Code.gsをバックアップし、apps-script/Code.gsの全内容を置換・保存。appsscript.json・設定・ライセンス・シートは変更しない。日次処理後にGrowth_YYYY-MM-DD.jsonとWorkStatus.jsonを確認。翌日もGrowthが生成されるか確認。同日重複なし。RC40への復帰は旧Code.gsを戻す（出力済みファイルは保持）。
Node構文検査・模擬試験・既存収益連携回帰11本合格。実Apps Script、実APIは未試験。正式配布前のUAT候補。
