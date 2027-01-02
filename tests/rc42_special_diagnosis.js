const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8');
function section(a,b){const start=src.indexOf(a),end=src.indexOf(b,start+1);assert(start>=0&&end>start);return src.slice(start,end);}
let prop='',email='operator@example.com',full=true,lic=true,locked=true,lockReleased=0,identity=true,pending=false,requests=[],history=[],cases=[],normals=[],daily=false;
const article={'ArticleID':'A000009','記事URL':'https://example.com/post','記事タイトル':'テスト記事','記事ランク':'エース','作業状態':'完了','管理フラグ':''};
const ctx={
  PropertiesService:{getScriptProperties:()=>({getProperty:()=>prop})},
  Session:{getActiveUser:()=>({getEmail:()=>email})},sbmIsADoctorEnabled_:()=>full,
  sbmLicenseNormalizeEmail_:x=>String(x||'').trim().toLowerCase(),
  sbmNormalizeUrl_:x=>String(x||'').replace(/\/$/,''),
  sbmLicenseRc4Check_:()=>({ok:lic}),LockService:{getDocumentLock:()=>({tryLock:()=>locked,releaseLock:()=>lockReleased++})},
  sbmDoctorAssertSafeToExport_:()=>{if(daily)throw Error('日次処理中')},
  sbmFindArticleDbRowByIdentity_:()=>identity?{sheet:{},row:2}:null,
  sbmDoctorResolveContext_:(sourceType,sheet,row)=>({sourceType,article,sourceRow:row}),
  sbmRowsAsObjects_:x=>x==='history'?history:cases,SBM_SHEETS:{FEEDBACK_HISTORY:'history',DOCTOR_CASES:'cases'},
  sbmFindAllNormalImprovementWorkflows_:()=>normals,sbmDoctorPendingAdditionalDiagnosisForArticle_:()=>({required:pending}),
  sbmDoctorCreateAndSaveResolvedRequest_:(context,opts)=>{requests.push({context,opts});cases.push({'記事ID':article.ArticleID,'記事URL':article['記事URL'],'状態コード':'DOCTOR_DIAGNOSIS_PENDING'});return {ok:true,dialogHtml:'<html>ready</html>'}},
  sbmEscapeHtml_:x=>String(x||'').replace(/</g,'&lt;'),
  sbmDetailDash_:x=>x||'—',sbmArticleDetailStateAdvice_:()=> 'advice',sbmArticleDetailActionSpec_:()=>({type:'NONE'}),sbmArticleDetailUserOverrideSpec_:()=>({eligible:true,label:'通常改善',note:'通常'}),sbmHistoryDateOnlyText_:x=>x||''
};
vm.createContext(ctx);vm.runInContext(section('function sbmSiteQualityRepairHistory_(h){','function sbmRowsAsObjects_(sheetName)'),ctx);vm.runInContext(section('function sbmSpecialDiagnosisAllowed_(){','/**\n * シート作成・修復完了ナビゲーター'),ctx);
const auth=()=>ctx.sbmSpecialDiagnosisAllowed_(),html=()=>ctx.sbmArticleDbDetailHtml_(article),call=(n='調べてほしい')=>ctx.sbmCreateSpecialDiagnosisRequest(article.ArticleID,article['記事URL'],n);
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name);}
test('デフォルト無効・通常HTMLに特別診断なし',()=>{assert(!auth());assert(!html().includes('specialNote'));assert(html().includes('通常改善'));assert.throws(call);assert.equal(requests.length,0)});
test('登録済み管理者のみ表示・大文字小文字正規化',()=>{prop='other@example.com, OPERATOR@example.com';assert(auth());assert(html().includes('特別診断（SIMS管理者専用）'));assert(html().includes('specialNote'));new vm.Script(html().match(/<script>([\s\S]*?)<\/script>/)[1])});
test('非管理者は画面も直接呼出も拒否',()=>{email='viewer@example.com';assert(!auth());assert(!html().includes('specialNote'));assert.throws(call);email='operator@example.com'});
test('メール不明・Session例外は拒否',()=>{email='';assert(!auth());email='operator@example.com';const f=ctx.Session.getActiveUser;ctx.Session.getActiveUser=()=>{throw Error('scope denied')};assert(!auth());ctx.Session.getActiveUser=f});
test('Starterと無効ライセンスは拒否',()=>{full=false;assert(!auth());assert.throws(call);full=true;lic=false;assert.throws(call);lic=true});
test('空欄・長さ超過・非文字拒否',()=>{for(const x of [' ','x'.repeat(2001),{}])assert.throws(()=>call(x));assert.equal(requests.length,0)});
test('日次中・排他不可・記事照合失敗',()=>{daily=true;assert.throws(call,/日次/);daily=false;locked=false;assert.throws(call,/別の処理/);locked=true;identity=false;assert.throws(call,/対象記事/);identity=true});
test('管理対象外・モニター中・未完了通常改善拒否',()=>{article['管理フラグ']='管理対象外';assert.throws(call,/管理対象外/);article['管理フラグ']='';article['作業状態']='👀 モニター中';assert.throws(call,/既存/);article['作業状態']='完了';normals=[{meta:{article_id:article.ArticleID}}];assert.throws(call,/通常改善/);normals=[]});
test('履歴不整合・再診予約・追加診断・既存Case拒否',()=>{history=[{ArticleID:article.ArticleID,'モニター状態':'ACTIVE'}];assert.throws(call,/効果測定/);history=[];cases=[{'記事ID':article.ArticleID,'状態コード':'MONITORING','再診予定日':'2027-01-27'}];assert.throws(call,/予約再診/);cases=[{'記事ID':article.ArticleID,'状態コード':'MERGE_WRITER_IN_PROGRESS'}];assert.throws(call,/未完了/);cases=[];pending=true;assert.throws(call,/追加診断/);pending=false});
test('正しい管理者依頼は標準ルートへ・再クリック拒否',()=>{const note='  類似記事の診断\n「比較」 <example>  ';const r=call(note);assert(r.ok);assert.equal(requests.length,1);assert.equal(requests[0].context.sourceType,'ARTICLE_LIST');assert.equal(requests[0].context.adminSpecialNote,note.trim());assert(requests[0].opts.returnDialogHtml);assert.throws(call,/未完了/);assert.equal(requests.length,1);assert(lockReleased>=5)});
test('意見を既存chief_complaintに記載し仮説と区別',()=>{const p=ctx.sbmSpecialDiagnosisComplaint_('標準',requests[0].context.adminSpecialNote);assert(p.includes('標準'));assert(p.includes('類似記事の診断\n「比較」 <example>'));assert(p.includes('現状維持'));assert(p.includes('仮説'));assert.equal(JSON.parse(JSON.stringify({chief_complaint:p})).chief_complaint,p);assert(src.includes("chief_complaint:ctx.adminSpecialNote ? sbmSpecialDiagnosisComplaint_(sbmDoctorChiefComplaint_(ctx.sourceType, judgement),ctx.adminSpecialNote) : sbmDoctorChiefComplaint_(ctx.sourceType, judgement)"))});
console.log(n+' focused mock tests passed');
// Exercise real payload builder, validator, envelope and persistence orchestration;
// GAS I/O (GSC, Drive, Sheet writes) is isolated with deterministic stubs.
const real={console,Utilities:{formatDate:()=> '20261220-083500',getUuid:()=> '12345678-aaaa'}};
vm.createContext(real);vm.runInContext(src,real);
real.sbmDoctorSettingsSnapshot_=()=>({SiteID:'demo',SiteName:'Site',BlogUrl:'https://example.com',SearchConsoleProperty:'https://example.com'});
real.sbmPersonalKnowledgeGetContextFast_=()=>({site_id:'SITE-test'});
real.sbmDoctorGenerateCaseId_=()=> 'CASE-20261220-A000009-001';
real.sbmDoctorBuildEvidencePackage_=()=>({article_source:{available:true,data:{body:'article'}},sbm_history:{records:[]},evidence_index:[{evidence_id:'E1'}]});
real.sbmDoctorIso_=()=> '2026-12-20T08:35:00+09:00';
const context={sourceType:'ARTICLE_LIST',article:{...article,'H1タイトル':'テスト記事','クリック数':20,'表示回数':200},history:{},effect:{},sourceSheet:'記事管理',sourceRow:2};
const ordinary=real.sbmDoctorBuildSingleCaseRequest_(context);
const special=real.sbmDoctorBuildSingleCaseRequest_({...context,adminSpecialNote:'この記事の役割を診断'});
assert(real.sbmDoctorValidateSingleCaseRequest_(special).valid);
assert.equal(ordinary.request.trigger,special.request.trigger);
assert.equal(ordinary.format,special.format);
assert.equal(ordinary.request.chief_complaint.includes('管理者特別診断'),false);
assert(special.request.chief_complaint.includes('この記事の役割を診断'));
assert.deepEqual(JSON.parse(JSON.stringify(ordinary.evidence_package)),JSON.parse(JSON.stringify(special.evidence_package)));
const writes={};
real.sbmDoctorRememberLastRequest_=p=>{writes.last=p};
real.sbmDoctorUpsertCaseFromRequest_=p=>{writes.case=p};
real.sbmDoctorWorkflowSaveRequest_=(p,m)=>{writes.workflow=p;writes.meta=m};
real.sbmDoctorBuildCopyDialogHtml_=(p,t)=>{writes.envelope=JSON.parse(t);return '<html>copy</html>'};
const result=real.sbmDoctorCreateAndSaveResolvedRequest_({...context,adminSpecialNote:'この記事の役割を診断'},{returnDialogHtml:true});
assert(result.ok&&result.dialogHtml);
for(const k of ['last','case','workflow','envelope'])assert(writes[k].request.chief_complaint.includes('この記事の役割を診断'));
assert.equal(writes.meta.workflow_type,'ARTICLE_LIST');
console.log('PASS 12 実依頼生成・V2検証・保存経路（外部I/O模擬）');
assert(real.sbmGrowthDue_('2026-12-19','2026-12-20'));
assert(!real.sbmGrowthDue_('2026-12-20','2026-12-20'));
console.log('RC41 daily Growth interval preserved');
