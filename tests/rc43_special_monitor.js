const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8');
const c={console,Utilities:{formatDate:()=> '20261220-083500',getUuid:()=> '12345678-aaaa'}};
vm.createContext(c);vm.runInContext(src,c);
const a={ArticleID:'A000009','記事URL':'https://example.com/post','記事タイトル':'記事','H1タイトル':'記事','クリック数':30,'表示回数':300,'作業状態':'👀 モニター中'};
const h={ArticleID:a.ArticleID,'記事URL':a['記事URL'],'改善履歴ID':'H000010','モニター状態':'ACTIVE'};
const prior={'記事ID':a.ArticleID,'改善履歴ID':'H000010','状態コード':'MONITORING','再診予定日':'2027-01-05'};
let count=0;function test(name,fn){fn();console.log('PASS '+(++count)+' '+name);}
const conflict=(confirm,cases=[prior],history=[h],article=a,normals=[])=>c.sbmSpecialDiagnosisConflict_(article,history,cases,normals,confirm);
test('確認は厳密なboolean、確認後のみ監視中に許可。旧履歴と予約は未変更',()=>{
  assert.match(conflict(false),/注意事項/);assert.match(conflict('true'),/注意事項/);assert.equal(conflict(true),'');
  assert.equal(h['モニター状態'],'ACTIVE');assert.equal(prior['再診予定日'],'2027-01-05');
});
test('再診・他処置・管理対象外・不整合の競合は引き続き拒否',()=>{
  assert(conflict(true,[{...prior,'状態コード':'WRITER_IN_PROGRESS'}]));
  assert(conflict(true,[prior],[{...h,'モニター状態':'REVIEW_REQUIRED'}]));
  assert(conflict(true,[prior],[h],{...a,'作業状態':'改善中'}));
  assert(conflict(true,[prior],[h],{...a,'管理フラグ':'管理対象外'}));
  assert(conflict(true,[prior],[h],a,[{meta:{article_id:a.ArticleID}}]));
  assert(conflict(true,[],[h],{...a,'作業状態':'完了'}));
});
test('警告本文とチェックの表示、非モニターは隠す、JS構文',()=>{
 const html=c.sbmSpecialDiagnosisPanelHtml_(a['作業状態']);
 assert(html.includes('履歴は保持'));assert(html.includes('7・14・21・28日'));assert(html.includes('修正不要なら現在の測定を継続'));
 assert(!html.includes('id="specialMonitorWarning" hidden'));assert(c.sbmSpecialDiagnosisPanelHtml_('完了').includes('id="specialMonitorWarning" hidden'));new vm.Script(c.sbmSpecialDiagnosisClientJs_());
});
c.sbmDoctorSettingsSnapshot_=()=>({SiteID:'demo',SiteName:'Site',BlogUrl:'https://example.com',SearchConsoleProperty:'https://example.com'});
c.sbmPersonalKnowledgeGetContextFast_=()=>({site_id:'SITE-test'});
c.sbmDoctorGenerateCaseId_=()=> 'CASE-20261220-A000009-001';
c.sbmDoctorBuildEvidencePackage_=()=>({article_source:{available:true,data:{body:'article'}},sbm_history:{records:[]},evidence_index:[{evidence_id:'E1'}]});
c.sbmDoctorIso_=()=> '2026-12-20T08:35:00+09:00';c.sbmNowText_=()=> '2026/12/20 08:35:00';c.sbmLog_=()=>{};
const ctx={sourceType:'ARTICLE_LIST',article:a,history:h,effect:{},sourceSheet:'記事管理',sourceRow:2};
const normal=c.sbmDoctorBuildSingleCaseRequest_(ctx),special=c.sbmDoctorBuildSingleCaseRequest_({...ctx,adminSpecialNote:'診断希望',adminSpecialMonitorConfirmed:true});
test('実依頼契約：通常は測定ロック、特別診断は確認済みの場合だけ処置許可',()=>{
  assert(normal.workflow.lock.locked);assert(!normal.workflow.doctor_treatment_allowed);assert(!special.workflow.lock.locked);assert(special.workflow.doctor_treatment_allowed);
  assert.equal(special.workflow.workflow_status,'AVAILABLE');assert.equal(special.improvement_context.improvement_history_id,'H000010');assert(c.sbmDoctorValidateSingleCaseRequest_(special).valid);
  assert.match(special.request.chief_complaint,/修正公開・登録まで継続/);
});
const caseId=special.case_id;
let meta={},payload={},calls=[],state='WRITER_IN_PROGRESS';
c.sbmDoctorWorkflowWritePayload_=(cid,k,v)=>{payload[k]=v};
c.sbmDoctorWorkflowWriteMeta_=(cid,p)=>{Object.assign(meta,p)};
c.sbmDoctorWorkflowReadMeta_=()=>meta;
test('依頼の確定情報を保存し、未完了整理から保護',()=>{
 c.sbmDoctorWorkflowSaveRequest_(special,{workflow_type:'ARTICLE_LIST',admin_special_monitor_confirmed:true});
 assert(c.sbmSpecialDiagnosisPendingMonitorMeta_(meta));assert.equal(meta.article_url,a['記事URL']);
 const hm={'CaseID':1,'状態コード':2,'記事ID':3,'記事URL':4,'作成日時':5},row=[caseId,state,a.ArticleID,a['記事URL'],'2026/12/19'];
 const effect={};c.sbmMonitoringAliasesFrom_({'ArticleID':a.ArticleID,'記事URL':a['記事URL']}).forEach(k=>effect[k]={historyId:'H000010',ts:Date.now()});
 assert(c.sbmDoctorCaseBelongsToTransferredImprovement_(row,hm,effect,{meta:{}}));
 assert(!c.sbmDoctorCaseBelongsToTransferredImprovement_(row,hm,effect,{meta:{[caseId]:meta}}));
 assert(!c.sbmDoctorCasePredatesActiveMonitoring_(row,hm,effect,{meta:{[caseId]:meta}}));
});
const headers=['記事ID','記事URL','記事タイトル','状態コード','状態','改善履歴ID','Writer結果JSON','再診予定日','更新日時','Doctor結果JSON','治療アクション','Writer依頼JSON'];
const hm=Object.fromEntries(headers.map((k,i)=>[k,i+1]));let values;
function reset(st='WRITER_IN_PROGRESS'){meta={admin_special_monitor_confirmed:true};calls=[];values=[a.ArticleID,a['記事URL'],'記事',st,'','H000010','','','','','',''];}
const rec={hm,row:2,get values(){return values.slice()},sheet:{getRange:()=>({setValues:([r])=>{values=r.slice();calls.push('case')}})}};
 // Case values are a single mutable buffer for the duration of a server transaction.
c.sbmDoctorFindCaseRow_=()=>({...rec,values:values.slice()});
c.sbmDoctorStoredWriterRequestMode_=()=> '';
c.sbmDoctorEnsureArticleDbRowForMonitoring_=()=>{};
c.sbmNormalizeImprovementFeedback_=x=>JSON.parse(x);
c.sbmRegisterImprovementFeedback=()=>{calls.push('register');return {ok:true,historyId:'H000011'}};
c.sbmDoctorSyncSingleEffectRowAfterWriter_=()=>{calls.push('effect');return {ok:true}};
c.sbmSetMonitoringLifecycleByHistoryId_=(id,status)=>{calls.push('supersede:'+id+':'+status)};
c.sbmDateAfterDaysText_=()=> '2027-01-17';c.sbmDoctorRemoveCandidateArticle_=()=>{};c.sbmInvalidateHomeSnapshot_=()=>{};c.sbm9SortCommittedViewsLight_=()=>{};
c.sbmDoctorPrepareWriterFollowUpDiagnosis_=()=>({required:false});
c.sbmDoctorPurgeResumeDataAfterEffectTransfer_=()=>{calls.push('purge');return {count:1}};
c.sbmSetArticleWorkStateByIdentity_=()=>{calls.push('article-state')};
const writer={format:'SIMS_WRITER_TREATMENT_RESULT_V1',case_id:caseId,article_id:a.ArticleID,article_url:a['記事URL'],treatment_status:'COMPLETED',publication_result:{status:'PUBLIC_OK',public_ok_changes:[{target:'body',before:'旧',after:'新'}]}};
test('Writer依頼を保存しても記事管理を改善中へ上書きしない',()=>{reset();c.sbmDoctorSaveGeneratedWriterRequest_(caseId,{article_id:a.ArticleID,article:{url:a['記事URL']}});assert(!calls.includes('article-state'));});
test('未公開：COMPLETEDでも確認なしでは登録・測定切替しない',()=>{reset();assert.throws(()=>c.sbmDoctorStoreWriterTreatmentResult_(writer,false),/公開/);assert.deepEqual(calls,[]);assert.equal(values[hm['改善履歴ID']-1],'H000010');});
test('公開確認済み：新履歴登録→推移確認→旧履歴終了、測定サイクルを変更',()=>{
 reset();const out=c.sbmDoctorStoreWriterTreatmentResult_(writer,true);assert.equal(out.status,'モニター中');
 assert.deepEqual(calls.slice(0,3),['register','effect','supersede:H000010:SUPERSEDED']);
 assert.equal(values[hm['改善履歴ID']-1],'H000011');assert(meta.admin_special_monitor_finished);assert(calls.includes('purge'));
});
test('RC53: 確定通知は新履歴・推移・旧履歴終了・Case保存とflushの後、整理の前だけ',()=>{
 const prev=c.SpreadsheetApp;c.SpreadsheetApp={flush:()=>calls.push('flush')};
 try{
  reset();const out=c.sbmDoctorStoreWriterTreatmentResult_(writer,true,id=>{assert.equal(id,'H000011');assert.deepEqual(calls,['register','effect','supersede:H000010:SUPERSEDED','case','flush']);calls.push('receipt')});
  assert.equal(out.status,'モニター中');assert(calls.indexOf('receipt')<calls.indexOf('purge'));
  reset();const oldSync=c.sbmDoctorSyncSingleEffectRowAfterWriter_;
  try{c.sbmDoctorSyncSingleEffectRowAfterWriter_=()=>({ok:false});assert.throws(()=>c.sbmDoctorStoreWriterTreatmentResult_(writer,true,()=>calls.push('receipt')),/反映確認/);assert(!calls.includes('receipt'));assert(!calls.includes('case'));}finally{c.sbmDoctorSyncSingleEffectRowAfterWriter_=oldSync;}
 }finally{c.SpreadsheetApp=prev;}
});
test('公開準備完了JSON：実際の公開チェックが測定切替の唯一の条件',()=>{
 const ready={...writer,publication_result:{...writer.publication_result,status:'PUBLIC_OK_READY',published:false}};
 reset();assert.throws(()=>c.sbmDoctorStoreWriterTreatmentResult_(ready,false),/公開/);assert.deepEqual(calls,[]);assert.equal(values[hm['改善履歴ID']-1],'H000010');
 const out=c.sbmDoctorStoreWriterTreatmentResult_(ready,true);assert.equal(out.status,'モニター中');assert.deepEqual(calls.slice(0,3),['register','effect','supersede:H000010:SUPERSEDED']);assert.equal(values[hm['改善履歴ID']-1],'H000011');
});
test('修正不要：旧測定継続。再登録でも測定を作らない',()=>{
 reset();const w={...writer,treatment_status:'COMPLETED_NO_CHANGE_REQUIRED',publication_result:{status:'PUBLIC_OK',public_ok_changes:[]}};
 assert.match(c.sbmDoctorStoreWriterTreatmentResult_(w,false).status,/現行測定継続/);assert.equal(values[hm['改善履歴ID']-1],'H000010');assert.equal(values[hm['状態コード']-1],'SUPERSEDED_SPECIAL_DIAGNOSIS');
 assert.deepEqual(calls,['case']);assert(c.sbmDoctorStoreWriterTreatmentResult_(w,true).alreadyRegistered);assert.deepEqual(calls,['case']);
});
test('aDoctorのWAIT/KEEPは旧測定を終了・追加開始しない',()=>{
 reset('DOCTOR_DIAGNOSIS_PENDING');
 c.sbmDoctorExtractJsonText_=x=>x;c.sbmDoctorExtractResultJsonText_=x=>x;
 c.sbmDoctorNormalizeCaseResult_=()=>({caseId,monitor:true,nextAction:'MONITOR',allowed:[],blocked:[]});
 c.sbmDoctorStartExtendedMonitoring_=()=>{throw Error('must not start a new cycle')};
 const result=c.sbmDoctorRegisterResultAndBuildNext(JSON.stringify(special),JSON.stringify({format:'SIMS_DOCTOR_CASE_RESULT_V2',case_id:caseId,article_id:a.ArticleID}));
 assert(result.ok,result.message);assert.match(result.nextMessage,/変更せず/);assert(!calls.includes('register'));assert(meta.admin_special_monitor_finished);
});
test('通常Writerの公開判定は変更しない',()=>{
 reset();meta={};const out=c.sbmDoctorStoreWriterTreatmentResult_(writer,false);assert.equal(out.status,'モニター中');assert(calls.includes('register'));
});
test('WAITでaDoctorが明示した再診日は現行測定を変えず予約を保持',()=>{
 reset('DOCTOR_DIAGNOSIS_PENDING');
 c.sbmDoctorNormalizeCaseResult_=()=>({caseId,monitor:true,nextAction:'MONITOR',reviewDate:'2027-01-05',allowed:[],blocked:[]});
 const doctor={format:'SIMS_DOCTOR_CASE_RESULT_V2',case_id:caseId,article_id:a.ArticleID,treatment_plan:{strategy:'WAIT'},review_schedule:{next_review_target_date:'2027-01-05'}};
 const result=c.sbmDoctorRegisterResultAndBuildNext(JSON.stringify(special),JSON.stringify(doctor));
 assert(result.ok,result.message);assert.equal(values[hm['状態コード']-1],'SPECIAL_MONITOR_KEEP');assert.equal(values[hm['再診予定日']-1],'2027-01-05');
 assert.equal(values[hm['改善履歴ID']-1],'H000010');assert(!calls.includes('register'));
});
test('日次未完了整理で特別診断と旧測定の明示予約だけを残す',()=>{
 const casesHeaders=['CaseID','記事ID','記事URL','改善履歴ID','状態コード','Doctor結果JSON','再診予定日','確認日時'];
 const workflowHeaders=['CaseID','種別','チャンク番号','Payload'];
 const doctor=JSON.stringify({treatment_plan:{strategy:'WAIT'},review_schedule:{next_review_target_date:'2027-01-05'}});
 function makeSheet(headers,rows){
  const hm=Object.fromEntries(headers.map((x,i)=>[x,i+1]));let data=[headers,...rows];
  return {hm,getLastRow:()=>data.length,getLastColumn:()=>headers.length,getRange:(r,col,n,w)=>({getValues:()=>data.slice(r-1,r-1+n).map(x=>x.slice()),setValues:j=>{j.forEach((x,i)=>data[r-1+i]=x.slice())},clearContent:()=>{data.splice(r-1,n)}}),get data(){return data}};
 }
 const cases=makeSheet(casesHeaders,[
  [caseId,a.ArticleID,a['記事URL'],'H000010','WRITER_IN_PROGRESS','','',''],
  ['old',a.ArticleID,a['記事URL'],'H000010','MONITORING',doctor,'2027-01-05',''],
  ['stale',a.ArticleID,a['記事URL'],'H000009','WRITER_IN_PROGRESS','','','']
 ]);
 const m={article_id:a.ArticleID,article_url:a['記事URL'],admin_special_monitor_confirmed:true};
 const wf=makeSheet(workflowHeaders,[[caseId,'META',1,JSON.stringify(m)],['stale','META',1,'{}']]);
 const sheets={[vm.runInContext('SBM_SHEETS.DOCTOR_CASES',c)]:cases,[vm.runInContext('SBM_SHEETS.DOCTOR_WORKFLOW_STATE',c)]:wf};
 c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:name=>sheets[name]})};
 c.sbmRowsAsObjects_=()=>[{ArticleID:a.ArticleID,'記事URL':a['記事URL'],'改善履歴ID':'H000010'}];c.sbmHeaderMap_=sh=>sh.hm;
 c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{[caseId]:m,stale:{article_id:a.ArticleID}}});
 c.sbmResumeArticleStateIndexV505_=()=>({});c.sbmResumeArticleStateV505_=()=> 'モニター中';c.sbmSecondsSince_=()=>0;
 const result=c.sbmPurgeUnfinishedDataForEffectTransferred_({observationEndedCandidates:[]});
 assert.equal(result.cases,1);assert.deepEqual(cases.data.slice(1).map(x=>x[0]),[caseId,'old']);
 assert.equal(wf.data.length,2);assert.equal(wf.data[1][0],caseId);
});
console.log(count+' RC43 tests passed (GAS I/O mocked)');
