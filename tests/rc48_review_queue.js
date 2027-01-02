const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c=vm.createContext({console,Utilities:{formatDate:(d,tz,fmt)=>{const x=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(z=>[z.type,z.value]));return fmt==='yyyyMMdd'?x.year+x.month+x.day:x.year+'-'+x.month+'-'+x.day}}});
vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
c.sbmParseDate_=v=>{if(!v)return null;let m=String(v).match(/^(\d{4})[-\/年](\d{1,2})[-\/月](\d{1,2})/);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null};
const today='20261223',now=new Date('2026-12-23T02:00:00Z');
let count=0;function t(name,fn){fn();console.log('PASS '+(++count)+' '+name);}
const a=(n=1)=>({ArticleID:'A'+n,'記事URL':'https://example.test/'+n,'作業状態':'🔄 再診処置','作業理由':'経過観察終了・aDoctor再診待ち','管理フラグ':'管理対象',_rowNumber:n+2});
const h=(n=1)=>({ArticleID:'A'+n,'記事URL':'https://example.test/'+n,'改善履歴ID':'H'+n,'改善日':'2026/11/12','改善経路':'aDoctor→aWriter','モニター状態':'REVIEW_REQUIRED','最終判定':'再改善必要','状態':'完了','改善計画JSON':'{}','1回目測定日時':'2026/11/19','2回目測定日時':'2026/11/26','3回目測定日時':'2026/12/3','4回目測定日時':'2026/12/10','最終総括':'旧結果','最終改善提案':'旧提案',_rowNumber:n+2});
function doc(n,d,date='2026-12-06',writer=false){const cid='CASE-'+n,aid='A'+n;return {'CaseID':cid,'記事ID':aid,'記事URL':'https://example.test/'+n,'改善履歴ID':'H'+n,'状態コード':'MONITORING','治療アクション':writer?'TREATMENT_RECOMMENDED':'MONITOR','再診予定日':date,'Doctor結果JSON':JSON.stringify({...d,case_id:cid,article_id:aid}),'Writer結果JSON':writer?JSON.stringify({case_id:cid,article_id:aid,treatment_status:'COMPLETED'}):'','作成日時':'2026-11-12','更新日時':'2026-11-12'};}
const follow={treatment_plan:{strategy:'WAIT'},workflow_handoff:{next_action:'MONITOR'},follow_up:{review_after_days:42,next_review_date:'2026-12-06'}};
const keep={treatment_plan:{strategy:'WAIT'},workflow_handoff:{next_action:'KEEP',followup_mode:'MONITOR',handoff_mode:'RETURN_TO_SBM_FOR_MONITORING'},reexamination:{review_after_days:42,scheduled_date:'2026-12-24'}};
const ordinary={treatment_plan:{strategy:'LIGHT_FIX'},workflow_handoff:{next_action:'WRITER'},reexamination:{review_after_days:28}};
const required={...ordinary,reexamination:{required:true,review_after_days:28}};
const decide=(aa,hh,dd,day=today)=>c.sbmRc48ReviewQueueDecision_(aa,hh,dd,day);
t('旧follow_upの42日予約を認識',()=>assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,follow)),'20261206'));
t('KEEP+WAIT+明示MONITORの旧予約を認識',()=>assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,keep,'2026-12-24')),'20261224'));
t('旧Writerの通常測定日と明示requiredを区別',()=>{assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,ordinary,'2026-12-13',true)),'');assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,required,'2026-12-13',true)),'20261213');assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,required,'2026-12-13',false)),'')});
t('通常KEEP終結・日付だけ・キャンセル・不正日付は予約にしない',()=>{assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,{...keep,workflow_handoff:{next_action:'KEEP'}})),'');assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,{treatment_plan:{strategy:'WAIT'}})),'');assert.equal(c.sbmV967ExplicitReviewDay_({...doc(1,follow),'状態コード':'CANCELLED'}),'');assert.equal(c.sbmV967ExplicitReviewDay_(doc(1,{...follow,follow_up:{next_review_date:'2026-02-30'}})),'')});
t('13件の構成を匿名化再現：期限到来2、未来1、旧10',()=>{
  const ds=[doc(1,follow),doc(2,required,'2026-12-13',true),doc(3,keep,'2026-12-24'),...Array(10).fill(null)];
  const results=ds.map((d,i)=>decide(a(i+1),h(i+1),d||{}).action);assert.deepEqual(results,['KEEP','KEEP','MONITOR',...Array(10).fill('CLOSE')]);
});
t('旧3回測定済み・期限経過は記録を作らず終了、未到来は観察継続',()=>{
  const x={...h(),'モニター状態':'ACTIVE','最終判定':'経過観察中','状態':'モニター中','4回目測定日時':''};
  assert.equal(decide(a(),x,{}).action,'CLOSE');assert.equal(decide(a(),{...x,'改善日':'2026/12/10'},{}).action,'MONITOR');
});
const plan=(b=100,z=99)=>JSON.stringify({measurement_v972:{version:2,anchor:{ok:true,day:'2026-11-12',mode:'EFFECT_MEASUREMENT'},measurements:{'4':{comparison:{ok:true,before:{clicks:b,impressions:1000},after:{clicks:z,impressions:990}}}}}});
t('検証済み比較・重大損失を保護、軽微な変化なら終了、未完測定は継続',()=>{
  assert.equal(decide(a(),{...h(),'改善計画JSON':plan(100,65)},{}).action,'KEEP');
  assert.equal(decide(a(),{...h(),'改善計画JSON':plan()},{}).action,'CLOSE');
  assert.equal(decide(a(),{...h(),'改善計画JSON':plan(),'4回目測定日時':''},{}).action,'MONITOR');
});
t('管理対象外・緊急・不明な理由・未完了処置・不明予約・破損計画を保護',()=>{
  for(const x of [{...a(),'管理フラグ':'管理対象外'},{...a(),'作業理由':'緊急対応'},{...a(),'作業理由':'不明'},{...a(),'作業状態':'✏️ 改善中'}])assert.equal(decide(x,h(),{}).action,'KEEP');
  assert.equal(decide(a(),h(),{...doc(1,ordinary),'状態コード':'WRITER_IN_PROGRESS'}).action,'KEEP');
  assert.equal(decide(a(),h(),doc(1,{treatment_plan:{strategy:'WAIT'}})).action,'KEEP');
  assert.equal(decide(a(),{...h(),'改善計画JSON':'{'},{}).action,'KEEP');
});
t('ID/URL/履歴の不一致・旧サイクル・未完了を安全側へ',()=>{
  assert.equal(decide(a(),{...h(),'記事URL':'https://example.test/other'},{}).action,'KEEP');
  assert.equal(c.sbmV972LinkedReviewDay_(h(),{...doc(1,follow),'改善履歴ID':'H0'}),'');
  assert.equal(c.sbmV972LinkedReviewDay_(h(),{...doc(1,follow),'記事URL':'https://example.test/other'}),'');
  const p=(aa,hh,as,hs,cs=[],n=[],w={})=>c.sbmRc48ReviewQueueProtected_(aa,hh,as,hs,cs,n,w);
  const aa=a(),hh=h();assert(p(aa,hh,[aa,{...aa}],[hh]));
  assert(p(aa,hh,[aa],[hh,{...hh,'改善履歴ID':'H0'}]));
  assert(p(aa,hh,[aa],[hh],[{...doc(1,ordinary),'状態コード':'MERGE_REQUEST_READY'}]));
  assert(p(aa,hh,[aa],[hh],[],[{meta:{article_id:'A1'}}]));
  assert(p(aa,hh,[aa],[hh],[],[],{X:{article_id:'A1',admin_special_monitor_confirmed:true}}));
});
t('旧Writer完了済みの通常日付は解除、真正の予約は維持',()=>{
  assert.equal(decide(a(),h(),doc(1,ordinary,'2026-12-13',true)).action,'CLOSE');
  assert.equal(decide(a(),h(),doc(1,required,'2026-12-13',true)).action,'KEEP');
});
t('履歴パッチは測定・診断を変更せず旧結果を保持。特別診断ロック解除',()=>{
  let aa=a(),hh=h(),dd=doc(1,ordinary,'2026-12-13',true),patch=c.sbmRc48ReviewHistoryPatch_(hh,decide(aa,hh,dd));
  assert(patch['最終総括'].includes('旧結果')&&patch['最終総括'].includes('旧提案')&&patch['最終総括'].includes('効果未確定'));
  assert.equal(patch['4回目測定日時'],undefined);assert.equal(patch['改善計画JSON'],undefined);
  assert.equal(c.sbmHistoryLifecycleDisplay_({...hh,...patch}),'効果未確定（観察終了）');
  assert.equal(c.sbmSpecialDiagnosisConflict_({...aa,'作業状態':'✔️ 完了'},[{...hh,...patch}],[dd],[],false),'');
});
t('今日の改善：明示の期限到来だけ表示、延期予約・旧データ不足だけでは表示しない',()=>{
  let docs=[doc(1,follow),doc(2,required,'2026-12-13',true),doc(3,keep,'2026-12-24')];c.sbmLatestDoctorCaseForArticle_=id=>docs.find(x=>x['記事ID']===id)||{};
  const rows=[1,2,3,4].map(a),hist=[1,2,3,4].map(h);
  let r=c.sbmObservationEndedTodayCandidates_({articleRows:rows,histories:hist,reviewToday:today});assert.deepEqual(Array.from(r,x=>x.articleId),['A1','A2']);
  r=c.sbmObservationEndedTodayCandidates_({articleRows:rows,histories:hist,reviewToday:'20261224'});assert.deepEqual(Array.from(r,x=>x.articleId),['A1','A2','A3']);
});
t('予約の期日到達・未到来・90日保護と完了履歴のモニター残留対応',()=>{
  let aa={...a(),'作業状態':'👀 モニター中'},hh={...h(),'モニター状態':'COMPLETED','最終判定':'現状維持で完了'},d=doc(1,keep,'2026-12-24');
  assert(!c.sbmV966ReviewEligible_(aa,hh,d,today));assert(c.sbmV966ReviewEligible_(aa,hh,d,'20261224'));
});
t('日次実処理モック：1件完了・1件復元・2件再診維持、再実行で二重変更なし',()=>{
  const as=[1,2,3,4].map(a),hs=[1,2,3,4].map(h),ds=[doc(1,follow),doc(2,required,'2026-12-13',true),doc(3,keep,'2026-12-24')];
  const heads=['最終判定','状態','モニター状態','最終総括','最終改善提案','改善履歴ID','ArticleID','記事URL'],hm=Object.fromEntries(heads.map((k,i)=>[k,i+1]));
  const sh={getRange:(row,col)=>({setValue:v=>{hs.find(x=>x._rowNumber===row)[heads[col-1]]=v}})};
  const sheets=vm.runInContext('SBM_SHEETS',c);c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:()=>sh})};
  c.sbmRowsAsObjects_=name=>name===sheets.ARTICLE_DB?as.map(x=>({...x})):name===sheets.FEEDBACK_HISTORY?hs.map(x=>({...x})):ds;
  c.sbmHeaderMap_=()=>hm;c.sbmRowRecord_=(_,row)=>hs.find(x=>x._rowNumber===row);c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{}});c.sbmFindAllNormalImprovementWorkflows_=()=>[];c.sbmLog_=()=>{};
  c.sbmSetArticleWorkStateByIdentity_=(id,url,state,reason)=>{let x=as.find(x=>x.ArticleID===id&&x['記事URL']===url);if(!x)return false;x['作業状態']=state;x['作業理由']=reason;return true;};
  let r=c.sbmRc48ReconcileReviewQueues_(now);assert.equal(r.changed,2);assert.equal(r.closed,1);assert.equal(r.monitored,1);
  assert.equal(as[2]['作業状態'],'👀 モニター中');assert.equal(as[3]['作業状態'],'✔️ 完了');assert.equal(hs[2]['モニター状態'],'ACTIVE');assert.equal(hs[3]['モニター状態'],'COMPLETED');
  assert.equal(c.sbmRc48ReconcileReviewQueues_(now).changed,0);
});
t('予約がある正規4週測定は数値を記録して観察を継続（予約なしは従来どおり完了）',()=>{
  const source=fs.readFileSync('apps-script/Code.gs','utf8');
  const fn=source.slice(source.indexOf('function sbmRecordWeeklyMeasurement_('),source.indexOf('\n\nfunction sbmOpenSelectedArticleHistory'));
  const heads=['改善履歴ID','1回目測定日時','2回目測定日時','3回目測定日時','4回目測定日時','4週','4回目SIMS寸評','状態','最終判定','モニター状態','最終総括','最終改善提案'];
  const hm=Object.fromEntries(heads.map((x,i)=>[x,i+1]));let row,perf=0;
  const sh={getLastColumn:()=>row.length,getRange:()=>({getValues:()=>[row.slice()],setValues:([r])=>{row=r.slice();}})};
  const x=vm.createContext({sbmV972ReadPlan_:()=>({ok:true,measurement:{anchor:{mode:'EFFECT_MEASUREMENT'}}}),sbmHistoryMeasurementState_:r=>({count:r['4回目測定日時']?4:3,target:4,complete:!!r['4回目測定日時']}),sbmBuildWeeklyObservation_:()=> '寸評',sbmBuildFinalAssessment_:()=>({summary:'測定完了',proposal:'維持'}),sbmV965NewFinalOutcome_:()=> '改善完了',sbmV965IsClosed_:()=>true,sbmRecordTreatmentPerformance_:()=>perf++});vm.runInContext(source.slice(source.indexOf("function sbmSiteQualityRepairHistory_("),source.indexOf("function sbmOperationalHistoryRows_("))+fn,x);
  function run(reserved){row=['H1','d1','d2','d3','','測定待ち','','モニター中','経過観察中','ACTIVE','',''];let h=Object.fromEntries(heads.map((k,i)=>[k,row[i]]));return x.sbmRecordWeeklyMeasurement_(h,'改善',now,{}, {sheet:sh,headerMap:hm,rowByHistoryId:{H1:2},reservedReviewDay:reserved});}
  assert(run('20270101').complete);assert.equal(row[7],'モニター中');assert.equal(row[8],'改善完了');assert.equal(row[9],'ACTIVE');assert(row[4]);
  assert(run('').complete);assert.equal(row[7],'完了');assert.equal(row[9],'COMPLETED');assert.equal(perf,2);
});
t('日次未完了整理で明示Writer予約のCase・Workflowを残す',()=>{
 const d=doc(1,required,'2027-01-01',true),normal=doc(2,ordinary,'2027-01-01',true);
 const ch=['CaseID','記事ID','記事URL','改善履歴ID','状態コード','Doctor結果JSON','再診予定日','確認日時','治療アクション','Writer結果JSON'];
 const wh=['CaseID','種別','チャンク番号','Payload'];
 function mock(heads,rows){let data=[heads,...rows];return {hm:Object.fromEntries(heads.map((k,i)=>[k,i+1])),getLastRow:()=>data.length,getLastColumn:()=>heads.length,getRange:(r,col,n,w)=>({getValues:()=>data.slice(r-1,r-1+n).map(x=>x.slice()),setValues:rs=>rs.forEach((x,i)=>data[r-1+i]=x.slice()),clearContent:()=>data.splice(r-1,n)}),get data(){return data}};}
 const cases=mock(ch,[d,normal].map(x=>ch.map(k=>x[k]||''))),wf=mock(wh,[[d.CaseID,'META',1,'{}'],[normal.CaseID,'META',1,'{}']]);
 const sn=vm.runInContext('SBM_SHEETS',c),sheets={[sn.DOCTOR_CASES]:cases,[sn.DOCTOR_WORKFLOW_STATE]:wf};
 c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:name=>sheets[name]})};
 c.sbmRowsAsObjects_=()=>[h(1),h(2)];c.sbmHeaderMap_=sh=>sh.hm;c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{[d.CaseID]:{article_id:'A1'},[normal.CaseID]:{article_id:'A2'}}});
 c.sbmResumeArticleStateIndexV505_=()=>({});c.sbmResumeArticleStateV505_=()=> 'モニター中';c.sbmSecondsSince_=()=>0;c.sbmLog_=()=>{};c.sbmProcessLog_=()=>{};
 const r=c.sbmPurgeUnfinishedDataForEffectTransferred_({observationEndedCandidates:[]});assert.equal(r.cases,1);assert.equal(cases.data[1][0],d.CaseID);assert.equal(wf.data[1][0],d.CaseID);
});
t('登録直後の未完了整理でも現在の明示予約を消さない',()=>{
 const d=doc(1,required,'2027-01-01',true),old={...doc(1,ordinary,'2026-10-01',true),CaseID:'old','改善履歴ID':'OLD'};
 const ch=['CaseID','記事ID','記事URL','改善履歴ID','状態コード','Doctor結果JSON','再診予定日','確認日時','治療アクション','Writer結果JSON'];
 const wh=['CaseID','種別','チャンク番号','Payload'];
 function mock(heads,rows){let data=[heads,...rows];return {hm:Object.fromEntries(heads.map((k,i)=>[k,i+1])),getLastRow:()=>data.length,getLastColumn:()=>heads.length,getRange:(r,col,n,w)=>({getValues:()=>data.slice(r-1,r-1+n).map(x=>x.slice())}),deleteRow:r=>data.splice(r-1,1),get data(){return data}};}
 const cases=mock(ch,[d,old].map(x=>ch.map(k=>x[k]||''))),wf=mock(wh,[[d.CaseID,'META',1,'{}'],['old','META',1,'{}']]);
 const sn=vm.runInContext('SBM_SHEETS',c),sheets={[sn.DOCTOR_CASES]:cases,[sn.DOCTOR_WORKFLOW_STATE]:wf};
 c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:name=>sheets[name]})};c.sbmHeaderMap_=sh=>sh.hm;c.sbmDoctorLatestHistoryIdForArticle_=()=> 'H1';c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{[d.CaseID]:{article_id:'A1'},old:{article_id:'A1'}}});c.sbmLog_=()=>{};
 const r=c.sbmDoctorPurgeResumeDataAfterEffectTransfer_('A1','https://example.test/1',[d.CaseID]);assert.equal(r.count,1);assert.equal(cases.data[1][0],d.CaseID);assert.equal(wf.data[1][0],d.CaseID);
});
console.log(count+' total RC48 focused tests passed');
