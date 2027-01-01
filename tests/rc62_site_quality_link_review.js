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
 function ui(){const els={},queue=[],timers=[];const d={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem()};const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
  const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));new vm.Script(script);vm.runInNewContext(script,{...globals,document:d,google:{script:{run:proxy}},setTimeout:fn=>timers.push(fn),confirm:()=>true});return {els,queue,timers};}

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
(async()=>{
 await test('通常リンク年違いのみ対象、元記事の文言と出現回数・本文対応ハッシュを持つ',async()=>{
  const p=await raw();assert.equal(p.linkGroups.length,2);const g=p.linkGroups.find(g=>g.observedUrl===old);assert.equal(g.occurrences,2);assert.deepEqual(g.anchorObservations.map(x=>x.anchor),['参照','別の案内']);assert(g.anchorObservationsComplete);assert(c.sbmSiteQualityAuditLinkEligible_(g,inv().site));assert(/^[0-9a-f]{64}$/.test(p.linkSourceEvidence.find(x=>x.id==='A0').identitySha256));
  const embed=await raw(grouped+'<a href="'+url(1)+':embed">カード</a>');assert(!c.sbmSiteQualityAuditLinkEligible_(embed.linkGroups.find(g=>g.observedUrl.endsWith(':embed')),inv().site));
 });
 await test('サーバー: 旧404・候補200/自己canonical/本文の証拠だけで承認候補',async()=>{
  const i=inv();await server(i,404,200,async requests=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(x.eligible);assert(x.targetCanonical&&x.targetBody);assert.deepEqual(requests.map(q=>q.url),[old,url(1)]);assert(requests.every(q=>q.opt.followRedirects===false&&q.opt.method==='get'));assert(!('html' in x));});
 });
 await test('サーバー: 旧200、301、403は置換候補にせず2回目取得もしない',async()=>{
  const i=inv();for(const code of [200,301,403,500])await server(i,code,200,async req=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(!x.eligible);assert.equal(req.length,1);});
 });
 await test('サーバー: 404/410以外や候補非200・canonical不一致・本文不明を拒否',async()=>{
  const i=inv();for(const f of [404,302,{code:200,html:'<html><head><link rel="canonical" href="'+old+'"></head><body><div class="entry-content"><p>本文</p></div></body></html>'},{code:200,html:'<html><head><link rel="canonical" href="'+url(1)+'"></head><body><p>本文なし</p></body></html>'}])await server(i,410,f,async req=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(!x.eligible);assert.equal(req.length,2);});
 });
 await test('サーバー: 429/503/通信異常で停止、それ以上取得しない',async()=>{
  const i=inv();for(const f of [429,503,'throw'])await server(i,f,200,async req=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(x.stop&&!x.eligible);assert.equal(req.length,1);});
  await server(i,404,429,async req=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(x.stop&&!x.eligible);assert.equal(req.length,2);});
 });
 await test('サーバー: 別サイト・クエリ・埋め込み・任意ID・台帳変更・旧登録済は取得前に拒否',async()=>{
  const i=inv();await server(i,404,200,async req=>{for(const [t,u,id] of [[i.token,old.replace(host,'other.example.com'),'A1'],[i.token,old+'?x=1','A1'],[i.token,old+':embed','A1'],[i.token,old,'A0'],['changed',old,'A1']])assert.throws(()=>c.sbmSiteQualityAuditLinkCheck(t,u,id));assert.equal(req.length,0);});
  const registered=inv([...rows,{...row(1),ArticleID:'OLD','記事URL':old}]);await server(registered,404,200,async req=>{assert.throws(()=>c.sbmSiteQualityAuditLinkCheck(registered.token,old,'A1'));assert(!req.length);});
 });
 await test('現在本文に対し承認した2グループ3箇所を同時にhrefだけ更新',async()=>{
  const i=inv(),p=await raw(),e=p.linkGroups.map(g=>evidence(g,i)),current=grouped.replace(toc,'<p>[:contents]</p>').replace(head,'<h1> </h1>');
  const r=await linkPatch(i,p,'A0',current,e);assert.equal(r.status,'SAFE');assert.equal(r.operations.length,3);assert.equal(r.proposedBody,current.split(old).join(url(1)).split(old2).join(url(2)));assert.equal(r.proposedBodySha256,hash(r.proposedBody));assert(r.proposedBody.includes('[:contents]'));
 });
 await test('記事違い、本文追記、公開ページHTMLは内容不一致で修正不可',async()=>{
  const i=inv(),p=await raw(),e=p.linkGroups.map(g=>evidence(g,i));
  for(const b of [bodyB,grouped+'<p>追記</p>','<html><body>'+grouped+'</body></html>']){const r=await linkPatch(i,p,'A0',b,e);assert.equal(r.status,'IDENTITY_UNCONFIRMED');assert(!('proposedBody' in r));}
 });
 await test('リンク箇所数違い、属性・画像などのリンクはグループごと保留、承認外は不変',async()=>{
  const i=inv(),p=await raw(),g=p.linkGroups.find(x=>x.observedUrl===old),e=[evidence(g,i)];
  for(const b of [grouped.replace('href="'+old+'"','href="'+url(1)+'"'),grouped.replace('href="'+old+'"','href="'+old+'" onclick="x()"'),grouped.replace('>参照</a>','><span>参照</span></a>')]){
   const r=await linkPatch(i,p,'A0',b,e);assert.equal(r.status,'NO_SAFE_PATCH');assert(!('proposedBody' in r));
  }
  const r=await linkPatch(i,p,'A0',grouped,e);assert.equal(r.operations.length,2);assert(r.proposedBody.includes(old2));
 });
 await test('承認結果期限切れ、台帳不一致、他候補、偽HTTP、自己参照を拒否',async()=>{
  const i=inv(),p=await raw(),g=p.linkGroups.find(x=>x.observedUrl===old);
  for(const ev of [evidence(g,i,{checkedAt:new Date(Date.now()-31*60000).toISOString()}),evidence(g,i,{candidateUrl:url(0)}),evidence(g,i,{oldHttp:200}),evidence(g,i,{eligible:false}),evidence(g,i,{inventoryFingerprint:'changed'})])await assert.rejects(linkPatch(i,p,'A0',grouped,[ev]));
  const selfBody=grouped+'<a href="'+site+'entry/2027/01/01/040000">自身</a>',self=await raw(selfBody),sg=self.linkGroups.find(x=>x.candidate&&x.candidate.id==='A0');assert(sg);
  const r=await linkPatch(i,self,'A0',selfBody,[evidence(sg,i)]);assert.equal(r.status,'NO_SAFE_PATCH');assert(r.skipped[0].reason.includes('自己参照'));
 });
 await test('UI: 一括確認、候補の個別承認、1回の本文貼付で3箇所修正案、記録保存',async()=>{
  const st=await startLink();const {els,queue,i,p}=st;assert(!els.linkReviewSection.hidden);assert(els.linkGroupApprove.disabled);
  await checkUI(st);assert(!els.linkGroupApprove.disabled);
  for(const g of p.linkGroups){els.linkGroupSelect.value=g.observedUrl;els.linkGroupSelect.events.change();await rpcClick(els,queue,i,'linkGroupApprove');}
  assert(!els.linkBodySection.hidden);assert.equal(els.linkArticleSelect.value,'A0');els.linkBody.value=grouped;els.linkBody.events.input();
  await rpcClick(els,queue,i,'linkPrepare');assert(!els.linkBodyOutputSection.hidden);assert.equal(els.linkBodyOutput.value,grouped.split(old).join(url(1)).split(old2).join(url(2)));assert(!els.linkCopy.disabled);
  await rpcClick(els,queue,i,'linkReviewSave');const record=JSON.parse(els.exportText.value);assert.equal(record.format,'SIMS_HATENA_LINK_REVIEW_V1');assert(record.records.every(r=>r.applied===false&&r.decision==='APPROVE'));assert(!els.exportText.value.includes('文章'));
  els.linkBody.value+=' ';els.linkBody.events.input();assert(els.linkCopy.disabled&&els.linkBodyOutputSection.hidden);
 });
 await test('UI: 取得中止・通信異常は次の組へ進まない、台帳変化で承認不可',async()=>{
  let st=await startLink();let {els,queue,i,timers,p}=st;els.linkCheckAll.click();let q=queue.shift(),g=p.linkGroups.find(x=>x.observedUrl===q.args[1]);q.ok(evidence(g,i,{eligible:false,stop:true,oldHttp:429}));assert.equal(queue.length,0);assert.equal(timers.length,0);assert(els.linkGroupApprove.disabled);
  st=await startLink();({els,queue,i}=st);await checkUI(st);els.linkGroupApprove.click();queue.shift().ok({...i,token:'changed'});assert(els.linkGroupApprove.disabled&&els.linkCheckAll.disabled);
 });
 console.log(n+' RC62 grouped link review tests passed (GAS/network/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1});
