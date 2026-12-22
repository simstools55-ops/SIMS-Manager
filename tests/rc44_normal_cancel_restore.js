const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8');
const c={console,Utilities:{formatDate:(_d,_tz,fmt)=>fmt==='yyyyMMdd'?'20261221':'2026/12/21',getUuid:()=> 'abc'}};
vm.createContext(c);vm.runInContext(src,c);
const key='NORMAL-IMPROVEMENT-A000023',url='https://demo.example/kindle';
const base={ArticleID:'A000023','記事URL':url,'作業状態':'✏️ 改善中','作業理由':'通常改善開始','管理フラグ':'正常','最終改善完了日':'2026/10/04','再評価予定日':'2027/01/02'};
const completed={ArticleID:base.ArticleID,'記事URL':url,'改善履歴ID':'H000086','モニター状態':'COMPLETED','最終判定':'改善完了'};
const legacy={workflow_type:'NORMAL_IMPROVEMENT',article_id:base.ArticleID,article_url:url,active:false,current_stage:'CANCELLED_BY_USER',registration_status:'CANCELLED',cancelled_at:'2026-12-21 05:30:00'};
let n=0;function test(name,f){f();console.log('PASS '+(++n)+' '+name)}
function plan(a=base,m=legacy,h=[completed],cases=[],normals=[],p={META:'{}'},today='20261221'){return c.sbmRc44CancelledNormalPlan_(a,m,h,cases,normals,p,today)}
test('実例相当：RC43で誤起動を取りやめた完了記事を完了へ復元',()=>{assert.equal(plan(),'✔️ 完了');assert.equal(base['最終改善完了日'],'2026/10/04');assert.equal(base['再評価予定日'],'2027/01/02')});
test('期限経過なら未着手、開始前未着手なら過去の完了履歴があっても未着手',()=>{assert.equal(plan(base,legacy,[completed],[],[],{},'20270102'),'未着手');assert.equal(plan(base,{...legacy,normal_state_before:'未着手'}),'未着手')});
test('改善履歴のない未着手記事の旧取りやめのみ復元',()=>{assert.equal(plan({...base,'最終改善完了日':'','再評価予定日':''},legacy,[]),'未着手');assert.equal(plan(base,legacy,[]),'')});
test('未完了通常改善・活動中Doctor・再診・モニターを保護',()=>{
 assert.equal(plan(base,legacy,[completed],[],[{meta:{article_id:base.ArticleID,article_url:url}}]),'');
 assert.equal(plan(base,legacy,[completed],[{'記事ID':base.ArticleID,'記事URL':url,'状態コード':'WRITER_IN_PROGRESS'}]),'');
 assert.equal(plan(base,legacy,[{...completed,'モニター状態':'ACTIVE'}]),'');
 assert.equal(plan(base,legacy,[{...completed,'モニター状態':'REVIEW_REQUIRED'}]),'');
 assert.equal(plan(base,legacy,[completed],[{'記事ID':base.ArticleID,'状態コード':'SPECIAL_MONITOR_KEEP','再診予定日':'2027/01/05'}]),'');
});
test('対象の誤照合・管理対象外・急落・理由違い・取消証跡なしは変更しない',()=>{
 for(const a of [{...base,'作業理由':'他の処置'},{...base,'作業状態':'急落'},{...base,'管理フラグ':'管理対象外'},{...base,'記事URL':'https://wrong.example'}])assert.equal(plan(a),'');
 assert.equal(plan(base,{...legacy,active:true}),'');assert.equal(plan(base,{...legacy,cancelled_at:''}),'');assert.equal(plan(base,{...legacy,normal_cancel_restored:true}),'');
 assert.equal(plan(base,legacy,[{...completed,ArticleID:'A000999'}]),'');assert.equal(plan(base,legacy,[{...completed,'モニター状態':''}]),'');
});
test('保存済み結果・高度な処置は禁止。Writer依頼済みでも未公開明示かつ記録なしなら復元',()=>{
 assert.equal(plan(base,legacy,[completed],[],[],{META:'{}',RESULT:'{}'}),'');
 assert.equal(plan(base,{...legacy,cancelled_from_stage:'USER_DECISION_PENDING',cancelled_unpublished_confirmed:true}),'');
 assert.equal(plan(base,{...legacy,cancelled_from_stage:'WRITER_IN_PROGRESS'}),'');
 assert.equal(plan(base,{...legacy,cancelled_from_stage:'WRITER_IN_PROGRESS',cancelled_unpublished_confirmed:true}),'✔️ 完了');
});
test('特別診断の改善中エラーは現在状態、既存作業再開、取りやめ、再依頼を明記',()=>{
 const e=c.sbmSpecialDiagnosisConflict_(base,[],[],[],false);
 for(const t of ['改善中','未完了の作業を再開','取りやめる','開き直して','状態の不整合'])assert(e.includes(t),t);
 assert(c.sbmSpecialDiagnosisConflict_({...base,'作業状態':'急落'},[],[],[],false).includes('急落対応'));
});
let a,m,history,caseRows,payload,changes,release,exported;
const cols=['ArticleID','記事URL','作業状態','作業理由','状態更新日','最終改善完了日','再評価予定日','管理フラグ'];
const hm=Object.fromEntries(cols.map((h,i)=>[h,i+1]));
const sh={getRange:(row,col)=>({setValue:v=>{changes.push([cols[col-1],v]);a[cols[col-1]]=v},getDisplayValues:()=>[[a[cols[col-1]]]]}),getLastRow:()=>2,getName:()=> '記事管理'};
function setup(article=base,meta=legacy,h=[completed]){
 a={...article};m={...meta};history=h;caseRows=[];payload={META:'{}'};changes=[];release=0;exported=0;
 c.sbmFindArticleDbRowByIdentity_=(id,u)=>id===a.ArticleID&&u===a['記事URL']?{sheet:sh,row:2}:null;
 c.sbmHeaderMap_=()=>hm;c.sbmRowRecord_=()=>({...a});c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{[key]:m},payload:{[key]:payload}});
 c.sbmDoctorWorkflowReadMeta_=()=>({...m});c.sbmDoctorWorkflowWriteMeta_=(_id,p)=>{Object.assign(m,p);return m};
 c.sbmRowsAsObjects_=name=>name===vm.runInContext('SBM_SHEETS.FEEDBACK_HISTORY',c)?history:caseRows;
 c.sbmInvalidateHomeSnapshot_=()=>{};c.sbmWorkStatusAfterStateChange_=()=>{exported++};
 c.sbmNowText_=()=> '2026-12-21 05:45:00';c.sbmDateText_=()=> '2026/12/21';
 c.LockService={getDocumentLock:()=>({tryLock:()=>true,releaseLock:()=>{release++}})};
}
test('正常取消：実取消入口を通して完了復元・日付保持・二重取消耐性',()=>{
 setup(base,{...legacy,active:true,current_stage:'NAVI_OPEN',registration_status:'WAITING',normal_state_before:'✔️ 完了'});
 let r=c.sbmCancelSelectedWorkflow('NORMAL_IMPROVEMENT',key,true);assert(r.ok&&r.restoredState==='✔️ 完了');assert.equal(m.active,false);
 assert.equal(a['作業状態'],'✔️ 完了');assert.equal(a['最終改善完了日'],base['最終改善完了日']);assert.equal(a['再評価予定日'],base['再評価予定日']);assert.equal(changes.length,3);assert.equal(exported,1);assert.equal(release,1);
 r=c.sbmCancelSelectedWorkflow('NORMAL_IMPROVEMENT',key,true);assert(r.ok);assert.equal(changes.length,3);
});
test('特別診断から旧取消状態を復元、正規の依頼へ進む（履歴は変更しない）',()=>{
 setup();c.sbmSpecialDiagnosisAllowed_=()=>true;c.sbmLicenseRc4Check_=()=>({ok:true});
 c.sbmDoctorAssertSafeToExport_=()=>{};c.sbmDoctorResolveContext_=()=>({article:{...a},sourceType:'ARTICLE_LIST'});
 c.sbmFindAllNormalImprovementWorkflows_=()=>[];c.sbmDoctorPendingAdditionalDiagnosisForArticle_=()=>({required:false});
 c.sbmDoctorCreateAndSaveResolvedRequest_=ctx=>({ok:true,state:ctx.article['作業状態']});
 const r=c.sbmCreateSpecialDiagnosisRequest(base.ArticleID,url,'検索意図の確認',false);
 assert(r.ok&&r.state==='✔️ 完了');assert.equal(changes.length,3);assert.equal(m.normal_cancel_restored,true);assert.equal(history[0]['モニター状態'],'COMPLETED');assert.equal(exported,1);assert.equal(release,1);
});
test('日次整合で旧取りやめのみ復元、通常の履歴保護は維持',()=>{
 setup();c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:()=>sh})};
 let r=c.sbmReconcileOrphanImprovingStates_({histories:history});assert.equal(r.recovered,1);assert.equal(a['作業状態'],'✔️ 完了');
 setup(base,{...legacy,current_stage:'OTHER'});r=c.sbmReconcileOrphanImprovingStates_({histories:history});assert.equal(r.recovered,0);assert.equal(a['作業状態'],base['作業状態']);assert.equal(changes.length,0);
});
test('競合ありの取消は履歴・記事状態に書き込まない',()=>{
 setup(base,{...legacy,active:true,current_stage:'NAVI_OPEN',registration_status:'WAITING'});history=[{...completed,'モニター状態':'ACTIVE'}];
 const r=c.sbmCancelSelectedWorkflow('NORMAL_IMPROVEMENT',key,true);assert(r.ok&&!r.restoredState);assert.equal(m.active,false);assert.equal(changes.length,0);assert.equal(a['作業状態'],'✏️ 改善中');
});
test('改善ナビ初回に状態を保存、再開では上書きせず、取りやめUIの生成JS構文',()=>{
 setup({...base,'作業状態':'✔️ 完了','作業理由':'前回改善完了'},{});
 c.sbmRevenueCaptureWorkflowReference_=()=>null;c.sbmNormalImprovementPreserveFollowup_=()=>false;
 c.sbmNormalImprovementWorkflowStart_(a,'記事管理','改善候補','');
 assert.equal(m.normal_state_before,'✔️ 完了');
 a['作業状態']='✏️ 改善中';c.sbmNormalImprovementWorkflowStart_(a,'記事管理','改善候補','');assert.equal(m.normal_state_before,'✔️ 完了');
 const line=src.split('\n').find(x=>x.trim().startsWith("'function cancelWork(i,b)"));
 const js=vm.runInNewContext(line.trim().replace(/\+$/,''));new vm.Script(js);
 assert(js.includes('公開していない場合のみ'));assert(js.includes('normal)'));
});
console.log(n+' RC44 local mock tests passed');
