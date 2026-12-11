const assert=require('assert'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('apps-script/Code.gs','utf8'),c=vm.createContext({});vm.runInContext(src,c);
const a=Array.from({length:82},(_,i)=>({ArticleID:'A'+i,'作業状態':'モニター中'}));
const e=a.slice(0,72).map((r,i)=>({ArticleID:r.ArticleID,'判定':i<45?'旧参考：改善':i<71?'追加経過観察':'大きく改善'}));
const r=c.sbmHomeCurrentTreatmentStats_(e,a);assert.equal(r.total,82);assert.equal(r.missingEffectCount,10);assert.equal(r.legacyReferenceCount,45);assert.equal(r.counts['測定待ち'],0);assert.equal(r.counts['追加経過観察'],26);assert.equal(r.counts['大きく改善'],1);
assert(src.includes('monitoringCount=Number(homeSnapshot.currentTreatment.total)'));
c.SBM_SHEETS=vm.runInContext("SBM_SHEETS",c);
let writes=0,reset=0,history=[];const url='https://example.com/a';
const today={getLastRow:()=>2,getRange:()=>({setValue:()=>reset++})};const db={getLastRow:()=>2,getLastColumn:()=>2,getRange:(row)=>({getValues:()=>row===1?[['記事URL','作業状態']]:[[url]]})};
c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:n=>n===c.SBM_SHEETS.TODAY?today:db,toast:()=>{}})};
c.sbmRowRecord_=()=>({'ArticleID':'A1','記事URL':url});c.sbmRowsAsObjects_=()=>history;c.sbmHeaderMap_=()=>({'完了':1});c.sbmSetArticleWorkStateByIdentity_=()=>writes++;c.sbmRefreshHome_=()=>{};c.sbmNormalizeUrl_=x=>x;c.sbmUrlEquals_=(a,b)=>a===b;
for(const life of [null,'COMPLETED','SUPERSEDED','REVIEW_REQUIRED','ACTIVE']){history=life?[{'ArticleID':'A1','記事URL':url,'モニター状態':life}]:[];c.sbmCompleteImprovementRow_(2,true);}
assert.equal(writes,1);assert.equal(reset,4);console.log('monitoring integrity tests passed');
