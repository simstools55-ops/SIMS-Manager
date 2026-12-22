const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('apps-script/Code.gs','utf8');new vm.Script(src);
function extract(a,b){return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));}
for(const full of [true,false]){
 const ctx=vm.createContext({sbmHasFullCapability_:()=>full,sbmHasS3Capability_:()=>false});
 vm.runInContext(extract('function sbmSidebarMenuGroups_()','function sbmSidebarGetMenuGroups()')+extract('function sbmBuildGroupedTopMenus_(ui)','function onOpen()'),ctx);
 const roots=[];const ui={createMenu(title){return {title,items:[],addItem(label,id){this.items.push({label,id});return this},addSubMenu(m){this.items.push(m);return this},addSeparator(){return this},addToUi(){roots.push(this);return this}}}};
 ctx.sbmBuildGroupedTopMenus_(ui);
 const m=roots.find(x=>x.title==='設定・メンテナンス');const a=m.items.find(x=>x.title==='収益ナビ連携（試験）');assert(a);assert.deepStrictEqual(Array.from(a.items,x=>x.id),full?['sbmAffiliateIntakeDialog','sbmAffiliateRehearsalDialog','sbmAdSenseIntakeDialog']:['sbmAffiliateIntakeDialog']);assert(roots.find(x=>x.title==='今日の改善'));assert(roots.find(x=>x.title==='サイト健康診断'));for(const x of a.items)assert(src.includes('function '+x.id+'('));
}
console.log('FULL/STARTER top-menu routing passed');
