'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(__dirname+'/game.js','utf8'),sfx=fs.readFileSync(__dirname+'/sfx.js','utf8'),ui=fs.readFileSync(__dirname+'/ui.js','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8'),g=require('./game.js');
const key='lbt_v016_momentum';
function boot(saved,raw,options={}){
 const nodes=new Map(),store=new Map(options.settings||[]);if(raw!==undefined)store.set(key,raw);else if(saved!==undefined)store.set(key,JSON.stringify(saved));
 function el(id){if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',value:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return[]},querySelector(){return null},addEventListener(){},replaceChildren(){},setAttribute(){}});return nodes.get(id)}
 const context={document:{getElementById:el,documentElement:el('html')},window:{AudioContext:options.AudioContext,matchMedia:()=>({matches:false,addEventListener(){}})},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},console:{error(){},warn(){}}};
 vm.createContext(context);vm.runInContext(game,context);vm.runInContext(sfx,context);vm.runInContext(fs.readFileSync(__dirname+'/symbols.js','utf8'),context);vm.runInContext(ui,context);
 assert(context.window.lbtBootComplete);assert(el('status').innerHTML.includes('racehead'));assert(el('board').innerHTML.includes('lane'));assert(el('actions').innerHTML.includes('mainAction'));assert(el('deck').innerHTML.includes('보유 심볼'));
 return {status:el('status').innerHTML,state:JSON.parse(vm.runInContext('JSON.stringify(s)',context)),notice:el('animMessage').textContent,store,el,context};
}
const fresh=boot();assert.equal(fresh.state.turn,0);
let s=g.newGame(123);g.add(s,'SPD05');s.stats=[12,15,20,25,30];let old=boot(s);assert.deepEqual(old.state.stats,s.stats);assert(old.state.deck.some(x=>x.id==='SPD05'));
let race=boot({...s,race:null});assert.equal(race.state.race,0);assert.deepEqual(race.state.stats,s.stats);assert(race.notice.includes('복구'));
for(const broken of [{...s,stats:null},{...s,deck:null},{...s,phase:'unknown'}]){let b=boot(broken);assert.equal(b.state.turn,0);assert.equal(b.store.get(key),JSON.stringify(broken));assert.equal(b.store.get(key+'_recovery_backup'),JSON.stringify(broken));assert(b.notice.includes('백업'));}
let invalid=boot(undefined,'{broken');assert.equal(invalid.store.get(key+'_recovery_backup'),'{broken');
for(let seed=1;seed<=12;seed++){let s=g.newGame(seed*2191);while(s.turn<84&&s.phase!=='lost'){if(s.phase==='won'){boot(s);g.continueEndless(s);continue;}if(s.phase==='relic'){boot(s);g.chooseRelic(s,s.relChoices[0]);}g.spin(s);boot(s);g.chooseSymbol(s,s.choices[0]);if(s.phase==='race'){boot(s);g.runRace(s);}}boot(s);}
assert(html.includes('game.js?v=0292'));assert(html.includes('ui.js?v=0292'));assert(html.includes('sfx.js?v=025'));assert(html.includes('id="soundVolume"'));console.log('UI startup smoke: new games, valid saves, retired IDs, recovery backup, malformed saves and all game phases passed.');


let legacyResearch=g.newGame(9);delete legacyResearch.research;delete legacyResearch.researchGain;assert.equal(boot(legacyResearch).state.research,0);
let updatedResearch=g.newGame(9);g.add(updatedResearch,'WIS26');updatedResearch.research=60;updatedResearch.researchGain=8;let shownResearch=boot(updatedResearch);assert.equal(shownResearch.state.research,60);assert(shownResearch.status.includes('연구 Lv.3'));assert(shownResearch.status.includes('연구 심볼 ×3'));
console.log('Research legacy migration and status panel passed.');
// Settings must not create an audio context on load or mutate the saved run.
class AudioStub{constructor(){AudioStub.count++;this.state='running';this.currentTime=0;this.destination={}}createGain(){return {connect(){},gain:{value:0,cancelScheduledValues(){},setTargetAtTime(){}}}}}AudioStub.count=0;
const audioUI=boot(undefined,undefined,{AudioContext:AudioStub});assert.equal(AudioStub.count,0);assert.equal(audioUI.el('soundValue').textContent,'20%');assert.equal(audioUI.el('soundMute').disabled,false);
audioUI.el('soundMute').onclick();assert.equal(audioUI.el('soundValue').textContent,'0%');assert.equal(audioUI.store.get('lbt_sfx_volume'),'0');assert.equal(AudioStub.count,0);
const restoredAudio=boot(undefined,undefined,{AudioContext:AudioStub,settings:[...audioUI.store]});assert.equal(restoredAudio.el('soundValue').textContent,'0%');assert.equal(AudioStub.count,0);restoredAudio.el('soundMute').onclick();assert.equal(restoredAudio.el('soundValue').textContent,'20%');assert.equal(AudioStub.count,1);
restoredAudio.el('soundVolume').value='45';restoredAudio.el('soundVolume').oninput();assert.equal(restoredAudio.el('soundValue').textContent,'45%');assert.equal(restoredAudio.store.get('lbt_sfx_volume'),'45');restoredAudio.el('soundMute').onclick();restoredAudio.el('soundMute').onclick();assert.equal(restoredAudio.el('soundValue').textContent,'45%');assert.equal(AudioStub.count,1);assert(!restoredAudio.store.has(key));
assert.equal(fresh.el('soundValue').textContent,'미지원');assert(fresh.el('soundMute').disabled);assert(fresh.el('soundVolume').disabled);
console.log('Audio controls: lazy creation, default volume, mute persistence, restore previous volume, unsupported safe fallback, no run-save mutation passed.');
{
 const ctx=vm.createContext({});
 vm.runInContext(game,ctx);
 vm.runInContext(fs.readFileSync(__dirname+'/symbols.js','utf8'),ctx);
 assert.equal(vm.runInContext('new Set(portraits).size',ctx),49);
 assert(vm.runInContext('DB.every(d=>symbolArt(d).includes("medal") && (portraits.includes(d.id)?symbolArt(d,true).includes("outfit"):symbolArt(d).includes("<svg")))',ctx));
 for(const name of ['faces','outfits'])assert.equal(fs.readFileSync(__dirname+'/art/'+name+'.webp').toString('ascii',8,12),'WEBP');
 console.log('All 128 symbol assets covered');
}
{
 const run=g.newGame(31);
 run.deck[0].bonus=5;
 run.remove=2;
 run.phase='draft'; run.choices=['STA02','SPD02','POW02'];
 const {el,context,store}=boot(run),read=expr=>vm.runInContext(expr,context);
 assert(el('pickWindow').open);
 const offered=el('draft').innerHTML;
 el('inspectBoard').onclick();
 el('removeBtn').onclick();
 assert(!el('pickWindow').open);
 assert(el('deck').innerHTML.includes('data-cut="SPD01"'));
 read("cutOne('SPD01')");
 assert.equal(read("s.deck.find(x=>x.id==='SPD01').bonus"),5);
 assert.equal(read('s.remove'),1);
 assert(read('removeMode'));
 assert(!el('pickWindow').open);
 read("cutOne('STA01');cutOne('STA01')");
 assert.equal(read('s.deck.length'),run.deck.length-2);
 assert.equal(JSON.parse(store.get(key)).remove,0);
 assert(!el('deck').innerHTML.includes('data-cut='));
 el('mainAction').onclick();
 assert(el('pickWindow').open);
 assert.equal(el('draft').innerHTML,offered);
 el('skip').onclick();
 assert(!el('pickWindow').open);
 read("s.deck=s.deck.slice(0,1);s.remove=1;removeMode=true;cutOne('SPD01');render()");
 assert.equal(read('s.deck.length'),1);
 assert.equal(read('s.remove'),1);
 read("s.phase='relic';s.raceResult={name:'Test',rank:1};s.relChoices=[REL[0][0]];render()");
 assert(el('pickWindow').open);
 assert(el('draft').innerHTML.includes('data-rel'));
 console.log('Choice dialog, deck inspection, repeated removal, growth priority and last copy guard passed');
}
{
 const save=g.newGame(88);
 Object.assign(save,{turn:72,race:11,phase:'race',stats:Array(5).fill(50000)});
 g.runRace(save);
 assert(boot(save).el('draft').innerHTML.includes('30,000'));
 g.continueEndless(save);
 const resumed=boot(save);
 assert(resumed.status.includes('30,000')&&resumed.status.includes('36,000'));
 vm.runInContext('showRoadmap()',resumed.context);
 const schedule=resumed.el('modalBody').innerHTML;
 assert(schedule.includes('30,000')&&schedule.includes('36,000')&&schedule.includes('50,000'));
 console.log('URA dialog, loaded targets, and roadmap passed');
}
{
 const {el,context}=boot(g.newGame(27));
 const before=vm.runInContext('JSON.stringify(s)',context);
 el('guide').onclick();
 const body=el('modalBody').innerHTML;
 assert.equal(el('modal').open,true);
 assert.equal((body.match(/class="tg-deck"/g)||[]).length,5);
 assert.equal((body.match(/class="tg-grid"/g)||[]).length,4);
 for(const word of ['스피드','스태미나','파워','근성','지능','오구리 캡','×6.25','젠틸돈나','재기','200 RP','×6','무한 모드','덱 편집']) assert(body.includes(word),word);
 assert(!/undefined|NaN|임시 이모지/.test(body));
 el('closeModal').onclick();
 assert(!el('modal').open);
 assert.equal(before,vm.runInContext('JSON.stringify(s)',context));
 console.log('Trainer guide content, modal and game state passed');
}
{
 const {context,el}=boot(g.newGame(12));
 const run=code=>vm.runInContext(code,context);
 const cells=Array.from({length:20},()=>({dataset:{}}));
 el('board').querySelector=q=>cells[Number(q.match(/\d+/)[0])];
 el('board').querySelectorAll=()=>cells;
 run("s.board=['SPD19','SPD01','SPD07','POW15','POW04'].map(id=>({id}))");
 const before=run('JSON.stringify(s)');
 const trace=[
  {type:'buff',cell:0,targets:[1,2],label:'×2'},
  {type:'remove',cell:4,source:3,why:'destroy'},
  {type:'research',cell:2,value:5,reason:'영구 심볼 개량'},
  {type:'transform',cell:1,source:2,id:'SPD02'},
  {type:'growth',cell:3,value:2},
  {type:'spawn',cell:-1,id:'POW05'},
  {type:'buff',cell:2,targets:[1],label:'×0.5'},
  {type:'production',value:10}
 ];
 context.trace=trace;
 run('animating=true;cacheSynergies(trace);showSynergy(synergyRows[0])');
 assert.equal(run('synergyRows.length'),7);
 assert.equal(cells[0].dataset.trigger,'발동');
 assert.equal(cells[2].dataset.effect,'×2');
 assert(el('reviewBoard').hidden);
 run('hideSynergy();showSynergy(synergyRows[1])');
 assert(!cells[0].dataset.trigger);
 assert.equal(cells[3].dataset.trigger,'발동');
 assert.equal(cells[4].dataset.effect,'파괴');
 assert.equal(run('synergyRows[6].tone'),'red');
 run('finishFX();animating=false;syncSynergyButtons()');
 assert(el('synergyStrip').hidden && !el('reviewPick').hidden);
 el('reviewPick').onclick();
 assert(el('modalBody').innerHTML.includes('젠틸돈나 → 철구'));
 assert.equal(before,run('JSON.stringify(s)'));
 run('resetCombo()');assert(el('reviewBoard').hidden);
 const all=new Set();
 for(let seed=1;seed<=80;seed++){
  const state=g.newGame(seed),events=[];
  for(const id of ['SPD07','SPD15','POW15','POW04','WIS15','STA08','STA03','WIS09','WIS26','GUT08'])g.add(state,id);
  g.spin(state,events);
  context.events=events;context.board=state.board;
  const rows=run('events.filter(e=>comboTypes.includes(e.type)).map(e=>describeSynergy(e,board))');
  for(const row of rows){all.add(row.kind);assert(!/undefined|NaN/.test(JSON.stringify(row)))}
 }
 console.log('Synergy highlights, review and trace tests passed', ...all);
}
{
 const {el,context}=boot(g.newGame(8));
 const run=src=>vm.runInContext(src,context);
 const effects=[];
 context.document.body={append(n){effects.push(n)}};
 context.document.createElement=()=>({style:{},setAttribute(){},animate(frames,opt){this.opt=opt;return {finished:Promise.resolve()}},remove(){}});
 context.anchor={getBoundingClientRect(){return {left:40,top:60,width:40,height:42}}};
 run("s.remove=2;removeMode=true;motion.value='1';cutOne('SPD01',anchor)");
 assert.equal(effects.length,9);
 assert(effects.every(x=>x.opt.easing==='steps(7)'));
 assert(el('cutNotice').textContent.includes('기본 스피드 −1'));
 run("motion.value='0';cutOne('SPD01',anchor)");
 assert.equal(effects.length,9);
 assert(el('cutNotice').textContent.includes('제거권 0장'));
 run("motion.value='1';window.matchMedia=()=>({matches:true});cutPixels(anchor)");
 assert.equal(effects.length,9);
 assert.equal((html.match(/data:image\/png;base64/g)||[]).length,2);
 console.log('Pixel removal, notice, instant and reduced motion passed');
}
{
 const {context,el}=boot(g.newGame(7));
 const names=['일반','고급','희귀','초희귀'];
 for(const d of g.DB){
  const card=context.choice(d);
  assert(card.includes('data-rank="'+d.r+'"'));
  assert(card.includes(names[d.r])&&card.includes('class="affinity"'));
  assert.equal((card.match(/★/g)||[]).length,d.r);
 }
 for(const [rank,label] of names.entries()){
  const d=g.DB.find(x=>x.r===rank);
  context.detail(d.id);
  assert(el('modalBody').innerHTML.includes(label));
  assert(html.includes('[data-rank="'+rank+'"]{--rim:'));
 }
 console.log('All rarity labels, star counts and detail cards passed');
}
{
 const run=g.newGame(29);
 run.log=['영입: 메지로 팔머','맨해튼 카페 영구 +1'];
 const view=boot(run);
 for(const [id,name] of [['STA18','메지로 파머'],['STA14','맨하탄 카페']]){
  assert.equal(g.D[id].name,name);
  assert(view.context.choice(g.D[id]).includes(name));
  assert(view.el('logs').innerHTML.includes(name));
 }
 assert.deepEqual(view.state.log,run.log);
 console.log('Korean names and legacy log display passed');
}
