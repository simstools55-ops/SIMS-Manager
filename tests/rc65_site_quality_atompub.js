const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const globals={console,TextEncoder,TextDecoder,URL,Uint8Array,crypto:crypto.webcrypto,Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(x=>x>127?x-256:x)}};
const c=vm.createContext(globals);vm.runInContext(code,c);
const plain=x=>JSON.parse(JSON.stringify(x)),host='example.hatenablog.com',site='https://'+host+'/',name=host+'.export.txt';
const paths=['2026/01/01/040000','2025/06/18/050000','2026/01/02/040000','2026/01/03/040000','2026/01/04/040000'];
const url=i=>site+'entry/'+paths[i],old=site+'entry/2026/06/18/050000';
const head='<h1 id="">\u00a0</h1>',toc='<ul class="table-of-contents">\n<li><a href="#">\u00a0</a><ul>\n<li><a href="#topic">内容</a><ul><li><a href="#sub">サブ</a></li></ul></li>\n</ul></li>\n</ul>';
const bodyA=head+'\n'+toc+'\n<h2 id="topic">内容</h2><h3 id="sub">サブ</h3><p>文章😀<img src="https://images.example.com/a.jpg" alt="説明"><a href="'+old+'">参照</a><a href="'+url(0)+'">同じ記事</a></p>';
const bodyB='<h2 id="loop">内容</h2><p>本文<a href="#loop">移動</a></p><h2 id="loop" class="x"></h2>';
const bodyC='<h2 id="same">見出し</h2><p id="same">別の用途</p>';
const bodyD='<p>秘密下書き</p>'+head+toc,bodyE='<h2>対象外</h2>'+bodyB;
const record=(i,body,status='Publish',opts={})=>['AUTHOR: operator','TITLE: title '+i,'BASENAME: '+paths[i],'STATUS: '+status,'DATE: 01/01/2026 04:00:00','CATEGORY: sample','-----','BODY:',body,'-----',...(opts.extended?['EXTENDED BODY:',opts.extended,'-----']:[]),'EXCERPT:','抜粋','-----','--------'].join('\n')+'\n';
const row=(i,flags={})=>({ArticleID:'A'+i,'記事URL':url(i),'記事タイトル':'title '+i,'管理フラグ':'管理中','記事ステータス':'検索露出待ち',...flags});
const rows=[row(0),row(1),row(2),row(4,{'管理フラグ':'管理対象外'})];
const inv=(rr=rows)=>plain(c.sbmSiteQualityAuditInventory_({BlogUrl:site},rr));
const data=(a=bodyA,b=bodyB,extra='')=>record(0,a)+record(1,b)+record(2,bodyC)+record(3,bodyD,'Draft')+record(4,bodyE)+extra;
const bytes=s=>new TextEncoder().encode(s).buffer;
const read=(s=data(),i=inv(),f=name)=>c.sbmSiteQualityAuditMtRead_(i,f,bytes(s));
const hash=s=>crypto.createHash('sha256').update(s,'utf8').digest('hex');
function replay(body,p){
 assert.equal(hash(body),p.bodySha256);
 let after=body;
 for(const op of [...p.operations].reverse()){
  assert.equal(after.slice(op.start,op.end),op.expected);after=after.slice(0,op.start)+op.replacement+after.slice(op.end);
 }
 assert.equal(hash(after),p.proposedBodySha256);return after;
}
 function elem(){return {value:'',textContent:'',hidden:false,disabled:false,children:[],events:{},get firstChild(){return this.children[0]},appendChild(x){this.children.push(x)},removeChild(x){this.children.splice(this.children.indexOf(x),1)},addEventListener(k,fn){this.events[k]=fn},click(){if(!this.disabled&&this.events.click)this.events.click()},focus(){},select(){}}}
 let confirmAllowed=true;
 function ui(){const els={},queue=[],timers=[];const d={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem(),execCommand:()=>true};const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
  const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));new vm.Script(script);vm.runInNewContext(script,{...globals,document:d,google:{script:{run:proxy}},setTimeout:fn=>timers.push(fn),confirm:()=>confirmAllowed});return {els,queue,timers};}

let n=0;async function test(label,fn){await fn();console.log('PASS '+(++n)+' '+label);}
const verify=(i,d,id,b)=>c.sbmSiteQualityAuditPatchVerify_(i,d,id,b);
const settle=async els=>{for(let round=0;round<120&&els.mtLoad.disabled;round++)await new Promise(r=>setTimeout(r,5));assert(!els.mtLoad.disabled,'async UI timeout');};
async function start(){
 const {els,queue}=ui(),i=inv();queue.shift().ok(i);
 els.mtFile.files=[{name,size:1000,arrayBuffer:async()=>bytes(data())}];els.mtLoad.click();queue.shift().ok(i);await settle(els);
 return {els,queue,i};
}
async function rpcClick(els,queue,i,id){els[id].click();assert.equal(queue.length,1);const request=queue.shift();assert.equal(request.method,'sbmSiteQualityAuditInventory');assert.deepEqual(request.args,[]);request.ok(i);await settle(els);}
function enter(els,b){els.mtReviewBody.value=b;els.mtReviewBody.events.input();}
function choose(els,id){els.mtReviewArticle.value=id;els.mtReviewArticle.events.change();}

const old2=site+'entry/2027/01/02/040000';
const grouped=bodyA+'<p><a href="'+old+'">別の案内</a> <a href="'+old2+'">別記事</a></p>';
const raw=async(body=grouped,i=inv())=>{const x=await read(data(body),i),p=plain(c.sbmSiteQualityAuditWorkPlan_(i,x.analysis,'EXPORT_ANALYSIS'));p.rawExport=x.analysis.meta;p.linkSourceEvidence=x.linkSourceEvidence;return p;};
const evidence=(g,i=inv(),more={})=>({oldUrl:g.observedUrl,candidateId:g.candidate.id,candidateUrl:g.candidate.url,inventoryFingerprint:i.token,checkedAt:new Date().toISOString(),oldHttp:404,targetHttp:200,targetCanonical:true,targetBody:true,eligible:true,stop:false,reason:'mock evidence',...more});
const linkPatch=(i,p,id,b,a)=>c.sbmSiteQualityAuditLinkPatch_(i,p,id,b,a,Date.now());
async function server(i,first,second,fn){const orig=c.sbmSiteQualityAuditInventory,oldFetch=c.UrlFetchApp,requests=[];c.sbmSiteQualityAuditInventory=()=>i;
 c.UrlFetchApp={fetch(url,opt){requests.push({url,opt});const code=requests.length===1?first:second;if(code==='throw')throw new Error('network');return {getResponseCode:()=>typeof code==='object'?code.code:code,getAllHeaders:()=>({'Content-Type':'text/html'}),getContentText:()=>typeof code==='object'?code.html:'<html><head><link rel="canonical" href="'+url+'"></head><body><div class="entry-content"><p>本文</p></div></body></html>'};}};
 try{await fn(requests);}finally{c.sbmSiteQualityAuditInventory=orig;c.UrlFetchApp=oldFetch;}
}
async function startLink(body=grouped){
 const {els,queue,timers}=ui(),i=inv();queue.shift().ok(i);
 els.mtFile.files=[{name,size:1000,arrayBuffer:async()=>bytes(data(body))}];els.mtLoad.click();queue.shift().ok(i);await settle(els);
 return {els,queue,timers,i,p:await raw(body,i)};
}
async function checkUI(state){
 const {els,queue,timers,i,p}=state;els.linkCheckAll.click();
 for(let idx=0;idx<p.linkGroups.filter(g=>c.sbmSiteQualityAuditLinkEligible_(g,i.site)).length;idx++){
  const q=queue.shift();assert.equal(q.method,'sbmSiteQualityAuditLinkCheck');assert.equal(q.args[0],i.token);const g=p.linkGroups.find(x=>x.observedUrl===q.args[1]);assert.equal(q.args[2],g.candidate.id);q.ok(evidence(g,i));assert(timers.length);timers.shift()();
 }
 assert.equal(queue.length,0);assert(!els.linkCheckAll.disabled);
}
const targetEvidence={source:'PUBLIC_HTML_STATIC_BODY_EXCERPTS',observedBlocks:2,truncated:false,blocks:[{heading:'データ移行の手順',text:'パソコンを買い替えたときの設定とデータを移行する方法を説明します。'},{heading:'注意点',text:'バックアップを作成してから移行を行います。'}]};
const testBody='<h2>パソコンの買い替え</h2><p>事前に設定とデータの準備を確認してください。<a href="'+old+'">パソコンのデータ移行手順</a> を参考にしてください。</p><p>別の記事もあります。<a href="'+old+'">データ移行の詳しい方法</a></p><p><a href="'+old2+'">バックアップ作成の注意点</a></p>';
const makeResponse=(b,states={})=>({format:'SIMS_LINK_SEMANTIC_REVIEW_RESULT_V1',batch_id:b.payload.batch_id,groups:b.payload.groups.map(g=>({group_id:g.group_id,old_url:g.old_url,candidate_url:g.candidate_url,occurrences:g.source_occurrences.map(o=>({occurrence_id:o.occurrence_id,verdict:states[g.group_id+'/'+o.occurrence_id]||'MATCH',source_excerpt:o.anchor,candidate_evidence_id:g.target_evidence[0].evidence_id,candidate_excerpt:g.target_evidence[0].excerpt.slice(0,20),reason:'抜粋内に対応する説明あり（試験用判定）'}))}))});
const riskBody=testBody.replace('バックアップ作成の注意点',old2);
async function loadAI(body=testBody,states={}){
 const st=await startLink(body),{els,queue,timers,i,p}=st;
 els.linkCheckAll.click();
 while(queue.length){const q=queue.shift(),g=p.linkGroups.find(x=>x.observedUrl===q.args[1]);q.ok(evidence(g,i,{targetEvidence}));timers.shift()();}
 await rpcClick(els,queue,i,'linkAiBuild');
 const payload=JSON.parse(els.linkAiPrompt.value.split('入力JSON：\n')[1]);
 els.linkAiAnswer.value=JSON.stringify(makeResponse({payload},states));els.linkAiAnswer.events.input();
 await rpcClick(els,queue,i,'linkAiImport');return {...st,payload};
}
const atomNS='http://www.w3.org/2005/Atom',appNS='http://www.w3.org/2007/app';
function xmlElement(name,ns=atomNS,attrs={},val='',kids=[]){
 return {getName:()=>name,getNamespace:()=>({getURI:()=>ns}),getAttribute:k=>Object.hasOwn(attrs,k)?{getValue:()=>attrs[k]}:null,getText:()=>val,getChildren:(k,space)=>kids.filter(x=>!k||x.getName()===k&&x.getNamespace().getURI()===space.getURI())};
}
const X=(name,val='',kids=[],attrs={},ns=atomNS)=>xmlElement(name,ns,attrs,val,kids);
const link=(rel,href)=>X('link','',[],{rel,href});
const base='https://blog.hatena.ne.jp/test/'+host+'/atom/entry';
const ts='2025-04-01T12:00:00+09:00';
const entry=(index,body=testBody,opts={})=>X('entry','',[
 link('alternate',opts.url||url(index)),link('edit',opts.edit||base+'/'+(1234+index)),X('id','tag:entry:'+index),
 X('published',opts.published||ts),X('updated',ts),
 X('content',body,[],{type:opts.type||'text/html'}),X('control','',[
 X('draft',opts.draft||'no',[],{},appNS),X('preview',opts.preview||'no',[],{},appNS)],{},appNS),
 ...(opts.extra||[])
]);
const feed=(entries,opts={})=>X('feed','',[link('alternate',opts.site||site),...(opts.next?[link('next',opts.next)]:[]),...entries]);
let root;
c.XmlService={getNamespace:uri=>({getURI:()=>uri}),parse:()=>({getRootElement:()=>root})};
const parse=(el,i=inv())=>{root=el;return plain(c.sbmSiteQualityAuditHatenaPageParse_('<feed/>',base,i.site,i.items.filter(x=>x.id==='A0')));};
async function ready(){
 const st=await loadAI();const {els,queue,i}=st;els.linkBulkSelectAll.click();await rpcClick(els,queue,i,'linkBulkApprove');
 els.linkAtomUser.value='test';els.linkAtomUser.events.input();els.linkAtomKey.value='secret-example';els.linkAtomKey.events.input();
 assert(!els.linkAtomStart.disabled);assert(!els.linkAtomSection.hidden);els.linkAtomStart.click();assert.equal(els.linkAtomKey.value,'');
 const req=queue.shift();assert.equal(req.method,'sbmSiteQualityAuditHatenaReadPage');assert.equal(req.args[0],i.token);assert.equal(req.args[1],'test');assert.equal(req.args[2],'secret-example');assert.equal(req.args[3],'');assert.deepEqual(plain(req.args[4]),['A0']);return {...st,req};
}
const reply=(i,records=[],nextCursor='',more={})=>({token:i.token,records,nextCursor,scanned:records.length,stop:false,...more});
const result=(body=testBody,more={})=>({articleId:'A0',url:url(0),status:'READ_HTML',entryId:'1234',edited:ts,body,...more});
(async()=>{
 await test('API XML: exact site and registered article, source HTML only; HTTP alternate metadata accepted for exact host',async()=>{
  const out=parse(feed([entry(0,testBody,{url:url(0).replace('https:','http:')}),entry(3,'PRIVATE DRAFT',{draft:'yes'})],{site:site.replace('https:','http:'),next:base+'?page=123'}));
  assert.equal(out.records.length,1);assert.equal(out.records[0].body,testBody);assert.equal(out.records[0].url,url(0));assert.equal(out.nextCursor,'123');assert.equal(out.scanned,2);assert(!JSON.stringify(out).includes('PRIVATE DRAFT'));
 });
 await test('API XML: draft, preview, future, Markdown, formatted fallback, paid marker and wrong entry ID blocked',async()=>{
  for(const opts of [{draft:'yes'},{preview:'yes'},{published:'2999-01-01T00:00:00Z'},{type:'text/x-markdown'},{type:'text/plain'},{extra:[X('codoc','yes')]},{edit:'https://other.example/1234'}]){
   const a=parse(feed([entry(0,testBody,opts)]));assert.equal(a.records[0].status,'REVIEW_REQUIRED');assert(!('body' in a.records[0]));
  }
 });
 await test('API XML: wrong site, deceptive HTTP host, foreign next URL, duplicate IDs and DTD blocked',async()=>{
  for(const opt of [{site:'https://other.hatenablog.com/'},{site:'http://'+host+'.bad.example/'},{next:'https://other.example/?page=123'},{next:base+'?page=abc'}])assert.throws(()=>parse(feed([entry(0)],opt)));
  assert.throws(()=>parse(feed([entry(0),entry(0)])));assert.throws(()=>c.sbmSiteQualityAuditHatenaPageParse_('<!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/passwd">]><feed/>',base,inv().site,[]));
 });
 await test('Server: credentials only in HTTPS fixed endpoint GET; no redirect, no private data, no key in result',async()=>{
  const i=inv(),requests=[];let status=200;root=feed([entry(0),entry(3,'PRIVATE',{draft:'yes'})]);
  c.sbmSiteQualityAuditInventory=()=>i;c.Utilities.base64Encode=s=>Buffer.from(s).toString('base64');c.UrlFetchApp={fetch:(u,o)=>{requests.push({u,o});return {getResponseCode:()=>status,getContentText:()=>'<feed/>'}}};
  const valid=plain(c.sbmSiteQualityAuditHatenaReadPage(i.token,'test','secret-example','123',['A0']));
  assert.equal(requests[0].u,base+'?page=123');assert.equal(requests[0].o.method,'get');assert.equal(requests[0].o.followRedirects,false);assert.equal(requests[0].o.validateHttpsCertificates,true);assert.equal(requests[0].o.headers.Authorization,'Basic '+Buffer.from('test:secret-example').toString('base64'));assert.equal(valid.records.length,1);assert(!JSON.stringify(valid).includes('secret-example'));assert(!JSON.stringify(valid).includes('PRIVATE'));
  for(const code of [401,403,302,429,503]){status=code;const a=c.sbmSiteQualityAuditHatenaReadPage(i.token,'test','secret-example','',['A0']);assert(a.stop);assert.equal(a.records.length,0);assert(a.reason.includes('HTTP '+code));}
  const n=requests.length;for(const args of [['wrong','test','secret-example','',['A0']],[i.token,'bad/../id','secret-example','',['A0']],[i.token,'test','secret-example','bad',['A0']],[i.token,'test','secret-example','',['A4']],[i.token,'test','secret-example','',['A0','A0']]])assert.throws(()=>c.sbmSiteQualityAuditHatenaReadPage(...args));assert.equal(requests.length,n);
  c.sbmSiteQualityAuditInventory=()=>{throw new Error('admin denied')};assert.throws(()=>c.sbmSiteQualityAuditHatenaReadPage(i.token,'test','secret-example','',['A0']));assert.equal(requests.length,n);
 });
 await test('UI: page continuation, safe source patch preview, no key/body in judgment record',async()=>{
  const {els,queue,timers,i,req}=await ready();req.ok(reply(i,[],'123',{scanned:7}));for(let k=0;k<20&&!timers.length;k++)await new Promise(r=>setTimeout(r,5));assert(timers.length);timers.shift()();
  const q=queue.shift();assert.equal(q.args[3],'123');q.ok(reply(i,[result()]));await settle(els);
  assert(!els.linkBodyOutputSection.hidden);assert.equal(els.linkBody.value,testBody);assert(!els.linkBodyOutput.value.includes(old));assert(els.linkBodyOutput.value.includes(url(1)));assert(els.linkQueueSummary.textContent.includes('準備・コピー済 1'));assert(els.linkAtomMessage.textContent.includes('ブログ未更新'));assert.equal(els.linkAtomKey.value,'');
  await rpcClick(els,queue,i,'linkReviewSave');const log=JSON.parse(els.exportText.value);assert(!els.exportText.value.includes('secret-example'));assert(!els.exportText.value.includes(testBody));assert.equal(log.article_work_queue[0].applied,false);
 });
 await test('UI: wrong article URL, unsupported source and changed source are not auto-prepared',async()=>{
  for(const r of [result(testBody,{url:url(1)}),result('',{status:'REVIEW_REQUIRED',reason:'not HTML'}),result(testBody.replace('パソコンのデータ移行手順','別の内容').replace('データ移行の詳しい方法','別の内容'))]){
   const {els,i,req}=await ready();req.ok(reply(i,[r]));await settle(els);if(r.url!==url(0)||r.status!=='READ_HTML')assert(els.linkBodyOutputSection.hidden);else assert(!els.linkBodyOutput.value.includes(url(1))||els.linkBodyOutputSection.hidden);
  }
 });
 await test('UI: cancel, HTTP failure, and RPC security failure avoid further requests',async()=>{
  const a=await ready();a.els.linkAtomStop.click();a.req.ok(reply(a.i,[result()],'123'));await settle(a.els);assert(a.els.linkBodyOutputSection.hidden);assert.equal(a.queue.length,0);assert(a.els.linkAtomMessage.textContent.includes('中止'));
  const b=await ready();b.req.ok(reply(b.i,[],'',{stop:true,reason:'HTTP 401'}));await settle(b.els);assert(b.els.linkAtomMessage.textContent.includes('HTTP 401'));assert(b.els.linkBodyOutputSection.hidden);
  const d=await ready();d.req.fail('denied');await settle(d.els);assert(d.els.linkAtomStart.disabled);assert(d.els.linkBodyOutputSection.hidden);assert.equal(d.els.linkAtomKey.value,'');
 });
 console.log(n+' RC65 AtomPub tests passed (GAS XmlService, network and browser mocked).');
})().catch(e=>{console.error(e);process.exitCode=1;});
