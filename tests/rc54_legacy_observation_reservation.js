const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c=vm.createContext({console,Utilities:{formatDate:(d,tz,fmt)=>{const x=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(z=>[z.type,z.value]));return fmt==='yyyyMMdd'?x.year+x.month+x.day:x.year+'-'+x.month+'-'+x.day}}});
vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const aid='A000072',url='https://example.test/post',cid='CASE-20261005-A000072-001',hid='H000153',today='20261227',now=new Date('2026-12-27T02:00:00Z');
const article={ArticleID:aid,'記事URL':url,'作業状態':'✔️ 完了','記事ランク':'📈 成長','管理フラグ':'管理対象',_rowNumber:73};
const h={ArticleID:aid,'記事URL':url,'改善履歴ID':hid,'改善日':'2026/10/5','改善経路':'Doctor再診→経過観察','最終判定':'改善完了','状態':'完了','モニター状態':'COMPLETED','次のアクション':'aDoctor指定期間まで追加観察',_rowNumber:235};
const old={...h,'改善履歴ID':'H000085','改善日':'2026/9/6','モニター状態':'SUPERSEDED','最終判定':'再改善必要'};
const result={format:'SIMS_DOCTOR_CASE_RESULT_V2',case_id:cid,article_id:aid,article_url:url,post_improvement_decision:'KEEP',treatment_plan:{strategy:'WAIT',referral_target:'MONITOR',review_after_days:28,next_review_date:'2026-11-02'},workflow_handoff:{next_action:'MONITOR',post_improvement_decision:'KEEP',handoff_mode:'RETURN_TO_SBM_FOR_MONITORING',review_after_days:28}};
const d={CaseID:cid,'記事ID':aid,'記事URL':url,'状態コード':'MONITORING','状態':'追加経過観察中','治療アクション':'MONITOR','再診予定日':'2026年11月2日（月）朝9:00','改善履歴ID':hid,'作成日時':'2026-10-05 7:50:48','更新日時':'2026-10-05 8:03:57','Doctor結果JSON':JSON.stringify(result),'Writer結果JSON':''};
const doc=(res,over={})=>({...d,'Doctor結果JSON':JSON.stringify(res),...over});
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name)}
test('実例匿名化：旧治療計画に明示日、引継ぎに28日、完了履歴の再診を認識',()=>{assert.equal(c.sbmV967ExplicitReviewDay_(d),'20261102');assert.equal(c.sbmV972LinkedReviewDay_(h,d),'20261102');assert(c.sbmV966ReviewEligible_(article,h,d,today));assert(!c.sbmV966ReviewEligible_(article,h,d,'20261101'));});
test('日次再診の状態復元と今日の改善への表示、再実行で重複なし、予約と履歴は無変更',()=>{
 const a={...article},snapshot={articleRows:[a],histories:[h,old],reviewToday:today},before=JSON.stringify([h,old,d]);let writes=0;
 const sheets=vm.runInContext('SBM_SHEETS',c);
 c.sbmRowsAsObjects_=name=>name===sheets.DOCTOR_CASES?[d]:[];
 c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{}});
 c.sbmSetArticleWorkStateByIdentity_=(id,u,state,reason)=>{assert.equal(id,aid);assert.equal(u,url);assert.equal(state,'🔄 再診処置');writes++;return true;};
 assert.equal(c.sbmV966ActivateScheduledReviews_(snapshot,now),1);
 assert.equal(a['作業状態'],'🔄 再診処置');
 c.sbmLatestDoctorCaseForArticle_=()=>d;
 const candidates=c.sbmObservationEndedTodayCandidates_(snapshot);assert.equal(candidates.length,1);assert.equal(candidates[0].articleId,aid);assert.equal(candidates[0].historyId,hid);assert.match(candidates[0].reason,/aDoctor指定再診予定日到達/);
 assert.equal(c.sbmV966ActivateScheduledReviews_(snapshot,now),0);assert.equal(writes,1);assert.equal(JSON.stringify([h,old,d]),before);
});
test('真正の予約は特別診断で上書きせず、日次処理と再診の案内を明示',()=>{const msg=c.sbmSpecialDiagnosisConflict_(article,[h,old],[d],[],false);for(const s of ['aDoctorが明示した予約再診','2026年11月2日','日次処理を再実行','今日の改善','未完了の作業を再開'])assert(msg.includes(s));});
test('普通のWriter測定日、日付だけ、日時不一致、診断識別違い、相反する意図は旧予約扱いしない',()=>{
 const t=result.treatment_plan,w=result.workflow_handoff;
 for(const x of [
  doc({...result,treatment_plan:{...t,next_review_date:undefined}}),
  doc({...result,treatment_plan:{...t,next_review_date:'2026-11-03'}}),
  doc({...result,treatment_plan:{...t,review_after_days:27}}),
  doc({...result,treatment_plan:{...t,referral_target:'WRITER'}}),
  doc({...result,treatment_plan:{...t,action:'MERGE'}}),
  doc({...result,workflow_handoff:{...w,next_action:'WRITER'}}),
  doc({...result,workflow_handoff:{...w,review_after_days:undefined}}),
  doc({...result,reexamination:{required:false}}),
  doc({...result,case_id:'OTHER'}),
  doc({...result,article_url:url+'/other'}),
  doc(result,{'Writer結果JSON':'{}'}),
  doc(result,{'状態コード':'COMPLETED'}),
  doc(result,{'治療アクション':'TREATMENT_RECOMMENDED'}),
  {...d,'Doctor結果JSON':'{'}
 ])assert.equal(c.sbmV967ExplicitReviewDay_(x),'',JSON.stringify(x));
});
test('他の履歴・管理対象外・進行中・急落は予約で上書きしない',()=>{
 assert(!c.sbmV966ReviewEligible_(article,old,d,today));
 assert(!c.sbmV966ReviewEligible_(article,{...h,'記事URL':url+'/other'},d,today));
 assert(!c.sbmV966ReviewEligible_({...article,'管理フラグ':'管理対象外'},h,d,today));
 for(const state of ['改善中','保留','急落','再診処置','今日の改善'])assert(!c.sbmV966ReviewEligible_({...article,'作業状態':state},h,d,today));
});
test('90日再評価で未着手に戻された旧観察のみ予約を復帰し、無関係な未着手は保護',()=>{
 const a={...article,'作業状態':'未着手','作業理由':'90日再評価'};
 assert(c.sbmV966ReviewEligible_(a,h,d,today));
 assert(!c.sbmV966ReviewEligible_({...a,'作業理由':''},h,d,today));
 assert(!c.sbmV966ReviewEligible_(a,{...h,'モニター状態':'ACTIVE'},d,today));
 assert(!c.sbmV966ReviewEligible_(a,h,{...d,'Doctor結果JSON':'{}'},today));
});
test('通常の旧Writer測定完了は引き続き解放、真正の予約とは区別',()=>{
 const wr=doc({...result,treatment_plan:{strategy:'LIGHT_FIX'},workflow_handoff:{next_action:'WRITER'},next_review:{review_after_days:28}}, {'治療アクション':'TREATMENT_RECOMMENDED','Writer結果JSON':JSON.stringify({case_id:cid,article_id:aid,treatment_status:'COMPLETED'})});
 assert(!c.sbmV967ExplicitReviewDay_(wr));assert.equal(c.sbmSpecialDiagnosisConflict_(article,[h],[wr],[],false),'');
});
console.log(n+' RC54 focused tests passed (GAS I/O mocked)');
