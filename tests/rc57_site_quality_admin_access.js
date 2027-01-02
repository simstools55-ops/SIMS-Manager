const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const c=vm.createContext({console,Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(a,s)=>[...crypto.createHash('sha256').update(s).digest()].map(x=>x>127?x-256:x)}});
vm.runInContext(code,c);
const plain=x=>JSON.parse(JSON.stringify(x)),site='https://example.com/';
let prop='',email='admin@example.com',edition='FULL',license={status:'ACTIVE',edition:'FULL',ageMs:1},daily=null,sessionError=false,propertyError=false,reads=0,fetches=[],alerts=[],dialogs=0,writes=0,effectiveReads=0;
const rows=[{ArticleID:'A1','記事URL':site+'a1','記事タイトル':'記事A','管理フラグ':'管理中','記事ステータス':'検索露出待ち','作業状態':'未着手',rowNumber:2},{ArticleID:'A2','記事URL':site+'a2','記事タイトル':'記事B','管理フラグ':'管理中','記事ステータス':'検索露出待ち','作業状態':'未着手',rowNumber:3}];
const deny=()=>{writes++;throw Error('unexpected mutation')};
c.PropertiesService={getScriptProperties:()=>({getProperty:k=>{if(propertyError)throw Error('property inaccessible');return k==='SBM_SPECIAL_DIAGNOSIS_ADMIN_EMAILS'?prop:null},setProperty:deny,setProperties:deny}),
 getDocumentProperties:()=>({getProperty:k=>k==='DailyUpdateRunning'?daily:k==='SIMS_LICENSE_EDITION'?edition:null,setProperty:deny,setProperties:deny})};
c.Session={getActiveUser:()=>{if(sessionError)throw Error('session inaccessible');return {getEmail:()=>email}},getEffectiveUser:()=>{effectiveReads++;return {getEmail:()=> 'admin@example.com'}}};
c.sbmLicenseRc4State_=()=>license;c.sbmGetSettingsMap_=()=>{reads++;return{BlogUrl:site,DailyUpdateRunning:'NO'}};c.sbmSiteQualityAuditReadRows_=()=>{reads++;return rows};
c.sbmLicenseRc4Check_=deny;c.sbmSetSetting_=deny;c.sbmAppendObject_=deny;c.sbmAlert_=(a,b)=>alerts.push([a,b]);
c.SpreadsheetApp={getUi:()=>({showModalDialog(){dialogs++}})};
c.HtmlService={createHtmlOutput:()=>({setWidth(){return this},setHeight(){return this}})};
c.UrlFetchApp={fetch(url,opt){fetches.push(url);return{getResponseCode:()=>200,getAllHeaders:()=>({'Content-Type':'text/html'}),getContentText:()=>url===site?'<html><body><a href="/about">運営者</a><a href="/contact">お問い合わせ</a></body></html>':'<html><body><div class="entry-content"><p>本文</p></div></body></html>'};}};
function reset(){prop='admin@example.com';email='admin@example.com';edition='FULL';license={status:'ACTIVE',edition:'FULL',ageMs:1};daily=null;sessionError=false;propertyError=false;reads=0;fetches=[];alerts=[];dialogs=0;writes=0;effectiveReads=0;}
function menus(){
 const roots=[],ui={createMenu(name){return{name,items:[],addItem(label,id){this.items.push({label,id});return this},addSubMenu(m){this.items.push(m);return this},addSeparator(){return this},addToUi(){roots.push(this);return this}}}};
 c.sbmBuildGroupedTopMenus_(ui);const flat=m=>m.items.flatMap(x=>x.items?flat(x):[x.id]);
 const top=roots.flatMap(flat);const side=c.sbmSidebarGetMenuGroups().flatMap(g=>g.items.map(x=>x.id));return {top,side};
}
function blocked(){
 assert.equal(c.sbmSpecialDiagnosisAllowed_(),false);assert.equal(c.sbmSiteQualityAuditAdminAllowed_(),false);
 const m=menus();assert(!m.top.includes('sbmSiteQualityAuditOpen'));assert(!m.side.includes('sbmSiteQualityAuditOpen'));assert(!m.top.includes('sbmHatenaDraftProbeOpen'));assert(!m.side.includes('sbmHatenaDraftProbeOpen'));
 assert(m.top.includes('sbmDoctorRunHealthCheck'));assert(m.side.includes('sbmDoctorOpenHealthReport'));assert(m.side.includes('sbmRunDailyUpdateManual'));
 assert.throws(()=>c.sbmSidebarRunAction('sbmSiteQualityAuditOpen'),/利用できません/);
 assert.throws(()=>c.sbmSidebarRunAction('sbmHatenaDraftProbeOpen'),/利用できません/);
 assert.throws(()=>c.sbmHatenaDraftProbeRun('fake','test','secret-example','CREATE_ONE_PRIVATE_TEST_DRAFT_ONLY'),/停止/);
 assert.throws(()=>c.sbmHatenaDraftDiagnosticRead('fake','test','secret-example','123','12345678-1234-1234-1234-123456789012'),/管理者専用/);
 c.sbmSiteQualityAuditOpen();assert.equal(dialogs,0);assert.equal(alerts.length,1);assert(alerts[0][1].includes('管理者専用'));
 for(const fn of [()=>c.sbmSiteQualityAuditInventory(),()=>c.sbmSiteQualityAuditHome('forged'),()=>c.sbmSiteQualityAuditBatch('forged',['A1']),()=>c.sbmSiteQualityAuditLinkCheck('forged','https://example.com/entry/2026/06/18/050000','A1'),()=>c.sbmSiteQualityAuditHatenaReadPage('forged','user','secret-example',null,['A1']),()=>c.sbmSiteQualityAuditHatenaReadMember('forged','user','secret-example','A1','123'),()=>c.sbmSiteQualityAuditRepairHistoryLookup('forged',[{}]),()=>c.sbmSiteQualityAuditRegisterRepairHistory('forged','user','secret-example',{})])assert.throws(fn,/管理者専用/);
 assert.equal(reads,0);assert.equal(fetches.length,0);assert.equal(writes,0);assert.equal(effectiveReads,0);
}
let n=0;function test(name,fn){reset();fn();console.log('PASS '+(++n)+' '+name);}
test('管理者設定なしは既存Fullでも非表示・実行拒否（初期値OFF）',()=>{prop='';blocked()});
test('一般Full利用者は非表示・全入口拒否',()=>{email='normal@example.com';blocked();assert(menus().top.includes('sbmDoctorOpenCandidateProgressDialog'))});
test('一般S3利用者は非表示・全入口拒否、S3機能を維持',()=>{email='normal@example.com';edition=license.edition='S3';blocked();assert(menus().top.includes('sbmS3ShowIntegrationStatus'))});
test('スターターは管理者メール一致でも対象外、従来健康診断は維持',()=>{edition=license.edition='STARTER';blocked();assert(!menus().top.includes('sbmDoctorOpenCandidateProgressDialog'))});
test('アクティブ利用者のメール不明、取得例外は拒否。所有者権限へのフォールバックなし',()=>{email='';blocked();reset();sessionError=true;blocked()});
test('Script Properties読取例外は安全側に停止',()=>{propertyError=true;blocked()});
test('既存の許可リストの区切りとメール正規化をそのまま使用。Full/S3管理者は両メニュー各1件',()=>{
 prop='other@example.com; ADMIN@EXAMPLE.COM, another@example.com';
 email='Admin@Example.Com';
 for(const ed of ['FULL','S3']){
   edition=license.edition=ed;assert(c.sbmSpecialDiagnosisAllowed_());assert(c.sbmSiteQualityAuditAdminAllowed_());const m=menus();
   assert.equal(m.top.filter(x=>x==='sbmSiteQualityAuditOpen').length,1);assert.equal(m.side.filter(x=>x==='sbmSiteQualityAuditOpen').length,1);
   assert.equal(m.top.filter(x=>x==='sbmHatenaDraftProbeOpen').length,1);assert.equal(m.side.filter(x=>x==='sbmHatenaDraftProbeOpen').length,1);
   c.sbmSidebarRunAction('sbmSiteQualityAuditOpen');c.sbmSidebarRunAction('sbmHatenaDraftProbeOpen');
   const inv=c.sbmSiteQualityAuditInventory();
   const home=c.sbmSiteQualityAuditHome(inv.token),batch=c.sbmSiteQualityAuditBatch(inv.token,['A1']);
   assert.equal(home.reachability.requests,2);assert.equal(batch.results[0].status,'CHECKED');
 }
 assert.equal(dialogs,4);assert.equal(fetches.length,8);assert.equal(writes,0);
});
test('管理者でも失効・24h超過・Starterキャッシュ・日次実行中は停止',()=>{
 for(const invalid of [{status:'INACTIVE',edition:'FULL',ageMs:1},{status:'ACTIVE',edition:'FULL',ageMs:25*3600000},{status:'ACTIVE',edition:'STARTER',ageMs:1}]){
  license=invalid;assert.throws(()=>c.sbmSiteQualityAuditInventory(),/ライセンス/);assert.throws(()=>c.sbmSiteQualityAuditBatch('fake',['A1']),/ライセンス/);assert.throws(()=>c.sbmSiteQualityAuditHome('fake'),/ライセンス/);assert.equal(fetches.length,0);assert.equal(reads,0);
 }
 license={status:'ACTIVE',edition:'FULL',ageMs:1};daily='YES';assert.throws(()=>c.sbmSiteQualityAuditInventory(),/日次処理/);assert.equal(fetches.length,0);assert.equal(writes,0);
});
test('監査中に管理者の許可を外した場合、既に取得したトークンを使っても以降の照会不可',()=>{
 const inv=c.sbmSiteQualityAuditInventory();prop='';
 assert.throws(()=>c.sbmSiteQualityAuditBatch(inv.token,['A1']),/管理者専用/);
 assert.throws(()=>c.sbmSiteQualityAuditHome(inv.token),/管理者専用/);assert.equal(fetches.length,0);
 assert.throws(()=>c.sbmSidebarRunAction('sbmSiteQualityAuditOpen'),/利用できません/);
});
test('トップページ取得後の権限取消は固定ページ取得前の再照合で停止',()=>{
 const inv=c.sbmSiteQualityAuditInventory(),original=c.UrlFetchApp.fetch;
 c.UrlFetchApp.fetch=(url,opt)=>{const x=original(url,opt);if(url===site)prop='';return x;};
 try{const r=c.sbmSiteQualityAuditHome(inv.token);assert(r.reachability.stopped);assert.equal(r.reachability.requests,0);assert.deepEqual(fetches,[site]);assert.throws(()=>c.sbmSiteQualityAuditBatch(inv.token,['A1']),/管理者専用/);}
 finally{c.UrlFetchApp.fetch=original;}
});
test('別の管理者許可設定を新設しない。監査専用コードに業務書込・ライセンス更新・トリガ作成なし',()=>{
 const whole=code.slice(code.indexOf(' * RC55: Site Quality Audit'));
 const start=whole.indexOf('function sbmSiteQualityAuditRegisterRepairHistory('),end=whole.indexOf('function sbmSiteQualityAuditDialogClient_()',start);assert(start>=0&&end>start);
 const writer=whole.slice(start,end);assert.equal((writer.match(/\.setValues\s*\(/g)||[]).length,1);assert(!/\.setProperty\s*\(|\.appendRow\s*\(|ScriptApp\.|DriveApp\.|method:\s*['\"](?:put|post|delete)/i.test(writer));
 const part=whole.slice(0,start)+whole.slice(end);
 assert(part.includes('return sbmSpecialDiagnosisAllowed_();'));
 assert(!/\.set(?:Value|Values|Property|Properties)\s*\(|\.appendRow\s*\(|ScriptApp\.|DriveApp\.|sbmLicenseRc4Check_\s*\(/.test(part));
 assert.equal(writes,0);
});
console.log(n+' RC57 admin authorization tests passed (GAS I/O mocked).');
