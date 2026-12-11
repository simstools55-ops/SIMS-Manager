const assert=require('assert'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const day='2026-12-11',p={review_date:'2027-01-15',case_id:'C1'};
for(const flag of [true,false]){const x=c.sbmV972DoctorRegistrationPlan_(p,flag,day);assert.equal(x.measurement_v972.anchor.mode,flag?'EFFECT_MEASUREMENT':'OBSERVATION_ONLY');assert.equal(x.review_date,p.review_date);assert.equal(x.measurement_v972.anchor.day,day);assert.equal(p.measurement_v972,undefined);}
for(const r of ['Creator Direct','Doctor再診→経過観察','Doctor診断→経過観察'])assert(c.sbmV972ObservationRoute_({'改善経路':r}));
assert(!c.sbmV972ObservationRoute_({'改善経路':'aDoctor→aWriter'}));
console.log('observation registration tests passed');
