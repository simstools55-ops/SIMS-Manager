const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const heads=['改善履歴ID','改善計画JSON','状態','最終判定','モニター状態','観察予定回数','最終総括','最終改善提案','追加測定JSON'];
for(let n=1;n<=4;n++)heads.push(n+'回目測定日時',n+'週',n+'回目SIMS寸評');
const hm=Object.fromEntries(heads.map((h,i)=>[h,i+1]));
c.sbmRecordTreatmentPerformance_=()=>{};
const plan=JSON.stringify({measurement_v972:{version:2,anchor:{ok:true,version:2,kind:'WRITER',day:'2026-11-09',source:'improvement_registered_day',mode:'EFFECT_MEASUREMENT'},measurements:{}}});
function run(negative){let row=heads.map(h=>({'改善履歴ID':'H1','改善計画JSON':plan,'観察予定回数':4,'状態':'モニター中','モニター状態':'ACTIVE'}[h]??'')),writes=0;
const sh={getLastColumn:()=>row.length,getRange:()=>({getValues:()=>[row.slice()],setValues:([r])=>{row=r.slice();writes++;}})};
const ctx={sheet:sh,headerMap:hm,rowByHistoryId:{H1:2}}, read=()=>Object.fromEntries(heads.map((h,i)=>[h,row[i]]));
for(let n=1;n<=4;n++){const h=read(), m=negative?{beforeClicks:20,currentClicks:2,beforeImp:200,currentImp:60,ctrDelta:-.06,posDelta:-4,clickDelta:-18,impDelta:-140}:{beforeClicks:1,currentClicks:7,beforeImp:548,currentImp:323,ctrDelta:7/323-1/548,posDelta:6.9124-8.5077,clickDelta:6,impDelta:-225};const j=c.sbmJudgeEffectV2_(m.ctrDelta,m.posDelta,m.clickDelta,m.impDelta,n*7,m.beforeClicks,m.beforeImp,m.currentImp);const r=c.sbmRecordWeeklyMeasurement_(h,j,new Date(),m,ctx);assert(r.recorded);assert.equal(r.count,n);assert.equal(r.complete,n===4);assert.equal(c.sbmRecordWeeklyMeasurement_(h,j,new Date(),m,ctx).recorded,false);assert.equal(writes,n);console.log(n,j,r.finalOutcome);}
assert.equal(read()['モニター状態'],negative?'REVIEW_REQUIRED':'COMPLETED');assert.equal(read()['最終判定'],negative?'再改善必要':'改善完了');assert.equal(c.sbmRecordWeeklyMeasurement_(read(),'改善',new Date(),{},ctx).recorded,false);assert.equal(writes,4);}
run(false);run(true);console.log('final outcome and sequential commit mock PASS');
