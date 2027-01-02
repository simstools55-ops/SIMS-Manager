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
test('対象・検索露出待ちを含む／対象外・不正・別サイトを区別',()=>{
 const r=inventory([row('A1',site+'a1'),row('A2',site+'a2',{'管理フラグ':'管理対象外'}),row('A3','https://outside.com/a3'),row('A4','https://user:pw@example.com/a4'),row('A5','http://example.com/a5'),row('A6',site+'?p=123')]);
 assert.deepEqual(r.items.map(x=>x.status),['READY','EXCLUDED','NOT_CHECKED','NOT_CHECKED','NOT_CHECKED','READY']);
 assert.equal(r.ready,2);assert.equal(r.items[3].url,'');assert.equal(r.total,6);
});
test('同一ID・同一URL・スラッシュ別名の重複候補は取得しない',()=>{
 const r=inventory([row('A1',site+'a1'),row('A1',site+'a2'),row('A3',site+'a3'),row('A4',site+'a3/'),row('A5',site+'a5'),row('A6',site+'a5')]);
 assert.equal(r.ready,0);
});
test('安全な取得範囲：公開HTTPS、設定のパス内、任意クエリ・認証・IP・経路操作を拒否',()=>{
 const s=c.sbmSiteQualityAuditSite_('https://example.com/blog/');
 for(const u of ['http://example.com/blog/a','https://example.com.evil.com/blog/a','https://example.com:444/blog/a','https://example.com/a','https://example.com/blog/../secret','https://example.com/blog/%2e%2e/secret','https://example.com/blog/x?action=logout','https://example.com/blog/wp-admin/a','https://user@example.com/blog/a','https://example.com/blog/%252fadmin','https://example.com/blog/x#t'])assert.equal(c.sbmSiteQualityAuditArticleUrl_(u,s),null,u);
 assert(c.sbmSiteQualityAuditArticleUrl_('https://example.com/blog/%E6%97%A5%E6%9C%AC',s));
 for(const u of ['https://127.0.0.1/','https://192.168.0.1/','https://a.local/','https://a.internal/','http://example.com/','https://user@example.com/'])assert.throws(()=>c.sbmSiteQualityAuditSite_(u),/公開HTTPS/);
});
test('URL identity preserves query/trailing slash/path case and resolves relative URL/fragment',()=>{
 const b=c.sbmSiteQualityAuditAbs_(site+'a/b/');
 for(const [href,key] of [['../c#x',site+'a/c'],['/A/?p=2',site+'A/?p=2'],['?p=1',site+'a/b/?p=1'],['#x',site+'a/b/'],['//example.com/a',site+'a']])assert.equal(c.sbmSiteQualityAuditResolve_(b,href).key,key);
 assert.notEqual(c.sbmSiteQualityAuditAbs_(site+'a').key,c.sbmSiteQualityAuditAbs_(site+'a/').key);
});
test('同一ページIDは全静的HTMLで観測、正常アンカーと#top・テキストフラグメントを誤検出しない',()=>{
 const r=analyze(wrap('<h2 id="yes">見出し</h2><a href="#yes">正常</a><a href="#outside">外側</a><a href="#top">上</a><a href="#:~:text=word">text</a>','<div id="outside"></div>'));
 assert.equal(r.status,'CHECKED');assert.equal(issue(r,'HTML_FRAGMENT_ABSENT_IN_FETCHED_SOURCE').length,0);
});
test('欠落IDの出現ごとに要確認、自己参照は要確認、重複IDと空見出しは取得HTML事実',()=>{
 const r=analyze(wrap('<h2 id="yes">見出し</h2><p id="yes">本文</p><h3> </h3><a href=#lost>リンク</a><a href="#lost">2</a><a href="/a1">self</a>'));
 assert.equal(issue(r,'HTML_FRAGMENT_ABSENT_IN_FETCHED_SOURCE').length,2);
 assert(issue(r,'HTML_FRAGMENT_ABSENT_IN_FETCHED_SOURCE').every(x=>x.classification==='REVIEW_CANDIDATE'));
 assert.equal(issue(r,'HTML_SELF_REFERENCE').length,1);assert.equal(issue(r,'HTML_DUPLICATE_ID').length,2);
 assert.equal(issue(r,'HTML_EMPTY_HEADING')[0].classification,'SOURCE_FACT');
});
test('目次内アンカーを検査、ナビ等は本文記事リンクに含めない',()=>{
 const r=analyze(wrap('<div class="toc"><a href="#lost">目次</a></div><h2>内容</h2><a href="/a2">記事</a><div class="related-entries"><a href="/a3">関連記事</a></div><nav><a href="/a4">nav</a></nav>','<header><a href="/a5">メニュー</a></header>'));
 assert.equal(r.metrics.tocContainers,1);assert.equal(issue(r,'HTML_FRAGMENT_ABSENT_IN_FETCHED_SOURCE').length,1);assert.deepEqual(r.bodyLinks.map(x=>x.key),[site+'a2']);
});
test('空TOCは候補のみ、目次がないこと自体は不合格にしない',()=>{
 const a=analyze(wrap('<div class="toc"></div><p>本文</p>')), b=analyze(wrap('<p>本文</p>'));
 assert.equal(issue(a,'TOC_NO_STATIC_LINK')[0].classification,'REVIEW_CANDIDATE');assert.equal(b.issues.length,0);
});
test('属性の引用符や >、HTMLエンティティ、画像alt、script・commentの偽アンカーに対応',()=>{
 const r=analyze(wrap('<script>var x="<div id=lost>fake</div>";</script><!-- <h2 id="lost">偽</h2> --><h2><img alt="画像見出し"></h2><a href="/a2?p=1&amp;x=2" title="x > y">link</a><a href="#lost">欠落</a>'));
 assert.equal(r.status,'CHECKED');assert.equal(r.metrics.h2,1);assert.equal(issue(r,'HTML_EMPTY_HEADING').length,0);
 assert.equal(issue(r,'HTML_FRAGMENT_ABSENT_IN_FETCHED_SOURCE').length,1);assert.equal(r.bodyLinks[0].key,site+'a2?p=1&x=2');
});
test('未知テーマ・複数本文・異なるcanonical/base・異常HTMLは本文未確認',()=>{
 for(const html of [head+'<main><p>unknown</p></main>'+tail,wrap('A')+wrap('B'),'<html><head><base href="/"></head><body><div class="entry-content">X</div></body></html>',
 '<html><head><link rel=canonical href="/other"></head><body><div class=entry-content>X</div></body></html>',wrap('<script>broken'),wrap('<!-- broken <div>'),wrap('<div hidden>nested')]){
  assert.equal(analyze(html).status,'NOT_CHECKED',html.slice(0,90));
 }
});
test('Cocoon/はてな型本文構造、FAQ・表の観測だけで合否判定しない',()=>{
 for(const cls of ['entry-content','article-body','hatena-body']){
  const r=analyze(head+'<article><div class="'+cls+'"><h2>よくある質問</h2><table><tr><td>内容</td></tr></table></div></article>'+tail);
  assert.equal(r.status,'CHECKED');assert.equal(r.metrics.faq,true);assert.equal(r.metrics.tables,1);
 }
});
test('URL別名を同一視せず、外部リンクを取得対象へ追加しない',()=>{
 const r=analyze(wrap('<p>本文</p><a href="/a1/">alias</a><a href="https://outside.com/a">external</a>'));
 assert.equal(issue(r,'POSSIBLE_SELF_REFERENCE').length,1);assert.equal(r.bodyLinks.length,0);
});
test('リンクグラフ・別記事アンカー：exact URL、未取得、欠落を明確に区別',()=>{
 const inv=inventory([row('A1',site+'a1'),row('A2',site+'a2'),row('A3',site+'a3')]);
 const a=analyze(wrap('<a href="/a2#no">B</a><a href="/a3#yes">C</a><a href="/a5">別未収録</a>'));
 const b=analyze(wrap('<h2 id="ok">見出し</h2>'),site+'a2','A2');
 const report=plain(c.sbmSiteQualityAuditAggregate_(inv,['A1','A2','A3'],[a,b],null));
 assert.equal(report.metrics.knownDirectedBodyArticleEdges,2);assert.equal(report.metrics.crossFragmentChecks,1);assert.equal(report.metrics.crossFragmentAbsent,1);
 assert.equal(report.metrics.crossFragmentNotChecked,1);assert.equal(report.coverage.pending,1);assert.equal(report.metrics.unknownInternalLinkOccurrences,1);
 assert.equal(report.verdict,'NO_PUBLISH_OR_ADSENSE_VERDICT');
});
test('同一構成・本文・タイトルは候補組、未観測を孤立断定しない',()=>{
 const inv=inventory();
 const a=analyze(wrap('<h2>Same</h2><p>Same body</p>')),b=analyze(wrap('<h2>Same</h2><p>Same body</p>'),site+'a2','A2');
 const r=plain(c.sbmSiteQualityAuditAggregate_(inv,['A1','A2'],[a,b],null));
 assert.equal(r.sameBodyTextCandidates.length,1);assert.equal(r.repeatedHeadingShapes.length,1);assert.equal(r.sameHeadingTextCandidates.length,1);
 assert.equal(r.metrics.noObservedArticleEdges,2);assert.equal(r.coverage.liveSiteInventoryComplete,'UNKNOWN');
});
test('ライセンス不明・期限切れ・日次実行中は読み取り検査開始も拒否、修復しない',()=>{
 license={status:'ACTIVE',edition:'FULL',ageMs:25*3600000};assert.throws(()=>c.sbmSiteQualityAuditInventory(),/ライセンス/);
 license={status:'ACTIVE',edition:'FULL',ageMs:0};dailyFlag='YES';assert.throws(()=>c.sbmSiteQualityAuditInventory(),/日次処理/);
 dailyFlag=null;assert.equal(writes,0);assert.equal(c.sbmSiteQualityAuditInventory().ready,2);
});
test('取得リクエスト改変・超過・重複・記事管理変更はfetch前に拒否',()=>{
 mockFetch({});let inv=c.sbmSiteQualityAuditInventory();
 for(const x of [['A666'],['A1','A1'],['A1','A2','A3'],[{id:'A1',url:'https://evil.com'}]])assert.throws(()=>c.sbmSiteQualityAuditBatch(inv.token,x));
 const old=rows;rows=[row('A1',site+'other'),row('A2',site+'a2')];assert.throws(()=>c.sbmSiteQualityAuditBatch(inv.token,['A1']),/変わりました/);
 rows=old;assert.equal(calls.length,0);
});
test('取得はexact registered URL、GET、リダイレクト禁止、本文・履歴へ書込なし',()=>{
 mockFetch({[site+'a1']:{html:wrap('<p>本文</p>')},[site+'a2']:{code:302}});
 const inv=c.sbmSiteQualityAuditInventory(),r=plain(c.sbmSiteQualityAuditBatch(inv.token,['A1','A2']));
 assert.equal(r.results.length,2);assert.equal(r.results[0].status,'CHECKED');assert.equal(r.results[1].status,'NOT_CHECKED');
 assert.equal(r.results[1].http,302);assert.deepEqual(calls.map(x=>x.url),[site+'a1',site+'a2']);assert(calls.every(x=>x.opt.method==='get'&&x.opt.followRedirects===false&&x.opt.validateHttpsCertificates===true));
 assert.equal(writes,0);assert(!('html' in r.results[0]));
});
test('429/503/通信失敗で後続取得停止。404・403・非HTMLは未確認として返す',()=>{
 for(const f of [{code:429},{code:503},{throw:true}]){
  mockFetch({[site+'a1']:f,[site+'a2']:{}});const inv=c.sbmSiteQualityAuditInventory(),r=plain(c.sbmSiteQualityAuditBatch(inv.token,['A1','A2']));
  assert(r.stop);assert.equal(r.results.length,1);assert.equal(calls.length,1);assert.equal(r.results[0].status,'NOT_CHECKED');
 }
 for(const f of [{code:404},{code:403},{type:'application/pdf'}]){
  mockFetch({[site+'a1']:f,[site+'a2']:{}});const inv=c.sbmSiteQualityAuditInventory(),r=plain(c.sbmSiteQualityAuditBatch(inv.token,['A1','A2']));
  assert(!r.stop);assert.equal(r.results[0].status,'NOT_CHECKED');assert.equal(r.results[1].status,'CHECKED');
 }
});
test('ホーム基盤リンク候補：RC56互換、安全な固定ページのみ取得',()=>{
 mockFetch({[site]:{html:head+'<nav><a href="/contact">お問い合わせ</a><a href="/privacy">プライバシーポリシー</a><a href="https://outside.com/about">運営者</a></nav>'+tail},[site+'contact']:{},[site+'privacy']:{}});
 const inv=c.sbmSiteQualityAuditInventory(),r=plain(c.sbmSiteQualityAuditHome(inv.token));
 assert.equal(r.status,'STATIC_LINK_CANDIDATES');assert.equal(r.candidates.contact.length,1);assert.equal(r.candidates.privacy.length,1);assert.equal(r.candidates.operator.length,0);assert.deepEqual(calls.map(x=>x.url),[site,site+'contact',site+'privacy']);assert.equal(r.candidates.contact[0].reachability.status,'HTML_200_OBSERVED');assert.equal(writes,0);
});
test('サイズ上限・ID長上限で未確認範囲を明示',()=>{
 assert.equal(analyze(wrap('x'.repeat(1500001))).status,'NOT_CHECKED');
 const r=analyze(wrap('<p id="'+('x'.repeat(513))+'">hi</p><a href="#unknown">link</a>'));
 assert.equal(r.idsComplete,false);assert.equal(issue(r,'FRAGMENT_NOT_CHECKED').length,1);
});
test('RC57互換：管理者Full/S3のみメニュー表示、精密診断の制限維持',()=>{
 let edition='STARTER';c.sbmEffectiveEdition_=()=>edition;c.sbmHasS3Capability_=()=>edition==='S3';
 for(const e of ['STARTER','FULL','S3']){
  edition=e;const roots=[],ui={createMenu(name){return{name,items:[],addItem(label,id){this.items.push({label,id});return this;},addSubMenu(m){this.items.push(m);return this;},addSeparator(){return this;},addToUi(){roots.push(this);return this;}}}};
  c.sbmBuildGroupedTopMenus_(ui);const groups=plain(c.sbmSidebarMenuGroups_());
  const flat=m=>m.items.flatMap(x=>x.items?flat(x):[x.id]);
  assert.equal(roots.flatMap(flat).filter(x=>x==='sbmSiteQualityAuditOpen').length,e==='STARTER'?0:1);
  assert.equal(groups.flatMap(g=>g.items).filter(x=>x.id==='sbmSiteQualityAuditOpen').length,e==='STARTER'?0:1);
  assert.equal(roots.flatMap(flat).includes('sbmDoctorOpenCandidateProgressDialog'),e!=='STARTER');
 }
 const old=c.sbmSiteQualityAuditOpen;let opened=0;c.sbmSiteQualityAuditOpen=()=>opened++;c.sbmSidebarRunAction('sbmSiteQualityAuditOpen');assert.equal(opened,1);c.sbmSiteQualityAuditOpen=old;
});
test('画面のscript構文・ボタン・エスケープ方針確認',()=>{
 const html=c.sbmSiteQualityAuditDialogHtml_(), script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 new vm.Script(script);
 for(const x of ['監査を開始','続きから再開','結果を保存','指摘一覧','記事別の取得状況'])assert(html.includes(x));
 assert(!script.includes('innerHTML'));assert(script.includes('textContent'));
});
test('監査コードに業務書き込み・ライセンス更新・トリガ作成の呼び出しなし',()=>{
 const whole=code.slice(code.indexOf(' * RC55: Site Quality Audit'));
 const start=whole.indexOf('function sbmSiteQualityAuditRegisterRepairHistory('),end=whole.indexOf('function sbmSiteQualityAuditDialogClient_()',start);assert(start>=0&&end>start);
 const writer=whole.slice(start,end);assert.equal((writer.match(/\.setValues\s*\(/g)||[]).length,1);assert(!/\.setProperty\s*\(|\.appendRow\s*\(|ScriptApp\.|DriveApp\.|method:\s*['\"](?:put|post|delete)/i.test(writer));
 const part=whole.slice(0,start)+whole.slice(end);
 assert(!/\.set(?:Value|Values|Property|Properties)\s*\(|\.appendRow\s*\(|ScriptApp\.|DriveApp\.|sbmPersistDailyRuntime_\s*\(|sbmLicenseRc4Check_\s*\(/.test(part));
 assert.equal(writes,0);
});
test('画面の実操作シミュレーション：取得開始、中止、残り再開、結果JSON保存',()=>{
 const inv=inventory([row('A1',site+'a1'),row('A2',site+'a2'),row('A3',site+'a3')]);
 const els={},queue=[],timers=[],methods=[];
 function elem(){return {value:'',textContent:'',hidden:false,disabled:false,children:[],events:{},get firstChild(){return this.children[0]},appendChild(x){this.children.push(x)},removeChild(x){this.children.splice(this.children.indexOf(x),1)},addEventListener(k,fn){this.events[k]=fn},click(){if(!this.disabled&&this.events.click)this.events.click()},focus(){},select(){}}}
 const doc={getElementById(k){return els[k]||(els[k]=elem())},createElement:elem,body:elem()};
 const proxy={withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>{methods.push([method,args]);queue.push({method,args,ok,fail})}}})}}}};
 const html=c.sbmSiteQualityAuditDialogHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 vm.runInNewContext(script,{document:doc,google:{script:{run:proxy}},setTimeout:(fn)=>timers.push(fn),confirm:()=>true,console});
 assert.equal(queue.length,1);assert.equal(els.stop.disabled,true);queue.shift().ok(inv);
 assert.deepEqual(methods.map(x=>x[0]),['sbmSiteQualityAuditInventory']);assert.equal(els.start.disabled,false);els.start.click();
 assert.equal(queue[0].method,'sbmSiteQualityAuditHome');queue.shift().ok({status:'STATIC_LINK_CANDIDATES',candidates:{}});
 assert.equal(queue[0].method,'sbmSiteQualityAuditBatch');assert.deepEqual(plain(queue[0].args[1]),['A1','A2']);
 els.stop.click();queue.shift().ok({results:[analyze(wrap('<p>one</p>')),analyze(wrap('<p>two</p>'),site+'a2','A2')],stop:false});timers.shift()();
 assert.equal(els.checked.textContent,'2');assert.equal(els.pending.textContent,'1');assert.equal(els.resume.disabled,false);
 els.resume.click();assert.deepEqual(plain(queue[0].args[1]),['A3']);queue.shift().ok({results:[analyze(wrap('<p>three</p>'),site+'a3','A3')],stop:false});timers.shift()();
 assert.equal(els.checked.textContent,'3');assert.equal(els.pending.textContent,'0');assert.equal(els.resume.disabled,true);assert.equal(els.save.disabled,false);
 els.save.click();assert.equal(JSON.parse(els.exportText.value).coverage.checked,3);assert.equal(els.exportBox.hidden,false);assert.equal(queue.length,0);
});
console.log(n+' RC55 focused tests passed (GAS/network mocked).');
