const assert=require('assert'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({sbmV967ExplicitReviewDay_:d=>d.explicit||''});vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
c.sbmV967ExplicitReviewDay_=d=>d.explicit||'';
const h={'改善履歴ID':'H1','改善日':'2026-11-13','改善経路':'aDoctor→aWriter'},d={'改善履歴ID':'H1',explicit:'20270115'};
assert.equal(c.sbmV972LinkedReviewDay_(h,d),'20270115');assert.equal(c.sbmV972LinkedReviewDay_(h,{...d,'改善履歴ID':'H2'}),'');assert.equal(c.sbmV972LinkedReviewDay_({...h,'改善経路':'Creator Direct'},d),'');
const p={reason:'LEGACY_UNVERIFIED'},s={target:4};assert(!c.sbmV972LegacyReviewDue_(p,h,s,'20261210'));assert(c.sbmV972LegacyReviewDue_(p,h,s,'20261211'));assert(!c.sbmV972LegacyReviewDue_(p,{...h,'改善日':''},s,'20261211'));assert(!c.sbmV972LegacyReviewDue_({reason:'INVALID_MEASUREMENT_PLAN'},h,s,'20261211'));assert(!c.sbmV972LegacyReviewDue_(p,{...h,'改善経路':'Creator Direct'},s,'20261211'));console.log('reservation tests passed');
