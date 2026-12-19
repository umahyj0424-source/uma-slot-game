'use strict';
// Original, synthesized one-voice UI cues. No audio assets, timers, or game RNG.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LbtSound=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const DEFAULT_VOLUME=20, MAX_MASTER=.20, MAX_PER_SECOND=3, BASE_GAP=.26;
 // Start and end frequencies (Hz), duration (seconds), relative peak, family, family gap.
 const CUES={
  buff:[460,535,.085,.36,'effect',.38], growth:[410,600,.12,.42,'effect',.38],
  research:[530,650,.10,.38,'effect',.38], spawn:[490,630,.105,.34,'effect',.38],
  transform:[360,560,.145,.44,'effect',.38], negative:[330,260,.075,.23,'negative',.52],
  consume:[360,450,.09,.33,'food',.40], cook:[400,515,.105,.36,'food',.40],
  destroy:[210,150,.09,.38,'destroy',.40], cleanse:[420,610,.125,.40,'recovery',.40],
  expire:[300,260,.07,.22,'negative',.52], production:[440,480,.055,.24,'production',.72],
  bonus:[440,570,.09,.32,'production',.72], bingo:[430,680,.17,.55,'milestone',.30,true],
  skill:[520,720,.17,.52,'milestone',.30,true], summary:[420,530,.13,.38,'milestone',.30,true],
  pass:[390,620,.19,.55,'milestone',.30,true], fail:[330,250,.16,.32,'milestone',.30,true],
  preview:[440,550,.12,.40,'preview',.35,true]
 };
 function vol(v,fallback=DEFAULT_VOLUME){if(v===null||v===undefined||v==='')return fallback;let n=Number(v);return Number.isFinite(n)?Math.min(100,Math.max(0,Math.round(n))):fallback;}
 function eventCue(e){if(!e)return null;switch(e.type){case 'remove':return ['consume','cook','destroy','cleanse','expire'].includes(e.why)?e.why:null;case 'buff':return /(^-|×0(?:[.\d]|$))/u.test(String(e.label||''))?'negative':'buff';case 'gain':case 'allGain':return e.value>0?'bonus':null;case 'production':return e.value>0?'production':null;case 'growth':return e.value>0?'growth':null;case 'bingo':case 'research':case 'spawn':case 'transform':return e.type;default:return null;}}
 function createSound({AudioContext,volume=DEFAULT_VOLUME}={}){
  let level=vol(volume),ctx=null,master=null,voice=null,busyUntil=-Infinity,last=-Infinity,recent=[],families=new Map(),resumePromise=null;
  const supported=typeof AudioContext==='function';
  function updateMaster(){if(!ctx||!master)return;try{const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(MAX_MASTER*level/100,t,.010);}catch(_){}}
  function stop(){if(!ctx||!voice)return;const v=voice;try{const t=ctx.currentTime,until=Math.min(v.end,t+.018);if(until>t){v.gain.gain.cancelScheduledValues(t);v.gain.gain.setTargetAtTime(0,t,.004);v.osc.stop(until);busyUntil=until;}else busyUntil=t;}catch(_){try{v.gain.disconnect();v.osc.disconnect();}catch(_e){}voice=null;busyUntil=ctx.currentTime;}}
  function setVolume(v){level=vol(v,level);updateMaster();if(!level)stop();return level;}
  // Called synchronously from a real input gesture. Browsers that deny audio do not interrupt play.
  function unlock(){
   if(!supported||!level)return Promise.resolve(false);
   try{
    if(!ctx||ctx.state==='closed'){const next=new AudioContext();const gain=next.createGain();gain.gain.value=MAX_MASTER*level/100;gain.connect(next.destination);ctx=next;master=gain;voice=null;busyUntil=-Infinity;last=-Infinity;recent=[];families.clear();resumePromise=null;}
    if(ctx.state==='running')return Promise.resolve(true);
    if(!resumePromise){resumePromise=Promise.resolve(ctx.resume()).then(()=>ctx.state==='running',()=>false).finally(()=>{resumePromise=null;});}
    return resumePromise;
   }catch(_){return Promise.resolve(false);}
  }
  // No queue. A multi-target buff is one event; busy, rapid and repeated cues are simply discarded.
  function play(kind){
   const cue=CUES[kind];if(!cue||!level||!ctx||ctx.state!=='running'||!master)return false;
   const [from,to,duration,peak,family,familyGap,important]=cue,t=ctx.currentTime;
   recent=recent.filter(v=>t-v<1);
   if(t<busyUntil||t-last<(important ? .17 : BASE_GAP)||recent.length>=MAX_PER_SECOND||t-(families.get(family)??-Infinity)<familyGap)return false;
   let osc,gain;
   try{
    osc=ctx.createOscillator();gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration*.70);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(peak,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);gain.gain.linearRampToValueAtTime(0,t+duration+.006);
    osc.connect(gain);gain.connect(master);const end=t+duration+.008,v={osc,gain,end};
    osc.onended=()=>{try{osc.disconnect();gain.disconnect();}catch(_){}if(voice===v)voice=null;};
    osc.start(t);osc.stop(end);voice=v;busyUntil=end;last=t;recent.push(t);families.set(family,t);return true;
   }catch(_){try{osc?.stop();}catch(_e){}try{osc?.disconnect();gain?.disconnect();}catch(_e){}return false;}
  }
  return {supported,unlock,play,playEvent:e=>play(eventCue(e)),stop,setVolume,getVolume:()=>level};
 }
 return {createSound,eventCue,DEFAULT_VOLUME};
});
