'use strict';
const assert=require('node:assert/strict'),{createSound,eventCue,DEFAULT_VOLUME}=require('./sfx.js');
class Param{constructor(v=0){this.value=v;this.calls=[];}setValueAtTime(v,t){this.record(v,t);}linearRampToValueAtTime(v,t){this.record(v,t);}exponentialRampToValueAtTime(v,t){this.record(v,t);}setTargetAtTime(v,t){this.record(v,t);}cancelScheduledValues(){}record(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));this.value=v;this.calls.push([v,t]);}}
class MockAudioContext{constructor(){this.currentTime=0;this.state='suspended';this.destination={};this.oscs=[];this.gains=[];MockAudioContext.last=this;MockAudioContext.count++;}resume(){this.state='running';return Promise.resolve();}createGain(){let n={gain:new Param(),connect(){},disconnect(){}};this.gains.push(n);return n;}createOscillator(){let n={frequency:new Param(),connect(){},disconnect(){},start(t){this.startAt=t;},stop(t){this.endAt=t;}};this.oscs.push(n);return n;}}MockAudioContext.count=0;
(async()=>{
 const s=createSound({AudioContext:MockAudioContext});assert.equal(s.getVolume(),DEFAULT_VOLUME);assert(s.supported);assert.equal(MockAudioContext.count,0);assert(!s.play('buff'));
 assert(await s.unlock());const c=MockAudioContext.last;assert.equal(c.gains[0].gain.value,.04);assert.equal(MockAudioContext.count,1);
 // Many same-time activations collapse to exactly one voice, no queued starts.
 for(let i=0;i<100;i++)s.playEvent({type:'buff',label:'×2'});assert.equal(c.oscs.length,1);
 c.currentTime=.09;assert(!s.play('bingo'));c.currentTime=.27;assert(!s.play('buff'));assert(s.play('destroy'));
 c.currentTime=.55;assert(s.play('growth'));c.currentTime=.82;assert(!s.play('research'));assert.equal(c.oscs.length,3);
 c.currentTime=1.02;assert(s.play('production'));c.currentTime=1.30;assert(!s.play('production'));c.currentTime=1.79;assert(s.play('production'));
 for(let i=1;i<c.oscs.length;i++)assert(c.oscs[i].startAt>=c.oscs[i-1].endAt);
 assert(c.oscs.every(o=>o.type==='sine'&&o.frequency.calls.every(([f])=>f>=150&&f<=720)));
 assert(c.gains.slice(1).every(g=>g.gain.calls.every(([a])=>a>=0&&a<=.55)));
 c.currentTime=1.80;assert.equal(s.setVolume(0),0);assert(!s.play('buff'));assert(c.oscs.at(-1).endAt<=1.818001);assert.equal(c.gains[0].gain.value,0);
 assert.equal(s.setVolume(120),100);assert.equal(c.gains[0].gain.value,.20);assert.equal(s.setVolume('bad'),100);assert.equal(s.setVolume(-5),0);
 c.currentTime=3;assert(!s.play('buff'));assert.equal(s.setVolume(20),20);assert(s.play('bingo'));c.currentTime=3.05;s.stop();assert(c.oscs.at(-1).endAt<=3.068001);assert(!s.play('skill'));
 const crowded=createSound({AudioContext:MockAudioContext});assert(await crowded.unlock());const dense=MockAudioContext.last;const kinds=['buff','destroy','cleanse','bingo','production','consume','research','skill'];for(let i=0;i<1000;i++){dense.currentTime=i*.01;crowded.play(kinds[i%kinds.length]);}for(let i=0;i<dense.oscs.length;i++){const a=dense.oscs[i];assert(dense.oscs.filter(n=>n.startAt>=a.startAt&&n.startAt<a.startAt+1-1e-9).length<=3);if(i)assert(a.startAt>=dense.oscs[i-1].endAt);}assert(dense.oscs.length<=30);
 const muted=createSound({AudioContext:MockAudioContext,volume:0});let before=MockAudioContext.count;assert(!await muted.unlock());assert.equal(MockAudioContext.count,before);
 const none=createSound();assert(!none.supported);assert(!await none.unlock());assert(!none.play('buff'));none.stop();none.setVolume(20);
 const denied=createSound({AudioContext:class{constructor(){throw Error('blocked')}}});assert(!await denied.unlock());assert(!denied.play('buff'));
 assert.equal(eventCue({type:'buff',label:'×0.5'}),'negative');assert.equal(eventCue({type:'remove',why:'destroy'}),'destroy');assert.equal(eventCue({type:'gain',value:0}),null);assert.equal(eventCue({type:'production',value:0}),null);assert.equal(eventCue({type:'research',value:3}),'research');assert.equal(eventCue({type:'unknown'}),null);
 console.log('SFX: lazy unlock, 100-event coalescing, no overlap, rolling rate and family limits, quiet gain, mute, cancellation, unsupported and denied audio passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
