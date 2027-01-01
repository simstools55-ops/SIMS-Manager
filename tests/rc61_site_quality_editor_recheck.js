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

const recheck=(i,d,id,b)=>c.sbmSiteQualityAuditEditorRecheck_(i,d,id,b);
const currentA=' \n'+bodyA.replace(head,'<h1>&nbsp;</h1>').replace(toc,'<p>[:contents]</p>').replace(' id="topic"','').replace(' id="sub"','');
const currentB=bodyB.replace('class="x"','class="y"')+'\n';
const removesA=currentA.replace('<h1>&nbsp;</h1>','');
(async()=>{
 await test('MTと不一致でも目次マーカー形式の現在本文から空H1だけを再生成',async()=>{
  const d=(await read()).diff;assert.equal((await verify(inv(),d,'A0',currentA)).status,'MISMATCH');
  const r=await recheck(inv(),d,'A0',currentA);
  assert.equal(r.status,'CURRENT_BODY_SAFE');assert.equal(r.mtComparison,'MISMATCH');assert.equal(r.operations.length,1);assert.equal(r.operations[0].expected,'<h1>&nbsp;</h1>');
  assert.equal(r.proposedBody,removesA);assert.equal(r.proposedBodySha256,hash(removesA));assert.notEqual(r.proposedBodySha256,d.patches[0].proposedBodySha256);
  assert(r.proposedBody.includes('[:contents]'));assert(r.proposedBody.includes(old));assert(r.proposedBody.includes('文章😀'));assert.equal(r.observed.staticToc,0);
 });
 await test('改行差と静的目次の両方を現在の本文から新たに処理する',async()=>{
  const d=(await read()).diff,b=bodyA.replace(/\n/g,'\r\n');
  const r=await recheck(inv(),d,'A0',b);assert.equal(r.status,'CURRENT_BODY_SAFE');assert.equal(r.operations.length,2);
  assert.equal(r.proposedBody,replay(bodyA,d.patches[0]).replace(/\n/g,'\r\n'));assert.equal(r.observed.staticToc,1);
 });
 await test('末尾の空重複ID見出しは同じIDについてのみ変更',async()=>{
  const d=(await read()).diff,r=await recheck(inv(),d,'A1',currentB);
  assert.equal(r.status,'CURRENT_BODY_SAFE');assert.equal(r.operations.length,1);assert.equal(r.proposedBody,currentB.replace('<h2 id="loop" class="y"></h2>',''));
  const other=currentB.replace(/loop/g,'different');const x=await recheck(inv(),d,'A1',other);
  assert.equal(x.status,'CURRENT_BODY_NO_SAFE_PATCH');assert(!('proposedBody' in x));
 });
 await test('空見出しが既にない場合は修正不要の候補・本文出力なし',async()=>{
  const d=(await read()).diff,r=await recheck(inv(),d,'A0',removesA);
  assert.equal(r.status,'CURRENT_BODY_NO_SAFE_PATCH');assert.equal(r.observed.emptyH1,0);assert(!('proposedBody' in r));
 });
 await test('本文内容が違う記事・内容が更新された記事は承認候補にならない',async()=>{
  const d=(await read()).diff;
  for(const b of [currentA.replace('文章😀','別の文章'),bodyB,currentA+'<p>追記</p>']){
   const r=await recheck(inv(),d,'A0',b);assert.equal(r.status,'CURRENT_BODY_IDENTITY_UNCONFIRMED');assert(!('proposedBody' in r));
  }
 });
 await test('意図不明な属性・中身がある見出し・曖昧な目次は出力しない',async()=>{
  const d=(await read()).diff;
  for(const b of [currentA.replace('<h1>&nbsp;</h1>','<h1 class="hidden">&nbsp;</h1>'),currentA.replace('<h1>&nbsp;</h1>','<h1 id="top">&nbsp;</h1>'),currentA.replace('<h1>&nbsp;</h1>','<h1><span></span></h1>'),currentA.replace('<p>[:contents]</p>','<ul class="table-of-contents"><li><a href="#topic">内容</a></li></ul>')]){
   const r=await recheck(inv(),d,'A0',b);assert(r.status.startsWith('CURRENT_BODY_'));assert.notEqual(r.status,'CURRENT_BODY_SAFE');assert(!('proposedBody' in r));
  }
 });
 await test('全文ページ・不正HTML・元データから別ルールに逸脱した問題は拒否',async()=>{
  const d=(await read()).diff;
  for(const b of ['<!doctype html><html><body>'+currentA+'</body></html>',currentA+'<script>unterminated',currentA.replace('<h1>','<h1 x="1" x="2">')]){
   const r=await recheck(inv(),d,'A0',b);assert.equal(r.status,'CURRENT_BODY_NOT_CHECKED');
  }
  const r=await recheck(inv(),d,'A0',removesA.replace('<h2>','<h2 id="dup">')+'<h2 id="dup"></h2>');
  assert.equal(r.status,'CURRENT_BODY_NO_SAFE_PATCH');
 });
 await test('元差分の対応ハッシュ欠損、台帳不一致、対象外、重複は拒否',async()=>{
  const d=(await read()).diff,changed=plain(d);delete changed.patches[0].editorIdentitySha256;
  assert.equal((await recheck(inv(),changed,'A0',currentA)).status,'CURRENT_BODY_IDENTITY_UNCONFIRMED');
  await assert.rejects(recheck({...inv(),token:'changed'},d,'A0',currentA));
  const i=inv();await assert.rejects(recheck({...i,items:i.items.map(x=>x.id==='A0'?{...x,status:'EXCLUDED'}:x)},d,'A0',currentA));
  await assert.rejects(recheck(i,d,'A2',currentA));
 });
 await test('UI: 区別された明示再点検→新差分表示→再認証・承認のみHTML出力',async()=>{
  const {els,queue,i}=await start();assert(els.mtReviewRecheck.disabled);
  enter(els,currentA);await rpcClick(els,queue,i,'mtReviewVerify');assert(!els.mtReviewRecheck.disabled);assert(els.mtReviewApprove.disabled);
  await rpcClick(els,queue,i,'mtReviewRecheck');assert(els.mtReviewRecheck.disabled);assert(!els.mtReviewApprove.disabled);assert(!els.mtReviewCurrentPreview.hidden);assert(els.mtReviewOutputSection.hidden);
  await rpcClick(els,queue,i,'mtReviewApprove');assert.equal(els.mtReviewOutput.value,removesA);assert(!els.mtReviewOutputSection.hidden);assert(!els.mtReviewCopy.disabled);
  await rpcClick(els,queue,i,'mtReviewSave');const r=JSON.parse(els.exportText.value).records[0];
  assert.equal(r.verification,'CURRENT_BODY_SAFE');assert.equal(r.mtComparison,'MISMATCH');assert.equal(r.decision,'APPROVE');assert.equal(r.currentProposalSha256,hash(removesA));assert.notEqual(r.currentProposalSha256,r.proposedBodySha256);assert(!r.applied);assert(!els.exportText.value.includes('文章'));
 });
 await test('UI: 不一致後の現在本文再点検で対応なし・条件なしなら承認不可',async()=>{
  for(const b of [currentA+'<p>別の文章</p>',removesA]){
   const {els,queue,i}=await start();enter(els,b);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewRecheck');
   assert(els.mtReviewApprove.disabled);assert(els.mtReviewOutputSection.hidden);assert(els.mtReviewCurrentPreview.hidden);assert(els.mtReviewMessage.textContent.includes('保留'));
  }
 });
 await test('UI: 新差分確認後の入力変更でプレビュー・承認・出力を無効化',async()=>{
  const {els,queue,i}=await start();enter(els,currentA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewRecheck');
  enter(els,currentA+' ');assert(els.mtReviewApprove.disabled);assert(els.mtReviewRecheck.disabled);assert(els.mtReviewCurrentPreview.hidden);assert(els.mtReviewOutputSection.hidden);
 });
 await test('UI: 再点検権限取消、再承認時台帳変更の双方で停止',async()=>{
  let {els,queue,i}=await start();enter(els,currentA);await rpcClick(els,queue,i,'mtReviewVerify');els.mtReviewRecheck.click();queue.shift().fail('管理者専用');assert(els.mtReviewApprove.disabled&&els.mtReviewRecheck.disabled);
  ({els,queue,i}=await start());enter(els,currentA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewRecheck');els.mtReviewApprove.click();queue.shift().ok({...i,token:'changed'});assert(els.mtReviewApprove.disabled);assert(els.mtReviewCurrentPreview.hidden);assert(els.mtReviewOutputSection.hidden);
 });
 console.log(n+' RC61 recheck tests passed (GAS/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1});
