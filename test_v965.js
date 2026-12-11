const fs=require('fs'),vm=require('vm'),assert=require('assert');const c={console};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/apps-script/Code.gs','utf8'),c);
const stable={beforeImp:100,currentImp:98,beforeClicks:10,currentClicks:10};let n=0;function t(name,fn){fn();n++;console.log('PASS '+name)}
for(const [j,want] of [['大きく改善','改善完了'],['改善','改善完了'],['改善傾向','現状維持で完了'],['変化小','現状維持で完了'],['データ不足','現状維持で完了'],['見直し候補','再改善必要'],['元に戻す検討','再改善必要'],['測定待ち','経過観察中']])t(j,()=>assert.equal(c.sbmV965NewFinalOutcome_(j,true,stable),want));
t('incomplete',()=>assert.equal(c.sbmV965NewFinalOutcome_('変化小',false,stable),'経過観察中'));
t('impression drop',()=>assert.equal(c.sbmV965NewFinalOutcome_('データ不足',true,{...stable,beforeImp:40,currentImp:10}),'再改善必要'));
t('click drop',()=>assert.equal(c.sbmV965NewFinalOutcome_('変化小',true,{...stable,currentClicks:4}),'再改善必要'));
t('missing metrics',()=>assert.equal(c.sbmV965NewFinalOutcome_('変化小',true,{}),'再改善必要'));
t('legacy unchanged',()=>assert.equal(c.sbmV965StoredOutcome_('再改善必要','変化小',true),'再改善必要'));
t('new stored closure',()=>assert.equal(c.sbmV965StoredOutcome_('現状維持で完了','変化小',true),'現状維持で完了'));
t('lifecycle',()=>assert.equal(c.sbmMonitoringLifecycleFromHistory_({'最終判定':'現状維持で完了'}),'COMPLETED'));
let writes={};const cols=['4回目測定日時','4週','4回目SIMS寸評','状態','最終判定','モニター状態','最終総括','最終改善提案'];const hm=Object.fromEntries(cols.map((x,i)=>[x,i+1]));const sheet={getRange:(r,k)=>({setValue:v=>{writes[cols[k-1]]=v;return {setNumberFormat(){}}},setNumberFormat(){}})};c.sbmHistoryMeasurementState_=()=>({count:3,target:4,complete:false});let perf;c.sbmRecordTreatmentPerformance_=(h)=>{perf=h['最終判定']};
t('final measurement writes consistent history and performance',()=>{let h={'改善履歴ID':'H1'};let r=c.sbmRecordWeeklyMeasurement_(h,'変化小',new Date(),{...stable,ctrDelta:0,posDelta:0,clickDelta:0,impDelta:-2},{sheet,headerMap:hm,rowByHistoryId:{H1:2}});assert.equal(r.finalOutcome,'現状維持で完了');assert.equal(writes['最終判定'],r.finalOutcome);assert.equal(writes['モニター状態'],'COMPLETED');assert.equal(writes['4週'],'変化小');assert.equal(perf,r.finalOutcome)});
t('article completion reason',()=>{let args;c.sbmSetArticleWorkStateByIdentity_=(...a)=>{args=a;return true};c.sbmMarkArticleMeasurementComplete_('A1','現状維持で完了');assert.equal(args[2],'✔️ 完了');assert.equal(args[3],'経過観察終了・追加処置不要');assert.equal(args[4].reviewAfterDays,90)});console.log(n+' PASS');
