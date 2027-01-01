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
(async()=>{
 await test('一致時のみ元本文に限定差分を再現しハッシュを検証',async()=>{
  const d=(await read()).diff;
  for(const [id,b] of [['A0',bodyA],['A1',bodyB]]){
   const r=await verify(inv(),d,id,b);assert.equal(r.status,'EXACT_MATCH');assert.equal(r.proposedBody,replay(b,d.patches.find(p=>p.articleId===id)));assert.equal(r.proposedBodySha256,hash(r.proposedBody));
  }
 });
 await test('一文字・空白・改行・別記事・修正済本文は不一致、出力なし',async()=>{
  const d=(await read()).diff;
  for(const b of [bodyA+' ',bodyA.replace('文章','変更'),bodyA.replace(/\n/g,'\r\n'),bodyB,replay(bodyA,d.patches[0])]){
   const r=await verify(inv(),d,'A0',b);assert.equal(r.status,'MISMATCH');assert(!('proposedBody' in r));
  }
 });
 await test('台帳指紋・サイト・重複・対象外・別URLは拒否',async()=>{
  const d=(await read()).diff,i=inv();
  for(const bad of [{...i,token:'changed'},{...i,site:{...i.site,url:'https://different.example/'}},{...i,items:[...i.items,i.items[0]]},{...i,items:i.items.map(x=>x.id==='A0'?{...x,status:'EXCLUDED'}:x)},{...i,items:i.items.map(x=>x.id==='A0'?{...x,url:url(2)}:x)}])await assert.rejects(verify(bad,d,'A0',bodyA));
  await assert.rejects(verify(i,{...d,patches:[...d.patches,d.patches[0]]},'A0',bodyA));
 });
 await test('差分位置・重複・修正後ハッシュ・形式改変を拒否',async()=>{
  const d=(await read()).diff;
  for(const edit of [
    p=>p.operations[0].start++,p=>p.operations[1].start=p.operations[0].start,
    p=>p.operations[0].expected='x'.repeat(p.operations[0].expected.length),p=>p.operations[0].replacement='x',
    p=>p.proposedBodySha256='0'.repeat(64),p=>p.decision='APPROVE',p=>p.section='EXTENDED BODY'
  ]){const bad=plain(d);edit(bad.patches[0]);await assert.rejects(verify(inv(),bad,'A0',bodyA));}
 });
 await test('空入力、上限、NUL、不正サロゲート、出所不明の差分を拒否',async()=>{
  const d=(await read()).diff;
  for(const b of ['',null,'x'.repeat(1500001),'a\u0000','\ud800'])await assert.rejects(verify(inv(),d,'A0',b));
  await assert.rejects(verify(inv(),{...d,sourceFileSha256:'bogus'},'A0',bodyA));await assert.rejects(verify(inv(),{...d,status:'APPLIED'},'A0',bodyA));
 });
 await test('UI: 初期未判断、照合前承認不可、不一致時は出力されない',async()=>{
  const {els,queue,i}=await start();assert(els.mtReviewApprove.disabled);assert(els.mtReviewOutputSection.hidden);enter(els,bodyA+' ');
  await rpcClick(els,queue,i,'mtReviewVerify');assert(els.mtReviewMessage.textContent.includes('不一致'));assert(els.mtReviewApprove.disabled);assert.equal(els.mtReviewOutput.value,'');
  els.mtReviewApprove.click();assert.equal(queue.length,0);
 });
 await test('UI: 一致だけでは本文非表示、明示承認と再認証後だけ出力、JSONは本文なし',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');assert(!els.mtReviewApprove.disabled);assert(els.mtReviewOutputSection.hidden);
  await rpcClick(els,queue,i,'mtReviewApprove');assert(!els.mtReviewOutputSection.hidden);assert(!els.mtReviewCopy.disabled);
  const d=(await read()).diff;assert.equal(els.mtReviewOutput.value,replay(bodyA,d.patches[0]));assert(els.mtReviewCounts.textContent.includes('承認 1件'));
  await rpcClick(els,queue,i,'mtReviewSave');const record=JSON.parse(els.exportText.value);assert.equal(record.status,'LOCAL_REVIEW_NOT_APPLIED');assert.equal(record.records[0].decision,'APPROVE');assert.equal(record.records[0].verification,'EXACT_MATCH');assert(record.records.every(r=>r.applied===false));assert(!els.exportText.value.includes('文章'));assert(!els.exportText.value.includes('proposedBody"'));assert.equal(record.records[1].decision,'UNREVIEWED');
 });
 await test('UI: 入力変更で承認・出力・コピーを無効化、切替で本文を消去',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewApprove');
  enter(els,bodyA+' ');assert(els.mtReviewOutputSection.hidden);assert.equal(els.mtReviewOutput.value,'');assert(els.mtReviewApprove.disabled);assert(els.mtReviewCopy.disabled);assert(els.mtReviewCounts.textContent.includes('承認 0件'));
  choose(els,'A1');assert.equal(els.mtReviewBody.value,'');assert(els.mtReviewApprove.disabled);
 });
 await test('UI: 保留・除外独立、対象切替後は再照合必須、保存は確認状態だけ',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewApprove');choose(els,'A1');
  assert(els.mtReviewOutputSection.hidden);assert.equal(els.mtReviewBody.value,'');els.mtReviewHold.click();assert(els.mtReviewCounts.textContent.includes('保留 1件'));
  choose(els,'A0');assert(els.mtReviewApprove.disabled);assert(els.mtReviewOutputSection.hidden);els.mtReviewDecline.click();assert(els.mtReviewCounts.textContent.includes('除外 1件'));
  await rpcClick(els,queue,i,'mtReviewSave');assert.deepEqual(JSON.parse(els.exportText.value).records.map(r=>r.decision),['DECLINE','HOLD']);
 });
 await test('UI: 承認時の権限取消で表示停止、再読込まで操作不可',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');els.mtReviewApprove.click();queue.shift().fail('管理者専用');
  assert(els.mtReviewMessage.textContent.includes('管理者'));assert(els.mtReviewApprove.disabled);assert(els.mtReviewOutputSection.hidden);assert(els.mtReviewSave.disabled);
 });
 await test('UI: 保存時の台帳変更でJSONを出さず本文消去',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewApprove');els.mtReviewSave.click();queue.shift().ok({...i,token:'changed'});
  assert(els.mtReviewSave.disabled);assert(els.mtReviewOutputSection.hidden);assert(!els.exportText||!els.exportText.value);
 });
 await test('UI: 再読込で判断・本文を破棄',async()=>{
  const {els,queue,i}=await start();enter(els,bodyA);await rpcClick(els,queue,i,'mtReviewVerify');await rpcClick(els,queue,i,'mtReviewApprove');els.reload.click();queue.shift().ok(i);
  assert(els.mtPatchSection.hidden);assert(els.mtReviewSection.hidden);assert.equal(els.mtReviewBody.value,'');assert.equal(els.mtReviewOutput.value,'');assert(els.mtReviewSave.disabled);
 });
 console.log(n+' RC60 local patch review tests passed (GAS/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1});
