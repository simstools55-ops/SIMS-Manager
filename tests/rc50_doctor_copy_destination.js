const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('apps-script/Code.gs','utf8');
const server=vm.createContext({console});vm.runInContext(source,server);
const html=server.sbmDoctorBuildCopyDialogHtml_({article:{article_id:'A000001',title:'架空記事',url:'https://example.test/'},request:{request_id:'REQ-TEST'}},'{}');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert(scripts.length>=2);scripts.forEach(s=>new vm.Script(s));console.log('PASS actual generated browser scripts syntax');
const buttonTag=html.match(/<button[^>]*id="copyNextButton"[^>]*>/)[0];
const inline=buttonTag.match(/onclick="([^"]*)"/)[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&');
function node(){const attrs={};return {value:'',textContent:'',className:'',classList:{remove(){},toggle(){}},setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]||''},focus(){},select(){},setSelectionRange(){}}}
const nodes={},get=id=>nodes[id]||(nodes[id]=node());
let copied='',execOK=true,asyncOK=true;
const browser=vm.createContext({document:{getElementById:get,execCommand:()=>{if(execOK)copied=get('nextRequest').value;return execOK}},navigator:{clipboard:{writeText:v=>{if(!asyncOK)return Promise.reject(new Error('denied'));copied=v;return Promise.resolve()}}},window:{setTimeout:()=>{}},console});
vm.runInContext(scripts[0],browser);
const routes=[
 ['WRITER','aWriterへの依頼文をコピー','コピーしました。aWriterへ貼り付けてください。'],
 ['MERGE','aMerge Packageをコピー','コピーしました。SIMS Mergeへ貼り付けてください。'],
 ['ADDITIONAL_DIAGNOSIS','aDoctor再診依頼JSONをコピー','コピーしました。aDoctorへ貼り付けてください。'],
 ['CREATOR','aCreator紹介状をコピー','コピーしました。aCreatorへ貼り付けてください。'],
 ['RESTORE','復元パッケージをコピー','復元パッケージをコピーしました。次の処置案内に従ってください。'],
 ['UNKNOWN','次の処置内容をコピー','コピーしました。次の処置案内を確認してください。']
];
async function run(){
 for(const [route,label,msg] of routes){
   const payload=JSON.stringify({route,article_id:'A000001',content:'架空の依頼文'});
   browser.sbmSafeShowDoctorNext({route,nextRequest:payload});
   assert.equal(get('copyNextButton').textContent,label);
   assert.equal(get('nextStatus').textContent,'');
   for(const prefer of [true,false]){
     execOK=prefer;copied='';vm.runInContext('(function(){'+inline+'}).call(document.getElementById("copyNextButton"))',browser);
     await Promise.resolve();await Promise.resolve();
     assert.equal(copied,payload);assert.equal(get('nextStatus').textContent,msg);
   }
   console.log('PASS '+route+' label, direct/async copy and unchanged payload');
 }
 execOK=false;asyncOK=false;browser.sbmSafeShowDoctorNext({route:'MERGE',nextRequest:'test'});
 vm.runInContext('(function(){'+inline+'}).call(document.getElementById("copyNextButton"))',browser);
 await Promise.resolve();await Promise.resolve();await Promise.resolve();
 assert(get('nextStatus').textContent.includes('Ctrl+C'));assert.equal(get('nextStatus').className,'status error');console.log('PASS clipboard rejection reports failure');
 browser.sbmSafeShowDoctorNext({route:'MERGE',nextRequest:''});
 vm.runInContext('(function(){'+inline+'}).call(document.getElementById("copyNextButton"))',browser);
 assert.equal(get('nextStatus').textContent,'依頼文が空です。');console.log('PASS empty request reports failure');
 assert.equal((html.match(/sbmSetDoctorNextCopyRoute\(r\.route\)/g)||[]).length,3);
 assert(html.includes('copyArea("nextRequest","nextStatus",(b&&b.getAttribute("data-copy-message"))'));
 console.log('PASS registration, legacy registration and follow-up share destination; fallback helper uses it');
}
run().catch(e=>{console.error(e);process.exit(1)});
