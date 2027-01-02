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
const targetEvidence={source:'PUBLIC_HTML_STATIC_BODY_EXCERPTS',observedBlocks:2,truncated:false,blocks:[{heading:'データ移行の手順',text:'パソコンを買い替えたときの設定とデータを移行する方法を説明します。'},{heading:'注意点',text:'バックアップを作成してから移行を行います。'}]};
const testBody='<h2>パソコンの買い替え</h2><p>事前に設定とデータの準備を確認してください。<a href="'+old+'">パソコンのデータ移行手順</a> を参考にしてください。</p><p>別の記事もあります。<a href="'+old+'">データ移行の詳しい方法</a></p><p><a href="'+old2+'">バックアップ作成の注意点</a></p>';
const makeResponse=(b,states={})=>({format:'SIMS_LINK_SEMANTIC_REVIEW_RESULT_V1',batch_id:b.payload.batch_id,groups:b.payload.groups.map(g=>({group_id:g.group_id,old_url:g.old_url,candidate_url:g.candidate_url,occurrences:g.source_occurrences.map(o=>({occurrence_id:o.occurrence_id,verdict:states[g.group_id+'/'+o.occurrence_id]||'MATCH',source_excerpt:o.anchor,candidate_evidence_id:g.target_evidence[0].evidence_id,candidate_excerpt:g.target_evidence[0].excerpt.slice(0,20),reason:'抜粋内に対応する説明あり（試験用判定）'}))}))});
(async()=>{
 const i=inv(),p=await raw(testBody,i),groups=p.linkGroups.filter(g=>c.sbmSiteQualityAuditLinkEligible_(g,i.site)),now=Date.now();
 const observations=groups.map(g=>evidence(g,i,{targetEvidence,checkedAt:new Date(now).toISOString()}));
 const build=(ev=observations,time=now)=>c.sbmSiteQualityAuditLinkAiBatch_(i,p,ev,time);
 const b=await build();
 await test('元MTのリンク文言、前後文、見出しを各出現箇所に保持',()=>{const g=b.payload.groups.find(x=>x.old_url===old);assert.equal(g.source_occurrences.length,2);assert(g.source_occurrences[0].before.includes('事前に設定とデータ'));assert(g.source_occurrences[0].after.includes('を参考にしてください'));assert.equal(g.source_occurrences[0].heading,'パソコンの買い替え');assert.equal(g.source_basis,'PUBLISHED_MT_EXPORT_NOT_LIVE_SOURCE');});
 await test('HTTP取得済み候補本文のみ抽出、追加取得・スクリプト出力なし',async()=>{const html='<html><head><link rel="canonical" href="'+url(1)+'"></head><body><div class="entry-content"><h2>移行方法</h2><p>データを移行する方法です。</p><script>SECRET_SCRIPT</script><p>バックアップをします。</p></div><p>OUTSIDE</p></body></html>';await server(i,404,{code:200,html},req=>{const x=c.sbmSiteQualityAuditLinkCheck(i.token,old,'A1');assert(x.eligible);assert.equal(req.length,2);assert(x.targetEvidence.blocks.some(b=>b.heading==='移行方法'&&b.text.includes('データを移行')));assert(!JSON.stringify(x.targetEvidence).includes('SECRET_SCRIPT'));assert(!JSON.stringify(x.targetEvidence).includes('OUTSIDE'));});});
 await test('抽出量制限、抽出範囲を表示',()=>{const html='<div class="entry-content">'+Array.from({length:100},(_,j)=>'<p>本文'+j+' '+('長い文'.repeat(400))+'</p>').join('')+'</div>';const t=c.sbmSiteQualityAuditTokens_(html);assert(t.ok);const x=c.sbmSiteQualityAuditLinkTargetEvidence_(t.tokens);assert(x.truncated);assert(x.blocks.length<=48);assert(x.blocks.every(b=>b.text.length<=650));});
 await test('一括依頼IDは内容に紐づき、対象全箇所、候補引用ID付き',async()=>{assert.equal(b.payload.groups.length,2);assert.equal(b.payload.groups.reduce((n,g)=>n+g.source_occurrences.length,0),3);assert(/^[0-9a-f]{64}$/.test(b.payload.batch_id));assert.equal((await build()).payload.batch_id,b.payload.batch_id);assert(c.sbmSiteQualityAuditLinkAiPrompt_(b).includes('架空の引用は禁止'));});
 await test('期限切れ、HTTP失敗、抜粋無しの案件は評価に入れない',async()=>{await assert.rejects(()=>build(observations,now+1800001));await assert.rejects(()=>build(observations.map(e=>({...e,targetEvidence:null}))));await assert.rejects(()=>build(observations.map(e=>({...e,targetHttp:403}))));const partial=await build([observations[0]]);assert.equal(partial.payload.groups.length,1);assert.equal(partial.skipped.length,1);});
 await test('全箇所一致を推奨、一箇所不一致は非推奨、不明は要確認、承認なし',()=>{const validate=x=>plain(c.sbmSiteQualityAuditLinkAiValidate_(b,JSON.stringify(x)));const a=validate(makeResponse(b));assert(a.every(x=>x.verdict==='APPROVE_RECOMMENDED'&&x.approval==='NOT_GRANTED'));const mix=validate(makeResponse(b,{'L001/S01':'MISMATCH','L002/S01':'UNCERTAIN'}));assert.equal(mix[0].verdict,'NOT_RECOMMENDED');assert.equal(mix[1].verdict,'REVIEW_REQUIRED');});
 await test('別依頼ID、URL変更、案件欠落、重複、架空引用の取込を拒否',()=>{for(const mutate of [r=>r.batch_id='wrong',r=>r.groups[0].old_url='https://other.invalid/',r=>r.groups.pop(),r=>r.groups[1].group_id=r.groups[0].group_id,r=>r.groups[0].occurrences[0].source_excerpt='架空のリンク説明内容',r=>r.groups[0].occurrences[0].candidate_excerpt='存在しない本文引用',r=>r.groups[0].occurrences[0].candidate_evidence_id='T99',r=>r.groups[0].occurrences.pop()]){const r=makeResponse(b);mutate(r);assert.throws(()=>c.sbmSiteQualityAuditLinkAiValidate_(b,JSON.stringify(r)));}});
 await test('UI: 一括依頼作成、回答取込、根拠表示のみ、承認・更新なし',async()=>{const st=await startLink(testBody),{els,queue,timers,i,p}=st;assert(els.linkAiBuild.disabled);els.linkCheckAll.click();for(let idx=0;idx<2;idx++){const q=queue.shift(),g=p.linkGroups.find(x=>x.observedUrl===q.args[1]);q.ok(evidence(g,i,{targetEvidence}));timers.shift()();}assert.equal(queue.length,0);assert(!els.linkAiBuild.disabled);await rpcClick(els,queue,i,'linkAiBuild');assert(!els.linkAiSection.hidden);const payload=JSON.parse(els.linkAiPrompt.value.split('入力JSON：\n')[1]);els.linkAiAnswer.value=JSON.stringify(makeResponse({payload}));els.linkAiAnswer.events.input();await rpcClick(els,queue,i,'linkAiImport');assert(els.linkAiStatus.textContent.includes('置換を推奨 2件'));assert.equal(els.linkGroupDecision.textContent,'未判断');assert(els.linkBodySection.hidden);assert(els.linkAiGroupEvidence.children.some(x=>x.textContent.includes('置換を推奨')));els.linkAiAnswer.value='{}';els.linkAiAnswer.events.input();await rpcClick(els,queue,i,'linkAiImport');assert(els.linkAiStatus.textContent.includes('取り込めません'));assert.equal(els.linkGroupDecision.textContent,'未判断');});
 console.log(n+' RC63 semantic support tests passed (GAS/network/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1;});
