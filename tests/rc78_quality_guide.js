'use strict';
// Structural DOM + real generated client code with synthetic Apps Script RPC responses.
// Does not use a live browser or connected account.
const fs=require('fs'),assert=require('assert'),cp=require('child_process'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'rc77_quality_repair_history.js'),'utf8'),end=src.indexOf('\n(async()=>{');assert(end>0);
const parser=String.raw`import sys,json
from html.parser import HTMLParser
class P(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.stack=[];self.nodes={};self.ids={};self.n=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);self.n+=1;key=str(self.n);self.nodes[key]={'tag':tag,'attrs':a,'parent':self.stack[-1][1] if self.stack else None}
  if 'id' in a:
   assert a['id'] not in self.ids,a['id'];self.ids[a['id']]=key
  if tag not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:self.stack.append((tag,key))
 def handle_endtag(self,tag):
  assert self.stack and self.stack[-1][0]==tag,(tag,self.stack[-3:]);self.stack.pop()
p=P();p.feed(sys.stdin.read());assert not p.stack,p.stack;print(json.dumps({'nodes':p.nodes,'ids':p.ids}))`;
function parse(html){const p=cp.spawnSync('python3',['-c',parser],{input:html,encoding:'utf8',maxBuffer:4*1024*1024});assert.equal(p.status,0,p.stderr);return JSON.parse(p.stdout);}
function initDom(html,els,elem){
 const tree=parse(html),nodes={};
 for(const [k,v] of Object.entries(tree.nodes)){
  const n=elem();n.tagName=v.tag.toUpperCase();n.hidden=Object.hasOwn(v.attrs,'hidden');n.disabled=Object.hasOwn(v.attrs,'disabled');n.className=v.attrs.class||'';n.value=v.attrs.value||'';n.scrollIntoView=()=>{n.scrolled=true;};n.setAttribute=(name,value)=>{n[name]=value;};
  if(v.tag==='details')n.open=Object.hasOwn(v.attrs,'open');
  if(v.attrs.id)els[v.attrs.id]=n;
  nodes[k]=n;
 }
 for(const [k,v] of Object.entries(tree.nodes))nodes[k].parentElement=nodes[v.parent]||null;
 return tree;
}
let prefix=src.slice(0,end);
const anchor="script=html.match(/<script>([\\s\\S]*?)<\\/script>/)[1];";
assert(prefix.includes(anchor));
prefix=prefix.replace(anchor,anchor+'initDom(html,els,elem);');
const f=new Function('require','initDom',prefix+'\nreturn {enableDownload:()=>{downloadMode=true;},c,ui,inv,plain,raw,data,name,testBody,targetEvidence,evidence,makeResponse,reply,result,member,backup,wrapped,transform,move,loadFile,startLink,checkUI,loadAI,ready,preflightReady,tick,rpcClick,settle,enterAuth,check,secondArticle};')(require,initDom);
const {c,ui,inv,plain,raw,data,name,testBody,targetEvidence,evidence,makeResponse,reply,result,member,backup,wrapped,transform,move,loadFile,startLink,checkUI,loadAI,ready,preflightReady,tick,rpcClick,settle,enterAuth,check,secondArticle}=f;
const visible=(node)=>{for(let x=node;x;x=x.parentElement){if(x.hidden)return false;if(x!==node&&x.tagName==='DETAILS'&&!x.open)return false;}return true};
function step(e,n,total){assert(e.guideStepTitle.textContent.includes('工程 '+n+' / '+total),e.guideStepTitle.textContent);}
function show(e,id,expected=true){assert.equal(visible(e[id]),expected,id);}
function click(e,id){show(e,id);assert(!e[id].disabled,id);e[id].click();}
(async()=>{
 const u=ui(),i=inv(),e=u.els;u.queue.shift().ok(i);
 step(e,1,6);show(e,'guideImport');show(e,'guideScan',false);show(e,'recoverySection',false);
 assert(!e.guideSettings.open);assert(e.guideMtSource.open);
 click(e,'guideModePublic');step(e,1,3);show(e,'guideScan');show(e,'guideImport',false);show(e,'start');
 click(e,'guideModeResume');step(e,1,3);show(e,'recoverySection');show(e,'recoveryFile');show(e,'guideScan',false);
 click(e,'guideModeMt');show(e,'mtFile');show(e,'recoverySection',false);assert.equal(u.queue.length,0);
 console.log('PASS 1 Three routes and step guide; switching only changes presentation, no RPC');
 const st=await startLink(testBody),x=st.els;step(x,2,6);show(x,'linkCheckAll');assert(!x.guideMtSource.open);assert(!x.mtPatchSection.open);assert(!x.guideIndividual.open);assert(!x.guideWorkArticles.open);
 x.guideWorkWrap.open=false;x.guideJump.click();assert(x.guideWorkWrap.open);assert(x.guideLinkHttp.scrolled);show(x,'linkCheckAll');
 // HTTP and AI manual approval path; check UI uses real client mocked RPC.
 const ai=await loadAI(),a=ai.els;step(a,3,6);assert(!a.guideLinkAi.open);show(a,'linkBulkApprove');assert(!a.guideIndividual.open);
 a.linkBulkSelectAll.click();await rpcClick(a,ai.queue,ai.i,'linkBulkApprove');step(a,4,6);show(a,'linkAtomStart');assert(!a.linkBodySection.open);assert(!a.linkQueueSection.open);
 console.log('PASS 2 MT → link checks/AI judgment → explicit approval; guide jump reopens ancestor; secondary sections folded');
 f.enableDownload();const pre=await preflightReady(),z=pre.els;step(z,5,6);show(z,'linkAtomPreflight');
 z.linkAtomPreflight.click();pre.queue.shift().ok(member());await tick(pre);await settle(z);await rpcClick(z,pre.queue,pre.i,'linkAtomBackupSave');
 assert(!z.exportBox.open);show(z,'linkAtomContinue');const saved=JSON.parse(z.exportText.value);assert(!JSON.stringify(saved).includes('secret-example'));
 click(z,'linkAtomContinue');pre.queue.shift().ok(pre.i);await settle(z);step(z,6,6);assert(!z.guideWorkWrap.open);assert(!z.guideRecoveryLoad.open);show(z,'recoverySection');show(z,'recoveryCheck');show(z,'recoveryCopy',false);
 console.log('PASS 3 Backup handoff remains below prior stages, previous work collapses and no blog write');
 // Original → copy → update check → register: stage-specific buttons only.
 const loaded=await loadFile(saved),m=loaded.els; // use explicit resume view before manual check
 click(m,'guideModeResume');step(m,2,3);show(m,'recoveryCheck');show(m,'recoveryPostCheck',false);show(m,'recoveryHistoryRegister',false);
 const record=saved.articles[0];await check(loaded,record,record.originalBody);show(m,'recoveryCopy');show(m,'recoveryCheck',false);assert(!m.recoveryDiagnosis.open);
 click(m,'recoveryCopy');show(m,'recoveryPostCheck');show(m,'recoveryHistoryRegister',false);
 await check(loaded,record,record.proposedBody,{post:true});step(m,3,3);show(m,'recoveryHistoryRegister');show(m,'recoveryPostCheck',false);
 enterAuth(loaded,true);click(m,'recoveryHistoryRegister');const q=loaded.queue.shift();assert.equal(q.method,'sbmSiteQualityAuditRegisterRepairHistory');assert(q.args[3].confirmed&&q.args[3].displayConfirmed);q.ok({ok:true,articleId:record.articleId,historyId:'H000001'});await settle(m);
 assert(m.guideInstruction.textContent.includes('全 1記事'));show(m,'recoveryHistoryRegister',false);show(m,'recoveryCopy',false);assert.equal(loaded.queue.length,0);
 console.log('PASS 4 Context-sensitive actions: copy → manual update check → explicit history registration');
 const b=wrapped(await backup()),v=await loadFile(b),y=v.els;click(y,'guideModeResume');show(y,'recoveryHistoryLookup');
 click(y,'recoveryHistoryLookup');v.queue.shift().ok({token:v.i.token,records:[{articleId:'A0',historyId:''}]});await settle(y);
 const aa=b.articles[0];await check(v,aa,transform(move(aa.proposedBody)));
 show(y,'recoveryDisplayConfirm');show(y,'recoveryHistoryRegister',false);assert(!y.recoveryDiagnosis.open);assert(!y.guideRecoveryExtra.open);
 y.guideJump.click();assert(y.guideRecoveryActions.scrolled);
 click(y,'recoveryDisplayConfirm');step(y,3,3);show(y,'recoveryHistoryRegister');
 console.log('PASS 5 Wrapper case: public-display confirmation remains required, detailed evidence folded');
 // Non-standard domain defaults to public; old MT/manual route stays available, API resume disabled.
 const unsupported=ui();const other=plain(i);other.site={...other.site,url:'https://example.com/',origin:'https://example.com'};unsupported.queue.shift().ok(other);
 assert(!unsupported.els.guideModeMt.disabled&&unsupported.els.guideModeResume.disabled);show(unsupported.els,'guideScan');step(unsupported.els,1,3);click(unsupported.els,'guideModeMt');step(unsupported.els,1,4);show(unsupported.els,'mtFile');
 console.log('PASS 6 Non-standard site retains public and MT/manual paths; API resume disabled');
 assert(!c.sbmSiteQualityAuditDialogHtml_().includes('innerHTML'));
})().catch(e=>{console.error(e);process.exitCode=1;});
