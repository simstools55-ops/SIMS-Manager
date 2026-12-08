const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c={console};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/apps-script/Code.gs','utf8'),c);
const article={ArticleID:'A1','記事URL':'https://a/','記事タイトル':'A'};
let history, saved, built, starter=false, writes=0;
c.sbmFindArticleDbByIdentity_=()=>article;c.sbmDoctorFindHistoryByIdForSelectedEffect_=()=>history;c.sbmObservationEndedTodayCandidates_=()=>[];c.sbmIsADoctorEnabled_=()=>!starter;c.sbmOpenImprovementNaviFromArticleDetail=()=>{writes++};c.sbmDoctorAssertSafeToExport_=()=>{};c.sbmDoctorBuildSingleCaseRequest_=x=>{built=x;return {request:{request_id:'R'},case_id:'C',improvement_context:{}}};c.sbmHistoryMeasurementState_=()=>({complete:true});c.sbmDoctorValidateSingleCaseRequest_=()=>({valid:true});c.sbmDoctorRememberLastRequest_=()=>{};c.sbmDoctorUpsertCaseFromRequest_=()=>{};c.sbmDoctorWorkflowSaveRequest_=(p,x)=>{saved=x};c.sbmSetArticleWorkStateByIdentity_=()=>{writes++};c.sbmDoctorBuildCopyDialogHtml_=()=>'';
function run(h,t={articleId:'A1',url:'https://a/',historyId:'H1'}){history=h;built=null;saved=null;writes=0;return c.sbmProcessEffectAfterObservationFromToday_(t)}
let n=0;function test(name,f){f();n++;console.log('PASS '+name)}
for(const [name,h] of [['wrong ID',{ArticleID:'A2','記事URL':'https://a/','改善履歴ID':'H1'}],['wrong URL',{ArticleID:'A1','記事URL':'https://b/','改善履歴ID':'H1'}],['unidentified',{'改善履歴ID':'H1'}],['missing',null]])test(name,()=>{assert(run(h).ok);assert.equal(Object.keys(built.history).length,0);assert.equal(saved.history_id,'');assert.equal(built.effect['改善履歴ID'],'');assert.equal(writes,1)});
test('matching history retained',()=>{let h={ArticleID:'A1','記事URL':'https://a/','改善履歴ID':'H1'};run(h);assert.equal(built.history,h);assert.equal(saved.history_id,'H1')});
test('wrong target ID rejected',()=>{assert.throws(()=>run(null,{articleId:'A2',url:'https://a/'}));assert.equal(writes,0)});
test('wrong target URL rejected',()=>{assert.throws(()=>run(null,{articleId:'A1',url:'https://b/'}));assert.equal(writes,0)});
test('Starter navigation',()=>{starter=true;assert(run({ArticleID:'A2'}).ok);assert.equal(built,null);assert.equal(writes,1);starter=false});
console.log(n+' PASS');
