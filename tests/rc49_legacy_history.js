const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c=vm.createContext({console,Utilities:{formatDate:(d,tz,fmt)=>{const x=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).map(z=>[z.type,z.value]));return fmt==='yyyyMMdd'?x.year+x.month+x.day:x.year+'-'+x.month+'-'+x.day}}});
vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
c.sbmParseDate_=v=>{if(!v)return null;if(Object.prototype.toString.call(v)==='[object Date]')return v;let m=String(v).match(/^(\d{4})[-\/年](\d{1,2})[-\/月](\d{1,2})/);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null};
const today='20261223',now=new Date('2026-12-23T02:00:00Z');
let count=0;function t(name,fn){fn();console.log('PASS '+(++count)+' '+name);}
const article=(n)=>({ArticleID:'A'+n,'記事URL':'https://example.test/'+n+'/','作業状態':'🔄 再診処置','作業理由':'経過観察終了・aDoctor再診待ち','管理フラグ':'管理対象','記事ランク':'未発芽',_rowNumber:n+2});
const hid=n=>'H'+String(n).padStart(6,'0');
function pair(n,{old='2026-08-26',day='2026-08-27',life='REVIEW_REQUIRED',row=n*3+2}={}){
  const same={ArticleID:'A'+n,'記事URL':'https://example.test/'+n+'/','記事タイトル':'架空記事'+n,'改善概要':'同一の旧改善内容'+n,'改善経路':'通常改善','変更箇所':'本文','改善前クリック':2,'改善前表示回数':300,'改善前CTR':2/300,'改善前順位':15,'1回目測定日時':'2026年9月24日（木）朝9:00','改善履歴ID':'','改善計画JSON':''};
  return [
    {...same,'改善日':old,'1週':'測定待ち','2週':'測定待ち','3週':'測定待ち','4週':'測定待ち','モニター状態':'モニター中','状態':'経過観察中','最終判定':'測定待ち',_rowNumber:row},
    {...same,'改善日':day,'1週':'測定待ち','2週':'データ不足','3週':'データ不足','4週':'データ不足','2回目測定日時':'2026-10-04','3回目測定日時':'2026-10-04','4回目測定日時':'2026-10-04','モニター状態':life,'状態':'完了','最終判定':'再改善必要',_rowNumber:row+1}
  ];
}
function doc(n,extra={},day='2026-08-27',review='2026-09-24',id=hid(n)){
  const cid='CASE-'+day.replace(/-/g,'')+'-A'+n+'-001',a=article(n);const parsed={case_id:cid,article_id:a.ArticleID,article_url:a['記事URL'],workflow_handoff:{next_action:'WRITER'},treatment_plan:{strategy:'LIGHT_FIX'},...extra};
  return {CaseID:cid,'記事ID':a.ArticleID,'記事URL':a['記事URL'],'改善履歴ID':id,'状態コード':'MONITORING','治療アクション':'TREATMENT_RECOMMENDED','再診予定日':review,'Doctor結果JSON':JSON.stringify(parsed),'Writer結果JSON':JSON.stringify({case_id:cid,article_id:a.ArticleID,completed_at:day,treatment_status:'COMPLETED'}),'作成日時':day,'更新日時':day};
}
function modern(n,day='2026-10-25',life='REVIEW_REQUIRED'){return {...pair(n)[1],_rowNumber:n*3+4,'改善日':day,'改善履歴ID':hid(n),'改善経路':'aDoctor→aWriter','モニター状態':life,'改善計画JSON':'{"version":"1.2"}','1週':'データ不足','1回目測定日時':'2026-11-01'};}
const plan=(a,hs,ds=[],fresh=hid(500),effects=[],normal=[],wf={},as=[a])=>c.sbmRc49LegacyRepairPlan_(a,as,hs,ds,effects,normal,wf,today,fresh);
const apply=p=>p.changes.forEach(x=>x.row[x.key]=x.value);
t('空欄の旧計画と破損JSONを区別',()=>{assert.equal(c.sbmV972ReadPlan_('').reason,'LEGACY_UNVERIFIED');assert.equal(c.sbmV972ReadPlan_('  ').reason,'LEGACY_UNVERIFIED');assert.equal(c.sbmV972ReadPlan_('{').reason,'INVALID_MEASUREMENT_PLAN')});
t('IDのない旧2行：測定・旧判定は保持して古い下書きを終了、記録識別IDを付与',()=>{
 const a=article(1),hs=pair(1),old=JSON.stringify(hs),p=plan(a,hs);assert(p);assert.equal(p.decision,'CLOSE');assert.equal(JSON.stringify(hs),old);
 apply(p);assert.equal(hs[0]['モニター状態'],'SUPERSEDED');assert.equal(hs[1]['改善履歴ID'],hid(500));assert.equal(hs[1]['最終判定'],'再改善必要');assert.equal(hs[1]['4回目測定日時'],'2026-10-04');assert.equal(plan(a,hs),null);
});
t('履歴欠落の旧Doctorと同日完了Writerの一意なIDを復旧、予約でなければ終了',()=>{
 const a=article(2),hs=pair(2),d=doc(2);let p=plan(a,hs,[d]);assert(p);assert.equal(p.decision,'CLOSE');apply(p);assert.equal(hs[1]['改善履歴ID'],hid(2));assert(!p.newId);
 const finish=c.sbmRc48ReviewHistoryPatch_(hs[1],c.sbmRc48ReviewQueueDecision_(a,hs[1],d,today));Object.assign(hs[1],finish);assert.equal(c.sbmSpecialDiagnosisConflict_({...a,'作業状態':'✔️ 完了'},hs,[d],[],false),'');
});
t('旧Doctorの60日再診・明示予定日・Writer後42日再診を保護',()=>{
 for(const [n,extra,date,expected] of [[3,{next_review:{review_after_days:60,review_trigger:'後続健康診断'}},'2026-10-26','20261026'],[4,{next_review:{recommended_review_date:'2026-10-26',review_trigger:'SCHEDULED_FOLLOW_UP'}},'2026-10-26','20261026'],[5,{reexamination:{review_after_days:42,review_date:'2026-12-30'}},'2026-12-30','20261230']]){
  const d=doc(n,extra,'2026-08-27',date);assert.equal(c.sbmV967ExplicitReviewDay_(d),expected);
 }
 assert.equal(c.sbmV967ExplicitReviewDay_(doc(2,{next_review:{recommended_after_days:28,trigger:'SBM効果測定'}})),'');
 assert.equal(c.sbmV967ExplicitReviewDay_(doc(2,{reexamination:{required:false,review_date:'2026-12-30'}})),'');
});
t('統合登録済みの明示再診を保護し、照合不一致のMerge結果は予約にしない',()=>{
 const d=doc(6,{workflow_handoff:{next_action:'MERGE'},reexamination:{review_after_days:28,trigger:'公開後',observe:['流入']}} ,'2026-11-12','2026-12-11');
 d['Writer結果JSON']='';d['Merge結果JSON']=JSON.stringify({envelope:{contract_name:'SIMS_MERGE_TREATMENT_RESULT_V1',correlation_id:d.CaseID},payload:{case_id:d.CaseID,result_status:'PARTIAL_SUCCESS'}});
 assert.equal(c.sbmV967ExplicitReviewDay_(d),'20261211');assert.equal(c.sbmV967ExplicitReviewDay_({...d,'Merge結果JSON':'{}'}),'');
});
t('古い未測定行が現在のID付き改善を妨げない。正規計画・測定を変更しない',()=>{
 const a=article(7),hs=[...pair(7,{life:'SUPERSEDED'}),modern(7)],d=doc(7,{},'2026-10-25','2026-11-22');
 const p=plan(a,hs,[d]);assert(p);assert.equal(p.decision,'CLOSE');apply(p);assert.equal(hs[0]['モニター状態'],'SUPERSEDED');assert.equal(hs[2]['改善計画JSON'],'{"version":"1.2"}');
});
t('誤結合防止：内容不一致・別URL・同日違い・異なるDoctor・重複ID・未完了・効果表示中',()=>{
 const a=article(8),base=()=>pair(8);
 let hs=base();hs[0]['改善概要']='別の内容';assert.equal(plan(a,hs),null);
 hs=base();hs[0]['記事URL']='https://example.test/other';assert.equal(plan(a,hs),null);
 hs=base();hs[0]['改善日']='2026-08-25';assert.equal(plan(a,hs),null);
 hs=base();assert.equal(plan(a,hs,[doc(8,{},'2026-08-28')]),null);
 hs=base();hs.push({...modern(99),'改善履歴ID':hid(8)});assert.equal(plan(a,hs,[doc(8)]),null);
 hs=base();assert.equal(plan(a,hs,[{...doc(8),'状態コード':'WRITER_IN_PROGRESS'}]),null);
 assert.equal(plan(a,base(),[],hid(500),[{ArticleID:'A8','記事URL':a['記事URL']}]),null);
 assert.equal(plan(a,base(),[],hid(500),[],[{meta:{article_id:'A8'}}]),null);
 assert.equal(plan(a,base(),[],hid(500),[],[],{X:{article_id:'A8',admin_special_monitor_confirmed:true}}),null);
 assert.equal(plan(a,base(),[],hid(500),[],[],{},[a,{...a}]),null);
});
t('既存の再診予定が不明・履歴計画破損の場合は整理しない',()=>{
 const a=article(9),hs=pair(9),d=doc(9,{workflow_handoff:{next_action:'MONITOR'}});assert.equal(plan(a,hs,[d]),null);
 hs[0]['改善計画JSON']='{';hs[1]['改善計画JSON']='{';assert.equal(plan(a,hs),null);
});
t('対象13件と同じ匿名化構成の日次処理：9件終了、3件再診、1件観察へ復帰',()=>{
 const as=Array.from({length:13},(_,i)=>article(i+1)),hs=[],ds=[];
 // 5 old non-Doctor pairs, 2 ordinary old Doctor pairs, 2 explicit old Doctor follow-ups.
 for(let n=1;n<=9;n++){
  hs.push(...pair(n));
  if(n===6||n===7)ds.push(doc(n));
  if(n===8)ds.push(doc(n,{next_review:{review_after_days:60,review_trigger:'60日後の再診'}},'2026-08-27','2026-10-26'));
  if(n===9)ds.push(doc(n,{next_review:{recommended_review_date:'2026-10-26',review_trigger:'SCHEDULED_FOLLOW_UP'}},'2026-08-27','2026-10-26'));
 }
 for(let n=10;n<=13;n++){
  hs.push(...pair(n,{life:'SUPERSEDED'}),modern(n,n===12?'2026-11-13':n===13?'2026-11-18':'2026-10-25',n>=12?'ACTIVE':'REVIEW_REQUIRED'));
  if(n<=11)ds.push(doc(n,{},'2026-10-25','2026-11-22'));
  if(n===12){const d=doc(n,{workflow_handoff:{next_action:'MERGE'},reexamination:{review_after_days:28,trigger:'公開確認後',observe:['検索流入']}},'2026-11-12','2026-12-11');d['Writer結果JSON']='';d['Merge結果JSON']=JSON.stringify({envelope:{contract_name:'SIMS_MERGE_TREATMENT_RESULT_V1',correlation_id:d.CaseID},payload:{case_id:d.CaseID}});ds.push(d);}
  if(n===13)ds.push(doc(n,{reexamination:{review_after_days:42,review_date:'2026-12-30'}},'2026-11-18','2026-12-30'));
 }
 const heads=[...new Set(['最終総括','最終改善提案',...hs.flatMap(x=>Object.keys(x).filter(k=>k!=='_rowNumber'))])],hm=Object.fromEntries(heads.map((x,i)=>[x,i+1]));
 const sh={getRange:(row,col)=>({setValue:v=>{hs.find(x=>x._rowNumber===row)[heads[col-1]]=v}})};
 const sheets=vm.runInContext('SBM_SHEETS',c);c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:()=>sh})};
 c.sbmRowsAsObjects_=name=>name===sheets.ARTICLE_DB?as.map(x=>({...x})):name===sheets.FEEDBACK_HISTORY?hs.map(x=>({...x})):name===sheets.DOCTOR_CASES?ds:[];
 c.sbmHeaderMap_=()=>hm;c.sbmRowRecord_=(_,row)=>hs.find(x=>x._rowNumber===row);c.sbmDoctorWorkflowResumeIndex_=()=>({meta:{}});c.sbmFindAllNormalImprovementWorkflows_=()=>[];c.sbmLog_=()=>{};
 let seq=0;c.PropertiesService={getDocumentProperties:()=>({getProperty:()=>String(seq),setProperty:(_,v)=>seq=Number(v)})};
 c.sbmSetArticleWorkStateByIdentity_=(id,url,state,reason)=>{let x=as.find(x=>x.ArticleID===id&&x['記事URL']===url);if(!x)return false;x['作業状態']=state;x['作業理由']=reason;return true};
 const first=c.sbmRc49RepairLegacyHistoryLinks_(now);assert.equal(first.archived,13);assert.equal(first.linked,9);
 const second=c.sbmRc48ReconcileReviewQueues_(now);assert.equal(second.closed,9);assert.equal(second.monitored,1);
 assert.equal(as.filter(x=>x['作業状態']==='🔄 再診処置').length,3);
 c.sbmLatestDoctorCaseForArticle_=id=>ds.find(x=>x['記事ID']===id)||{};
 const queue=c.sbmObservationEndedTodayCandidates_({articleRows:as,histories:hs,reviewToday:today});assert.deepEqual(Array.from(queue,x=>x.articleId),['A8','A9','A12']);
 assert.equal(c.sbmRc49RepairLegacyHistoryLinks_(now).archived,0);assert.equal(c.sbmRc48ReconcileReviewQueues_(now).changed,0);
 assert.equal(c.sbmSpecialDiagnosisConflict_(as[0],hs,ds,[],false),'');
});
console.log(count+' RC49 focused tests passed');
