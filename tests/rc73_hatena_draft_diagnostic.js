const fs=require('fs'),vm=require('vm'),assert=require('assert'),cp=require('child_process');
const code=fs.readFileSync('apps-script/Code.gs','utf8'),c=vm.createContext({console});vm.runInContext(code,c);
const nonce='12345678-1234-1234-1234-123456789012',site='https://example.hatenablog.com/',host='example.hatenablog.com',base='https://blog.hatena.ne.jp/test/'+host+'/atom/entry';
const body=c.sbmHatenaDraftProbeSpec_(nonce),id='987654321',older=site+'entry/2025/01/01/000000';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const atom='http://www.w3.org/2005/Atom',app='http://www.w3.org/2007/app',hatena='http://www.hatena.ne.jp/info/xmlns#hatenablog';
const xml=(b,o={})=>'<entry xmlns="'+atom+'" xmlns:app="'+app+'" xmlns:hatenablog="'+hatena+'"><id>'+esc(o.atomId||'tag:fixture:123')+'</id><title>'+esc(o.title||body.title)+'</title><author><name>test</name></author><link rel="edit" href="'+esc(o.edit||base+'/'+id)+'"/>'+(o.alt?'<link rel="alternate" href="'+esc(o.alt)+'"/>':'')+'<content type="'+(o.type||'text/html')+'">'+esc(o.body||b)+'</content><app:control><app:draft>'+(o.draft||'yes')+'</app:draft><app:preview>'+(o.preview||'no')+'</app:preview><hatenablog:scheduled>'+(o.scheduled||'no')+'</hatenablog:scheduled></app:control></entry>';
const py=`import sys,json,xml.etree.ElementTree as E
def node(el):
 t=el.tag
 ns,name=t[1:].split('}',1) if t.startswith('{') else ('',t)
 return dict(name=name,ns=ns,attrs=el.attrib,text=''.join(el.itertext()),children=[node(c) for c in el])
print(json.dumps(node(E.fromstring(sys.stdin.read())),ensure_ascii=False))
`;
function parse(s){const p=cp.spawnSync('python3',['-c',py],{input:s,encoding:'utf8'});if(p.status!==0)throw Error('xml');const make=v=>({getName:()=>v.name,getNamespace:()=>({getURI:()=>v.ns}),getChildren:()=>v.children.map(make),getText:()=>v.text,getAttribute:n=>n in v.attrs?{getValue:()=>v.attrs[n]}:null});return {getRootElement:()=>make(JSON.parse(p.stdout))};}
const inv={token:'token',site:c.sbmSiteQualityAuditSite_(site),items:[{url:older,key:older}]};
function fixture(opts={}){
 const calls=[];
 c.sbmSiteQualityAuditInventory=()=>{if(opts.noAdmin)throw Error('admin');return opts.otherSite?{...inv,site:c.sbmSiteQualityAuditSite_('https://example.com/')}:inv;};
 c.sbmSiteQualityAuditGuard_=()=>({BlogUrl:opts.guardChange?'https://other.hatenablog.com/':site});
 c.Utilities={base64Encode:s=>Buffer.from(s).toString('base64'),Charset:{UTF_8:'utf8'}};c.XmlService={parse};
 c.UrlFetchApp={fetch(url,o){calls.push({url,method:o.method});assert.equal(url,base+'/'+id);assert.equal(o.method,'get');assert(!o.payload);assert(!o.headers['If-Match']);assert.equal(o.followRedirects,false);assert.equal(o.validateHttpsCertificates,true);assert.equal(o.headers.Authorization,'Basic '+Buffer.from('test:secret-example').toString('base64'));
 if(opts.network)throw Error('secret-example');
 return {getResponseCode:()=>opts.http||200,getContentText:()=>opts.raw||xml(opts.body||body.modified,opts.xmlOpts||{}),getAllHeaders:()=>opts.headers||{}};}};
 return {calls,read:(token='token',entry=id,n=nonce)=>JSON.parse(JSON.stringify(c.sbmHatenaDraftDiagnosticRead(token,'test','secret-example',entry,n)))};
}
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name);}
function check(opts,state,bodyState){const f=fixture(opts),r=f.read();assert.equal(f.calls.length,1);assert.equal(r.productionAllowed,false);assert.equal(r.writePerformed,false);assert.equal(r.state,state);assert.equal(r.bodyState,bodyState);assert(!JSON.stringify(r).includes('secret-example'));return r;}
test('RC72 stale browser RPC cannot create, update, restore or delete',()=>{const f=fixture();assert.throws(()=>c.sbmHatenaDraftProbeRun('token','test','secret-example','CREATE_ONE_PRIVATE_TEST_DRAFT_ONLY'),/停止/);assert.equal(f.calls.length,0);assert(!code.includes('sbmHatenaDraftProbeXml_'));});
test('modified exact body and one new link string: read-only observation',()=>{const r=check({},'DRAFT_CONFIRMED','MODIFIED_EXACT');assert.equal(r.beforeHref,0);assert.equal(r.afterHref,1);assert.equal(r.etag,'NONE_OR_UNCONFIRMED');assert.equal(r.status,'DIAGNOSED');});
test('original exact body and before link string; strong ETag observed not guarantee',()=>{const r=check({body:body.original,headers:{ETag:'"v3"'}},'DRAFT_CONFIRMED','ORIGINAL_EXACT');assert.equal(r.beforeHref,1);assert.equal(r.afterHref,0);assert.equal(r.etag,'STRONG');});
test('inter-tag newline and final newline classified only as limited reference',()=>{const r=check({body:body.modified.replace('</p><p>','</p>\n<p>')+'\n'},'DRAFT_CONFIRMED','MODIFIED_WHITESPACE_ONLY');assert(r.checks.some(x=>x.label==='RC72本文完全一致条件'&&x.value==='不一致'));});
test('unexpected text, wrong content type and other differences not exact',()=>{let r=check({body:body.modified+'<p>different</p>'},'DRAFT_CONFIRMED','OTHER_DIFFERENCE');assert.equal(r.afterHref,1);r=check({xmlOpts:{type:'text/plain'}},'DRAFT_CONFIRMED','MODIFIED_EXACT');assert(r.checks.some(x=>x.label==='RC72本文完全一致条件'&&x.value==='不一致'));});
test('wrong title, edit URI, malformed XML or DOCTYPE: no raw article fields returned',()=>{for(const opts of [{xmlOpts:{title:'PRIVATE OTHER ARTICLE'}},{xmlOpts:{edit:'https://else.example/abc'}},{raw:'<!DOCTYPE entry><entry/>'},{raw:'not xml'}]){const f=fixture(opts),r=f.read();assert(!r.identityConfirmed);assert.equal(r.currentLength,null);assert.equal(r.afterHref,null);assert(!JSON.stringify(r).includes('PRIVATE OTHER ARTICLE'));assert.equal(f.calls.length,1);}});
test('public, preview, scheduled, registered alternate reported; public content withheld',()=>{const r=check({xmlOpts:{draft:'no'}},'NOT_DRAFT','UNCONFIRMED');assert.equal(r.currentLength,null);for(const xmlOpts of [{preview:'yes'},{scheduled:'yes'},{alt:older}]){const v=check({xmlOpts},'REVIEW_REQUIRED','MODIFIED_EXACT');assert.equal(v.status,'REVIEW_REQUIRED');}});
test('network, 401, 404, 429, redirect: one GET only; no secret leaked',()=>{for(const opts of [{network:true},{http:401},{http:404},{http:429},{http:302}]){const f=fixture(opts),r=f.read();assert.equal(r.status,'REVIEW_REQUIRED');assert.equal(f.calls.length,1);assert.equal(r.writePerformed,false);assert(!JSON.stringify(r).includes('secret-example'));}});
test('wrong token, non-admin, malformed id or nonce, unsupported host: zero requests',()=>{for(const [opts,token,entry,uuid] of [[{},'bad',id,nonce],[{noAdmin:true},'token',id,nonce],[{},'token','123/other',nonce],[{},'token',id,'not-uuid'],[{otherSite:true},'token',id,nonce]]){const f=fixture(opts);assert.throws(()=>f.read(token,entry,uuid));assert.equal(f.calls.length,0);}});
test('site changed between inventory and GET: zero requests',()=>{const f=fixture({guardChange:true}),r=f.read();assert.equal(r.status,'REVIEW_REQUIRED');assert.equal(f.calls.length,0);});
test('generated modal JS compiles, GET RPC only, credentials cleared, exact input passed as strings',()=>{const html=c.sbmHatenaDraftProbeHtml_(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);assert(!script.includes('innerHTML'));assert(!script.includes('sbmHatenaDraftProbeRun'));
 const els={},queue=[],fake=()=>({value:'',textContent:'',disabled:false,events:{},addEventListener(n,f){this.events[n]=f;}});const document={getElementById(k){return els[k]||(els[k]=fake());}};
 const google={script:{run:{withSuccessHandler(ok){return{withFailureHandler(fail){return new Proxy({}, {get(_,method){return(...args)=>queue.push({method,args,ok,fail})}})}}}}}};
 vm.runInNewContext(script,{document,google,setInterval:()=>1,clearInterval:()=>{},console});queue.shift().ok(inv);
 els.nonce.value=body.title;els.draft.value=id;els.user.value='test';els.key.value='secret-example';els.key.events.input();assert(!els.start.disabled);els.start.events.click();assert.equal(queue.length,1);assert.equal(queue[0].method,'sbmHatenaDraftDiagnosticRead');assert.equal(queue[0].args[3],id);assert.equal(queue[0].args[4],nonce);assert.equal(els.key.value,'');assert(els.start.disabled);els.start.events.click();assert.equal(queue.length,1);queue.shift().ok(fixture().read());assert(els.summary.textContent.includes('試験更新後本文と完全一致'));assert(els.start.disabled);assert(!els.summary.textContent.includes('secret-example'));});
console.log(n+' RC73 read-only diagnosis tests passed (all API responses mocked).');
