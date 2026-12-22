const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8');
const aid=n=>'A'+String(n).padStart(6,'0'),url=n=>'https://example.com/article-'+n;
const rows=[1,8,30,31,45].map(n=>({ArticleID:aid(n),'記事URL':url(n),'記事タイトル':'Article '+n,'作業状態':n===8||n===30?'👀 モニター中':'未着手','再評価予定日':'2027/02/10'}));
const hm={'記事ID':1,'記事URL':2,'Merge依頼JSON':3,'状態コード':4,'状態':5,'更新日時':6,'Doctor結果JSON':7};
const source={article:{article_id:aid(45),url:url(45)}},n={caseId:'CASE-20261223-A000045-001',allowed:['merge_pair'],blocked:['reference_only']};
const doctor={format:'SIMS_DOCTOR_CASE_RESULT_V2',article_id:aid(45),article_url:url(45),treatment_plan:{strategy:'MERGE',merge_target:{source_article_id:aid(45),source_url:url(45),primary_article_id:aid(1),primary_url:url(1)},do_not:['Do not change '+aid(8),'Do not change '+aid(30)]},internal_link_recommendations:[{article_id:aid(31),url:url(31)}]};
const refs=[aid(8),aid(30),aid(31)],pair=[aid(1),aid(45)];
const clone=x=>JSON.parse(JSON.stringify(x));
function setup(code=src){
 const c={console,Utilities:{formatDate:()=> '20261223-073013',getUuid:()=> 'fixture-00000000'}};
 vm.createContext(c);vm.runInContext(code,c);
 const records=clone(rows),writes=[],caseWrites=[],evidenceCalls=[];
 const rec={hm,values:[aid(45),url(45),'','MERGE_REQUEST_READY','','',JSON.stringify(doctor)],row:2,sheet:{getRange:()=>({setValues:v=>caseWrites.push(clone(v))})}};
 c.sbmRowsAsObjects_=()=>records;
 c.sbmDoctorFindArticleByIdOrUrl_=(id,u)=>records.find(r=>(id&&id===r.ArticleID)||(u&&u===r['記事URL']))||null;
 c.sbmDoctorBuildMergeArticleEvidence_=(a)=>{evidenceCalls.push(a.ArticleID);return {article:{article_id:a.ArticleID,url:a['記事URL'],title:a['記事タイトル']},source_content:'demo',evidence_package:{}}};
 c.sbmDoctorIso_=()=> '2026-12-23T07:30:13+09:00';
 c.sbmNowText_=()=> '2026/12/23 07:30:13';
 c.sbmDoctorFindCaseRow_=()=>rec;
 c.sbmDoctorWorkflowReadMeta_=()=>({});
 c.sbmSpecialDiagnosisPendingMonitorMeta_=()=>false;
 c.sbmSetArticleWorkStateByIdentity_=(id,u,state)=>{const art=c.sbmDoctorFindArticleByIdOrUrl_(id,u);assert(art);writes.push(id);art['作業状態']=state;return true;};
 return {c,rec,records,writes,caseWrites,evidenceCalls,build:(d=doctor)=>c.sbmDoctorBuildMergeTreatmentRequest_(source,d,n),save:req=>c.sbmDoctorSaveGeneratedMergeRequest_(n.caseId,req)};
}
let count=0;function test(name,f){f();console.log('PASS '+(++count)+' '+name);}
function targetIds(req){return Array.from(req.payload.target_articles,a=>a.article_id);}
function assertProtected(s){for(const id of refs){assert.deepEqual(s.records.find(r=>r.ArticleID===id),rows.find(r=>r.ArticleID===id));assert(!s.writes.includes(id));}}
test('実例の匿名化再現：RC46は5件を誤って対象・改善中、RC47は2件だけ',()=>{
 const before=path.join(__dirname,'../../repo_rc46/apps-script/Code.gs');
 if(fs.existsSync(before)){const old=setup(fs.readFileSync(before,'utf8'));const req=old.build();assert.equal(req.payload.target_articles.length,5);old.save(req);for(const id of refs)assert(old.writes.includes(id));}
 const s=setup(),req=s.build();assert.deepEqual(targetIds(req),pair);assert.deepEqual(s.evidenceCalls,pair);assert.equal(req.payload.primary_article_candidate.article_id,aid(1));assert.equal(req.payload.target_articles[1].role,'MERGE_SOURCE');assert.equal(req.payload.merge_plan.source_article_id,aid(45));assert.deepEqual(clone(req.payload.evidence.doctor_result),doctor);s.save(req);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('旧5件入りの保存依頼でも明示された実対象だけ状態を変更',()=>{
 const s=setup(),req=s.build();req.payload.merge_plan=null;req.payload.target_articles=rows.map(r=>({article_id:r.ArticleID,url:r['記事URL'],role:'MERGE_SOURCE'}));s.save(req);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('依頼に明示ペアがある場合も混入した参照記事の書込を防ぐ',()=>{
 const s=setup(),req=s.build();req.payload.target_articles.push({article_id:aid(8),url:url(8),role:'MERGE_SOURCE'});s.save(req);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('文章からだけ推測した旧形式は依頼を維持、症例記事以外を更新しない',()=>{
 const s=setup(),d=clone(doctor);delete d.treatment_plan.merge_target;d.reason=aid(45)+' → '+aid(1);const req=s.build(d);assert.equal(req.payload.merge_plan,null);assert.equal(targetIds(req).length,5);s.save(req);assert.deepEqual(s.writes,[aid(45)]);assertProtected(s);
});
test('不完全なmerge_targetは明示ペアとして扱わない',()=>{
 const s=setup(),d=clone(doctor);delete d.treatment_plan.merge_target.primary_article_id;delete d.treatment_plan.merge_target.primary_url;d.reason=aid(45)+' → '+aid(1);const req=s.build(d);s.save(req);assert.deepEqual(s.writes,[aid(45)]);assertProtected(s);
});
test('ID・URL不一致、自己統合、存在しない記事は依頼を拒否',()=>{
 for(const bad of [{source_url:url(8)},{source_article_id:aid(1),source_url:url(1)},{source_article_id:aid(999),source_url:url(999)}]){
  const s=setup(),d=clone(doctor);Object.assign(d.treatment_plan.merge_target,bad);assert.throws(()=>s.build(d));assert.equal(s.writes.length,0);assert.equal(s.caseWrites.length,0);
 }
});
test('URLのみの明示ペアでも記事管理で解決される',()=>{
 const s=setup(),d=clone(doctor);delete d.treatment_plan.merge_target.source_article_id;delete d.treatment_plan.merge_target.primary_article_id;const req=s.build(d);assert.deepEqual(targetIds(req),pair);s.save(req);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('既存merge_planを優先、連続統合の現在Stepのみ更新',()=>{
 const s=setup(),d=clone(doctor);d.merge_plan={target_article:{article_id:aid(1),article_url:url(1)},source_article:{article_id:aid(30),article_url:url(30)}};d.multi_merge={format:'SIMS_MULTI_MERGE_WORKFLOW_V1',current_step:2};const req=s.build(d);assert.deepEqual(targetIds(req),[aid(1),aid(30)]);s.save(req);assert.deepEqual(s.writes,[aid(1),aid(30)]);assert.equal(s.records[1]['作業状態'],'👀 モニター中');assert.equal(s.records[3]['作業状態'],'未着手');
});
test('利用者が選択した2記事のWriter統合引継ぎも維持',()=>{
 const s=setup(),d={format:'SIMS_WRITER_FOLLOW_UP_REFERRAL_V1',article_id:aid(1),target_articles:[{article_id:aid(1),url:url(1)},{article_id:aid(45),url:url(45)}],source_feedback:{note:'reference '+aid(8)}};const req=s.build(d);assert.deepEqual(targetIds(req),pair);s.save(req);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('モニター中特別診断の既存保護を維持',()=>{
 const s=setup();s.c.sbmSpecialDiagnosisPendingMonitorMeta_=()=>true;s.records[4]['作業状態']='👀 モニター中';s.save(s.build());assert.deepEqual(s.writes,[aid(1)]);assert.equal(s.records[4]['作業状態'],'👀 モニター中');assertProtected(s);
});
test('旧依頼の再開表示は明示ペアを優先（通常保存・要約保存）',()=>{
 const s=setup(),req=s.build();req.payload.merge_plan=null;req.payload.target_articles=rows.map(r=>({article_id:r.ArticleID,url:r['記事URL'],role:'MERGE_SOURCE'}));
 for(const saved of [req,{contract_name:'SIMS_MERGE_TREATMENT_REQUEST_V1',note:'長文要約'}]){s.rec.values[2]=JSON.stringify(saved);const result=s.c.sbmDoctorResumeMergeRoleInfo_(s.rec.values,hm);assert.equal(result.primary.articleId,aid(1));assert.deepEqual(Array.from(result.absorbed,a=>a.articleId),[aid(45)]);}
 assert.equal(s.writes.length,0);
});
test('長文依頼の要約保存・ケース進捗を維持し、参照状態保護',()=>{
 const s=setup(),req=s.build();req.payload.evidence.extra='x'.repeat(50000);s.save(req);const compact=JSON.parse(s.rec.values[2]);assert.equal(compact.contract_name,'SIMS_MERGE_TREATMENT_REQUEST_V1');assert(compact.note);assert.equal(s.rec.values[3],'MERGE_IN_PROGRESS');assert.equal(s.caseWrites.length,1);assert.deepEqual(s.writes,pair);assertProtected(s);
});
test('正常なaMerge結果から復元する完了対象は統合先・吸収記事のみ',()=>{
 const s=setup();const result={envelope:{contract_name:'SIMS_MERGE_TREATMENT_RESULT_V1'},payload:{case_id:n.caseId,merge_decision:{primary_article_id:aid(1),primary_article_url:url(1),absorbed_article_ids:[aid(45)],absorbed_article_urls:[url(45)],reference_only_article_ids:refs},merge_plan:{source_article_id:aid(45),source_article_url:url(45)},merged_article:{article_id:aid(1),article_url:url(1),absorbed_from_article_ids:[aid(45)]}}};
 const ctx=s.c.sbmDoctorMergeCompletionContext_(s.c.sbmDoctorNormalizeMergeResult_(result));assert.equal(ctx.primary.articleId,aid(1));assert.deepEqual(Array.from(ctx.absorbed,a=>a.articleId),[aid(45)]);assertProtected(s);
});
test('Doctor結果が壊れた旧案件でも既存の保存済み役割表示を失わない',()=>{
 const s=setup(),req=s.build();req.payload.merge_plan=null;s.rec.values[2]=JSON.stringify(req);s.rec.values[6]='invalid json';const out=s.c.sbmDoctorResumeMergeRoleInfo_(s.rec.values,hm);assert.equal(out.primary.articleId,aid(1));assert.deepEqual(Array.from(out.absorbed,a=>a.articleId),[aid(45)]);assertProtected(s);
});
console.log(count+' RC47 focused tests passed (GAS I/O mocked)');
