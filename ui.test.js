'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(__dirname+'/game.js','utf8'),ui=fs.readFileSync(__dirname+'/ui.js','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8'),g=require('./game.js');
const key='lbt_v016_momentum';
function boot(saved,raw){
 const nodes=new Map(),store=new Map();if(raw!==undefined)store.set(key,raw);else if(saved!==undefined)store.set(key,JSON.stringify(saved));
 function el(id){if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',value:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},querySelectorAll(){return[]},querySelector(){return null},addEventListener(){},replaceChildren(){},setAttribute(){}});return nodes.get(id)}
 const context={document:{getElementById:el,documentElement:el('html')},window:{matchMedia:()=>({matches:false,addEventListener(){}})},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},console:{error(){},warn(){}}};
 vm.createContext(context);vm.runInContext(game,context);vm.runInContext(ui,context);
 assert(context.window.lbtBootComplete);assert(el('status').innerHTML.includes('racehead'));assert(el('board').innerHTML.includes('lane'));assert(el('actions').innerHTML.includes('mainAction'));assert(el('deck').innerHTML.includes('보유 심볼'));
 return {state:vm.runInContext('JSON.parse(JSON.stringify(s))',context),notice:el('animMessage').textContent,store};
}
const fresh=boot();assert.equal(fresh.state.turn,0);
let s=g.newGame(123);g.add(s,'SPD05');s.stats=[12,15,20,25,30];let old=boot(s);assert.deepEqual(old.state.stats,s.stats);assert(old.state.deck.some(x=>x.id==='SPD05'));
let race=boot({...s,race:null});assert.equal(race.state.race,0);assert.deepEqual(race.state.stats,s.stats);assert(race.notice.includes('복구'));
for(const broken of [{...s,stats:null},{...s,deck:null},{...s,phase:'unknown'}]){let b=boot(broken);assert.equal(b.state.turn,0);assert.equal(b.store.get(key),JSON.stringify(broken));assert.equal(b.store.get(key+'_recovery_backup'),JSON.stringify(broken));assert(b.notice.includes('백업'));}
let invalid=boot(undefined,'{broken');assert.equal(invalid.store.get(key+'_recovery_backup'),'{broken');
for(let seed=1;seed<=12;seed++){let s=g.newGame(seed*2191);while(s.turn<84&&s.phase!=='lost'){if(s.phase==='won'){boot(s);g.continueEndless(s);continue;}if(s.phase==='relic'){boot(s);g.chooseRelic(s,s.relChoices[0]);}g.spin(s);boot(s);g.chooseSymbol(s,s.choices[0]);if(s.phase==='race'){boot(s);g.runRace(s);}}boot(s);}
assert(html.includes('game.js?v=0221'));assert(html.includes('ui.js?v=0221'));console.log('UI startup smoke: new games, valid saves, retired IDs, recovery backup, malformed saves and all game phases passed.');
