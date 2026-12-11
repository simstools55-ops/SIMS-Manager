const assert=require('assert'),fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const day='2026-11-01', anchor=c.sbmV972Anchor_('WRITER',{improvement_registered_day:day,today:day,confirmed:true});
const plan=c.sbmV972PlanWithAnchor_({},anchor),w=c.sbmV972Windows_(day,4);
plan.measurement_v972.measurements['4']={windows:w,comparison:c.sbmV972Compare_(c.sbmV972Aggregate_([{clicks:10,impressions:100,position:8}]),c.sbmV972Aggregate_([{clicks:20,impressions:100,position:6}]))};
const h={'改善履歴ID':'H1','改善計画JSON':JSON.stringify(plan),'4回目測定日時':'2026-12-04'};
const i={improvement_history_id:'H1',before:{clicks:999},current:{clicks:999}};
assert(c.sbmV972DoctorWindow_(i,[h]).comparison_period_valid);assert.equal(i.before.clicks,10);assert.equal(i.current.clicks,20);assert.equal(i.changes.position_change,-2);assert.equal(i.improvement_date,day);
for(const rows of [[],[h,h],[{...h,'4回目測定日時':''}],[{...h,'改善計画JSON':'{}'}]]){const x={improvement_history_id:'H1',before:{clicks:999}};assert(!c.sbmV972DoctorWindow_(x,rows).comparison_period_valid);assert.equal(x.before.clicks,999);}
plan.measurement_v972.measurements['4'].comparison.after.ctr=0.99;assert(!c.sbmV972DoctorWindow_({improvement_history_id:'H1'},[{...h,'改善計画JSON':JSON.stringify(plan)}]).comparison_period_valid);
console.log('doctor comparison tests passed');
