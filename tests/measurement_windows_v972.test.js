const assert=require('assert'),fs=require('fs'),vm=require('vm');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const ctx={Date,Number,String,Array};vm.createContext(ctx);vm.runInContext(code,ctx);
for(const [week,startBefore,endBefore,startAfter,endAfter] of [[1,'2026-11-06','2026-11-12','2026-11-14','2026-11-20'],[2,'2026-10-30','2026-11-12','2026-11-14','2026-11-27'],[3,'2026-10-23','2026-11-12','2026-11-14','2026-12-04'],[4,'2026-10-16','2026-11-12','2026-11-14','2026-12-11']]){
 const w=ctx.sbmV972Windows_('2026-11-13',week);assert(w.ok);assert.equal(w.before.startDate,startBefore);assert.equal(w.before.endDate,endBefore);assert.equal(w.after.startDate,startAfter);assert.equal(w.after.endDate,endAfter);
}
assert.equal(ctx.sbmV972Windows_('',1).ok,false);
assert.equal(ctx.sbmV972Windows_('2026-02-30',1).ok,false);
assert.equal(ctx.sbmV972Aggregate_(null).reason,'FETCH_FAILED');
assert.equal(ctx.sbmV972Aggregate_([]).zero,true);
assert.equal(ctx.sbmV972Aggregate_([{clicks:2,impressions:10,position:4},{clicks:1,impressions:20,position:7}]).position,6);
assert.equal(ctx.sbmV972Compare_({ok:false},{ok:true}).ok,false);
console.log('v9.7.2 window engine: 11 assertions/groups passed');
