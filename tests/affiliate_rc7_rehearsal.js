const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('apps-script/Code.gs','utf8');new vm.Script(source);
const ctx=vm.createContext({});vm.runInContext(source.slice(source.indexOf('function sbmAffiliateValidateDraft_')),ctx);
const raw=fs.readFileSync(process.argv[2],'utf8');
const r=ctx.sbmAffiliateRehearseV1_(raw,'関連説明','架空確認','2026-12-17');assert.equal(r.state,'PUBLISHED');assert.equal(r.test_only,true);assert.equal(r.measurement.days,28);
assert.throws(()=>ctx.sbmAffiliateRehearseV1_(raw,'関連説明','架空確認','2026-02-30'));
assert.throws(()=>ctx.sbmAffiliateRehearseV1_(raw,'','架空確認','2026-12-17'));
const v=JSON.parse(raw);v.test_only=false;assert.throws(()=>ctx.sbmAffiliateRehearseV1_(JSON.stringify(v),'関連説明','架空確認','2026-12-17'));
console.log('6 assertions passed; full Code.gs parsed');
