/* RC72 write probe retired following real HTTP 200 for deliberately incorrect If-Match.
 * Original behavioral fixtures remain in the RC72 repository and its test result.
 * RC73 regression: legacy open dialog cannot invoke a write.
 */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
let requests=0;
const c=vm.createContext({console,UrlFetchApp:{fetch(){requests++;throw Error('unexpected request')}}});
vm.runInContext(code,c);
assert.throws(()=>c.sbmHatenaDraftProbeRun('token','test','secret-example','CREATE_ONE_PRIVATE_TEST_DRAFT_ONLY'),/停止/);
assert.equal(requests,0);
assert(!code.includes('sbmHatenaDraftProbeXml_'));
console.log('PASS RC72 legacy write RPC retired: no network request.');
