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
let n=0;async function test(label,fn){await fn();console.log('PASS '+(++n)+' '+label);}
(async()=>{
 await test('MTの公開・下書きと台帳対象外の分離、ファイル全体SHA256',async()=>{
  const r=await read();assert.equal(r.analysis.meta.record_count,5);assert.equal(r.analysis.meta.published_count,4);assert.equal(r.analysis.meta.draft_count,1);assert.equal(r.analysis.meta.html_checked,4);
  assert.equal(r.diff.sourceFileSha256,hash(data()));assert(!JSON.stringify(r).includes('秘密下書き'));assert(!r.diff.patches.some(p=>p.articleId==='A4'));assert.equal(r.diff.patches.length,2);
 });
 await test('空H1と空目次の親項目だけを除去し全子項目保持、本文ハッシュ・UTF16オフセットを検証',async()=>{
  const r=await read(),p=r.diff.patches.find(p=>p.articleId==='A0');assert.equal(p.operations.length,2);const after=replay(bodyA,p);
  assert(!after.includes(head));assert(!after.includes('href="#"'));assert(after.includes('href="#topic"'));assert(after.includes('href="#sub"'));assert(after.includes('文章😀'));assert(after.includes('images.example.com/a.jpg'));assert(after.includes(old));assert.equal(p.decision,'UNAPPROVED');
 });
 await test('末尾空見出しの重複IDのみに限定、内容が異なる重複IDは差分なし',async()=>{
  const r=await read(),p=r.diff.patches.find(p=>p.articleId==='A1');assert.equal(p.operations.length,1);const after=replay(bodyB,p);assert.equal(after,'<h2 id="loop">内容</h2><p>本文<a href="#loop">移動</a></p>');assert(!r.diff.patches.find(p=>p.articleId==='A2'));
 });
 await test('年違いリンクは作業候補だけ、置換差分は生成しない',async()=>{
  const r=await read(),p=plain(c.sbmSiteQualityAuditWorkPlan_(inv(),r.analysis,'EXPORT_ANALYSIS'));assert.equal(p.linkGroups.find(g=>g.observedUrl===old).candidate.url,url(1));assert(r.diff.patches.every(p=>p.operations.every(o=>!o.expected.includes(old))));
 });
 await test('空見出しでも目次の親形状が不明・複数・意図的なリンクなら作成を見送る',async()=>{
  for(const a of [bodyA.replace('<a href="#">\u00a0</a>','<a href="#">トップ</a>'),bodyA.replace('<li><a href="#">','<li class="x"><a href="#">'),bodyA.replace(toc,toc+toc),bodyA.replace(head,'<h1 id="">画像<img src="x"></h1>'),bodyA.replace(head,'<h1 id="keep">\u00a0</h1>')]){
   const r=await read(data(a));assert(!r.diff.patches.some(p=>p.articleId==='A0'));
  }
 });
 await test('空の末尾見出しでも非末尾・参照IDの三重複・特殊属性・非空子要素では差分なし',async()=>{
  for(const b of [bodyB+'<p>後続</p>',bodyB.replace('<p>本文','<p id="loop">本文'),bodyB.replace('class="x"','style="display:none"'),bodyB.replace('class="x"></h2>','class="x"><img src="x"></h2>'),bodyB.replace('内容</h2>','</h2>')]){
   const r=await read(data(bodyA,b));assert(!r.diff.patches.some(p=>p.articleId==='A1'));
  }
 });
 await test('EXTENDED BODYをまたぐ差分は生成しない。本文分析は結合',async()=>{
  const s=record(0,bodyA,'Publish',{extended:'<p>追記</p>'})+record(1,bodyB)+record(2,bodyC);
  const r=await read(s);assert(!r.diff.patches.some(p=>p.articleId==='A0'));assert(r.diff.patches.some(p=>p.articleId==='A1'));
 });
 await test('CRLFの入力を保持し差分ハッシュを検証、標準ダウンロードの重複名も受理',async()=>{
  const s=data().replace(/\n/g,'\r\n'),r=await read(s,inv(),host+'.export (1).txt'),p=r.diff.patches.find(p=>p.articleId==='A0');assert(p);const out=replay(bodyA.replace(/\n/g,'\r\n'),p);assert(out.includes('\r\n'));assert.equal(r.diff.sourceFileSha256,hash(s));
 });
 await test('UTF8 BOMを受理しファイルハッシュにはBOMを含める',async()=>{const s='\uFEFF'+data(),r=await read(s);assert.equal(r.diff.sourceFileSha256,hash(s));assert.equal(r.diff.patches.length,2);});
 await test('不正UTF-8、NUL、サイズ不正を拒否',async()=>{
  await assert.rejects(()=>c.sbmSiteQualityAuditMtRead_(inv(),name,new Uint8Array([0xff,0xff]).buffer));await assert.rejects(()=>read(data()+'\u0000'));await assert.rejects(()=>c.sbmSiteQualityAuditMtRead_(inv(),name,{byteLength:33*1024*1024}),/32MB/);
 });
 await test('別ブログ・未一致タイトル・重複BASENAME・日付未定・不正区切りを拒否',async()=>{
  await assert.rejects(()=>read(data(),inv(),'other.hatenablog.com.export.txt'),/標準/);
  const noTitle=rows.map(x=>({...x,'記事タイトル':'別のタイトル'}));await assert.rejects(()=>read(data(),inv(noTitle)),/URL・タイトル/);
  for(const s of [data()+record(0,'重複'),data().replace('STATUS: Publish','STATUS: Future'),data().replace('BASENAME: '+paths[0],'BASENAME: ../escape'),data().slice(0,-10),data().replace('BODY:','UNKNOWN:')])await assert.rejects(()=>read(s));
 });
 await test('解析不明HTMLは未確認として残し、差分には入れない',async()=>{
  const r=await read(data(bodyA+'<script>unterminated'));assert.equal(r.analysis.meta.html_not_checked,1);assert(r.analysis.findings.some(f=>f.category==='RAW_SOURCE_NOT_CHECKED'&&f.url===url(0)));assert(!r.diff.patches.some(p=>p.url===url(0)));
  const p=plain(c.sbmSiteQualityAuditWorkPlan_(inv(),r.analysis,'EXPORT_ANALYSIS'));assert.equal(p.groupCounts.VERIFY,1);
 });
 await test('埋め込み・別記事アンカー・外部リンクを区別、URLの実取得をしない',async()=>{
  const a='<h2 id="here">見出し</h2><p><a href="'+url(1)+':embed">埋込</a><a href="'+url(1)+'#missing">別記事</a><a href="#missing">同一</a><a href="https://external.com">外部</a></p>';
  const r=await read(data(a));const cats=r.analysis.findings.filter(x=>x.url===url(0)).map(x=>x.category);
  assert(cats.includes('HATENA_EMBED_SUFFIX_REVIEW'));assert(cats.includes('CROSS_ARTICLE_ANCHOR_MISSING'));assert(cats.includes('LOCAL_ANCHOR_MISSING'));assert(!r.analysis.findings.some(x=>x.href==='https://external.com'));
 });
 await test('同一記事の元ファイルが最新本文であるとは主張しない。全差分未承認、差分だけ保存',async()=>{
  const r=await read();assert.equal(r.diff.status,'PREVIEW_ONLY');assert(r.diff.patches.every(p=>p.verification==='EXPORT_SNAPSHOT_ONLY'&&p.decision==='UNAPPROVED'));assert(!JSON.stringify(r.diff).includes('秘密下書き'));assert(!('body' in r.diff.patches[0]));
 });
 function elem(){return {value:'',textContent:'',hidden:false,disabled:false,children:[],events:{},get firstChild(){return this.children[0]},appendChild(x){this.children.push(x)},removeChild(x){this.children.splice(this.children.indexOf(x),1)},addEventListener(k,fn){this.events[k]=fn},click(){if(!this.disabled&&this.events.click)this.events.click()},focus(){},select(){}}}
 function ui(){const els={},queue=[],timers=[];const d={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem()};const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
  const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));new vm.Script(script);vm.runInNewContext(script,{...globals,document:d,google:{script:{run:proxy}},setTimeout:fn=>timers.push(fn),confirm:()=>true});return {els,queue,timers};}
 await test('管理者再認証→ファイルローカル処理→表示・差分JSON保存（RPCへファイル送信なし）',async()=>{
  const {els,queue}=ui(),i=inv();queue.shift().ok(i);let reads=0;els.mtFile.files=[{name,size:1000,arrayBuffer:async()=>{reads++;return bytes(data())}}];
  els.mtLoad.click();assert.equal(queue[0].method,'sbmSiteQualityAuditInventory');assert.equal(queue[0].args.length,0);assert.equal(reads,0);queue.shift().ok(i);
  for(let round=0;round<100&&els.mtLoad.disabled;round++)await new Promise(r=>setTimeout(r,5));
  assert.equal(reads,1);assert(!els.mtPatchSection.hidden);assert.equal(els.mtPatchRows.children.length,2);assert(els.mtPatchCount.textContent.includes('3箇所'));assert.equal(queue.length,0);
  els.mtSave.click();assert.equal(JSON.parse(els.exportText.value).format,'SIMS_HATENA_EXPORT_PATCH_PREVIEW_V1');
  els.workSave.click();assert.equal(JSON.parse(els.exportText.value).rawExport.patchArticles,2);
 });
 await test('権限取消・台帳変更・サイズ上限でファイル読込前に停止',async()=>{
  const {els,queue}=ui(),i=inv();queue.shift().ok(i);let reads=0;els.mtFile.files=[{name,size:1000,arrayBuffer:async()=>{reads++;return bytes(data())}}];els.mtLoad.click();queue.shift().fail('管理者専用');assert.equal(reads,0);assert(els.message.textContent.includes('管理者'));
  els.mtLoad.click();queue.shift().ok({...i,token:'changed'});assert.equal(reads,0);assert(els.message.textContent.includes('台帳が変わりました'));
  els.mtFile.files=[{name,size:33*1024*1024,arrayBuffer:async()=>{reads++;return bytes(data())}}];els.mtLoad.click();assert.equal(queue.length,0);assert.equal(reads,0);assert(els.message.textContent.includes('32MB'));
 });
 console.log(n+' RC59 MT audit and exact diff tests passed (GAS/browser IO mocked).');
})().catch(e=>{console.error(e);process.exitCode=1});
