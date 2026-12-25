const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('apps-script/Code.gs','utf8');
const c=vm.createContext({console,Date,Session:{getScriptTimeZone:()=>'Asia/Tokyo'},Utilities:{formatDate:(d,tz,fmt)=>{
  const day=new Date(d.getTime()+9*3600000).toISOString().slice(0,10);
  return fmt==='MM/dd'?day.slice(5).replace('-','/'):day;
}}});
vm.runInContext(code,c);
let n=0;
function test(label,fn){fn();console.log('PASS '+(++n)+' '+label);}
function same(a,b){assert.deepStrictEqual(JSON.parse(JSON.stringify(a)),b);}
const r=(day,v=1)=>[day,v,2,3,4,5,6,7];
test('84暦日・境界を含む、旧日付と未来を除外、実履歴は不変',()=>{
  const rows=[r('2026-10-02'),r('2026-10-03'),r('2026-12-25'),r('2026-12-26')],before=JSON.stringify(rows);
  const p=c.sbmRc52HomeRankSeries_(rows,'2026-12-25');
  assert.equal(p.rows.length,84);assert.equal(p.observed,2);assert.equal(p.rows[0][0],'10/03');assert.equal(p.rows[83][0],'12/25');same(p.rows[1],['10/04','','','','','','','']);assert.equal(JSON.stringify(rows),before);
});
test('並び順・同日重複・実日付のDate型・空欄/不正日付/部分行の除外',()=>{
  const p=c.sbmRc52HomeRankSeries_([r('2026/12/25',4),r(new Date('2026-12-23T15:00:00Z'),9),r('2026-12-24',8),r('2026-12-23',3),r('2026-11-31'),['2026-12-20',1],r('2026-12-18',-1),r('2026-12-19','')],'2026-12-25');
  same(p.rows,[r('12/23',3),r('12/24',8),r('12/25',4)]);assert.equal(p.observed,3);
});
test('84件以上・年越し・未取得日なし',()=>{
  const rows=Array.from({length:100},(_,i)=>r(new Date(Date.UTC(2026,10,1+i)).toISOString().slice(0,10)));
  const p=c.sbmRc52HomeRankSeries_(rows,'2027-01-31');
  assert.equal(p.rows.length,84);assert.equal(p.observed,84);assert.equal(p.rows[0][0],'11/09');assert.equal(p.rows.at(-1)[0],'01/31');
});
test('データなし・直近の取得なし・全値ゼロの実履歴',()=>{
  same(c.sbmRc52HomeRankSeries_([],'2026-12-25'),{rows:[],observed:0});
  same(c.sbmRc52HomeRankSeries_([r('2026-01-01')],'2026-12-25'),{rows:[],observed:0});
  same(c.sbmRc52HomeRankSeries_([['2026-12-25',0,0,0,0,0,0,0]],'2026-12-25'),{rows:[['12/25',0,0,0,0,0,0,0]],observed:1});
});
function makeHome(){
 const records={},merges=new Set(),charts=[],images=[];
 const key=(a)=>a.length===1?a[0]:a.slice(0,2).join(',');
 function range(...a){
   const k=key(a);
   const record=records[k]||(records[k]={});
   const obj={getValue:()=>record.value===undefined?Object.entries(records).find(([rk,rv])=>rk.startsWith(k+':')&&rv.value!==undefined)?.[1].value:record.value,getNote:()=>record.note,isPartOfMerge:()=>merges.has(k),merge(){merges.add(k);return this;},setValue(v){record.value=v;return this},setNote(v){record.note=v;return this},setFormula(v){record.formula=v;return this},clearContent(){delete record.value;delete record.formula;return this;},setValues(v){record.values=v;return this;},getValues(){return record.values;},breakApart(){merges.delete(k);return this}};
   for(const m of ['setBackground','setFontColor','setFontSize','setFontWeight','setWrap','setHorizontalAlignment','setVerticalAlignment','setNumberFormat','setFontFamily','setBorder'])obj[m]=function(v){record[m]=v;return this};
   return obj;
 }
 function builder(existing){
   const o={options:{},row:0,col:0};
   const b={clearRanges(){return b},addRange(v){o.range=v;return b},setChartType(v){o.type=v;return b},setNumHeaders(){return b},setHiddenDimensionStrategy(){return b},setPosition(row,col){o.row=row;o.col=col;return b},setOption(k,v){o.options[k]=v;return b},build(){return {...o,existing,getContainerInfo:()=>({getAnchorRow:()=>o.row,getAnchorColumn:()=>o.col}),getOptions:()=>({get:k=>o.options[k]}),modify:()=>builder(o)}}};
   return b;
 }
 const sh={records,merges,charts,images,getRange:range,getRangeList:()=>range('rangeList'),getCharts:()=>charts.slice(),getImages:()=>images.slice(),removeChart:x=>charts.splice(charts.indexOf(x),1),updateChart(x){const idx=charts.findIndex(a=>a.row===x.row&&a.col===x.col);charts[idx]=x;},insertChart:x=>charts.push(x),newChart:()=>builder(),clear(){for(const k of Object.keys(records))delete records[k];merges.clear()},getMaxRows:()=>100,getMaxColumns:()=>26,getLastRow:()=>94};
 for(const m of ['setFrozenRows','setHiddenGridlines','setColumnWidth','setRowHeight','setRowHeights','showRows','hideRows','hideColumns'])sh[m]=()=>{};
 return sh;
}
const home=makeHome(),data=makeHome(),hist=makeHome();
const props={deleteProperty(){}};
c.SpreadsheetApp={flush(){},BorderStyle:{SOLID:'SOLID'},getActiveSpreadsheet:()=>({getSheetByName:n=>n==='SBM_Homeグラフデータ'?data:n==='SBM_記事ランク日次履歴'?hist:home})};
c.PropertiesService={getDocumentProperties:()=>props};
c.Charts={ChartType:{COLUMN:'COLUMN'},ChartHiddenDimensionStrategy:{SHOW_BOTH:'SHOW_BOTH'}};
c.sbmGetOrCreateSheet_=()=>home;
c.sbmHomeVersionLabel_=()=>'v9.9.0-RC52';
c.sbmHideNewInternalSheet_=()=>{};
test('旧版レイアウトから再構築：旧円グラフと凡例を除去、監視・メッセージ保持',()=>{
  home.getRange('J1').setNote('HOME_LAYOUT_V128');
  assert.equal(c.sbmHomeLayoutNeedsRebuild_(home),true);
  home.insertChart(home.newChart().setPosition(6,1).setOption('title','記事改善の状況').build());
  home.insertChart(home.newChart().setPosition(6,6).setOption('title','記事ランク構成（直近28日・100%）').build());
  c.sbmBuildHomeSheet_();
  assert.equal(home.charts.length,0);assert.equal(c.sbmHomeLayoutNeedsRebuild_(home),false);
  // Our mock records merged range writes as range keys; actual GAS returns top-left cell.
  assert.equal(home.records['A5:C5'].value,'記事改善の状況');
  assert.equal(home.records['D5:J5'].value,'記事ランク構成（直近84日）');
  assert.equal(home.records['A13:J13'].value,'改善モニター中｜0件｜判定内訳');
  assert.equal(home.records['A19:J19'].value,'今日のメッセージ');
});
const labels=['未着手','改善中','モニター中','完了','管理対象外等'];
test('5状態の件数・割合・棒は全記事共通の最大値、配色は記事ランクと異なる',()=>{
  c.sbmRc52HomeWorkBars_(home,labels,[70,5,20,4,1]);
  assert.equal(home.records['7,1'].value,'未着手 70件 (70.0%)');
  assert.equal(home.records['8,1'].value,'改善中 5件 (5.0%)');
  assert.equal(home.records['9,1'].value,'モニター中 20件 (20.0%)');
  assert.equal(home.records['10,1'].value,'完了 4件 (4.0%)');
  assert.equal(home.records['11,1'].value,'管理対象外等 1件 (1.0%)');
  assert.equal(home.records.A12.value,'合計 100件');
  const forms=[7,8,9,10,11].map(i=>home.records[i+',3'].formula);
  assert(forms.every(f=>f.includes('"max",100;')&&f.includes('"charttype","bar"')));
  assert.equal(new Set(forms.map(f=>f.match(/#[0-9A-F]{6}/)[0])).size,5);
  assert(forms.every(f=>!['#2878e5','#3b9b80','#8bc34a','#facc15','#e8a55a','#b0bec5','#d1d5db'].some(col=>f.toLowerCase().includes(col))));
});
test('0件時は棒を消し、0.0%で割り算エラーなし',()=>{
  c.sbmRc52HomeWorkBars_(home,labels,[0,0,0,0,0]);
  for(let i=7;i<=11;i++){assert(home.records[i+',1'].value.includes('0件 (0.0%)'));assert.equal(home.records[i+',3'].formula,undefined);}
  assert.equal(home.records.A12.value,'合計 0件');
});
test('記事ランク棒グラフ：右7列・最大84本・およそ週次目盛・色保持・重複なし・履歴なしで撤去',()=>{
  c.sbmV963PlaceRank_(home,data,84,props);
  assert.equal(home.charts.length,1);const ch=home.charts[0];assert.equal(ch.row,6);assert.equal(ch.col,4);assert.equal(ch.options.width,600);assert(ch.options.height<=168);assert.equal(ch.options.isStacked,'percent');assert.equal(ch.options.hAxis.showTextEvery,7);same(ch.options.colors,['#2878e5','#3b9b80','#8bc34a','#facc15','#e8a55a','#b0bec5','#d1d5db']);
  c.sbmV963PlaceRank_(home,data,28,props);assert.equal(home.charts.length,1);assert.equal(home.charts[0].options.hAxis.showTextEvery,3);
  c.sbmV963PlaceRank_(home,data,0,props);assert.equal(home.charts.length,0);
});
test('実Home更新経路：旧円グラフ撤去、補助データのみ書込、日次後の配置延期、状態カウント維持',()=>{
  const today=c.Utilities.formatDate(new Date(),'Asia/Tokyo','yyyy-MM-dd');
  hist.getRange(2,1,93,8).setValues([r(today)]);
  const before=JSON.stringify(hist.records),work={unstarted:3,today:2,progress:4,monitor:5,done:6,excluded:7};
  let deferred;
  home.insertChart(home.newChart().setPosition(6,1).setOption('title','記事改善の状況').build());
  c.sbmHomeChartsV9348_({work},{deferRank:fn=>{deferred=fn}});
  assert.equal(typeof deferred,'function');assert.equal(home.charts.length,1);assert.equal(home.records['7,1'].value,'未着手 5件 (18.5%)');
  assert.equal(home.records.D12.value.startsWith('取得済み 1/84日'),true);
  deferred();assert.equal(home.charts.length,1);assert.equal(home.charts[0].col,4);assert.equal(JSON.stringify(hist.records),before);
  same(data.records['1,1'].values,[['作業状態','件数'],['未着手',5],['改善中',4],['モニター中',5],['完了',6],['管理対象外等',7]]);
});
console.log(n+' RC52 focused Home tests passed (GAS I/O mocked)');
