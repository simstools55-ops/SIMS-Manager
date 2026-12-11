const assert=require('assert'),fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const e={improvement_registered_day:'2026-12-08',completed_at:'2026-12-01',today:'2026-12-08',confirmed:true};
const a=c.sbmV972Anchor_('WRITER',e);assert.equal(a.day,'2026-12-08');assert.equal(c.sbmV972Anchor_('MERGE',e).day,a.day);
for(const x of [{completed_at:'2026-12-01',today:e.today,confirmed:true},{...e,confirmed:false},{...e,improvement_registered_day:'2026-12-09'},{...e,improvement_registered_day:'2026-02-30'}])assert.equal(c.sbmV972Anchor_('WRITER',x).ok,false);
assert.equal(c.sbmV972Anchor_('USER_ACTION',{...e,action_registered_day:'2026-12-07'}).day,'2026-12-07');
assert.equal(c.sbmV972Anchor_('OBSERVATION',{...e,diagnosis_registered_day:e.today}).mode,'OBSERVATION_ONLY');
assert.equal(c.sbmV972Anchor_('REVIEW',{confirmed:true,review_target_day:'2027-01-15'}).mode,'SCHEDULE_ONLY');
const p=c.sbmV972PlanWithAnchor_({review_date:'2027-01-15'},a);assert.equal(p.review_date,'2027-01-15');assert(c.sbmV972ReadPlan_(JSON.stringify(p)).ok);assert.equal(c.sbmV972ReadPlan_('{}').reason,'LEGACY_UNVERIFIED');assert.throws(()=>c.sbmV972PlanWithAnchor_(p,{...a,day:'2026-12-06'}));assert.equal(JSON.stringify(c.sbmV972PlanWithAnchor_(p,a)),JSON.stringify(p));console.log('anchor tests passed');
