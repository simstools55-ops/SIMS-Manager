const assert=require('assert'),fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const cache=new Map(),calls=[];const c={Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(_,s)=>crypto.createHash('sha256').update(s).digest(),base64EncodeWebSafe:b=>b.toString('base64url'),formatDate:()=> '2026-12-11'},CacheService:{getDocumentCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})}};
vm.createContext(c);vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
c.sbmSearchConsoleApiRequest_=(p,b)=>{calls.push([p,b]);if(b.dataState==='all')return {rows:[{keys:['2026-12-10']}]};return {responseAggregationType:'byPage',rows:[{keys:[b.startDate],clicks:1,impressions:10,position:5}]};};
const url='https://example.com/a',body={startDate:'2026-11-01',endDate:'2026-11-07',dimensions:['date'],rowLimit:25000,dimensionFilterGroups:[{filters:[{dimension:'page',operator:'equals',expression:url}]}]};
assert.equal(c.sbmV972SharedDoctorRequest_('p',body).rows.length,1);assert.equal(calls.length,2);
let store=c.sbmV972Cache_('p',url,'2026-11-08',null);calls.length=0;assert(c.sbmV972EnsureRange_(store,body).ok);assert.equal(calls.length,0);assert.equal(store.days['2026-11-02'],null);
for(const [p,u] of [['other',url],['p',url+'/']]){calls.length=0;assert(c.sbmV972EnsureRange_(c.sbmV972Cache_(p,u,'2026-11-08',null),body).ok);assert.equal(calls.length,1);}
cache.clear();calls.length=0;assert(c.sbmV972EnsureRange_(c.sbmV972Cache_('p',url,'2026-11-08',null),body).ok);assert.equal(calls.length,1);
calls.length=0;c.sbmV972SharedDoctorRequest_('p',{...body,dimensions:['query']});assert.equal(calls.length,1);assert.equal(calls[0][1].dimensions[0],'query');
console.log('shared cache isolation, eviction, query bypass passed');

for(const bad of [{...body,startDate:"2026-11-99"},{...body,startDate:"2026-11-08"},{...body,dimensionFilterGroups:[{...body.dimensionFilterGroups[0],groupType:"or"}]}]){calls.length=0;c.sbmV972SharedDoctorRequest_("p",bad);assert.equal(calls.length,1);assert.equal(calls[0][1],bad);}
console.log("invalid date and group bypass passed");
