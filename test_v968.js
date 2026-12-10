const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c={console};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/apps-script/Code.gs','utf8'),c);
const a={'ArticleID':'A1','作業状態':'🔄 再診処置'};
const h={'ArticleID':'A1','改善履歴ID':'H1','モニター状態':'REVIEW_REQUIRED','最終判定':'再改善必要'};
const p={'ArticleID':'A1','改善履歴ID':'H1','28日測定日':'2026-12-08','4週判定':'変化小','改善前表示回数':100,'28日後表示回数':90,'改善前クリック':10,'28日後クリック':9};
let n=0;function t(label,fn){fn();console.log('PASS',label);n++}
t('safe legacy completion',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,p,{},''),'現状維持で完了'));
t('major impression drop protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,{...p,'28日後表示回数':40},{},''),''));
t('major click drop protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,{...p,'28日後クリック':4},{},''),''));
t('missing evidence protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,{...p,'改善前クリック':''},{},''),''));
t('different cycle protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,{...p,'改善履歴ID':'H0'},{},''),''));
t('unfinished state protected',()=>assert.equal(c.sbmV968ReviewDecision_({...a,'作業状態':'✏️ 改善中'},h,p,{},''),''));
t('not review required protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,{...h,'モニター状態':'COMPLETED'},p,{},''),''));
t('explicit scheduled review protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,h,p,{'改善履歴ID':'H1','状態コード':'MONITORING','Doctor結果JSON':JSON.stringify({treatment_plan:{action:'WAIT'},review_schedule:{next_review_target_date:'2026-12-01'}})},''),''));
t('re-run closed protected',()=>assert.equal(c.sbmV968ReviewDecision_(a,{...h,'最終判定':'現状維持で完了','モニター状態':'COMPLETED'},p,{},''),''));
console.log(n+' PASS');
