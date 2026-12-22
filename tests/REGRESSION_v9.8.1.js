// Node-only isolated regression: run with node tests/REGRESSION_v9.8.1.js
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'../apps-script/Code.gs'),'utf8');
function extract(name,next){let a=src.indexOf('function '+name+'(');assert(a>=0,name);let brace=src.indexOf('{',a),depth=0;for(let i=brace;i<src.length;i++){if(src[i]==='{')depth++;if(src[i]==='}'&&!--depth)return src.slice(a,i+1);}throw Error(name);}
const sandbox={sbmV972IsoDay_:(x)=>x};vm.createContext(sandbox);
vm.runInContext(['sbmV981ReviewDecision_','sbmV981HistoryMetrics_','sbmV972ReadPlan_','sbmV972Metrics_'].map(extract).join('\n'),sandbox);
const d=sandbox.sbmV981ReviewDecision_;
const cases=[
 ['reservation',null,true,true],
 ['missing',null,false,false],
 ['tiny percentage', {beforeClicks:2,currentClicks:0,beforeImp:40,currentImp:15},false,false],
 ['material clicks',{beforeClicks:100,currentClicks:65,beforeImp:1000,currentImp:900},false,true],
 ['material impressions',{beforeClicks:5,currentClicks:4,beforeImp:2000,currentImp:1100},false,true],
 ['stable',{beforeClicks:100,currentClicks:99,beforeImp:1000,currentImp:950},false,false],
 ['large absolute small percentage',{beforeClicks:1000,currentClicks:900,beforeImp:10000,currentImp:9500},false,false],
 ['zero baseline',{beforeClicks:0,currentClicks:0,beforeImp:0,currentImp:0},false,false],
];
for(const [name,m,r,expected] of cases){assert.strictEqual(d(m,r).review,expected,name);}
const plan={measurement_v972:{version:2,anchor:{ok:true,day:'2026-11-01',mode:'EFFECT_MEASUREMENT'},measurements:{'4':{comparison:{ok:true,before:{clicks:100,impressions:1000,ctr:0.1,position:5},after:{clicks:65,impressions:900,ctr:0.07,position:6},clickDelta:-35,impressionDelta:-100}}}}};
assert.strictEqual(d(sandbox.sbmV981HistoryMetrics_({'改善計画JSON':JSON.stringify(plan)}),false).review,true,'saved comparable 28-day window');
assert.strictEqual(sandbox.sbmV981HistoryMetrics_({'改善計画JSON':'{}'}),null,'legacy data cannot masquerade as comparable');
assert(src.includes("if(!options.viewOnly&&reserved972&&reviewDay972<=today972)"),'legacy automatic review removed');
assert(src.includes('const SBM_VERSION = \'9.8.1\''),'version');
console.log('PASS: 11 regression checks (8 decision cases, comparable window, legacy hold, reservation gate/version)');
