const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c=vm.createContext({console});
vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),c);
const html=c.sbmDoctorBuildCopyDialogHtml_({article:{article_id:'A000001',title:'架空記事',url:'https://example.test/'},request:{request_id:'REQ-TEST'}},'{}');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
let n=0;function test(name,fn){fn();console.log('PASS '+(++n)+' '+name);}
const good={ok:true,message:'aWriterの改善結果を登録しました。\n状態：モニター中',caseId:'CASE-TEST'};
const writer={format:'SIMS_WRITER_TREATMENT_RESULT_V1',case_id:'CASE-TEST',article_id:'A000001',article_url:'https://example.test/',treatment_status:'COMPLETED',publication_result:{status:'PUBLIC_OK_READY',published:false}};
const request={format:'SIMS_WRITER_TREATMENT_REQUEST_V1',case_id:'CASE-TEST',article_id:'A000001',article:{url:'https://example.test/'}};
function make(){
  let now=0,id=0;const timers=new Map(),registrations=[],checks=[],nodes={};
  function setTimeout(fn,ms){const k=++id;timers.set(k,{fn,at:now+ms});return k}
  function clearTimeout(k){timers.delete(k)}
  function advance(ms){let end=now+ms;while(true){const a=[...timers].filter(x=>x[1].at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!a)break;timers.delete(a[0]);now=a[1].at;a[1].fn()}now=end}
  const node=()=>({value:'',textContent:'',checked:false,disabled:false,className:'',style:{},children:[],classList:{toggle(){},add(){},remove(){}},appendChild(x){this.children.push(x)},remove(){}});
  const get=id=>nodes[id]||(nodes[id]=node());
  get('writerResult').value=JSON.stringify(writer);get('writerPublished').checked=true;get('nextRequest').value=JSON.stringify(request);
  let onOK,onFail;
  const run={withSuccessHandler(fn){onOK=fn;return this},withFailureHandler(fn){onFail=fn;return this},sbmDoctorRegisterWriterTreatmentResultFromDialog(...args){registrations.push({args,success:onOK,fail:onFail})},sbmDoctorWriterRegistrationStatus(op){checks.push({op,success:onOK,fail:onFail})}};
  const b=vm.createContext({console,document:{getElementById:get,createElement:node},google:{script:{run}},window:{setTimeout},setTimeout,clearTimeout});
  scripts.forEach(s=>vm.runInContext(s,b));
  return {b,advance,registrations,checks,get,button:get('writerRegisterButton'),status:get('writerStatus')};
}
test('正常応答は従来通り、公開確認と紹介状を保持、同じ操作IDを作成',()=>{
  const a=make();a.b.registerWriterResult();
  assert.equal(a.registrations.length,1);assert.equal(a.registrations[0].args[4],true);assert.match(a.registrations[0].args[5],/^[A-Za-z0-9_-]{12,100}$/);
  a.registrations[0].success(good);assert.equal(a.button.style.display,'none');assert.equal(a.status.className,'status ok');a.advance(90000);assert.equal(a.checks.length,0);
});
test('90秒を超えた直接応答を無視しない。処理中の再クリックと遅い照会応答を保護',()=>{
  const a=make();a.b.registerWriterResult();a.advance(90000);
  assert(a.button.disabled);assert.equal(a.checks.length,1);assert.equal(a.checks[0].op,a.registrations[0].args[5]);a.b.registerWriterResult();assert.equal(a.registrations.length,1);
  a.registrations[0].success(good);assert.equal(a.status.className,'status ok');a.checks[0].success({state:'UNKNOWN'});assert.equal(a.status.className,'status ok');a.advance(60000);assert.equal(a.checks.length,1);
});
test('直接応答消失時、同一操作DONEの照会で登録完了に復帰、後から届くコールバックは二重描画しない',()=>{
  const a=make();a.b.registerWriterResult();a.advance(90000);
  a.checks[0].success({state:'DONE',result:{...good,followUpRequired:true}});
  assert.equal(a.status.className,'status ok');assert.equal(a.status.children.length,1);assert.equal(a.button.style.display,'none');
  assert.equal(a.status.children[0].children[0].textContent,'カニバリ精密診断へ進む');
  a.registrations[0].success({...good,followUpRequired:true});assert.equal(a.status.children.length,1);assert.equal(a.registrations.length,1);
});
test('COMMITTEDは測定登録済み・後処理中。誤って再登録を促さずDONEで完了',()=>{
  const a=make();a.b.registerWriterResult();a.advance(90000);a.checks[0].success({state:'COMMITTED',historyId:'H000123'});
  assert.match(a.status.textContent,/改善履歴ID：H000123/);assert(a.button.disabled);a.advance(15000);
  a.checks[1].success({state:'DONE',result:good});assert.equal(a.status.className,'status ok');assert.equal(a.button.style.display,'none');
});
test('通信エラーでも再送せず照会。未登録と確認できた明示エラーのみ再入力可能',()=>{
  const a=make();a.b.registerWriterResult();a.registrations[0].fail(new Error('transport'));
  assert.equal(a.checks.length,1);assert(a.button.disabled);a.checks[0].success({state:'DONE',result:{ok:false,message:'公開完了を確認してください。'}});
  assert.equal(a.status.className,'status error');assert.equal(a.button.disabled,false);a.b.registerWriterResult();
  assert.equal(a.registrations.length,2);assert.notEqual(a.registrations[0].args[5],a.registrations[1].args[5]);
});
test('登録確定後の後処理エラーでは再登録禁止。直接結果でも照会結果でも同一',()=>{
  for(const receipt of [true,false]){
    const a=make();a.b.registerWriterResult();
    const result={ok:false,message:'後処理例外',registrationCommitted:true,historyId:'H000123'};
    if(receipt){a.advance(90000);a.checks[0].success({state:'DONE',result})}else a.registrations[0].success(result);
    assert.match(a.status.textContent,/再登録せず/);assert.equal(a.button.style.display,'none');assert(a.button.disabled);
  }
});
test('12回の照会が不明なら再確認のみ許可、同じ操作を照会し新規登録はゼロ',()=>{
  const a=make();a.b.registerWriterResult();a.advance(90000);
  for(let i=0;i<12;i++){assert.equal(a.checks.length,i+1);a.checks[i].success({state:'UNKNOWN'});if(i<11)a.advance(15000)}
  assert.equal(a.button.textContent,'登録状況を再確認');assert.equal(a.button.disabled,false);
  a.b.registerWriterResult();assert.equal(a.registrations.length,1);assert.equal(a.checks.length,13);assert.equal(a.checks[12].op,a.registrations[0].args[5]);
  a.registrations[0].success(good);assert.equal(a.status.className,'status ok');
});
test('照会の無応答も20秒で解放、次回照会・遅延応答で状態を壊さない',()=>{
  const a=make();a.b.registerWriterResult();a.advance(90000);a.advance(20000);a.advance(15000);assert.equal(a.checks.length,2);
  a.checks[0].success({state:'DONE',result:good});assert(a.button.disabled);
  a.checks[1].success({state:'DONE',result:good});assert.equal(a.status.className,'status ok');
});
test('不正・空の操作ID・キャッシュなしはUNKNOWN、登録に影響しない',()=>{
  const cache=new Map();c.CacheService={getUserCache:()=>({put:(k,v)=>cache.set(k,v),get:k=>cache.get(k)||null})};
  assert.equal(c.sbmDoctorWriterRegistrationStatus('invalid!').state,'UNKNOWN');
  assert.equal(c.sbmDoctorWriterRegistrationStatus('valid-token-12345').state,'UNKNOWN');
  c.sbmRc53WriteWriterReceipt_('invalid!',{state:'DONE'});assert.equal(cache.size,0);
});
test('実サーバー受信経路のRUNNING→COMMITTED→DONE、同一ユーザーの操作ID照会のみ、登録一回',()=>{
  const cache=new Map(),events=[];
  c.CacheService={getUserCache:()=>({put(k,v,ttl){const r=JSON.parse(v);cache.set(k,v);events.push(r.state);assert.equal(ttl,1800)},get:k=>cache.get(k)||null})};
  c.sbmDoctorWriterDecisionNotice_=()=>null;let writes=0;
  c.sbmDoctorStoreWriterTreatmentResult_=(o,pub,cb)=>{
    writes++;assert.equal(pub,true);assert.equal(c.sbmDoctorWriterRegistrationStatus('valid-token-12345').state,'RUNNING');
    cb('H000123');assert.equal(c.sbmDoctorWriterRegistrationStatus('valid-token-12345').historyId,'H000123');
    return {caseId:o.case_id,status:'モニター中',followUp:{required:true,ready:true}};
  };
  const result=c.sbmDoctorRegisterWriterTreatmentResultFromDialog(JSON.stringify(writer),writer.case_id,writer.article_id,writer.article_url,true,'valid-token-12345');
  assert.equal(writes,1);assert.deepEqual(events,['RUNNING','COMMITTED','DONE']);assert.equal(result.registrationCommitted,true);assert.equal(result.historyId,'H000123');
  const status=c.sbmDoctorWriterRegistrationStatus('valid-token-12345');assert.equal(status.state,'DONE');assert.equal(status.result.followUpRequired,true);assert.equal(status.result.ok,true);assert.equal(writes,1);
  assert.equal(c.sbmDoctorWriterRegistrationStatus('different-token-67890').state,'UNKNOWN');
});
test('確定後エラーにも確定情報を付与、キャッシュ障害・旧5引数経路を妨げない',()=>{
  c.sbmDoctorStoreWriterTreatmentResult_=(o,pub,cb)=>{if(cb)cb('H000124');throw Error('後処理例外')};
  const result=c.sbmDoctorRegisterWriterTreatmentResultFromDialog(JSON.stringify(writer),writer.case_id,writer.article_id,writer.article_url,true,'valid-token-54321');
  assert.equal(result.ok,false);assert.equal(result.registrationCommitted,true);assert.equal(c.sbmDoctorWriterRegistrationStatus('valid-token-54321').result.registrationCommitted,true);
  c.CacheService={getUserCache(){throw Error('unavailable')}};
  c.sbmDoctorStoreWriterTreatmentResult_=(o,pub,cb)=>{if(cb)cb('H000125');return {caseId:o.case_id,status:'モニター中'}};
  assert.equal(c.sbmDoctorRegisterWriterTreatmentResultFromDialog(JSON.stringify(writer),writer.case_id,writer.article_id,writer.article_url,true,'another-token-12345').ok,true);
  assert.equal(c.sbmDoctorRegisterWriterTreatmentResultFromDialog(JSON.stringify(writer),writer.case_id,writer.article_id,writer.article_url,true).ok,true);
});
console.log(n+' RC53 focused tests passed (GAS / browser I/O mocked)');
