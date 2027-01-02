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
(async()=>{
 await test('旧URLを表示文字列に含むグループは別途検知・AI評価と分離',async()=>{
  const i=inv(),p=await raw(riskBody,i),g=p.linkGroups.find(g=>g.observedUrl===old2);
  assert.equal(c.sbmSiteQualityAuditLinkLabelRisk_(g).length,1);
  assert.equal(c.sbmSiteQualityAuditLinkLabelRisk_(p.linkGroups.find(g=>g.observedUrl===old)).length,0);
  assert.equal(c.sbmSiteQualityAuditLinkLabelRisk_({...g,anchorObservations:[{anchor:'参照 '+old2,articleId:'A0'}]}).length,1);
  const r=await linkPatch(i,p,'A0',riskBody,[evidence(g,i)]);assert.equal(r.status,'NO_SAFE_PATCH');assert(r.skipped[0].reason.includes('表示文字列'));
  const safe=await linkPatch(i,p,'A0',riskBody,p.linkGroups.map(g=>evidence(g,i)));
  assert.equal(safe.status,'SAFE');assert.equal(safe.operations.length,2);assert.equal(safe.skipped.length,1);assert(safe.proposedBody.includes('href="'+old2+'">'+old2));
 });
 await test('一括承認条件：全MATCH・確認済・現在台帳・期限内・未判断・表示URL安全',async()=>{
  const i=inv(),p=await raw(),g=p.linkGroups[0],ev=evidence(g,i),now=Date.parse(ev.checkedAt);
  const r={old_url:g.observedUrl,candidate_url:g.candidate.url,verdict:'APPROVE_RECOMMENDED',occurrences:g.anchorObservations.map(()=>({verdict:'MATCH'}))};
  const can=(x=ev,y=r,d=null,t=now,gg=g)=>c.sbmSiteQualityAuditLinkBulkEligible_(gg,i.site,x,y,d,i.token,t);
  assert(can());assert(!can({...ev,targetHttp:404}));assert(!can({...ev,inventoryFingerprint:'other'}));assert(!can(ev,r,'HOLD'));assert(!can(ev,r,'APPROVE'));assert(!can(ev,{...r,verdict:'REVIEW_REQUIRED'}));assert(!can(ev,{...r,occurrences:[{verdict:'MISMATCH'}]}));assert(!can(ev,r,null,now+1800001));assert(!can(ev,r,null,now-1));assert(!can(ev,r,null,now,{...g,anchorObservations:g.anchorObservations.map(a=>({...a,anchor:g.observedUrl}))}));
 });
 await test('UI: 評価取込後に初期未選択、全選択と解除は承認なし、明示確認後のみ一括承認',async()=>{
  const {els,queue,i}=await loadAI();
  assert.equal(els.linkBulkRows.children.length,2);assert(els.linkBulkApprove.disabled);assert(els.linkBodySection.hidden);
  els.linkBulkSelectAll.click();assert(!els.linkBulkApprove.disabled);assert(els.linkBulkSelected.textContent.includes('選択 2件'));assert(els.linkBodySection.hidden);
  els.linkBulkClear.click();assert(els.linkBulkApprove.disabled);els.linkBulkSelectAll.click();
  confirmAllowed=false;els.linkBulkApprove.click();assert.equal(queue.length,0);assert(els.linkBodySection.hidden);confirmAllowed=true;
  await rpcClick(els,queue,i,'linkBulkApprove');assert.equal(els.linkBulkSelected.textContent.includes('選択 0件'),true);assert(!els.linkBodySection.hidden);assert.equal(els.linkQueueRows.children.length,1);assert(els.linkQueueSummary.textContent.includes('3箇所'));assert.equal(els.linkGroupDecision.textContent,'APPROVE');
 });
 await test('UI: 要確認・非推奨・表示URL注意は一括承認不可、表示URL注意は個別承認も不可',async()=>{
  const {els,queue,i}=await loadAI(riskBody);
  assert(els.linkBulkSummary.textContent.includes('表示URL注意 1件'));els.linkBulkSelectAll.click();assert(els.linkBulkSelected.textContent.includes('選択 1件'));
  await rpcClick(els,queue,i,'linkBulkApprove');els.linkGroupSelect.value=old2;els.linkGroupSelect.events.change();assert(els.linkGroupApprove.disabled);assert.equal(els.linkGroupDecision.textContent,'未判断');
  const other=await loadAI(testBody,{'L001/S01':'UNCERTAIN','L002/S01':'MISMATCH'});assert(other.els.linkBulkSelectAll.disabled);assert(other.els.linkBulkApprove.disabled);assert(other.els.linkBulkSummary.textContent.includes('要確認 1件'));assert(other.els.linkBulkSummary.textContent.includes('非推奨 1件'));
 });
 await test('UI: 単独チェックを選択し残りは未承認、台帳変更は全件不成立',async()=>{
  const {els,queue,i}=await loadAI();
  const checkbox=els.linkBulkRows.children[0].children[0].children[0];checkbox.checked=true;checkbox.events.change();assert(els.linkBulkSelected.textContent.includes('選択 1件'));
  els.linkBulkApprove.click();const q=queue.shift();assert.equal(q.method,'sbmSiteQualityAuditInventory');q.ok({...i,token:'changed'});await settle(els);
  assert(els.linkBodySection.hidden);assert(els.linkBulkApprove.disabled);assert(els.linkReviewMessage.textContent.includes('台帳が変わりました'));
 });
 await test('UI: 修正作業一覧は記事単位、修正案準備・コピー済を区分、本文変更で準備状態解除',async()=>{
  const {els,queue,i}=await loadAI();
  els.linkBulkSelectAll.click();await rpcClick(els,queue,i,'linkBulkApprove');
  els.linkBody.value=testBody;els.linkBody.events.input();await rpcClick(els,queue,i,'linkPrepare');assert(!els.linkBodyOutputSection.hidden);assert(els.linkPatchPreview.textContent.includes(old+' → '+url(1)));assert(els.linkQueueSummary.textContent.includes('準備・コピー済 1'));
  assert(els.linkQueueRows.children[0].children.some(x=>x.textContent.includes('修正案準備済')));
  els.linkCopy.click();assert(els.linkQueueRows.children[0].children.some(x=>x.textContent.includes('コピー済（反映未確認）')));
  els.linkBody.value=testBody+' ';els.linkBody.events.input();assert(els.linkQueueSummary.textContent.includes('未準備 1'));assert(els.linkBodyOutputSection.hidden);
 });
 await test('UI: AI回答編集で一括承認を解除し、改めて承認を要求',async()=>{
  const {els,queue,i}=await loadAI();
  els.linkBulkSelectAll.click();await rpcClick(els,queue,i,'linkBulkApprove');assert(!els.linkBodySection.hidden);
  els.linkAiAnswer.value='{}';els.linkAiAnswer.events.input();assert(els.linkBodySection.hidden);assert(els.linkQueueSection.hidden||els.linkQueueRows.children.length===0);assert.equal(els.linkGroupDecision.textContent,'未判断');assert(els.linkBulkApprove.disabled);
 });
 await test('UI: 承認済み作業一覧の判断記録は未反映で本文を含まず、承認方式と注意を保持',async()=>{
  const {els,queue,i}=await loadAI(riskBody);els.linkBulkSelectAll.click();await rpcClick(els,queue,i,'linkBulkApprove');await rpcClick(els,queue,i,'linkReviewSave');
  const a=JSON.parse(els.exportText.value);assert.equal(a.status,'LOCAL_REVIEW_NOT_APPLIED');assert(a.records.every(r=>r.applied===false));assert(a.records.some(r=>r.approval_method==='AI_ASSISTED_EXPLICIT_BATCH'));assert(a.records.some(r=>r.display_url_risks.length===1));assert(a.article_work_queue.every(x=>x.applied===false));assert(!('proposedBody' in a.article_work_queue[0]));
 });
 await test('UI: 要確認・表示URL注意フィルターでは選択済みの一括承認を無効化',async()=>{
  const {els,queue}=await loadAI(riskBody);els.linkBulkSelectAll.click();assert(!els.linkBulkApprove.disabled);
  els.linkBulkFilter.value='risk';els.linkBulkFilter.events.change();assert.equal(els.linkBulkRows.children.length,1);assert(els.linkBulkSelectAll.disabled);assert(els.linkBulkApprove.disabled);els.linkBulkApprove.click();assert.equal(queue.length,0);
  els.linkBulkFilter.value='ready';els.linkBulkFilter.events.change();assert.equal(els.linkBulkRows.children.length,1);assert(!els.linkBulkApprove.disabled);
 });
 console.log(n+' RC64 bulk approval and work-queue tests passed (GAS/network/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1;});
