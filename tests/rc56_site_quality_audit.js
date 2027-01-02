const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const c=vm.createContext({console,Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(x=>x>127?x-256:x)}});
const code=fs.readFileSync('apps-script/Code.gs','utf8');vm.runInContext(code,c);
const plain=x=>JSON.parse(JSON.stringify(x));
const site='https://example.com/';
const row=(id,url,flags={})=>({ArticleID:id,'記事URL':url,'記事タイトル':id,'管理フラグ':'管理中','記事ステータス':'検索露出待ち','作業状態':'👀 モニター中',rowNumber:2,...flags});
const settings={BlogUrl:site,DailyUpdateRunning:'NO'};
let rows=[row('A1',site+'a1'),row('A2',site+'a2')], calls=[], writes=0, dailyFlag=null, license={status:'ACTIVE',edition:'FULL',ageMs:1};
c.sbmLicenseRc4State_=()=>license;c.sbmGetSettingsMap_=()=>settings;c.sbmSiteQualityAuditReadRows_=()=>rows;
c.PropertiesService={getDocumentProperties:()=>({getProperty:k=>k==='DailyUpdateRunning'?dailyFlag:k==='SIMS_LICENSE_EDITION'?license.edition:null,setProperty(){writes++;throw Error('write forbidden')},setProperties(){writes++;throw Error('write forbidden')}}),getScriptProperties:()=>({getProperty:k=>k==='SBM_SPECIAL_DIAGNOSIS_ADMIN_EMAILS'?'operator@example.com':null})};
c.Session={getActiveUser:()=>({getEmail:()=> 'operator@example.com'})};
const deny=()=>{writes++;throw Error('workflow write forbidden')};
for(const k of ['sbmPersistDailyRuntime_','sbmSetSetting_','sbmAppendObject_','sbmSetArticleWorkStateByIdentity_','sbmLicenseRc4Check_','sbmRegisterCreatorPublicationResponse','sbmDoctorRunHealthCheck'])c[k]=deny;
const head='<html><head></head><body>',tail='</body></html>';
const wrap=(h,extra='')=>head+extra+'<div class="entry-content">'+h+'</div>'+tail;
const item=(url=site+'a1',id='A1',title='A')=>({url,id,title,key:c.sbmSiteQualityAuditAbs_(url).key});
const analyze=(h,url=site+'a1',id='A1')=>plain(c.sbmSiteQualityAuditAnalyze_(h,item(url,id)));
const inventory=(r=rows)=>plain(c.sbmSiteQualityAuditInventory_(settings,r));
function mockFetch(responses){
 calls=[];c.UrlFetchApp={fetch(url,opt){calls.push({url,opt:plain(opt)});let r=responses[url];if(!r)throw Error('unplanned URL');if(r.throw)throw Error('network');return {getResponseCode:()=>r.code??200,getAllHeaders:()=>({'Content-Type':r.type??'text/html; charset=UTF-8'}),getContentText:()=>r.html??wrap('<p>本文</p>')};}};
}
const issue=(r,k)=>r.issues.filter(x=>x.code===k);
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name);}
const h=(body)=>head+'<nav>'+body+'</nav>'+tail;
const homeResponse=(body,extra={})=>({[site]:{html:h(body)},...extra});
const hl=(u,label)=>'<a href="'+u+'">'+label+'</a>';
const home=()=>plain(c.sbmSiteQualityAuditHome(c.sbmSiteQualityAuditInventory().token));
const html200={html:'<html><body>応答</body></html>'};
const meta=(flags)=>plain(c.sbmSiteQualityAuditTitleMeta_(flags));
const related=(r)=>plain(c.sbmSiteQualityAuditAggregate_(r.inv,r.selected,r.results,r.home||null));
const make=(seq,i)=>{const id='A'+i,u=site+'a'+i;return analyze(wrap(seq.split(',').filter(Boolean).map((t,j)=>'<'+t+'>Heading '+i+'-'+j+'</'+t+'>').join('')+'<p>本文'+i+'</p>'),u,id)};
const fixture=(seqs,flags={})=>{const inv=inventory(seqs.map((_,i)=>row('A'+i,site+'a'+i,flags[i]||{})));return {inv,selected:inv.items.map(x=>x.id),results:seqs.map(make)}};
test('管理タイトル未取得・仮表示と代替タイトルを正確に区別',()=>{
 assert.equal(meta({'記事タイトル':'タイトル取得待ち'}).meta.status,'MISSING_OR_PLACEHOLDER');
 assert.equal(meta({'記事タイトル':'（タイトル取得待ち）','H1タイトル':'公開候補'}).meta.status,'PRIMARY_PLACEHOLDER_FALLBACK');
 assert.equal(meta({'記事タイトル':'（タイトル取得待ち）','H1タイトル':'公開候補'}).title,'公開候補');
 assert.equal(meta({'記事タイトル':'','H1タイトル':'有効なH1'}).meta.status,'AVAILABLE');
 assert.equal(meta({'記事タイトル':'タイトル取得待ちとは何か'}).meta.status,'AVAILABLE');
 assert.equal(meta({}).meta.status,'MISSING_OR_PLACEHOLDER');
 assert.equal(meta({'記事タイトル':'タイトル未取得','H1タイトル':'—','SEOタイトル':'取得待ち'}).meta.status,'MISSING_OR_PLACEHOLDER');
});
test('実際の読取列取得：H1タイトル・SEOタイトル・仮表示を読取専用で取得',()=>{
 const headers=['ArticleID','記事URL','記事タイトル','H1タイトル','SEOタイトル','管理フラグ','記事ステータス','作業状態'];
 const data=[['A1',site+'a1','タイトル取得待ち','本文タイトル','','管理中','検索露出待ち','未着手']];
 const original=c.sbmSiteQualityAuditReadRows_;
 // Get the real function from the canonical source and invoke under mocked spreadsheet.
 const m=code.match(/function sbmSiteQualityAuditReadRows_\(\)\{[\s\S]*?\n\}/);
 const real=vm.runInContext('('+m[0]+')',c);
 const sh={getLastRow:()=>2,getLastColumn:()=>headers.length,getName:()=> '記事管理',
  getRange(r,col,n,width){const arr=r===1?[headers]:data;return {getValues:()=>arr.map(a=>a.slice(col-1,col-1+width)),getDisplayValues:()=>arr.map(a=>a.slice(col-1,col-1+width)),setValues:deny}}};
 c.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:()=>sh})};
 const read=plain(real());assert.equal(read[0]['H1タイトル'],'本文タイトル');assert.equal(read[0]['記事タイトル'],'タイトル取得待ち');
 const inv=inventory(read);assert.equal(inv.items[0].title,'本文タイトル');assert.equal(inv.items[0].titleMeta.status,'PRIMARY_PLACEHOLDER_FALLBACK');assert.equal(writes,0);
 c.sbmSiteQualityAuditReadRows_=original;
});
test('単一H1候補は静的観測のみ。複数・空・不在は仮定しない',()=>{
 const a=analyze(wrap('<p>本文</p>','<h1>記事 &amp; 見出し</h1>'));
 assert.equal(a.metrics.publicH1.status,'ONE_STATIC_H1_CANDIDATE');assert.equal(a.metrics.publicH1.candidate,'記事 & 見出し');
 for(const [extra,expected] of [['<h1>A</h1><h1>B</h1>','MULTIPLE_STATIC_H1'],['<h1></h1>','EMPTY_STATIC_H1'],['','NO_STATIC_H1']]){
  const x=analyze(wrap('<p>本文</p>',extra));assert.equal(x.metrics.publicH1.status,expected);assert.equal(x.metrics.publicH1.candidate,null);
 }
});
test('管理タイトルの確認候補は記事品質の指摘から分離。仮表示同士の同一タイトルを誤検出しない',()=>{
 const f=fixture(['h2,h2','h2,h3','h2'],{0:{'記事タイトル':'タイトル取得待ち'},1:{'記事タイトル':'タイトル取得待ち'},2:{'管理フラグ':'管理対象外','記事タイトル':'タイトル取得待ち'}});
 f.results=f.results.slice(0,2);f.selected=f.selected.slice(0,2);
 const r=related(f);assert.equal(r.managementReview.length,2);assert.equal(r.sameTitleCandidates.length,0);assert.equal(r.issueTotal,0);
 assert.equal(r.reviewPlan.find(x=>x.code==='MANAGEMENT_TITLE_REVIEW').count,2);
});
test('類似パターンと完全一致を分け、短い構成は比較不能と明示',()=>{
 const a='h2,h2,h3,h3,h2,h2,h3,h3,h2,h2,h3,h3';
 const b=a+',h2';
 const f=fixture([a,b,a,'h2,h2,h2,h2,h2,h2,h2,h2,h2,h2,h2,h2','h2,h3']);
 const x=related(f),s=x.structureSimilarity;
 assert.equal(s.eligibleArticles,4);assert.equal(s.notComparedArticles.length,1);assert.equal(s.exactShapePairsExcluded,1);
 assert.equal(s.candidatePairCount,2);assert.equal(s.candidateArticleCount,3);assert.equal(s.articleSummaries[0].similarPairCount,2);assert.equal(s.pairs[0].trigramDicePercent,95);
 assert.equal(x.repeatedHeadingShapes.length,1);assert.equal(x.issueTotal,0);assert.equal(x.verdict,'NO_PUBLISH_OR_ADSENSE_VERDICT');
 assert(s.interpretation.includes('品質基準ではない'));
});
test('候補ペアの出力上限と総件数を分離し、決定的に上位を抽出',()=>{
 const f=fixture(Array.from({length:40},(_,i)=>'h2,h3,'.repeat(20)+(i%2?'h2':'h3')));
 const s=related(f).structureSimilarity;
 assert(s.candidatePairCount>150);assert.equal(s.pairs.length,150);assert(s.truncated);assert.equal(s.exactShapePairsExcluded,380);
 assert.deepEqual(s.pairs,related(f).structureSimilarity.pairs);
});
test('全対象取得／一部取得／リンク抽出不完全を区別し、未観測リストを孤立扱いしない',()=>{
 const f=fixture(['h2,h3','h2,h3','h2,h3']);f.results[0]=analyze(wrap('<a href="/a1">B</a>'),site+'a0','A0');
 let r=related(f);assert.equal(r.linkObservation.scope,'ALL_READY_ARTICLES_STATIC');assert.deepEqual(r.noObservedLinks.map(x=>x.id),['A2']);
 f.results.pop();r=related(f);assert.equal(r.linkObservation.scope,'PARTIAL_OR_INCOMPLETE_STATIC');assert.equal(r.noObservedLinks.length,0);assert.equal(r.coverage.pending,1);
 f.results[0].linksComplete=false;r=related(f);assert.equal(r.linkObservation.scope,'PARTIAL_OR_INCOMPLETE_STATIC');
 assert(r.linkObservation.note.includes('孤立'));
});
test('取得ゼロの場合に全範囲・本文リンクの検査完了と表示しない',()=>{
 const f=fixture([]),r=related(f);assert.equal(r.coverage.fullSelectedScope,false);assert.equal(r.coverage.bodyLinkCoverageComplete,false);assert.equal(r.linkObservation.scope,'PARTIAL_OR_INCOMPLETE_STATIC');
});
test('安全な固定ページのURL許可：同一サイト・役割一致・スラッグのみ',()=>{
 const s=c.sbmSiteQualityAuditSite_('https://example.com/blog/');
 for(const u of ['https://example.com/blog/contact','https://example.com/blog/p/contact.html','https://example.com/blog/contact-us/'])assert(c.sbmSiteQualityAuditFoundationUrl_(c.sbmSiteQualityAuditAbs_(u),s,'contact'),u);
 for(const u of ['https://evil.com/blog/contact','http://example.com/blog/contact','https://example.com/contact','https://example.com/blog/contact?x=1','https://example.com/blog/contact#x','https://example.com/blog/42','https://example.com/blog/wp-admin/contact','https://example.com/blog/%63ontact','https://example.com/blog/contactevil','https://example.com/blog/privacy','https://example.com/blog/contact.php','https://example.com/blog/contactXhtml','https://example.com/blog/contact/../contact'])assert(!c.sbmSiteQualityAuditFoundationUrl_(c.sbmSiteQualityAuditAbs_(u),s,'contact'),u);
});
test('4役割最大4件・同種は先頭の安全候補のみ・外部や任意経路は絶対取得しない',()=>{
 const links=hl('/wp-admin/','お問い合わせ')+hl('/contact?x=1','お問い合わせ')+hl('/unknown','お問い合わせ')+hl('/contact','お問い合わせ')+hl('/contact-us','お問い合わせ')+hl('http://example.com/about','運営者')+hl('/about','運営者')+hl('https://evil.com/privacy','プライバシー')+hl('/privacy-policy','プライバシーポリシー')+hl('/advertising-policy','広告ポリシー');
 mockFetch(homeResponse(links,{[site+'contact']:html200,[site+'about']:html200,[site+'privacy-policy']:html200,[site+'advertising-policy']:html200}));
 const r=home();assert.equal(r.reachability.requests,4);assert.equal(r.reachability.stopped,false);
 assert.deepEqual(calls.map(x=>x.url),[site,site+'about',site+'contact',site+'privacy-policy',site+'advertising-policy']);
 assert.equal(r.candidates.contact[0].reachability.status,'NOT_CHECKED_URL_POLICY');assert.equal(r.candidates.contact.at(-1).reachability.status,'NOT_CHECKED_LIMIT_OR_UNSELECTED');
 assert(calls.every(x=>x.opt.method==='get'&&x.opt.followRedirects===false&&x.opt.validateHttpsCertificates===true));assert.equal(writes,0);assert(!JSON.stringify(r).includes('<html>'));
});
test('HTTP200・404/410・302・403・非HTMLを区別し内容正常/不存在を断定しない',()=>{
 const links=hl('/about','運営者')+hl('/contact','お問い合わせ')+hl('/privacy','プライバシー')+hl('/advertising-policy','広告ポリシー');
 for(const status of [404,410]){
  mockFetch(homeResponse(links,{[site+'about']:html200,[site+'contact']:{code:status},[site+'privacy']:{code:302},[site+'advertising-policy']:{code:403}}));
  const r=home();assert.equal(r.candidates.operator[0].reachability.status,'HTML_200_OBSERVED');assert.equal(r.candidates.contact[0].reachability.status,'HTTP_404_410_OBSERVED');assert.equal(r.candidates.privacy[0].reachability.status,'REDIRECT_NOT_FOLLOWED');assert.equal(r.candidates.advertising[0].reachability.status,'NOT_CHECKED_HTTP');assert.equal(r.reachability.requests,4);
  assert(r.candidates.operator[0].reachability.reason.includes('未確認'));
 }
 mockFetch(homeResponse(hl('/about','運営者'),{[site+'about']:{type:'application/pdf'}}));assert.equal(home().candidates.operator[0].reachability.status,'NOT_CHECKED_HTTP');
});
test('任意base hrefおよび候補なし／外部リンクのみはサイト基盤到達未確認',()=>{
 mockFetch({[site]:{html:'<html><head><base href="https://elsewhere.com/"></head><body>'+hl('/contact','お問い合わせ')+'</body></html>'}});
 assert.equal(home().status,'NOT_CHECKED');assert.equal(calls.length,1);
 mockFetch(homeResponse(hl('https://evil.com/contact','お問い合わせ')+hl('/123','運営者')+hl('/contact#x','お問い合わせ')));
 const r=home();assert.equal(r.status,'STATIC_LINK_CANDIDATES');assert.equal(r.candidates.operator[0].reachability.status,'NOT_CHECKED_URL_POLICY');assert.equal(r.candidates.contact[0].reachability.status,'NOT_CHECKED_URL_POLICY');assert.equal(calls.length,1);
});
test('固定ページ取得429・503・その他5xx・通信エラーで後続を止める',()=>{
 const links=hl('/about','運営者')+hl('/contact','お問い合わせ')+hl('/privacy','プライバシー');
 for(const response of [{code:429},{code:503},{code:500},{throw:true}]){
  mockFetch(homeResponse(links,{[site+'about']:response,[site+'contact']:html200,[site+'privacy']:html200}));
  const r=home();assert(r.reachability.stopped);assert.equal(r.reachability.requests,1);assert.equal(r.candidates.contact[0].reachability.status,'NOT_CHECKED_STOPPED');assert.equal(calls.length,2);
 }
});
test('ホーム取得後に日次開始／登録対象変更があれば固定ページGET前に停止',()=>{
 for(const mutate of [()=>{dailyFlag='YES'},()=>{rows=[row('A1',site+'changed')];}]){
  const oldRows=rows;
  mockFetch(homeResponse(hl('/about','運営者'),{[site+'about']:html200}));
  const fetch=c.UrlFetchApp.fetch;c.UrlFetchApp.fetch=(u,opt)=>{const r=fetch(u,opt);if(u===site)mutate();return r};
  const r=home();assert(r.reachability.stopped);assert.equal(r.reachability.requests,0);assert.equal(calls.length,1);
  dailyFlag=null;rows=oldRows;
 }
});
test('照会トークン偽造時にはホームも固定ページも取得しない',()=>{
 mockFetch(homeResponse(hl('/about','運営者'),{[site+'about']:html200}));assert.throws(()=>c.sbmSiteQualityAuditHome('forged'),/変わりました/);assert.equal(calls.length,0);
});
test('優先確認の順序、根拠数、未確認・管理候補を区別し、広告リンクを必須判定しない',()=>{
 const f=fixture(['h2,h3','h2,h3'],{1:{'記事タイトル':'タイトル取得待ち'}});
 f.results[0]=analyze(wrap('<h2></h2><a href="#lost">x</a><p>本文</p>'),site+'a0','A0');
 f.home={status:'STATIC_LINK_CANDIDATES',candidates:{operator:[{url:site+'about',reachability:{status:'HTML_200_OBSERVED'}}],contact:[{url:site+'contact',reachability:{status:'HTTP_404_410_OBSERVED'}}],privacy:[{url:site+'privacy',reachability:{status:'HTML_200_OBSERVED'}}],advertising:[]}};
 const r=related(f);assert.deepEqual(r.reviewPlan.slice(0,3).map(x=>x.code),['OBSERVED_STRUCTURE','FOUNDATION_HTTP_404_410','STRUCTURE_REVIEW']);assert.equal(r.reviewPlan.find(x=>x.code==='FOUNDATION_LINK_REVIEW').count,1);
 assert(r.reviewPlan.some(x=>x.code==='MANAGEMENT_TITLE_REVIEW'));assert.equal(r.issueTotal,2);assert.equal(r.verdict,'NO_PUBLISH_OR_ADSENSE_VERDICT');
 f.home.candidates.contact[0].reachability.status='HTML_200_OBSERVED';assert(!related(f).reviewPlan.some(x=>x.code==='FOUNDATION_LINK_REVIEW'));
});
test('最大1000記事でペア比較の件数・出力上限と実行時間を検証',()=>{
 const inv=inventory(Array.from({length:1000},(_,i)=>row('A'+i,site+'a'+i)));
 const results=inv.items.map((a,i)=>({id:a.id,key:a.key,url:a.url,title:a.title,status:'CHECKED',metrics:{headingShape:'h2,h3,'.repeat(10)+(i%2?'h2':'h3'),h2:10,h3:10,faq:true,tables:1},issues:[],bodyLinks:[],ids:[],idsComplete:true,linksComplete:true}));
 const t=Date.now(),r=related({inv,selected:inv.items.map(x=>x.id),results});const elapsed=Date.now()-t;
 assert.equal(r.structureSimilarity.comparedPairs,250000);assert.equal(r.structureSimilarity.candidatePairCount,250000);assert.equal(r.structureSimilarity.pairs.length,150);assert.equal(r.structureSimilarity.candidateArticleCount,1000);assert.equal(r.structureSimilarity.articleSummaries[0].similarPairCount,500);assert.equal(r.noObservedLinks.length,1000);console.log('1000 articles comparison simulated: '+elapsed+'ms');
});
test('画面の新しい一覧と安全停止、JSONに全候補の出力',()=>{
 const f=fixture(['h2,h2,h3,h3,h2,h2,h3,h3','h2,h2,h3,h3,h2,h2,h3,h3,h2','h2,h3'],{2:{'記事タイトル':'タイトル取得待ち'}});
 const els={},queue=[],timers=[];
 function elem(){return {value:'',textContent:'',hidden:false,disabled:false,children:[],events:{},get firstChild(){return this.children[0]},appendChild(x){this.children.push(x)},removeChild(x){this.children.splice(this.children.indexOf(x),1)},addEventListener(k,fn){this.events[k]=fn},click(){if(!this.disabled&&this.events.click)this.events.click()},focus(){},select(){}}}
 const doc={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem()};
 const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}};
 const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 vm.runInNewContext(script,{document:doc,google:{script:{run:proxy}},setTimeout:fn=>timers.push(fn),confirm:()=>true,console});
 queue.shift().ok(f.inv);els.start.click();
 const q=queue.shift();assert.equal(q.method,'sbmSiteQualityAuditHome');q.ok({status:'STATIC_LINK_CANDIDATES',candidates:{},reachability:{stopped:true,requests:1,maxRequests:4}});
 assert.equal(queue.length,0);assert.equal(els.resume.disabled,false);assert(els.message.textContent.includes('安全停止'));
 els.resume.click();assert.equal(queue[0].method,'sbmSiteQualityAuditBatch');queue.shift().ok({results:f.results.slice(0,2),stop:false});timers.shift()();queue.shift().ok({results:f.results.slice(2),stop:false});timers.shift()();
 assert.equal(els.checked.textContent,'3');assert.equal(els.unlinkedRows.children.length,3);assert.equal(els.metaRows.children.length,1);assert(els.reviewPlan.children.length>0);assert(els.similarInfo.textContent.includes('候補'));
 els.save.click();const r=JSON.parse(els.exportText.value);assert.equal(r.release,fs.readFileSync('VERSION','utf8').trim());assert.equal(r.noObservedLinks.length,3);assert.equal(r.managementReview.length,1);assert.equal(r.verdict,'NO_PUBLISH_OR_ADSENSE_VERDICT');assert(!script.includes('innerHTML'));
});
console.log(n+' RC56 focused tests passed (GAS/network mocked).');
