'use strict';
const g=require('./game.js'), assert=require('node:assert/strict');
let n=300,reach=Array(12).fill(0),scores=Array.from({length:12},()=>[]);let endlessCount=0,maxEndless=0;
for(let k=1;k<=n;k++){let s=g.newGame(k*2191);while(s.turn<180&&s.phase!=='lost'){if(s.phase==='won'){assert(g.continueEndless(s));endlessCount++;}if(s.phase==='relic')g.chooseRelic(s,s.relChoices[0]);assert.equal(s.phase,'ready');let trace=[];g.spin(s,trace);let ids=s.choices.slice().sort((a,b)=>g.D[b].r-g.D[a].r);let id=ids[0];g.chooseSymbol(s,s.deck.length<20||g.D[id].r>=2?id:null);if(s.phase==='race'){let j=s.race;g.runRace(s);if(j<12){scores[j].push(s.raceResult.score);if(s.raceResult.pass)reach[j]++;}assert.equal(s.raceResult.target,g.raceAt(j,s)[2]);if(s.endless&&s.raceResult.pass)maxEndless=Math.max(maxEndless,s.race-12);}}}
console.log('300-run cumulative pass:',reach,'endless entered:',endlessCount,'max endless stages:',maxEndless);console.log('median reached-race scores:',scores.map(v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]));
// force high scores at each checkpoint to verify indefinite progression, including relic exhaustion.
let s=g.newGame(44);let snapshots=[];for(let i=0;i<70;i++){let r=g.raceAt(i);s.turn=r[1];s.stats=Array(5).fill(r[2]*2);s.phase='race';g.runRace(s);assert(s.raceResult.pass);assert.equal(s.race,i+1);if(s.phase==='won'){let old=JSON.stringify([s.stats,s.deck,s.skills,s.relics]);assert(g.continueEndless(s));assert.equal(JSON.stringify([s.stats,s.deck,s.skills,s.relics]),old);}if(s.phase==='relic'){assert(s.relChoices.length>0);g.chooseRelic(s,s.relChoices[0]);}assert.equal(s.phase,'ready');assert.equal(new Set(s.relics).size,s.relics.length);if(i===18||i===69)snapshots.push([i+1,s.turn,s.relics.length,s.phase]);}
assert.equal(s.relics.length,g.REL.length);assert.equal(s.raceHistory.length,70);assert.equal(s.endless,true);console.log('forced progression:',snapshots);console.log('first 5 endless targets:',Array.from({length:5},(_,i)=>g.raceAt(12+i)[2]));
// failure at endless cutoff and strict monotonicity
s.turn=g.raceAt(s.race)[1];s.stats=[0,0,0,0,0];s.phase='race';g.runRace(s);assert.equal(s.phase,'lost');assert.equal(g.continueEndless(s),false);for(let i=1;i<200;i++)assert(g.raceAt(i)[2]>g.raceAt(i-1)[2]);console.log('all assertions passed');
// Deterministic fixtures: lock each supplied symbol to a board cell, check traces and exact effect results.
const fixture=(entries,relics=[],turn=0)=>{let s=g.newGame(12345);s.deck=[];s.turn=turn;s.relics=[...relics];for(const [pos,id,bonus=0,count=0] of entries){let x=g.add(s,id);x.bonus=bonus;x.count=count;s.locks[x.uid]=pos;}return s;};
function fire(s){let trace=[],old=s.stats.slice();g.spin(s,trace);let sum=[0,0,0,0,0];for(let e of trace){if(e.type==='allGain')sum=sum.map(v=>v+e.value);if(['gain','production'].includes(e.type))sum[e.a]+=e.value;}assert.deepEqual(sum,s.gain);assert.deepEqual(s.stats,old.map((v,i)=>v+sum[i]));return trace;}
const count=(s,id)=>s.deck.filter(x=>x.id===id).length;
const breaks=t=>t.filter(e=>e.type==='remove'&&e.why==='destroy');
const uid=(s,id)=>s.deck.find(x=>x.id===id);
const production=(s,id)=>s.board.find(x=>x?.id===id).value;
for(const id of ['POW15','POW16','POW19']){let s=fixture([[6,id],[0,'SPD01'],[1,'SPD15'],[2,'STA11'],[5,'POW02'],[7,'POW04'],[10,'POW19'],[11,'SPD21'],[12,'POW21'],[19,'POW11']]);let trace=fire(s);for(let e of breaks(trace)){let src=s.board[e.source],target=s.board[e.cell];assert(g.D[target.id].tags.includes('BREAKABLE'));assert(Math.abs(e.source%5-e.cell%5)<=1&&Math.abs(Math.floor(e.source/5)-Math.floor(e.cell/5))<=1);assert(g.D[src.id].tags.includes('DESTROYER'));}for(let keep of ['SPD01','SPD15','STA11','POW19','POW11'])assert(count(s,keep)>0);assert.equal(new Set(breaks(trace).map(e=>e.cell)).size,breaks(trace).length);}
for(const [id,cap] of [['POW15',2],['POW16',1],['POW19',3]])for(const hammer of [false,true]){let s=fixture([[6,id],...[0,1,2,5,7,10,11,12].map(p=>[p,'POW02'])],hammer?['hammer']:[]);assert.equal(breaks(fire(s)).length,cap+Number(hammer));}
let r=fixture([[6,'POW15'],[7,'POW04'],[12,'POW08'],[11,'POW05']],['recycle','gloves','magnet','scrapbook']);let tr=fire(r);assert.equal(breaks(tr).length,1);assert.equal(count(r,'POW04'),2);assert.equal(count(r,'POW05'),2);assert.equal(uid(r,'POW15').bonus,3);assert.equal(r.gain[2],8+5+production(r,'POW15')+production(r,'POW08'));
let a=fixture([[6,'POW15'],[5,'POW02'],[7,'POW02'],[11,'POW12'],[12,'GUT21'],[10,'WIS21'],[2,'GUT20']],['crusher']);fire(a);assert.equal(production(a,'POW15'),360);assert.equal(uid(a,'GUT21').bonus,1);assert.equal(uid(a,'WIS21').breakCharge,1); // research sees only one of the two targets
let research=fixture([[6,'POW15'],[5,'POW02'],[7,'POW02'],[11,'WIS21']]);fire(research);assert.equal(count(research,'POW21'),1);assert.equal(uid(research,'WIS21').breakCharge,0);
let supply=fixture([[6,'STA21',0,1]],['supply'],2);fire(supply);assert.equal(supply.deck.length,3);
let reinforced=fixture([[2,'POW02']],['reinforce','permit']);fire(reinforced);assert.equal(production(reinforced,'POW02'),16);
let seed=fixture([[1,'STA03']],['seedbox']);fire(seed);assert.equal(uid(seed,'STA03').charge,2);
let food=fixture([[0,'SPD15'],[1,'SPD02']],['canteen']);fire(food);assert.equal(food.gain[1],2);
let team=fixture([[0,'SPD07'],[1,'STA13'],[5,'POW12']],['team']);fire(team);assert.equal(production(team,'SPD07'),6);
let mirror=fixture([[0,'SPD06'],[5,'SPD01']],['mirror']);fire(mirror);assert.equal(production(mirror,'SPD01'),6);
let steady=fixture([[1,'SPD01']],['steady','balance','starter']);fire(steady);assert.deepEqual(steady.gain,[8,0,0,0,0]);
let study=fixture([[1,'STA13']],['study']);fire(study);assert.equal(uid(study,'STA13').bonus,2);
let bingo=fixture([0,5,10,15].map(i=>[i,'SPD01']),['bingostar']);fire(bingo);assert.equal(bingo.gain[1],2); // spd and basic
let rewards=fixture([[0,'POW15']]);rewards.phase='race';rewards.turn=6;rewards.stats=Array(5).fill(1000);g.runRace(rewards);assert(rewards.relChoices.some(id=>['hammer','magnet','supply','gloves','scrapbook','crusher','recycle','reinforce','repair','craft'].includes(id)));
assert.equal(g.DB.length,128);assert.equal(g.REL.length,66);console.log('destruction targeting, caps, recycling, new symbols, new relics and trace totals passed');

 // v0.15 locked-board adversity tests.
function exposure(s,id,age){uid(s,id).stress=age;return s;}
function recoveries(t){return t.filter(e=>e.type==='remove'&&e.why==='cleanse');}
let early=fixture([[6,'STA22'],[7,'GUT02'],[8,'GUT06']]);
assert.equal(recoveries(fire(early)).length,0);assert.equal(uid(early,'GUT02').stress,1);
let late=exposure(fixture([[6,'STA22'],[7,'GUT02'],[8,'GUT06'],[12,'WIS23']]),'GUT02',2);
let lt=fire(late);assert.equal(recoveries(lt).length,1);assert.equal(recoveries(lt)[0].stress,3);
assert.equal(count(late,'GUT02'),0);assert.equal(count(late,'GUT22'),1);assert.equal(uid(late,'WIS23').bonus,1);
let protection=fixture([[6,'WIS20'],[7,'GUT02'],[8,'GUT06']]);fire(protection);assert.equal(uid(protection,'GUT02').stress,0);
let separate=fixture([[6,'POW15'],[7,'GUT02'],[5,'POW02']]);let st=fire(separate);assert.equal(breaks(st).length,1);assert.equal(count(separate,'GUT02'),1);assert.equal(count(separate,'GUT22'),0);
let fail=exposure(fixture([[3,'GUT04'],[8,'GUT01']]),'GUT04',1);let ft=fire(fail);assert.equal(count(fail,'GUT04'),0);assert.equal(recoveries(ft).length,0);assert.equal(count(fail,'GUT22'),0);
let quick=fixture([[6,'STA22'],[7,'GUT02']],['restticket','recoverylog','rebound','rehab']);let qt=fire(quick);assert.equal(recoveries(qt).length,1);assert.equal(uid(quick,'STA22').bonus,1);assert.equal(count(quick,'GUT22'),1);
let reward=fixture([[6,'GUT22',0,1]],['aftercare']);fire(reward);assert.equal(count(reward,'GUT22'),1);
let both=fixture([[6,'POW15'],[7,'GUT08']]);both.phase='race';both.turn=6;both.stats=Array(5).fill(1000);g.runRace(both);assert(both.relChoices.some(id=>['hammer','magnet','supply','gloves','scrapbook','crusher','recycle','reinforce','repair','craft'].includes(id)));assert(both.relChoices.some(id=>['stressplan','recoverylog','restticket','rebound','nightlamp','resolve','rehab','aftercare','med','spa'].includes(id)));
console.log('adversity lifecycle tests passed');

let healingOffer=fixture([[6,'GUT08']]);for(let i=0;i<50;i++)assert(g.offer(healingOffer).some(id=>g.D[id].tags.includes('RECOVERY')));
let normalRewards=fixture([[6,'SPD01']]);normalRewards.phase='race';normalRewards.turn=6;normalRewards.stats=Array(5).fill(1000);g.runRace(normalRewards);assert(normalRewards.relChoices.every(id=>!['stressplan','recoverylog','restticket','rebound','nightlamp','resolve','rehab','aftercare'].includes(id)));
console.log('adversity draft support passed');

let feedback=fixture([[6,'GUT22'],[7,'POW22']]);fire(feedback);assert.equal(production(feedback,'POW22'),12);console.log('recovery feedback passed');

let distant=exposure(fixture([[0,'STA22'],[19,'GUT02'],[18,'GUT01'],[2,'POW22'],[4,'WIS23']]),'GUT02',1);
let dt=fire(distant);assert.equal(recoveries(dt).length,1);assert.equal(distant.momentum,2);assert.equal(uid(distant,'POW22').bonus,0);assert.equal(uid(distant,'WIS23').bonus,1);assert(dt.some(e=>e.type==='allGain'&&e.value===6));
let momentum=fixture([[2,'POW22'],[19,'SPD22']]);momentum.momentum=4;fire(momentum);assert.equal(momentum.momentum,0);assert.equal(production(momentum,'POW22'),12);assert.equal(production(momentum,'SPD22'),4);
let hold=fixture([[0,'SPD01']]);hold.momentum=4;fire(hold);assert.equal(hold.momentum,4);
let capped=fixture([[0,'GUT08',0,1],...[1,2,3,4,5,6].map(i=>[i,'GUT02'])]);fire(capped);assert.equal(count(capped,'GUT02'),6);
console.log('v0.16 global recovery, momentum, feedback and cap passed');

 // v0.17 negative penalties, all positive effects unchanged.
let fatigue=fixture([[6,'GUT02'],[7,'POW01',99],[19,'WIS01',99]]);fire(fatigue);assert.equal(production(fatigue,'POW01'),99);assert.equal(production(fatigue,'WIS01'),200);
let migraine=fixture([[6,'GUT03'],[7,'POW22',99],[8,'WIS23'],[19,'WIS01',99]]);fire(migraine);assert.equal(production(migraine,'POW22'),300);assert.equal(production(migraine,'WIS01'),200);
let failed=fixture([[2,'GUT04'],[7,'POW01',99],[19,'WIS01',99]]);fire(failed);assert.equal(production(failed,'POW01'),40);assert.equal(production(failed,'WIS01'),130);
let night=fixture([[2,'WIS22'],[7,'POW01',99],[19,'WIS01',99]]);fire(night);assert.equal(production(night,'POW01'),80);assert.equal(production(night,'WIS01'),150);
let lit=fixture([[2,'WIS22'],[7,'POW01',99],[19,'WIS01',99]],['nightlamp']);fire(lit);assert.equal(production(lit,'POW01'),160);assert.equal(production(lit,'WIS01'),190);
console.log('v0.17 penalties passed');

let blocked=fixture([[6,'GUT03'],[1,'STA13']]);fire(blocked);assert.equal(uid(blocked,'STA13').bonus,0);
let stacked=fixture([[1,'GUT02'],[6,'GUT02'],[7,'POW01',99]]);fire(stacked);assert.equal(production(stacked,'POW01'),49);
let protectedStatus=fixture([[6,'WIS20'],[7,'GUT02'],[8,'GUT01',99]]);fire(protectedStatus);assert.equal(production(protectedStatus,'GUT01'),200);assert.equal(uid(protectedStatus,'GUT02').stress,0);
console.log('growth block, stacking, and suppression passed');

 // v0.18: source growth and multipliers tuned without changing penalty or recovery rewards.
let over=fixture([[3,'GUT08',34]]);over.momentum=4;fire(over);assert.equal(production(over,'GUT08'),350);
let multi=fixture([[0,'STA15'],[1,'GUT02'],[5,'GUT02'],[18,'GUT08'],[17,'POW22']]);
multi.deck.filter(x=>x.id==='GUT02').forEach(x=>x.stress=3);
let mt=fire(multi);assert.equal(recoveries(mt).length,2);assert.equal(multi.momentum,8);assert.equal(uid(multi,'GUT08').bonus,1);assert.equal(uid(multi,'POW22').bonus,1);assert.equal(mt.filter(e=>e.type==='allGain'&&e.value===12).length,2);
let taishin=fixture([[18,'GUT23'],[0,'GUT02'],[4,'GUT02'],[1,'SPD01'],[3,'SPD01']]);fire(taishin);assert.equal(uid(taishin,'GUT23').bonus,1);assert.equal(production(taishin,'GUT23'),10);
console.log('v0.18 source scaling, recovery reward retention, and momentum passed');

assert.equal(uid(late,'GUT06').bonus,1);
assert.equal(uid(late,'WIS23').logRecoveryCredit,1);
assert.equal(uid(multi,'STA15').bonus,2);
assert.equal(uid(distant,'POW22').sourceRecoveryCredit,2);
let carry=exposure(fixture([[0,'STA22'],[19,'GUT02'],[18,'GUT01'],[2,'POW22']]),'GUT02',1);
uid(carry,'POW22').sourceRecoveryCredit=2;fire(carry);
assert.equal(uid(carry,'POW22').bonus,1);assert.equal(uid(carry,'POW22').sourceRecoveryCredit,0);
let blockedCredit=exposure(fixture([[0,'STA22'],[19,'GUT02'],[18,'GUT01'],[2,'POW22'],[7,'GUT03']]),'GUT02',3);
fire(blockedCredit);assert.equal(uid(blockedCredit,'POW22').bonus,0);assert.equal(uid(blockedCredit,'POW22').sourceRecoveryCredit||0,0);
console.log('v0.19 recovery growth credits, caps and blocked growth passed');

let tune=fixture([[0,'SPD22',9,1],[3,'GUT08',9,1],[2,'POW22',9,1]]);
fire(tune);assert.equal(production(tune,'SPD22'),40);assert.equal(production(tune,'GUT08'),50);assert.equal(production(tune,'POW22'),60);
assert.equal(count(tune,'GUT03'),1);assert.equal(count(tune,'GUT02'),1);assert.equal(count(tune,'GUT04'),1);
console.log('v0.19.1 two multipliers and unchanged status generation passed');

 // Gourmet fixed-board tests: no accidental consumption rewards or duplicated claims.
let cookOnly=fixture([[6,'POW09'],[5,'SPD02'],[7,'SPD02']],['canteen','lunch']);
let ct=fire(cookOnly);assert.equal(ct.filter(e=>e.type==='remove'&&e.why==='cook').length,2);assert.equal(count(cookOnly,'SPD09'),1);assert.equal(cookOnly.gain[0],5);assert.equal(cookOnly.gain[1],5);
let premium=fixture([[6,'POW13'],[5,'SPD09'],[7,'STA23'],[11,'SPD15']]);let pt=fire(premium);assert.equal(count(premium,'WIS24'),1);assert.equal(pt.filter(e=>e.type==='remove'&&e.why==='consume').length,0);assert.equal(uid(premium,'SPD15').bonus,0);
let rawOguri=fixture([[6,'SPD15'],[5,'SPD02'],[7,'STA02'],[11,'POW23']]);fire(rawOguri);assert.equal(uid(rawOguri,'SPD15').bonus,4);
let highOguri=fixture([[6,'SPD15'],[7,'POW18']]);fire(highOguri);assert.equal(uid(highOguri,'SPD15').bonus,7);assert.equal(uid(highOguri,'SPD15').nutritionCredit,0);
let copying=fixture([[6,'STA19'],[7,'POW18'],[5,'SPD02']]);fire(copying);assert.equal(count(copying,'POW18'),1);assert.equal(count(copying,'SPD02'),2);
let storing=fixture([[6,'POW09'],[7,'SPD02']],['cook']);fire(storing);assert.equal(uid(storing,'POW09').storedFood,'SPD02');assert.equal(count(storing,'SPD09'),0);
let stored2=fixture([[6,'POW09'],[7,'SPD02']],['cook']);uid(stored2,'POW09').storedFood='SPD02';fire(stored2);assert.equal(count(stored2,'SPD09'),1);assert.equal(uid(stored2,'POW09').storedFood,undefined);
let amazon=fixture([[2,'POW17'],[1,'SPD02'],[3,'POW18']]);fire(amazon);assert.equal(production(amazon,'POW17'),16);assert.equal(count(amazon,'SPD02'),1);
let special=fixture([[6,'GUT18'],[7,'SPD02']]);fire(special);assert.equal(uid(special,'GUT18').bonus,4);
let repeatMeal=fixture([[6,'GUT18'],[7,'SPD02']]);uid(repeatMeal,'GUT18').mealHistory=['SPD02'];fire(repeatMeal);assert.equal(uid(repeatMeal,'GUT18').bonus,0);
let dessert=fixture([[6,'STA26'],[7,'POW18']]);uid(dessert,'STA26').nutritionCredit=3;fire(dessert);assert.equal(uid(dessert,'STA26').bonus,1);assert.equal(uid(dessert,'STA26').nutritionCredit,2);
let buffet=fixture([[6,'SPD15'],[7,'SPD09'],[8,'POW24'],[12,'WIS25']],['lunch','unlimitedmeal','recipebook']);fire(buffet);assert.equal(uid(buffet,'SPD15').bonus,4);assert.equal(buffet.gain[0],85);assert.equal(buffet.gain[4],5);
let juice=fixture([[6,'SPD24'],[7,'SPD02']]);uid(juice,'SPD24').cookCharge=1;fire(juice);assert.equal(count(juice,'SPD09'),1);
let legacy=fixture([[0,'SPD05']]);fire(legacy);assert.equal(production(legacy,'SPD05'),6);assert(!g.DB.some(d=>d.id==='SPD05'));
console.log('food recipes, priority, nutrition, storage, legacy and trace tests passed');

let stock=fixture([[6,'STA11',0,2],...[0,1,2,3,4,5,7,8].map(i=>[i,'SPD02'])]);fire(stock);assert.equal(count(stock,'SPD02'),8);assert.equal(stock.deck.length,9);
let chefReward=fixture([[6,'POW13'],[5,'POW06'],[7,'POW10']],['canteen']);let cr=fire(chefReward);assert.equal(count(chefReward,'POW18'),1);assert.equal(chefReward.gain[0],8);assert.equal(chefReward.gain[1],8);assert.equal(cr.filter(e=>e.type==='allGain'&&e.value===2).length,0);
let foodDraft=fixture([[6,'STA08']]);foodDraft.turn=4;let got=0;for(let i=0;i<30;i++)got+=Number(g.offer(foodDraft).some(id=>g.D[id].tags.includes('CONSUMER')));assert(got>=25);
let foodReward=fixture([[6,'STA08']]);foodReward.phase='race';foodReward.turn=6;foodReward.stats=Array(5).fill(1000);g.runRace(foodReward);assert(foodReward.relChoices.some(id=>['recipebook','bigplate','fridge','fooddelivery','masterchef','basket','dietplan','goldspoon','unlimitedmeal','dininghall'].includes(id)));
console.log('food stock, chef reward and targeted offers passed');

let foodBuff=fixture([[6,'SPD15'],[5,'SPD02'],[7,'STA02'],[11,'POW23']]);let fb=fire(foodBuff);assert.equal(uid(foodBuff,'SPD15').bonus,4);assert.equal(foodBuff.gain[1],3);assert.equal(foodBuff.gain[2],3);
let dessertBuff=fixture([[6,'STA26'],[7,'POW18']]);uid(dessertBuff,'STA26').nutritionCredit=1;let dbt=fire(dessertBuff);assert(dbt.some(e=>e.type==='gain'&&e.a===1&&e.value===40));
console.log('v0.20.2 food flat rewards passed');

let farm=fixture([[6,'POW13'],[5,'SPD02'],[7,'STA02'],[16,'STA24'],[1,'STA08'],[19,'SPD01']]);farm.farmCredit=1;let ft2=fire(farm);
assert.equal(farm.farmBonus,3);assert.equal(farm.farmCredit,0);assert.equal(ft2.filter(e=>e.type==='remove'&&e.why==='consume').length,2);assert.equal(production(farm,'STA24'),16);assert.equal(production(farm,'STA08'),16);assert.equal(production(farm,'SPD01'),1);
let future=fixture([[1,'STA25'],[0,'SPD23'],[16,'STA03'],[19,'STA19']]);future.farmBonus=farm.farmBonus;uid(future,'STA03').charge=2;fire(future);assert.equal(production(future,'STA25'),8);assert.equal(production(future,'SPD23'),8);assert.equal(production(future,'STA03'),8);assert.equal(production(future,'STA19'),1);assert.equal(uid(future,'SPD02').bonus,0);
assert.equal(premium.farmBonus,0);assert.equal(chefReward.farmBonus,0);
let mealRepeat=fixture([[6,'GUT18'],[7,'POW18']]);uid(mealRepeat,'GUT18').mealHistory=['POW18'];let mrt=fire(mealRepeat);assert.equal(uid(mealRepeat,'GUT18').bonus,1);assert.equal(uid(mealRepeat,'GUT18').nutritionCredit,2);assert(mrt.some(e=>e.type==='allGain'&&e.value===21));
let saveFarm=JSON.parse(JSON.stringify(farm));assert.equal(saveFarm.farmBonus,3);assert.equal(saveFarm.farmCredit,0);
console.log('v0.20.3 cultivation and eater growth passed');

let twoMeals=fixture([[6,'SPD15'],[5,'SPD02'],[7,'STA02']]);fire(twoMeals);assert.equal(uid(twoMeals,'SPD15').bonus,2);
let oldFarm=fixture([[6,'POW13'],[5,'SPD02'],[16,'STA24']]);oldFarm.farmBonus=8;oldFarm.farmCredit=2;fire(oldFarm);assert.equal(oldFarm.farmBonus,11);assert.equal(oldFarm.farmCredit,0);
let repeat5=fixture([[6,'GUT18'],[7,'SPD02']]);uid(repeat5,'GUT18').mealHistory=['SPD02'];uid(repeat5,'GUT18').nutritionCredit=4;fire(repeat5);assert.equal(uid(repeat5,'GUT18').bonus,1);assert.equal(uid(repeat5,'GUT18').nutritionCredit,0);
console.log('v0.20.4 targeted growth tuning passed');

let speedPack=fixture([[6,'SPD07'],[5,'SPD01'],[7,'SPD01'],[11,'SPD01']]);fire(speedPack);assert.equal(production(speedPack,'SPD07'),7);
let sprint=fixture([0,1,2,3,4].map(i=>[i,'SPD01']));let sp1=fire(sprint);assert.equal(g.skillLevel(sprint,'row'),1);assert.equal(g.skillXP(sprint,'row'),0);assert(!sp1.some(e=>e.type==='gain'&&e.value===10));
let rerun=fixture([0,1,2,3,4].map(i=>[i,'SPD01']));rerun.skills=['row'];rerun.skillXP={row:2};let rr=fire(rerun);assert.equal(g.skillLevel(rerun,'row'),2);assert(rr.some(e=>e.type==='gain'&&e.value===10));assert(rr.find(e=>e.type==='bingo').upgrades.some(x=>x.id==='row'&&x.level===2));
let nextRow=fixture([0,1,2,3,4].map(i=>[i,'SPD01']));nextRow.skills=['row'];nextRow.skillXP={row:3};assert(fire(nextRow).some(e=>e.type==='gain'&&e.value===20));
let nonSpeed=fixture([0,1,5,6].map(i=>[i,'POW01']));nonSpeed.skills=['square'];nonSpeed.skillXP={square:28};fire(nonSpeed);assert.equal(production(nonSpeed,'POW01'),2);assert.equal(g.skillXP(nonSpeed,'square'),28);
let noXP=fixture([0,1,5,6].map(i=>[i,'POW01']));noXP.skills=['square'];fire(noXP);assert.equal(g.skillXP(noXP,'square'),0);
let boostXP=fixture([[0,'SPD29'],[1,'SPD16'],[2,'SPD01'],[3,'SPD01'],[4,'SPD01']],['skillbook','bingomap']);boostXP.skills=['row'];fire(boostXP);assert.equal(g.skillXP(boostXP,'row'),8);
let doubleRow=fixture(Array.from({length:10},(_,i)=>[i,'SPD01']));doubleRow.skills=['row'];fire(doubleRow);assert.equal(g.skillXP(doubleRow,'row'),1);
let evolved=fixture([0,5,10,15].map(i=>[i,'SPD01']));evolved.skills=['spd'];evolved.skillXP={spd:28};fire(evolved);assert.equal(production(evolved,'SPD01'),14);assert.equal(g.skillName(evolved,'spd'),'질풍의 지배자');
let oldSkill=fixture([[0,'SPD01']]);oldSkill.skills=['spd'];delete oldSkill.skillXP;fire(oldSkill);assert.equal(g.skillLevel(oldSkill,'spd'),1);assert.equal(production(oldSkill,'SPD01'),2);
console.log('speed cluster, skill unlock, next-turn upgrades, XP caps, non-speed isolation and legacy passed');

let odBreak=fixture([[6,'POW15',9],[5,'POW02'],[7,'POW02'],[11,'GUT21']]);let odTrace=fire(odBreak);assert.equal(breaks(odTrace).length,2);assert.equal(uid(odBreak,'POW15').bonus,13);assert.equal(production(odBreak,'POW15'),112);
let odFood=fixture([[6,'SPD15',9],[5,'SPD02'],[7,'STA02'],[11,'POW23'],[1,'GUT25'],[12,'POW24']]);fire(odFood);assert.equal(uid(odFood,'SPD15').bonus,13);assert.equal(production(odFood,'SPD15'),1312);
let odToken=fixture([[2,'POW22',9],[6,'GUT22'],[8,'GUT22']]);fire(odToken);assert.equal(production(odToken,'POW22'),240);
let pureSpeed=fixture(Array.from({length:20},(_,i)=>[i,'SPD01']));fire(pureSpeed);assert(!pureSpeed.skills.includes('all'));
let ultimate=fixture(Array.from({length:20},(_,i)=>[i,['SPD01','STA01','POW01','GUT01','WIS01'][i%5]]));fire(ultimate);assert(ultimate.skills.includes('all'));
let nextUltimate=fixture([[2,'POW01',9]]);nextUltimate.skills=['all'];fire(nextUltimate);assert.equal(production(nextUltimate,'POW01'),25);
console.log('overdrive combo stacking and Ultimate Training passed');

let farmCluster=fixture([[0,'POW13'],[5,'SPD02'],[12,'STA24'],[13,'STA08'],[17,'STA25']]);farmCluster.farmBonus=9;fire(farmCluster);
assert.equal(production(farmCluster,'STA24'),45);assert.equal(production(farmCluster,'STA08'),45);assert.equal(production(farmCluster,'STA25'),45);
let noMealFarm=fixture([[12,'STA24'],[13,'STA08'],[17,'STA25']]);noMealFarm.farmBonus=9;fire(noMealFarm);assert.equal(production(noMealFarm,'STA24'),10);
let brianOD=fixture([[2,'POW19'],[1,'POW02'],[3,'POW02']]);fire(brianOD);assert.equal(production(brianOD,'POW19'),67);
console.log('overdrive expansion: farm mutual multipliers, no-meal guard, Brian stacking passed');

// v0.23 deterministic research, no-op guards, isolation and stronger progression.
let alignResearch=fixture([[6,'WIS08'],[7,'SPD01']]);let alignTrace=fire(alignResearch);assert.equal(alignResearch.research,3);assert.equal(alignResearch.researchGain,3);assert.equal(alignResearch.board.find(x=>x?.id==='SPD01').match,true);assert.equal(alignTrace.filter(e=>e.type==='research').reduce((a,e)=>a+e.value,0),3);
let noResearch=fixture([[6,'WIS08'],[5,'SPD01']]);fire(noResearch);assert.equal(noResearch.research,0);
let convertResearch=fixture([[6,'WIS12'],[11,'SPD01']]);fire(convertResearch);assert.equal(convertResearch.research,2);assert.equal(convertResearch.board[11].a,1);assert.equal(convertResearch.deck.find(x=>x.id==='SPD01').id,'SPD01');
let lockResearch=fixture([[4,'WIS09'],[9,'WIS01']],['researchgrant']);fire(lockResearch);assert.equal(lockResearch.research,3);assert.equal(lockResearch.locks[uid(lockResearch,'WIS01').uid],9);assert.equal(production(lockResearch,'WIS01'),4);
let permanentResearch=fixture([[6,'WIS15'],[7,'SPD01']]);fire(permanentResearch);assert.equal(permanentResearch.research,5);assert.equal(uid(permanentResearch,'WIS15').bonus,2);assert(permanentResearch.deck.some(x=>g.D[x.id].a===0&&g.D[x.id].r===1));assert.equal(production(permanentResearch,'WIS15'),4);
let duplicateResearch=fixture([[6,'WIS15'],[8,'WIS15'],[7,'SPD01']]);fire(duplicateResearch);assert.equal(duplicateResearch.research,5);assert.equal(duplicateResearch.deck.filter(x=>g.D[x.id].a===0&&g.D[x.id].r===1).length,1);
let isolationResearch=fixture([[4,'WIS26'],[9,'WIS25'],[14,'WIS21'],[19,'WIS23'],[0,'SPD01']]);isolationResearch.research=200;fire(isolationResearch);assert.equal(production(isolationResearch,'WIS26'),12);for(let id of ['WIS25','WIS21','WIS23','SPD01'])assert.equal(production(isolationResearch,id),2);assert.equal(isolationResearch.researchGain,0);
for(let [rp,l,m] of [[0,0,1],[9,0,1],[10,1,1.5],[30,2,2],[60,3,3],[100,4,4],[200,5,6],[300,6,7],[500,8,9]]){assert.equal(g.researchLevel({research:rp}),l);assert.equal(g.researchMultiplier({research:rp}),m);}
let rerollResearch=fixture(Array.from({length:20},(_,i)=>[i,i===4?'WIS17':['SPD01','STA01','POW01','GUT01','WIS01'][(i+1)%5]]));g.add(rerollResearch,'SPD01');fire(rerollResearch);assert.equal(rerollResearch.research,2);assert.equal(new Set(rerollResearch.board.filter(Boolean).map(x=>x.uid)).size,20);
let noReroll=fixture(Array.from({length:20},(_,i)=>[i,i===4?'WIS17':['SPD01','STA01','POW01','GUT01','WIS01'][i%5]]));fire(noReroll);assert.equal(noReroll.research,0);
let oldResearch=fixture([[4,'WIS26']]);delete oldResearch.research;delete oldResearch.researchGain;fire(oldResearch);assert.equal(oldResearch.research,0);assert.equal(oldResearch.researchGain,0);
assert.deepEqual(g.RACES.map(r=>r[2]),[19,55,105,185,290,460,720,1200,1700,2400,3400,4800]);assert.equal(g.raceAt(12)[2],6440);
let previousResult=g.newGame(1);previousResult.phase='won';previousResult.race=12;previousResult.turn=72;previousResult.raceResult={target:2600};assert.equal(g.currentRace(previousResult)[2],2600);
console.log('research alignment, temporary/permanent conversion, locks, no-op and duplicate guards, reroll uniqueness, thresholds, other-archetype isolation, legacy and race targets passed');

// v0.23.1: precise numeric balance checks without changing the core deck engines.
let tunedTread=fixture([[0,'SPD08'],[5,'SPD01']]);fire(tunedTread);assert.equal(production(tunedTread,'SPD01'),6);
let tunedSpike=fixture([[0,'SPD11'],[1,'SPD01'],[5,'SPD01'],[6,'SPD01']]);fire(tunedSpike);assert.equal(production(tunedSpike,'SPD11'),5);
let equipment=fixture([[2,'POW02'],[7,'POW04'],[12,'POW21'],[17,'POW16']]); // Vodka will claim adjacent equipment.
let equipmentTrace=fire(equipment);assert.equal(breaks(equipmentTrace).length,1);assert.equal(production(equipment,'POW02'),4);assert.equal(production(equipment,'POW04'),4);assert.equal(production(equipment,'POW16'),8);assert(equipmentTrace.some(e=>e.type==='gain'&&e.a===2&&e.value===10));
let sandbag=fixture([[2,'POW16'],[3,'POW02']]);let sandTrace=fire(sandbag);assert(sandTrace.some(e=>e.type==='gain'&&e.a===2&&e.value===12));
let mealPrep=fixture([[3,'GUT25'],[2,'SPD02'],[4,'STA02']]);fire(mealPrep);assert.equal(production(mealPrep,'GUT25'),14);
let exposureBoost=fixture([[18,'GUT06'],[0,'GUT02'],[1,'SPD01']]);fire(exposureBoost);assert.equal(production(exposureBoost,'GUT06'),10);
let resolveBoost=exposure(fixture([[3,'GUT11'],[0,'GUT02'],[1,'STA22']]),'GUT02',1);let resTrace=fire(resolveBoost);assert(resTrace.some(e=>e.type==='gain'&&e.a===3&&e.value===12));
let labBalance=fixture([[4,'WIS29'],[9,'WIS26'],[3,'WIS27']],['researchnetwork']);labBalance.research=200;fire(labBalance);assert.equal(production(labBalance,'WIS29'),Math.floor(51*2*Math.pow(1.8,2)*6*Math.pow(1.4,2)));
let leadBalance=fixture([[4,'WIS28'],[9,'WIS26'],[3,'WIS12'],[8,'SPD01']]);let leadTrace=fire(leadBalance);assert.equal(leadBalance.researchGain,2);assert(leadTrace.some(e=>e.type==='buff'&&e.label==='×1.75'&&e.targets.length===2));
console.log('v0.23.1 numeric fixtures: speed, equipment, food, adversity, research and unchanged race targets passed');
{
 const run=g.newGame(777);
 run.stats=Array(5).fill(50000);run.phase='race';run.race=11;run.turn=72;
 g.runRace(run);
 assert.equal(run.phase,'won');
 assert.equal(g.currentRace(run)[2],4800);
 assert.deepEqual([12,13,14,15,16,21].map(i=>g.raceAt(i,run)[2]),[30000,36000,43200,51840,62208,154793]);
 assert(g.continueEndless(run));
 for(const score of [29999,30000]){
  const copy=JSON.parse(JSON.stringify(run));
  Object.assign(copy,{phase:'race',turn:78,stats:Array(5).fill(score)});
  assert.equal(g.currentRace(copy)[2],30000);
  g.runRace(copy);
  assert.equal(copy.raceResult.pass,score===30000);
  assert.equal(copy.raceResult.target,30000);
  assert.equal(g.currentRace(copy)[2],score===30000?36000:30000);
 }
 assert.equal(g.raceAt(12,{raceHistory:[{stage:12,pass:true,score:4800}]})[2],6440);
 assert.equal(g.raceAt(12,{raceHistory:[]})[2],6440);
 assert.equal(g.raceAt(12,{raceHistory:[{stage:12,pass:true,score:50001}]})[2],30001);
 assert.equal(g.raceAt(35,run)[2],g.raceAt(35)[2]);
 console.log('URA compound, fallback, rounding, floor and exact threshold passed');
}
