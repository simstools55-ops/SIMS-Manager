const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const globals={console,TextEncoder,TextDecoder,URL,Uint8Array,crypto:crypto.webcrypto,Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(x=>x>127?x-256:x)}};
const c=vm.createContext(globals);vm.runInContext(code,c);
const plain=x=>JSON.parse(JSON.stringify(x)),host='example.hatenablog.com',site='https://'+host+'/',name=host+'.export.txt';
const paths=['2026/01/01/040000','2025/06/18/050000','2026/01/02/040000','2026/01/03/040000','2026/01/04/040000','2026/01/05/040000'];
const url=i=>site+'entry/'+paths[i],old=site+'entry/2026/06/18/050000';
const head='<h1 id="">\u00a0</h1>',toc='<ul class="table-of-contents">\n<li><a href="#">\u00a0</a><ul>\n<li><a href="#topic">内容</a><ul><li><a href="#sub">サブ</a></li></ul></li>\n</ul></li>\n</ul>';
const bodyA=head+'\n'+toc+'\n<h2 id="topic">内容</h2><h3 id="sub">サブ</h3><p>文章😀<img src="https://images.example.com/a.jpg" alt="説明"><a href="'+old+'">参照</a><a href="'+url(0)+'">同じ記事</a></p>';
const bodyB='<h2 id="loop">内容</h2><p>本文<a href="#loop">移動</a></p><h2 id="loop" class="x"></h2>';
const bodyC='<h2 id="same">見出し</h2><p id="same">別の用途</p>';
const bodyD='<p>秘密下書き</p>'+head+toc,bodyE='<h2>対象外</h2>'+bodyB;
const record=(i,body,status='Publish',opts={})=>['AUTHOR: operator','TITLE: title '+i,'BASENAME: '+paths[i],'STATUS: '+status,'DATE: 01/01/2026 04:00:00','CATEGORY: sample','-----','BODY:',body,'-----',...(opts.extended?['EXTENDED BODY:',opts.extended,'-----']:[]),'EXCERPT:','抜粋','-----','--------'].join('\n')+'\n';
const row=(i,flags={})=>({ArticleID:'A'+i,'記事URL':url(i),'記事タイトル':'title '+i,'管理フラグ':'管理中','記事ステータス':'検索露出待ち',...flags});
const rows=[row(0),row(1),row(2),row(4,{'管理フラグ':'管理対象外'}),row(5)];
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
 let confirmAllowed=true,downloadMode=false,downloadCount=0;
 function ui(){const els={},queue=[],timers=[],deadlines=[],intervals=new Map();let elapsed=0,intervalId=0;class Clock extends Date{static now(){return Date.now()+elapsed;}}const d={getElementById(k){return els[k]||(els[k]=elem())},createElement:tag=>{const x=elem();if(tag==="a"&&downloadMode){x.click=()=>{downloadCount++;};x.remove=()=>{};}return x;},body:elem(),execCommand:()=>true};const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
  const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));new vm.Script(script);vm.runInNewContext(script,{...globals,document:d,google:{script:{run:proxy}},setTimeout:(fn,ms=0)=>{if([250,300,350].includes(ms)&&fn.name)timers.push(fn);else deadlines.push({fn,at:elapsed+ms});},setInterval:fn=>{intervals.set(++intervalId,fn);return intervalId;},clearInterval:id=>intervals.delete(id),Date:Clock,Blob:global.Blob,URL:downloadMode?class TestURL extends URL{static createObjectURL(){return "blob:test";}static revokeObjectURL(){}}:URL,confirm:()=>confirmAllowed});return {els,queue,timers,intervals,advance:ms=>{elapsed+=ms;for(const fn of intervals.values())fn();for(const d of deadlines.filter(d=>d.at<=elapsed&&!d.done)){d.done=true;d.fn();}}};}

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
 const u=ui(),{els,queue,timers}=u,i=inv();queue.shift().ok(i);
 els.mtFile.files=[{name,size:1000,arrayBuffer:async()=>bytes(data(body))}];els.mtLoad.click();queue.shift().ok(i);await settle(els);
 return {...u,i,p:await raw(body,i)};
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
// Actual XML syntax is parsed locally by Python ElementTree and then exposed via a small GAS-shaped adapter.
// This is not a live Apps Script or authenticated Hatena test.
const cp=require('child_process');
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const entryXml=(i,body,opts={})=>'<a:entry><a:id>tag:fixture:'+i+'</a:id><a:link rel="alternate" href="'+esc(opts.url||url(i))+'"/><a:link rel="edit" href="'+esc(opts.edit||base+'/'+(1234+i))+'"/><a:published>'+ts+'</a:published><a:updated>'+ts+'</a:updated><p:edited>'+ts+'</p:edited><a:content type="'+(opts.type||'text/html')+'">'+esc(body)+'</a:content><p:control><p:draft>'+(opts.draft||'no')+'</p:draft><p:preview>no</p:preview></p:control></a:entry>';
const xmlFixture=(contents,rootUrl=site,next=base+'?page=123')=>'<?xml version="1.0" encoding="utf-8"?><a:feed xmlns:a="'+atomNS+'" xmlns:p="'+appNS+'"><a:link rel="alternate" href="'+esc(rootUrl)+'"/>'+(next?'<a:link rel="next" href="'+esc(next)+'"/>':'')+contents+'</a:feed>';
const py=`import sys,json,xml.etree.ElementTree as E
def node(el):
 t=el.tag
 ns,name=t[1:].split('}',1) if t.startswith('{') else ('',t)
 return dict(name=name,ns=ns,attrs=el.attrib,text=''.join(el.itertext()),children=[node(c) for c in el])
print(json.dumps(node(E.fromstring(sys.stdin.read())),ensure_ascii=False))
`;
function xmlParser(xml){
 const p=cp.spawnSync('python3',['-c',py],{input:xml,encoding:'utf8'});
 if(p.status!==0)throw new Error('UNTRUSTED_RAW_XML_PARSE_FAILURE secret-example PRIVATE_DRAFT');
 const make=v=>xmlElement(v.name,v.ns,v.attrs,v.text,v.children.map(make));
 return {getRootElement:()=>make(JSON.parse(p.stdout))};
}
function setup(i,xml,code=200){
 const requests=[];c.sbmSiteQualityAuditInventory=()=>i;c.Utilities.base64Encode=s=>Buffer.from(s).toString('base64');
 c.XmlService={parse:xmlParser};c.UrlFetchApp={fetch:(u,o)=>{requests.push({u,o});return {getResponseCode:()=>code,getContentText:()=>xml}}};
 return {requests,read:()=>plain(c.sbmSiteQualityAuditHatenaReadPage(i.token,'test','secret-example','',['A0']))};
}
const memberXml=(i,body=testBody,opts={})=>entryXml(i,body,opts).replace('<a:entry>','<a:entry xmlns:a="'+atomNS+'" xmlns:p="'+appNS+'">');
const member=(id='A0',index=0,body=testBody,more={})=>({token:inv().token,ok:true,articleId:id,url:url(index),entryId:String(1234+index),edited:ts,published:ts,updated:ts,observedAt:new Date().toISOString(),etag:'NONE_OR_UNCONFIRMED',body,xml:memberXml(index,body),...more});
function setupMember(i,xml,headers={},code=200){
 const requests=[];c.sbmSiteQualityAuditInventory=()=>i;c.Utilities.base64Encode=s=>Buffer.from(s).toString('base64');c.XmlService={parse:xmlParser};
 c.UrlFetchApp={fetch:(u,o)=>{requests.push({u,o});return {getResponseCode:()=>code,getContentText:()=>xml,getAllHeaders:()=>headers}}};
 return {requests,read:()=>plain(c.sbmSiteQualityAuditHatenaReadMember(i.token,'test','secret-example','A0','1234'))};
}
async function preflightReady(patchBody=testBody){
 const st=await ready();st.req.ok(reply(st.i,[result(patchBody)]));await settle(st.els);
 st.els.linkAtomKey.value='secret-example';st.els.linkAtomKey.events.input();
 return st;
}
async function tick(st){
 for(let n=0;n<100&&!st.timers.length;n++)await new Promise(r=>setTimeout(r,5));
 assert(st.timers.length,'continuation timer');st.timers.shift()();
}


async function backup(){
 const st=await preflightReady();st.els.linkAtomPreflight.click();st.queue.shift().ok(member());await tick(st);await settle(st.els);await rpcClick(st.els,st.queue,st.i,'linkAtomBackupSave');return JSON.parse(st.els.exportText.value);
}
async function loadFile(data){
 const u=ui(),i=inv(),{els,queue}=u;queue.shift().ok(i);
 els.recoveryFile.files=[{name:'backup.json',size:1000,arrayBuffer:async()=>bytes(JSON.stringify(data))}];els.recoveryFile.events.change();els.recoveryLoad.click();
 const q=queue.shift();assert.equal(q.method,'sbmSiteQualityAuditInventory');assert.deepEqual(q.args,[]);q.ok(i);await settle(els);
 return {...u,i};
}
async function live(st,response,valid=true){
 const {els,queue,i}=st;els.recoveryUser.value='test';els.recoveryUser.events.input();els.recoveryKey.value='secret-example';els.recoveryKey.events.input();assert(!els.recoveryCheck.disabled);els.recoveryCheck.click();assert.equal(els.recoveryKey.value,'');
 while(queue.length&&queue[0].method==='sbmSiteQualityAuditLinkCheck'){
  const q=queue.shift();assert.equal(q.args[0],i.token);const oldUrl=q.args[1],candidateId=q.args[2],candidateUrl=i.items.find(x=>x.id===candidateId).url;
  q.ok({oldUrl,candidateId,candidateUrl,inventoryFingerprint:i.token,checkedAt:new Date().toISOString(),oldHttp:valid?404:200,targetHttp:200,targetCanonical:true,targetBody:true,eligible:valid,stop:false});await tick(st);
 }
 const req=queue.shift();assert.equal(req.method,'sbmSiteQualityAuditHatenaReadMember');assert.deepEqual(plain(req.args),[i.token,'test','secret-example','A0','1234']);req.ok(response);await settle(els);assert.equal(queue.length,0);assert.equal(st.intervals.size,0);
}
function secondArticle(data){
 const d=plain(data),a=plain(d.articles[0]);a.articleId='A5';a.url=url(5);a.entryId='1239';a.responseXml=memberXml(5,a.originalBody);a.responseXmlSha256=hash(a.responseXml);d.articles.push(a);return d;
}
function enterAuth(st,remember=false){const e=st.els;e.recoveryUser.value='test';e.recoveryUser.events.input();e.recoveryKey.value='secret-example';e.recoveryKey.events.input();e.recoveryRemember.checked=remember;e.recoveryRemember.events.change();}
async function check(st,article,body,{post=false,links=true,more={},skipKey=false}={}){
 const {els,queue,i}=st;if(!skipKey)enterAuth(st);
 const button=post?els.recoveryPostCheck:els.recoveryCheck;
 assert(!button.disabled,'check button disabled');button.click();assert.equal(els.recoveryKey.value,'');
 while(queue.length&&queue[0].method==='sbmSiteQualityAuditLinkCheck'){
  const q=queue.shift(),oldUrl=q.args[1],candidateId=q.args[2],candidateUrl=i.items.find(x=>x.id===candidateId).url;
  assert.equal(q.args[0],i.token);q.ok({oldUrl,candidateId,candidateUrl,inventoryFingerprint:i.token,checkedAt:new Date().toISOString(),oldHttp:links?404:200,targetHttp:200,targetCanonical:true,targetBody:true,eligible:links,stop:false});await tick(st);
 }
 const q=queue.shift();assert.equal(q.method,'sbmSiteQualityAuditHatenaReadMember');
 assert.deepEqual(plain(q.args),[i.token,'test','secret-example',article.articleId,article.entryId]);q.ok(member(article.articleId,article.articleId==='A0'?0:5,body,more));await settle(els);assert.equal(queue.length,0);
}
const extra='<p><img class="hatena-fotolife" itemprop="image" src="https://cdn-ak.f.st-hatena.com/images/fotolife/x/example.png" alt="画像" /><br /><br /><hr /></p>';
function extended(d){
 const r=plain(d),x=r.articles[0];x.originalBody+=extra;x.proposedBody+=extra;x.bodySha256=hash(x.originalBody);x.proposedBodySha256=hash(x.proposedBody);x.responseXml=memberXml(0,x.originalBody);x.responseXmlSha256=hash(x.responseXml);return r;
}
function transform(s){return s.replace(/(<img\b[^>]*?) \/>/g,'$1>').replace(/<(br|hr) \/>/g,'<$1>');}

const outer='<div class="container">',wrapper='<message-content _ngcontent-ng-c123="" _nghost-ng-c456="" id="message-content-id-r_ab12" class="ng-star-inserted">',inner='\n<div id="model-response-message-contentr_ab12" class="markdown markdown-main-panel stronger enable-updated-hr-color" dir="ltr" style="--animation-duration: 400ms; --fade-animation-function: linear;" aria-live="polite" aria-busy="false">\n',tail='\n</div>\n</message-content></div>';
function wrapped(d){
 const r=extended(d),a=r.articles[0],prefix=outer+wrapper+inner;
 a.originalBody=prefix+a.originalBody+tail;a.proposedBody=prefix+a.proposedBody+tail;
 a.operations=a.operations.map(o=>({...o,start:o.start+prefix.length,end:o.end+prefix.length}));
 a.bodySha256=hash(a.originalBody);a.proposedBodySha256=hash(a.proposedBody);a.responseXml=memberXml(0,a.originalBody);a.responseXmlSha256=hash(a.responseXml);return r;
}
function move(s){return s.replace(outer+wrapper,outer).replace('</message-content></div>',wrapper+'</message-content></div>');}

(async()=>{
 const data=wrapped(await backup()),a=data.articles[0],cur=transform(move(a.proposedBody));
 const i=inv(),validated=await c.sbmSiteQualityAuditHatenaBackupRead_(i,data),local=validated.articles[0];
 const B='A000001',siteRows=[{ArticleID:B,'記事URL':a.url,'記事タイトル':'source','管理フラグ':'正常'},{ArticleID:'A000002','記事URL':a.operations[0].replacement,'記事タイトル':'target','管理フラグ':'正常'},{ArticleID:'A000003','記事URL':a.operations[2].replacement,'記事タイトル':'target2','管理フラグ':'正常'}];
 // Build the inventory from every replacement URL, including the source, without short mock article IDs.
 const inv2=c.sbmSiteQualityAuditInventory_({BlogUrl:site},[siteRows[0],...Array.from(new Set(a.operations.map(o=>o.replacement))).map((url,j)=>({ArticleID:'A'+String(j+2).padStart(6,'0'),'記事URL':url,'記事タイトル':'target '+j,'管理フラグ':'正常'}))]);
 const serverA={...local,articleId:B},r2={...member('A0',0,cur),articleId:B,token:inv2.token,edited:new Date().toISOString()},p0=c.sbmSiteQualityAuditRepairProof_(serverA,r2,'PROPOSED_WRAPPER_MOVE_MATCH'),p={...p0,confirmed:true,displayConfirmed:true};
 assert(p0&&p0.wrapper&&p0.voidOffsets.length===4);
 const hashProof=JSON.stringify(p);
 await test('Prior release backup remains compatible without rewriting article or backup',async()=>{
  for(const release of ['9.9.0-RC67','9.9.0-RC78']){
   const previous={...data,release},parsed=await c.sbmSiteQualityAuditHatenaBackupRead_(i,previous);assert.equal(parsed.articles.length,1);assert.equal(parsed.articles[0].proposedBody,a.proposedBody);
  }
 });
 await test('Proof transfers only commitments, href operations, offsets and dates; exact server replay',async()=>{
  assert(!hashProof.includes(a.originalBody));assert(!hashProof.includes(a.proposedBody));assert(!hashProof.includes('responseXml'));assert(!hashProof.includes('secret-example'));
  const v=c.sbmSiteQualityAuditRepairReplay_(inv2,p,r2,Date.now());assert.equal(v.state,'PROPOSED_WRAPPER_MOVE_MATCH');assert.equal(v.pairs.reduce((n,x)=>n+x.count,0),a.operations.length);
  for(const [state,b] of [['PROPOSED_MATCH',a.proposedBody],['PROPOSED_IMG_CLOSING_MATCH',a.proposedBody.replace(/(<img\b[^>]*?) \/>/,'$1>')],['PROPOSED_VOID_CLOSING_MATCH',transform(a.proposedBody)]]){
   const rr={...r2,body:b},pp=c.sbmSiteQualityAuditRepairProof_(serverA,rr,state);assert(pp,state);assert.equal(c.sbmSiteQualityAuditRepairReplay_(inv2,{...pp,confirmed:true,displayConfirmed:true},rr,Date.now()).state,state);
  }
 });
 await test('Reject tampered hashes, offsets, links, missing display approval, stale/changed data, original or arbitrary HTML',async()=>{
  for(const [pp,rr] of [[{...p,displayConfirmed:false},r2],[{...p,originalSha256:'0'.repeat(64)},r2],[{...p,proposedSha256:'1'.repeat(64)},r2],[{...p,voidOffsets:[...p.voidOffsets,5]},r2],[{...p,operations:p.operations.map((o,j)=>j?o:{...o,anchor:'wrong'})},r2],[p,{...r2,body:cur+' '}],[p,{...r2,edited:'2026-01-01T00:00:00Z'}],[p,{...r2,body:a.originalBody}],[p,{...r2,observedAt:new Date(Date.now()-601000).toISOString()}],[{...p,articleId:'A123456'},r2]]){
   assert.throws(()=>c.sbmSiteQualityAuditRepairReplay_(inv2,pp,rr,Date.now()));
  }
 });
 const heads=vm.runInContext('SBM_HISTORY_HEADERS_V2.slice()',c),normal={'改善履歴ID':'H000001','ArticleID':B,'記事URL':a.url,'記事タイトル':'source','状態':'モニター中','最終判定':'経過観察中','モニター状態':'ACTIVE','改善経路':'Doctor→aWriter','改善日':new Date(Date.now()-86400000),'観察予定回数':4};
 let rows=[heads.map(h=>normal[h]===undefined?'':normal[h])],writes=[],idSeq='1',held=false,deny=false,failLink=false,network=0,conflict=false,sortCalls=0,sortFail=false;
 const objects=()=>rows.map((row,i)=>Object.assign({_rowNumber:i+2},Object.fromEntries(heads.map((h,j)=>[h,row[j]]))));
 const sh={getLastRow:()=>rows.length+1,getLastColumn:()=>heads.length,getName:()=> '改善履歴',getRange(row,col,num=1,n=1){const range={
  getValues:()=>Array.from({length:num},(_,i)=>Array.from({length:n},(_,j)=>(row===1?heads:rows[row+i-2]||[])[col+j-1]??'')),
  getDisplayValues:()=>range.getValues().map(x=>x.map(String)),
  sort(spec){assert(held);assert.equal(row,2);assert.equal(col,1);assert.equal(num,rows.length);assert.equal(n,heads.length);assert.equal(spec.column,heads.indexOf('改善日')+1);assert.equal(spec.ascending,false);sortCalls++;if(sortFail)throw Error('native sort failed');rows.sort((a,b)=>new Date(b[spec.column-1])-new Date(a[spec.column-1]));},
  createTextFinder:v=>({matchEntireCell:()=>({findNext:()=>rows.some(x=>String(x[col-1])===v)?{}:null})}),
  setValues(v){assert(held);assert.equal(row,rows.length+2);assert.equal(col,1);assert.equal(num,1);assert.equal(v[0].length,52);rows.push(Array.from(v[0]));writes.push('history');}
 };return range;}};
 c.sbmSiteQualityAuditInventory=()=>{if(deny)throw new Error('admin denied');return inv2;};
 c.sbmSiteQualityAuditHatenaReadMember=()=>{network++;return {...r2,observedAt:new Date().toISOString()};};
 c.sbmSiteQualityAuditLinkCheck=(token,old,id)=>{network++;let target=inv2.items.find(x=>x.id===id);return {eligible:!failLink,stop:false,inventoryFingerprint:token,oldUrl:old,candidateId:id,candidateUrl:target.url,oldHttp:failLink?200:404,targetHttp:200,targetCanonical:true,targetBody:true,checkedAt:new Date().toISOString()};};
 c.sbmRowsAsObjects_=name=>name==='改善履歴'?objects():name==='記事管理'?[{'ArticleID':B,'記事URL':a.url,'作業状態':'モニター中'}]:[];
 c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:name=>{assert.equal(name,'改善履歴');return sh;}}),flush:()=>{}};
 c.PropertiesService={getDocumentProperties:()=>({getProperty:()=>idSeq,setProperty:(k,v)=>{assert(held);idSeq=v;}})};
 c.LockService={getDocumentLock:()=>({tryLock:()=>{if(conflict)return false;held=true;return true;},releaseLock:()=>{held=false;}})};
 c.sbmStyleImprovementHistoryRow_=()=>{};
 await test('Guard / invalid proof / link failure / busy document lock: zero writes',async()=>{
  for(const [d,l,k,pp] of [[true,false,false,p],[false,true,false,p],[false,false,true,p],[false,false,false,{...p,confirmed:false}]]){
   deny=d;failLink=l;conflict=k;assert.throws(()=>c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',pp));assert.equal(writes.length,0);
  }deny=failLink=conflict=false;
 });
 await test('Only one history row appended; native sort newest first; no article or monitoring writes; original ordinary row unchanged',async()=>{
  const before=JSON.stringify(rows),receipt=c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',p);assert(receipt.ok);assert.equal(receipt.historyId,'H000002');assert.equal(writes.length,1);assert.equal(JSON.stringify(rows.slice(1)),before);assert.equal(receipt.historyOrder,'SORTED');assert.equal(sortCalls,1);assert(!held);
  const h=objects()[0],raw=JSON.parse(h['AI改善結果JSON']);assert.equal(h['改善経路'],'サイト品質監査');assert.equal(h['改善規模'],'サイト品質修正');assert.equal(h['最終判定'],'品質修正済（測定対象外）');assert.equal(h['状態'],'完了');assert.equal(h['モニター状態'],'COMPLETED');assert.equal(h['1週'],'対象外');assert.equal(h['観察予定回数'],0);assert.equal(h['改善前クリック'],'');assert.deepEqual(raw.active_history_ids,['H000001']);assert(raw.measurement_excluded);assert(!JSON.stringify(raw).includes('secret-example'));assert(!JSON.stringify(raw).includes(a.originalBody));assert(!JSON.stringify(raw).includes(cur));assert.equal(raw.links.reduce((a,b)=>a+b.count,0),p.operations.length);
 });
 await test('Idempotent retry and persistent lookup from saved backup (no authenticated blog call for lookup)',async()=>{
  const second=c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',p);assert(second.duplicate);assert.equal(second.historyId,'H000002');assert.equal(writes.length,1);
  const alternate={...p,originalEdited:new Date(Date.parse(p.originalEdited)-1000).toISOString()};const third=c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',alternate);assert(third.duplicate);assert.equal(third.historyId,'H000002');assert.equal(writes.length,1);assert.equal(sortCalls,1);
  const calls=network,lookup=c.sbmSiteQualityAuditRepairHistoryLookup(inv2.token,[p]);assert.equal(lookup.records[0].historyId,'H000002');assert.equal(network,calls);
  assert.throws(()=>c.sbmSiteQualityAuditRepairHistoryLookup('wrong',[p]));
 });
 await test('Latest monitoring and Doctor history, Home/statistics, weekly measurement, and recommendation exclusions ignore quality history',async()=>{
  const both=objects(),q=both[0],ordinary=both[1];assert(c.sbmSiteQualityRepairHistory_(q));assert.equal(c.sbmOperationalHistoryRows_().length,1);assert.equal(c.sbmLatestMonitoringHistories_(both)[0]['改善履歴ID'],'H000001');
  assert.equal(c.sbmDoctorFindLatestHistory_(B,a.url)['改善履歴ID'],'H000001');assert.equal(c.sbmDoctorLatestHistoryIdForArticle_(B,a.url),'H000001');assert.equal(c.sbmHistoryMeasurementState_(q).target,0);assert(c.sbmHistoryMeasurementState_(q).complete);assert.equal(c.sbmNextWeeklyDueDate_(q),null);
  assert.equal(c.sbmRecordWeeklyMeasurement_(q).reason,'quality_repair_excluded');assert.equal(c.sbmV965StoredOutcome_(q['最終判定'],'対象外',true),q['最終判定']);
  const old=plain(c.sbmHomeTreatmentHistoryStats_([ordinary],'x')),now=plain(c.sbmHomeTreatmentHistoryStats_(both,'x'));assert.deepEqual(now,old);assert.deepEqual(plain(c.sbmHomeWeeklyActivity_(both)),plain(c.sbmHomeWeeklyActivity_([ordinary])));
  const other={...q,ArticleID:'A000900','記事URL':site+'entry/2026/02/02/040000'};
  assert.equal(Object.keys(c.sbmLatestEffectHistoryKeys_([other])).length,0);
  const exclusions=c.sbmTodayHistoryExclusionMap_();assert(exclusions.ids[B]);assert(!exclusions.ids[other.ArticleID]);
 });
 await test('Native sort failure does not invalidate appended receipt or cause duplicate on retry',async()=>{
  const saved=rows.slice(),priorWrites=writes.slice(),priorSeq=idSeq;
  rows=rows.filter(x=>x[heads.indexOf('改善履歴ID')]==='H000001');sortFail=true;const count=sortCalls;
  const receipt=c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',p);assert(receipt.ok);assert.equal(receipt.historyOrder,'PENDING');assert.equal(rows.length,2);assert.equal(sortCalls,count+1);
  const retry=c.sbmSiteQualityAuditRegisterRepairHistory(inv2.token,'operator','secret-example',p);assert(retry.duplicate);assert.equal(retry.historyId,receipt.historyId);assert.equal(rows.length,2);assert.equal(sortCalls,count+1);
  rows=saved;writes=priorWrites;idSeq=priorSeq;sortFail=false;
 });
 await test('Explicit UI registration only after wrapper public display confirmation; no raw HTML sent; list shows saved receipt',async()=>{
  const st=await loadFile(secondArticle(data)),e=st.els;await check(st,a,cur);assert(e.recoveryHistoryRegister.disabled);e.recoveryDisplayConfirm.click();assert(!e.recoveryHistoryRegister.hidden);assert(e.recoveryHistoryRegister.disabled);enterAuth(st);
  assert(!e.recoveryHistoryRegister.disabled);confirmAllowed=false;e.recoveryHistoryRegister.click();assert.equal(st.queue.length,0);confirmAllowed=true;e.recoveryHistoryRegister.click();
  const req=st.queue.shift();assert.equal(req.method,'sbmSiteQualityAuditRegisterRepairHistory');assert(req.args[3].confirmed&&req.args[3].displayConfirmed);assert(!JSON.stringify(req.args[3]).includes(a.proposedBody));
  req.ok({ok:true,articleId:a.articleId,historyId:'H000002'});assert(e.recoveryHistoryStatus.textContent.includes('H000002'));assert(e.recoveryHistoryRegister.hidden);assert(e.recoveryCopy.disabled);assert(!e.recoveryNext.disabled);
 });
 await test('Reload from same backup; read-only receipt lookup marks registered without requiring article rewrite',async()=>{
  const st=await loadFile(secondArticle(data)),e=st.els;e.recoveryHistoryLookup.click();const req=st.queue.shift();assert.equal(req.method,'sbmSiteQualityAuditRepairHistoryLookup');assert(!JSON.stringify(req.args).includes(a.originalBody));
  req.ok({token:st.i.token,records:[{articleId:'A0',historyId:'H000002'},{articleId:'A5',historyId:''}]});assert(e.recoveryHistoryStatus.textContent.includes('H000002'));assert(!e.recoveryNext.disabled);assert(e.recoveryCopy.disabled);e.recoveryNext.click();assert.equal(e.recoverySelect.value,'A5');
 });
 console.log(n+' RC77 history-only linkage tests passed (local proofs, mocked spreadsheet, HTTP and UI).');
})().catch(e=>{console.error(e);process.exitCode=1;});
