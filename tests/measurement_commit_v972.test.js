const fs=require('fs'),vm=require('vm'),assert=require('assert');
const s=fs.readFileSync(__dirname+'/../apps-script/Code.gs','utf8');
const fn=s.slice(s.indexOf('function sbmRecordWeeklyMeasurement_('),s.indexOf('\n\nfunction sbmOpenSelectedArticleHistory'));
const heads=['改善履歴ID','1回目測定日時','1週','1回目SIMS寸評','状態','最終判定','モニター状態'];
const hm=Object.fromEntries(heads.map((x,i)=>[x,i+1]));let row=['H1','','測定待ち','','モニター中','','ACTIVE'],writes=0,fail=true;
const sh={getLastColumn:()=>row.length,getRange:()=>({getValues:()=>[row.slice()],setValues:([r])=>{if(fail)throw Error('interrupted');row=r.slice();writes++;}})};
const ctx={sbmV972ReadPlan_:()=>({ok:true,measurement:{anchor:{mode:'EFFECT_MEASUREMENT'}}}),sbmHistoryMeasurementState_:h=>({count:h['1回目測定日時']?1:0,target:4,complete:false}),sbmBuildWeeklyObservation_:()=> '寸評'};vm.createContext(ctx);vm.runInContext(fn,ctx);
const h={'改善履歴ID':'H1'}, c={sheet:sh,headerMap:hm,rowByHistoryId:{H1:2}};
assert.throws(()=>ctx.sbmRecordWeeklyMeasurement_(h,'改善',new Date(),{},c));assert.equal(row[1],'');fail=false;assert(ctx.sbmRecordWeeklyMeasurement_(h,'改善',new Date(),{},c).recorded);assert.equal(writes,1);assert.equal(row[2],'改善');assert.equal(row[3],'寸評');assert.equal(ctx.sbmRecordWeeklyMeasurement_(h,'改善',new Date(),{},c).reason,'stale_measurement_state');assert.equal(writes,1);console.log('measurement commit interruption and stale retry mock passed');
