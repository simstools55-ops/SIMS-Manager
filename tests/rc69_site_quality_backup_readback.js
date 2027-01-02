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
 let confirmAllowed=true,downloadMode=false,downloadCount=0;
 function ui(){const els={},queue=[],timers=[],intervals=new Map();let elapsed=0,intervalId=0;class Clock extends Date{static now(){return Date.now()+elapsed;}}const d={getElementById(k){return els[k]||(els[k]=elem())},createElement:tag=>{const x=elem();if(tag==="a"&&downloadMode){x.click=()=>{downloadCount++;};x.remove=()=>{};}return x;},body:elem(),execCommand:()=>true};const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
  const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));new vm.Script(script);vm.runInNewContext(script,{...globals,document:d,google:{script:{run:proxy}},setTimeout:fn=>timers.push(fn),setInterval:fn=>{intervals.set(++intervalId,fn);return intervalId;},clearInterval:id=>intervals.delete(id),Date:Clock,Blob:global.Blob,URL:downloadMode?class TestURL extends URL{static createObjectURL(){return "blob:test";}static revokeObjectURL(){}}:URL,confirm:()=>confirmAllowed});return {els,queue,timers,intervals,advance:ms=>{elapsed+=ms;for(const fn of intervals.values())fn();}};}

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
(async()=>{
 const data=await backup(),i=inv(),a=data.articles[0];
 await test('Backup source, proposal, XML hashes, exact href replay and current registered target validated',async()=>{
  const r=await c.sbmSiteQualityAuditHatenaBackupRead_(i,data);assert.equal(r.articles.length,1);assert.equal(r.articles[0].operations.length,a.operations.length);
  assert.equal(r.articles[0].proposedBody,a.proposedBody);
  const changed=plain(data);changed.inventoryFingerprint='historical';assert((await c.sbmSiteQualityAuditHatenaBackupRead_(i,changed)).inventoryChanged);
 });
 await test('Reject changed site, source, hash, operation, missing target and duplicate article',async()=>{
  const reject=async d=>assert.rejects(()=>c.sbmSiteQualityAuditHatenaBackupRead_(i,d));
  for(const fn of [d=>d.site='https://other.hatenablog.com/',d=>d.articles[0].originalBody+=' ',d=>d.articles[0].responseXml+=' ',d=>d.articles[0].operations[0].start++,d=>d.articles[0].articleId='A4',d=>d.articles.push(d.articles[0]),d=>d.articles[0].applied=true]){
   const d=plain(data);fn(d);await reject(d);
  }
  await assert.rejects(()=>c.sbmSiteQualityAuditHatenaBackupRead_(inv([row(0)]),data));
  const d=plain(data),x=d.articles[0];x.operations[0].replacement=site+'entry/2024/06/18/050000';x.proposedBody=replay(a.originalBody,a).replace(a.operations[0].replacement,x.operations[0].replacement);x.proposedBodySha256=hash(x.proposedBody);await reject(d);
 });
 await test('Forged hash and replay with replacement outside href rejected',async()=>{
  const d=plain(data),x=d.articles[0],o=x.operations[0];
  x.originalBody='<p>'+o.expected+'</p>'+x.originalBody;x.bodySha256=hash(x.originalBody);x.operations=[{...o,start:3,end:3+o.expected.length}];x.proposedBody=x.originalBody.slice(0,3)+o.replacement+x.originalBody.slice(3+o.expected.length);x.proposedBodySha256=hash(x.proposedBody);
  await assert.rejects(()=>c.sbmSiteQualityAuditHatenaBackupRead_(i,d));
 });
 await test('Import uses inventory only; read-only original match enables manual copy; expiration blocks reuse',async()=>{
  const st=await loadFile(data);assert(!st.els.recoveryDetails.hidden);assert(st.els.recoveryCopy.disabled);assert.equal(st.queue.length,0);
  await live(st,member());assert(st.els.recoveryState.textContent.includes('修正前'));assert(!st.els.recoveryCopy.disabled);st.els.recoveryCopy.click();assert.equal(st.els.recoveryOutput.value,a.proposedBody);
  st.advance(121000);st.els.recoveryCopy.click();assert(st.els.recoveryCopy.disabled);assert.equal(st.queue.length,0);
 });
 await test('Proposed match is verification only; changed source, dates, or link responses never enable copy',async()=>{
  for(const [response,valid,msg] of [[member('A0',0,a.proposedBody),true,'修正後予定本文と完全一致'],[member('A0',0,testBody+' '),true,'一致しません'],[member('A0',0,testBody,{updated:'2025-05-01T12:00:00+09:00'}),true,'一致しません'],[member('A0',0,testBody,{published:'2025-05-01T12:00:00+09:00'}),true,'一致しません'],[member(),false,'コピーは無効']]){
   const st=await loadFile(data);await live(st,response,valid);assert(st.els.recoveryState.textContent.includes(msg),st.els.recoveryState.textContent);assert(st.els.recoveryCopy.disabled);assert(st.els.recoveryOutputBox.hidden);
  }
 });
 await test('Invalid file or changed inventory rejects before any article GET; selecting new file invalidates existing review',async()=>{
  const d=plain(data);d.articles[0].bodySha256='0'.repeat(64);const st=await loadFile(d);assert(st.els.recoveryDetails.hidden);assert(st.els.recoveryCheck.disabled);assert(st.els.recoveryCopy.disabled);assert.equal(st.queue.length,0);
  const ok=await loadFile(data);await live(ok,member());ok.els.recoveryFile.events.change();assert(ok.els.recoveryDetails.hidden);assert(ok.els.recoveryCopy.disabled);assert(ok.els.recoveryOutputBox.hidden);
 });
 console.log(n+' RC69 backup resume/readback tests passed (mocked HTTP and UI).');
})().catch(e=>{console.error(e);process.exitCode=1;});
