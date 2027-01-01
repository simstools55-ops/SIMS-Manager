const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const c=vm.createContext({console,Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(x=>x>127?x-256:x)}});
vm.runInContext(code,c);
const plain=x=>JSON.parse(JSON.stringify(x)),site='https://example.hatenablog.com/';
const old=site+'entry/2026/06/18/050000',dest=site+'entry/2025/06/18/050000',a=site+'entry/2026/01/01/040000',b=site+'entry/2026/01/02/040000',emb=site+'entry/2025/06/20/050000',future=site+'entry/2026/07/01/040000',futureOld=site+'entry/2025/07/01/040000';
const row=(id,url,flags={})=>({ArticleID:id,'記事URL':url,'記事タイトル':'title '+id,'管理フラグ':'管理中','記事ステータス':'検索露出待ち',...flags});
const rows=[row('A',a),row('B',b),row('C',dest),row('D',emb),row('E',future)];
const inv=(rr=rows)=>plain(c.sbmSiteQualityAuditInventory_({BlogUrl:site},rr));
const issue=(category,url,href,detail='観測')=>({category,url,detail,...(href===undefined?{}:{href})});
const issues=[issue('EMPTY_HEADING',a),issue('EMPTY_OR_HASH_LINK',a,'#'),issue('DUPLICATE_ID',b),issue('INTERNAL_TARGET_NOT_IN_PUBLISHED_EXPORT',a,old),issue('INTERNAL_TARGET_NOT_IN_PUBLISHED_EXPORT',b,old),issue('INTERNAL_TARGET_NOT_IN_PUBLISHED_EXPORT',a,old),issue('HATENA_EMBED_SUFFIX_REVIEW',b,emb+':embed:cite'),issue('INTERNAL_TARGET_NOT_IN_PUBLISHED_EXPORT',b,futureOld),issue('EXACT_TITLE_DUPLICATE',a),issue('EXACT_TITLE_DUPLICATE',b),issue('IMG_ALT_ABSENT',dest),issue('NO_INBOUND_OUTBOUND_OBSERVED',emb)];
const src=(ii=issues,rr=rows)=>({format:'SIMS_HATENA_EXPORT_AUDIT_PROTOTYPE_V1',meta:{published_count:rr.length,file_sha256:'f'.repeat(64)},inventory:rr.map(x=>({url:x['記事URL'],title:x['記事タイトル']})),findings:ii});
const plan=(s=src(),i=inv())=>plain(c.sbmSiteQualityAuditWorkPlan_(i,s,'EXPORT_ANALYSIS'));
const wrap=x=>'<html><body><div class="entry-content">'+x+'</div></body></html>';
const scan=(i,x,h)=>plain(c.sbmSiteQualityAuditAnalyze_(wrap(h),{url:x.url,id:x.id,title:x.title,key:x.key}));
function live(i,selection,results){return plain(c.sbmSiteQualityAuditAggregate_(i,selection,results,null));}
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name);}
test('記事単位で統合・区分は重複計数・ID重複は参照の判断を優先',()=>{
 const p=plan();assert.equal(p.actionArticleCount,2);assert.equal(p.groupCounts.PREPARE,1);assert.equal(p.groupCounts.LINK,2);assert.equal(p.groupCounts.EDITORIAL,2);assert.equal(p.articles[0].id,'A');assert(p.articles.every(x=>x.decision==='REVIEW_REQUIRED'));
 assert.equal(p.reference.optionalArticleCount,2);assert.equal(p.reference.optionalObservations.length,2);assert.equal(p.sourceCoverage.titleDifferences,0);
});
test('同じ旧URLを記事と箇所数で集約し、年だけ前年の完全一致候補を表示',()=>{
 const p=plan(),g=p.linkGroups.find(x=>x.observedUrl===old);assert.equal(g.occurrences,3);assert.deepEqual(g.sourceArticleIds,['A','B']);assert.equal(g.candidate.url,dest);assert.equal(g.candidate.id,'C');assert.equal(g.decision,'REVIEW_REQUIRED');
 assert.equal(p.linkGroups.find(x=>x.observedUrl===futureOld).candidate,null);
});
test('埋め込み候補は接尾辞除去先の完全一致を使い、処置を確定しない',()=>{
 const g=plan().linkGroups.find(x=>x.observedUrl.endsWith(':embed:cite'));assert.equal(g.candidate.url,emb);assert(g.basis.includes('実表示'));
});
test('ファイル内部の置換URL・承認済み差分・タイトルは権威として採用しない',()=>{
 const s=src();s.findings=plain(issues);s.findings[3].candidate_url='https://evil.example/';s.mechanical_preview={plans:[{replacement:'<script>evil</script>'}]};
 s.year_shift_review={candidates:[{candidate_target:'https://evil.example/'}]};s.inventory[0].title='<img onerror=evil>';
 let p=plan(s);assert.equal(p.linkGroups.find(g=>g.observedUrl===old).candidate.url,dest);assert(!JSON.stringify(p).includes('evil'));assert.equal(p.sourceCoverage.titleDifferences,1);assert.equal(p.providedSourceFileSha256,'f'.repeat(64));
});
test('対象外・未登録・照合不能を別計数し、対象外記事へ処置を設定しない',()=>{
 const i=inv([row('A',a),row('B',b,{'管理フラグ':'管理対象外'}),row('C',dest),row('C',emb)]);
 const p=plan(src(),i);assert.equal(p.sourceCoverage.matched,1);assert.equal(p.sourceCoverage.excluded,1);assert.equal(p.sourceCoverage.missing,1);assert.equal(p.sourceCoverage.uncertain,2);
 assert.equal(p.actionArticleCount,1);assert.equal(p.linkGroups.find(x=>x.observedUrl===old).candidate,null);assert(p.skippedFindings>0);
});
test('同じ旧URLが現在台帳に存在する場合は年違い候補を提示しない',()=>{
 const p=plan(src(),inv([...rows,row('OLD',old,{'管理フラグ':'管理対象外'})]));assert.equal(p.linkGroups.find(x=>x.observedUrl===old).candidate,null);
});
test('完全一致のみ。候補が台帳にのみ存在し、元解析記事一覧にない場合は候補にしない',()=>{
 const e=rows.filter(x=>x.ArticleID!=='C');const p=plan(src(issues.filter(f=>f.url!==dest),e));assert.equal(p.linkGroups.find(x=>x.observedUrl===old).candidate,null);
});
test('別ブログ・重複URL・下書き候補・未登録の指摘・形式違いを拒否',()=>{
 for(const change of [s=>s.inventory[0].url='https://evil.example/entry/a',s=>s.inventory[0].url=s.inventory[1].url,s=>s.inventory[0].published=false,s=>s.findings.push(issue('EMPTY_HEADING',site+'entry/other')),s=>s.meta.published_count++,s=>s.format='SIMS_SITE_QUALITY_AUDIT_V1',s=>s.inventory[0].url=site+'entry/../escape']){
  const s=plain(src());change(s);assert.throws(()=>plan(s));
 }
});
test('一致記事なしは停止、プロトタイプの不明分類は処置なし',()=>{
 assert.throws(()=>plan(src(),inv([row('X',site+'entry/x')])),/完全一致/);
 const s=src([issue('__proto__',a),issue('constructor',a)]);const p=plan(s);assert.equal(p.actionArticleCount,0);assert.equal(p.unrecognizedFindings,2);
});
test('全件静的検査でない場合、本文リンク未観測を記事改善候補にしない',()=>{
 const i=inv(),r=live(i,['A'],[scan(i,i.items[0],'<h2>内容</h2><p>記事</p>')]);
 const p=plain(c.sbmSiteQualityAuditWorkPlan_(i,r,'LIVE_STATIC'));assert.equal(p.actionArticleCount,0);assert(p.siteTasks.some(x=>x.label.includes('範囲を広げ')));
});
test('ライブ監査における確認事実と要確認・未確認を分類、出力上限は明示',()=>{
 const i=inv(),r=live(i,['A'],[scan(i,i.items[0],'<h2></h2><a href="'+old+'">リンク</a><a href="'+a+'">自分</a>')]);r.issueOutputTruncated=true;
 const p=plain(c.sbmSiteQualityAuditWorkPlan_(i,r,'LIVE_STATIC'));assert.equal(p.groupCounts.PREPARE,1);assert.equal(p.groupCounts.LINK,1);assert.equal(p.linkGroups[0].candidate.url,dest);assert(p.siteTasks.some(x=>x.label.includes('出力上限')));
 assert(p.articles[0].items.some(x=>x.code==='HTML_EMPTY_HEADING'));assert(p.articles[0].items.some(x=>x.code==='HTML_SELF_REFERENCE'));
});
test('ライブの取得HTMLから空見出し等の事実を確認できない場合は差分準備へ分類しない',()=>{
 const i=inv(),r=live(i,['A'],[scan(i,i.items[0],'<p>本文</p>')]);r.issues.push({articleId:'A',articleUrl:a,classification:'REVIEW_CANDIDATE',code:'HTML_EMPTY_HEADING',detail:'不明'});
 const p=plain(c.sbmSiteQualityAuditWorkPlan_(i,r,'LIVE_STATIC'));assert.equal(p.groupCounts.PREPARE,0);assert.equal(p.groupCounts.VERIFY,1);
});
test('全件取得の本文発受リンク未観測だけを任意編集候補にする。類似ペアは一括修正にしない',()=>{
 const i=inv(),r=live(i,i.items.map(x=>x.id),i.items.map((x,j)=>scan(i,x,'<h2>題名'+j+'</h2><p>本文'+j+'</p>')));
 const p=plain(c.sbmSiteQualityAuditWorkPlan_(i,r,'LIVE_STATIC'));assert.equal(p.groupCounts.EDITORIAL,5);assert(p.articles.every(x=>x.items.some(y=>y.code==='NO_OBSERVED_LINKS')));assert(!p.articles.some(x=>x.items.some(y=>y.code==='SIMILAR_STRUCTURE_REVIEW')));
});
test('最大5000件を超える解析一覧・20000件を超える指摘は拒否',()=>{
 let s=src();s.inventory=new Array(5001).fill(s.inventory[0]);s.meta.published_count=5001;assert.throws(()=>plan(s));s=src();s.findings=new Array(20001).fill(s.findings[0]);assert.throws(()=>plan(s));
});
function elem(){return {value:'',textContent:'',hidden:false,disabled:false,children:[],events:{},get firstChild(){return this.children[0]},appendChild(x){this.children.push(x)},removeChild(x){this.children.splice(this.children.indexOf(x),1)},addEventListener(k,fn){this.events[k]=fn},click(){if(!this.disabled&&this.events.click)this.events.click()},focus(){},select(){}}}
const context=()=>{
 const els={},queue=[],timers=[];
 const doc={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem()};
 const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
 const h=c.sbmSiteQualityAuditDialogHtml_(),script=h.match(/<script>([\s\S]*?)<\/script>/)[1];assert(!script.includes('innerHTML'));
 vm.runInNewContext(script,{document:doc,google:{script:{run:proxy}},setTimeout:f=>timers.push(f),confirm:()=>true,console});
 return {els,queue,timers};
};
(async()=>{
 const {els,queue}=context(), i=inv();queue.shift().ok(i);assert.equal(els.workLoad.disabled,false);
 let fileReads=0;els.workFile.files=[{size:2000,text:async()=>{fileReads++;return JSON.stringify(src())}}];
 els.workLoad.click();assert.equal(queue[0].method,'sbmSiteQualityAuditInventory');assert.equal(queue[0].args.length,0);assert.equal(fileReads,0);
 queue.shift().ok(i);await new Promise(r=>setImmediate(r));
 assert.equal(fileReads,1);assert.equal(els.workSection.hidden,false);assert.equal(els.workTotal.textContent,'2');assert.equal(els.workRows.children.length,2);assert.equal(els.workLinkRows.children.length,3);
 assert.equal(queue.length,0);els.workFilter.value='PREPARE';els.workFilter.events.change();assert.equal(els.workRows.children.length,1);
 els.workSave.click();const p=JSON.parse(els.exportText.value);assert.equal(p.format,'SIMS_SITE_QUALITY_WORK_PLAN_V1');assert.equal(p.source,'EXPORT_ANALYSIS');assert.equal(p.actionArticleCount,2);
 console.log('PASS '+(++n)+' 管理者再照合→ブラウザー内ファイル読込→絞込→作業JSON保存（ファイルをサーバーに送信するRPCなし）');
 // Revoked operator or changed inventory must stop before opening/reading the local file.
 els.workLoad.click();queue.shift().fail('管理者専用');await new Promise(r=>setImmediate(r));assert.equal(fileReads,1);assert(els.message.textContent.includes('管理者'));
 els.workLoad.click();queue.shift().ok({...i,token:'CHANGED'});await new Promise(r=>setImmediate(r));assert.equal(fileReads,1);assert(els.message.textContent.includes('台帳が変わりました'));
 console.log('PASS '+(++n)+' 権限取消・台帳変更時はファイル読込前に拒否');
 els.workFile.files=[{size:6*1024*1024,text:async()=>{fileReads++;return '{}'}}];els.workLoad.click();assert.equal(queue.length,0);assert.equal(fileReads,1);assert(els.message.textContent.includes('5MB'));
 console.log('PASS '+(++n)+' サイズ超過でRPCも読込もしない');
 console.log(n+' RC58 work plan tests passed (GAS/browser I/O mocked).');
})().catch(e=>{console.error(e);process.exitCode=1});
